# iOS External Display Setup Guide

This guide explains how to set up external display support for your DesktopOS app on iOS.

## Overview

iOS supports external displays through the `UIScene` API. When an external display (via HDMI adapter, AirPlay, etc.) is connected, iOS can create a separate window scene for that display.

## Step 1: Add Scene Configuration to Info.plist

After running `npx cap add ios`, open `ios/App/App/Info.plist` and add the scene manifest:

```xml
<key>UIApplicationSceneManifest</key>
<dict>
    <key>UIApplicationSupportsMultipleScenes</key>
    <true/>
    <key>UISceneConfigurations</key>
    <dict>
        <key>UIWindowSceneSessionRoleApplication</key>
        <array>
            <dict>
                <key>UISceneConfigurationName</key>
                <string>Default Configuration</string>
                <key>UISceneDelegateClassName</key>
                <string>$(PRODUCT_MODULE_NAME).SceneDelegate</string>
            </dict>
        </array>
        <key>UIWindowSceneSessionRoleExternalDisplayNonInteractive</key>
        <array>
            <dict>
                <key>UISceneConfigurationName</key>
                <string>External Display Configuration</string>
                <key>UISceneDelegateClassName</key>
                <string>$(PRODUCT_MODULE_NAME).ExternalSceneDelegate</string>
            </dict>
        </array>
    </dict>
</dict>
```

## Step 2: Create ExternalSceneDelegate.swift

Create a new file `ios/App/App/ExternalSceneDelegate.swift`:

```swift
import UIKit
import Capacitor

class ExternalSceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private var bridge: CAPBridgeViewController?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        
        // Create window for external display at native resolution
        let window = UIWindow(windowScene: windowScene)
        window.frame = windowScene.screen.bounds
        
        // Create a Capacitor bridge for the external display
        let viewController = CAPBridgeViewController()
        self.bridge = viewController
        
        // For production: Load from local bundle with external flag
        // The app will load index.html and detect external=true via URL
        if let serverUrl = viewController.bridge?.config.serverURL {
            var components = URLComponents(url: serverUrl, resolvingAgainstBaseURL: false)
            var queryItems = components?.queryItems ?? []
            queryItems.append(URLQueryItem(name: "external", value: "true"))
            components?.queryItems = queryItems
            // Note: serverURL is read-only, so we use a custom approach below
        }
        
        window.rootViewController = viewController
        window.makeKeyAndVisible()
        self.window = window
        
        // Inject external flag via JavaScript after load
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
            viewController.bridge?.webView?.evaluateJavaScript(
                "window.isExternalDisplay = true; window.dispatchEvent(new CustomEvent('externalDisplayReady'));",
                completionHandler: nil
            )
        }
        
        // Notify the native plugin
        NotificationCenter.default.post(
            name: NSNotification.Name("ExternalDisplayConnected"),
            object: nil,
            userInfo: [
                "width": windowScene.screen.bounds.width * windowScene.screen.scale,
                "height": windowScene.screen.bounds.height * windowScene.screen.scale,
                "scale": windowScene.screen.scale
            ]
        )
    }

    func sceneDidDisconnect(_ scene: UIScene) {
        NotificationCenter.default.post(
            name: NSNotification.Name("ExternalDisplayDisconnected"),
            object: nil
        )
        self.window = nil
        self.bridge = nil
    }
}
```

## Step 3: Create the Capacitor Plugin (Native Side)

Create `ios/App/App/ExternalDisplayPlugin.swift`:

```swift
import Foundation
import Capacitor

@objc(ExternalDisplayPlugin)
public class ExternalDisplayPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ExternalDisplayPlugin"
    public let jsName = "ExternalDisplay"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "isConnected", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getDisplayInfo", returnType: CAPPluginReturnPromise)
    ]
    
    public override func load() {
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(handleExternalDisplayConnected(_:)),
            name: NSNotification.Name("ExternalDisplayConnected"),
            object: nil
        )
        
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(handleExternalDisplayDisconnected(_:)),
            name: NSNotification.Name("ExternalDisplayDisconnected"),
            object: nil
        )
    }
    
    @objc func isConnected(_ call: CAPPluginCall) {
        let screens = UIScreen.screens
        call.resolve(["connected": screens.count > 1])
    }
    
    @objc func getDisplayInfo(_ call: CAPPluginCall) {
        let displays = UIScreen.screens.enumerated().map { (index, screen) in
            return [
                "id": index == 0 ? "primary" : "external-\(index)",
                "width": screen.bounds.width,
                "height": screen.bounds.height,
                "scale": screen.scale
            ] as [String: Any]
        }
        call.resolve(["displays": displays])
    }
    
    @objc private func handleExternalDisplayConnected(_ notification: Notification) {
        guard let userInfo = notification.userInfo,
              let width = userInfo["width"] as? CGFloat,
              let height = userInfo["height"] as? CGFloat else { return }
        
        notifyListeners("externalDisplayConnected", data: [
            "displayId": "external-1",
            "width": width,
            "height": height
        ])
    }
    
    @objc private func handleExternalDisplayDisconnected(_ notification: Notification) {
        notifyListeners("externalDisplayDisconnected", data: [
            "displayId": "external-1",
            "width": 0,
            "height": 0
        ])
    }
}
```

## Step 4: Register the Plugin

In `ios/App/App/AppDelegate.swift`, add:

```swift
import Capacitor

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    // ... existing code ...
    
    func application(_ application: UIApplication, configurationForConnecting connectingSceneSession: UISceneSession, options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        
        // Check if this is for an external display
        if connectingSceneSession.role == .windowExternalDisplayNonInteractive {
            let config = UISceneConfiguration(name: "External Display Configuration", sessionRole: connectingSceneSession.role)
            config.delegateClass = ExternalSceneDelegate.self
            return config
        }
        
        // Default main app configuration
        let config = UISceneConfiguration(name: "Default Configuration", sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}
```

## Step 5: Update Your Web App

The web app can detect external display mode via URL parameter:

```typescript
// In your app
const isExternalDisplay = new URLSearchParams(window.location.search).get('external') === 'true';

if (isExternalDisplay) {
  // Show full desktop UI
} else {
  // Show control panel / trackpad UI on phone screen
}
```

## Architecture Summary

```
┌─────────────────────────────────────────────────────────────┐
│                      iOS Device                              │
├─────────────────────┬───────────────────────────────────────┤
│   Main Screen       │        External Display               │
│   (iPhone/iPad)     │        (HDMI/AirPlay)                 │
├─────────────────────┼───────────────────────────────────────┤
│   SceneDelegate     │     ExternalSceneDelegate             │
│   ↓                 │     ↓                                 │
│   CAPBridgeVC       │     CAPBridgeVC                       │
│   ↓                 │     ↓                                 │
│   Control Panel UI  │     Full Desktop UI                   │
│   (trackpad/keys)   │     (windows, dock, apps)             │
└─────────────────────┴───────────────────────────────────────┘
```

## Testing

1. Run on physical device with HDMI adapter or AirPlay
2. iOS Simulator: Window → External Displays → Add display
3. Check console for display connection events
