import type { ExternalDisplayPlugin } from './ExternalDisplay';

/**
 * Web fallback implementation - simulates external display for testing
 */
export class ExternalDisplayWeb implements ExternalDisplayPlugin {
  private listeners: Map<string, Set<Function>> = new Map();

  async isConnected(): Promise<{ connected: boolean }> {
    // Check if running in a multi-screen environment (Web API)
    if ('getScreenDetails' in window) {
      try {
        // @ts-ignore - experimental API
        const screens = await window.getScreenDetails();
        return { connected: screens.screens.length > 1 };
      } catch {
        // Permission denied or API not available
        return { connected: false };
      }
    }
    // Fallback: assume no external display in web context
    return { connected: false };
  }

  async getDisplayInfo(): Promise<{ displays: Array<{ id: string; width: number; height: number; scale: number }> }> {
    // Return primary screen info as fallback
    return {
      displays: [{
        id: 'primary',
        width: window.screen.width,
        height: window.screen.height,
        scale: window.devicePixelRatio,
      }],
    };
  }

  async addListener(
    eventName: 'externalDisplayConnected' | 'externalDisplayDisconnected',
    listenerFunc: (info: { displayId: string; width: number; height: number }) => void
  ): Promise<{ remove: () => void }> {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName)?.add(listenerFunc);

    return {
      remove: () => {
        this.listeners.get(eventName)?.delete(listenerFunc);
      },
    };
  }
}
