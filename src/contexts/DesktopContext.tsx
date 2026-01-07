import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { DesktopWindow, DesktopPlugin, Position, Size } from '@/types/desktop';
import { v4 as uuidv4 } from 'uuid';

interface DesktopContextType {
  windows: DesktopWindow[];
  plugins: DesktopPlugin[];
  registerPlugin: (plugin: DesktopPlugin) => void;
  openWindow: (pluginId: string) => void;
  closeWindow: (windowId: string) => void;
  focusWindow: (windowId: string) => void;
  moveWindow: (windowId: string, position: Position) => void;
  resizeWindow: (windowId: string, size: Size) => void;
  minimizeWindow: (windowId: string) => void;
  getPlugin: (pluginId: string) => DesktopPlugin | undefined;
}

const DesktopContext = createContext<DesktopContextType | null>(null);

export function DesktopProvider({ children }: { children: ReactNode }) {
  const [windows, setWindows] = useState<DesktopWindow[]>([]);
  const [plugins, setPlugins] = useState<DesktopPlugin[]>([]);
  const [nextZIndex, setNextZIndex] = useState(1);

  const registerPlugin = useCallback((plugin: DesktopPlugin) => {
    setPlugins(prev => {
      if (prev.some(p => p.id === plugin.id)) return prev;
      return [...prev, plugin];
    });
  }, []);

  const getPlugin = useCallback((pluginId: string) => {
    return plugins.find(p => p.id === pluginId);
  }, [plugins]);

  const openWindow = useCallback((pluginId: string) => {
    const plugin = plugins.find(p => p.id === pluginId);
    if (!plugin) return;

    const id = uuidv4();
    const offsetCount = windows.filter(w => w.pluginId === pluginId).length;
    const offset = offsetCount * 30;

    const newWindow: DesktopWindow = {
      id,
      title: plugin.displayName,
      frame: {
        x: 100 + offset,
        y: 80 + offset,
        width: plugin.defaultSize.width,
        height: plugin.defaultSize.height,
      },
      zIndex: nextZIndex,
      isFocused: true,
      isMinimized: false,
      pluginId,
    };

    setWindows(prev => prev.map(w => ({ ...w, isFocused: false })).concat(newWindow));
    setNextZIndex(prev => prev + 1);
  }, [plugins, windows, nextZIndex]);

  const closeWindow = useCallback((windowId: string) => {
    setWindows(prev => prev.filter(w => w.id !== windowId));
  }, []);

  const focusWindow = useCallback((windowId: string) => {
    setWindows(prev => prev.map(w => ({
      ...w,
      isFocused: w.id === windowId,
      zIndex: w.id === windowId ? nextZIndex : w.zIndex,
    })));
    setNextZIndex(prev => prev + 1);
  }, [nextZIndex]);

  const moveWindow = useCallback((windowId: string, position: Position) => {
    setWindows(prev => prev.map(w => 
      w.id === windowId 
        ? { ...w, frame: { ...w.frame, x: position.x, y: position.y } }
        : w
    ));
  }, []);

  const resizeWindow = useCallback((windowId: string, size: Size) => {
    setWindows(prev => prev.map(w =>
      w.id === windowId
        ? { ...w, frame: { ...w.frame, width: Math.max(300, size.width), height: Math.max(200, size.height) } }
        : w
    ));
  }, []);

  const minimizeWindow = useCallback((windowId: string) => {
    setWindows(prev => prev.map(w =>
      w.id === windowId ? { ...w, isMinimized: !w.isMinimized } : w
    ));
  }, []);

  return (
    <DesktopContext.Provider value={{
      windows,
      plugins,
      registerPlugin,
      openWindow,
      closeWindow,
      focusWindow,
      moveWindow,
      resizeWindow,
      minimizeWindow,
      getPlugin,
    }}>
      {children}
    </DesktopContext.Provider>
  );
}

export function useDesktop() {
  const context = useContext(DesktopContext);
  if (!context) {
    throw new Error('useDesktop must be used within DesktopProvider');
  }
  return context;
}
