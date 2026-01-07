import { registerPlugin } from '@capacitor/core';

export interface ExternalDisplayPlugin {
  /**
   * Check if an external display is connected
   */
  isConnected(): Promise<{ connected: boolean }>;
  
  /**
   * Get info about connected external displays
   */
  getDisplayInfo(): Promise<{ 
    displays: Array<{
      id: string;
      width: number;
      height: number;
      scale: number;
    }>;
  }>;
  
  /**
   * Add a listener for display connection events
   */
  addListener(
    eventName: 'externalDisplayConnected' | 'externalDisplayDisconnected',
    listenerFunc: (info: { displayId: string; width: number; height: number }) => void
  ): Promise<{ remove: () => void }>;
}

const ExternalDisplay = registerPlugin<ExternalDisplayPlugin>('ExternalDisplay', {
  web: () => import('./ExternalDisplayWeb').then(m => new m.ExternalDisplayWeb()),
});

export { ExternalDisplay };
