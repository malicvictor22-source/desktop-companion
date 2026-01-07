import { useEffect, useState } from 'react';
import { ExternalDisplay } from '@/plugins/capacitor/ExternalDisplay';

interface DisplayInfo {
  id: string;
  width: number;
  height: number;
  scale: number;
}

export function useExternalDisplay() {
  const [isConnected, setIsConnected] = useState(false);
  const [displays, setDisplays] = useState<DisplayInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const checkDisplays = async () => {
      try {
        const { connected } = await ExternalDisplay.isConnected();
        const { displays: displayList } = await ExternalDisplay.getDisplayInfo();
        
        if (mounted) {
          setIsConnected(connected);
          setDisplays(displayList);
          setIsLoading(false);
        }
      } catch (error) {
        // Native plugin not implemented - fail silently with defaults
        console.log('External display plugin not available, using defaults');
        if (mounted) {
          setIsConnected(false);
          setDisplays([]);
          setIsLoading(false);
        }
      }
    };

    checkDisplays();

    // Set up listeners
    const setupListeners = async () => {
      const connectedListener = await ExternalDisplay.addListener(
        'externalDisplayConnected',
        (info) => {
          if (mounted) {
            setIsConnected(true);
            setDisplays(prev => [...prev, { 
              id: info.displayId, 
              width: info.width, 
              height: info.height, 
              scale: 1 
            }]);
          }
        }
      );

      const disconnectedListener = await ExternalDisplay.addListener(
        'externalDisplayDisconnected',
        (info) => {
          if (mounted) {
            setDisplays(prev => prev.filter(d => d.id !== info.displayId));
            setIsConnected(false);
          }
        }
      );

      return () => {
        connectedListener.remove();
        disconnectedListener.remove();
      };
    };

    const cleanupPromise = setupListeners();

    return () => {
      mounted = false;
      cleanupPromise.then(cleanup => cleanup?.());
    };
  }, []);

  return {
    isConnected,
    displays,
    isLoading,
    primaryDisplay: displays[0] || null,
    externalDisplay: displays[1] || null,
  };
}
