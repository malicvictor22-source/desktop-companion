import { useState } from 'react';
import { Monitor, Keyboard, Mouse, Volume2, Sun, Wifi, Battery, Settings, Check } from 'lucide-react';
import { useExternalDisplay } from '@/hooks/useExternalDisplay';
import { useInputDevices } from '@/hooks/useInputDevices';
import { cn } from '@/lib/utils';

export function ControlPanel() {
  const { externalDisplay, isConnected } = useExternalDisplay();
  const { hasKeyboard, hasMouse } = useInputDevices();
  const [brightness, setBrightness] = useState(80);
  const [volume, setVolume] = useState(50);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Status Bar */}
      <div className="h-12 bg-secondary/80 backdrop-blur-md flex items-center justify-between px-4 safe-area-top">
        <span className="text-sm font-medium">DesktopOS Control</span>
        <div className="flex items-center gap-3">
          <Wifi className="w-4 h-4 text-muted-foreground" />
          <Battery className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>

      <div className="flex-1 p-4 space-y-4 overflow-auto">
        {/* Connection Status */}
        <div className={cn(
          "p-4 rounded-2xl flex items-center gap-4",
          isConnected ? "bg-primary/10 border border-primary/20" : "bg-secondary"
        )}>
          <div className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center",
            isConnected ? "bg-primary/20" : "bg-muted"
          )}>
            <Monitor className={cn(
              "w-6 h-6",
              isConnected ? "text-primary" : "text-muted-foreground"
            )} />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold">
              {isConnected ? 'Desktop Active on Display' : 'No External Display'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {isConnected && externalDisplay
                ? `Main screen: ${externalDisplay.width} × ${externalDisplay.height}`
                : 'Connect via HDMI or AirPlay'
              }
            </p>
            {isConnected && (
              <p className="text-xs text-muted-foreground mt-1">
                This device is now your control panel
              </p>
            )}
          </div>
          <div className={cn(
            "w-3 h-3 rounded-full",
            isConnected ? "bg-green-500 animate-pulse" : "bg-muted-foreground"
          )} />
        </div>

        {/* Quick Controls */}
        <div className="space-y-3">
          <h4 className="text-xs uppercase text-muted-foreground font-medium px-1">Quick Controls</h4>
          
          {/* Brightness */}
          <div className="bg-secondary rounded-2xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <Sun className="w-5 h-5 text-amber-400" />
              <span className="text-sm font-medium flex-1">Brightness</span>
              <span className="text-sm text-muted-foreground">{brightness}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-full h-2 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md"
            />
          </div>

          {/* Volume */}
          <div className="bg-secondary rounded-2xl p-4">
            <div className="flex items-center gap-3 mb-3">
              <Volume2 className="w-5 h-5 text-blue-400" />
              <span className="text-sm font-medium flex-1">Volume</span>
              <span className="text-sm text-muted-foreground">{volume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full h-2 bg-muted rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md"
            />
          </div>
        </div>

        {/* Connected Devices */}
        <div className="space-y-3">
          <h4 className="text-xs uppercase text-muted-foreground font-medium px-1">Connected Devices</h4>
          
          <div className="grid grid-cols-2 gap-3">
            <div className={cn(
              "rounded-2xl p-4 flex flex-col items-center gap-2 relative",
              hasMouse ? "bg-primary/10 border border-primary/20" : "bg-secondary"
            )}>
              <Mouse className={cn("w-8 h-8", hasMouse ? "text-primary" : "text-muted-foreground")} />
              <span className={cn("text-sm font-medium", !hasMouse && "text-muted-foreground")}>Mouse</span>
              {hasMouse && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <div className={cn(
              "rounded-2xl p-4 flex flex-col items-center gap-2 relative",
              hasKeyboard ? "bg-primary/10 border border-primary/20" : "bg-secondary"
            )}>
              <Keyboard className={cn("w-8 h-8", hasKeyboard ? "text-primary" : "text-muted-foreground")} />
              <span className={cn("text-sm font-medium", !hasKeyboard && "text-muted-foreground")}>Keyboard</span>
              {hasKeyboard && (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Trackpad Area */}
        <div className="space-y-3">
          <h4 className="text-xs uppercase text-muted-foreground font-medium px-1">Trackpad</h4>
          <div 
            className="bg-secondary rounded-2xl aspect-[4/3] flex items-center justify-center border-2 border-dashed border-border"
            onTouchMove={(e) => {
              // Handle trackpad input - would send to external display
              console.log('Touch:', e.touches[0].clientX, e.touches[0].clientY);
            }}
          >
            <p className="text-sm text-muted-foreground">Touch to control cursor</p>
          </div>
        </div>

        {/* Settings Link */}
        <button className="w-full bg-secondary rounded-2xl p-4 flex items-center gap-3">
          <Settings className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm font-medium">Display Settings</span>
        </button>
      </div>

      {/* Safe area bottom padding */}
      <div className="h-8 safe-area-bottom" />
    </div>
  );
}
