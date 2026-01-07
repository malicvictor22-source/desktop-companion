import { useState, useEffect } from 'react';

interface InputDevices {
  hasKeyboard: boolean;
  hasMouse: boolean;
  hasTouch: boolean;
}

export function useInputDevices(): InputDevices {
  const [devices, setDevices] = useState<InputDevices>({
    hasKeyboard: false,
    hasMouse: false,
    hasTouch: 'ontouchstart' in window,
  });

  useEffect(() => {
    // Detect fine pointer (mouse/trackpad) via media query
    const pointerQuery = window.matchMedia('(pointer: fine)');
    const hoverQuery = window.matchMedia('(hover: hover)');
    
    const updateMouseStatus = () => {
      const hasFinePointer = pointerQuery.matches;
      const hasHover = hoverQuery.matches;
      setDevices(prev => ({
        ...prev,
        hasMouse: hasFinePointer || hasHover,
      }));
    };

    // Detect keyboard by listening for physical key events
    let keyboardTimeout: ReturnType<typeof setTimeout>;
    const handleKeyDown = (e: KeyboardEvent) => {
      // Filter out on-screen keyboard by checking for hardware keys
      const isHardwareKey = !e.repeat && (
        e.code.startsWith('Key') ||
        e.code.startsWith('Digit') ||
        e.code.startsWith('Arrow') ||
        e.code === 'Space' ||
        e.code === 'Enter' ||
        e.code === 'Tab' ||
        e.code === 'Escape'
      );
      
      if (isHardwareKey) {
        setDevices(prev => ({ ...prev, hasKeyboard: true }));
        clearTimeout(keyboardTimeout);
        // Reset after 30 seconds of no keyboard input
        keyboardTimeout = setTimeout(() => {
          setDevices(prev => ({ ...prev, hasKeyboard: false }));
        }, 30000);
      }
    };

    // Detect mouse via pointer events
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        setDevices(prev => ({ ...prev, hasMouse: true }));
      }
    };

    // Initial check
    updateMouseStatus();

    // Listen for changes
    pointerQuery.addEventListener('change', updateMouseStatus);
    hoverQuery.addEventListener('change', updateMouseStatus);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointermove', handlePointerMove);

    return () => {
      pointerQuery.removeEventListener('change', updateMouseStatus);
      hoverQuery.removeEventListener('change', updateMouseStatus);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointermove', handlePointerMove);
      clearTimeout(keyboardTimeout);
    };
  }, []);

  return devices;
}
