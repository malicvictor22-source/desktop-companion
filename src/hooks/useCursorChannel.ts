import { useEffect, useCallback, useRef, useState } from 'react';

interface CursorState {
  x: number;
  y: number;
  clicking: boolean;
}

interface CursorMessage {
  type: 'move' | 'click' | 'scroll';
  deltaX?: number;
  deltaY?: number;
  absolute?: { x: number; y: number };
  clicking?: boolean;
}

const CHANNEL_NAME = 'desktopOS-cursor';

export function useCursorChannel() {
  const channelRef = useRef<BroadcastChannel | null>(null);
  const [cursorPosition, setCursorPosition] = useState<CursorState>({ x: 0, y: 0, clicking: false });
  const [isReceiver, setIsReceiver] = useState(false);

  useEffect(() => {
    // BroadcastChannel for same-origin communication between WebViews
    try {
      channelRef.current = new BroadcastChannel(CHANNEL_NAME);
      
      channelRef.current.onmessage = (event: MessageEvent<CursorMessage>) => {
        const data = event.data;
        setIsReceiver(true);
        
        if (data.type === 'move') {
          setCursorPosition(prev => ({
            ...prev,
            x: Math.max(0, Math.min(window.innerWidth, prev.x + (data.deltaX || 0))),
            y: Math.max(0, Math.min(window.innerHeight, prev.y + (data.deltaY || 0))),
          }));
        } else if (data.type === 'click') {
          setCursorPosition(prev => ({
            ...prev,
            clicking: data.clicking || false,
          }));
        }
      };
    } catch {
      // BroadcastChannel not supported - fallback to localStorage
      console.log('BroadcastChannel not supported, cursor sync disabled');
    }

    return () => {
      channelRef.current?.close();
    };
  }, []);

  const sendMovement = useCallback((deltaX: number, deltaY: number) => {
    channelRef.current?.postMessage({ type: 'move', deltaX, deltaY });
  }, []);

  const sendClick = useCallback((clicking: boolean) => {
    channelRef.current?.postMessage({ type: 'click', clicking });
  }, []);

  const sendScroll = useCallback((deltaX: number, deltaY: number) => {
    channelRef.current?.postMessage({ type: 'scroll', deltaX, deltaY });
  }, []);

  return {
    cursorPosition,
    isReceiver,
    sendMovement,
    sendClick,
    sendScroll,
  };
}
