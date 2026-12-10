import { createContext, useContext, useState, useCallback, useRef, useMemo, ReactNode } from 'react';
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
  restoreWindow: (windowId: string) => void;
  toggleMaximize: (windowId: string) => void;
  getPlugin: (pluginId: string) => DesktopPlugin | undefined;
}

const DesktopContext = createContext<DesktopContextType | null>(null);
const MENU_H = 28;
const DOCK_H = 80;

export function DesktopProvider({ children }: { children: ReactNode }) {
  const [windows, setWindows] = useState<DesktopWindow[]>([]);
  const [plugins, setPlugins] = useState<DesktopPlugin[]>([]);
  const zRef = useRef(1);
  const pluginsRef = useRef<DesktopPlugin[]>([]);
  pluginsRef.current = plugins;

  const registerPlugin = useCallback((plugin: DesktopPlugin) => {
    setPlugins(prev => (prev.some(p => p.id === plugin.id) ? prev : [...prev, plugin]));
  }, []);

  const getPlugin = useCallback((id: string) => pluginsRef.current.find(p => p.id === id), []);

  const openWindow = useCallback((pluginId: string) => {
    const plugin = pluginsRef.current.find(p => p.id === pluginId);
    if (!plugin) return;
    setWindows(prev => {
      const offset = (prev.filter(w => w.pluginId === pluginId).length % 8) * 30;
      const width = Math.min(plugin.defaultSize.width, window.innerWidth - 40);
      const height = Math.min(plugin.defaultSize.height, window.innerHeight - MENU_H - DOCK_H - 20);
      const newWindow: DesktopWindow = {
        id: uuidv4(),
        title: plugin.displayName,
        frame: { x: 100 + offset, y: 50 + offset, width, height },
        zIndex: zRef.current++,
        isFocused: true,
        isMinimized: false,
        pluginId,
      };
      return prev.map(w => ({ ...w, isFocused: false })).concat(newWindow);
    });
  }, []);

  const closeWindow = useCallback((id: string) => setWindows(prev => prev.filter(w => w.id !== id)), []);

  const focusWindow = useCallback((id: string) => {
    setWindows(prev => {
      const target = prev.find(w => w.id === id);
      if (!target || (target.isFocused && target.zIndex === zRef.current - 1)) return prev;
      const z = zRef.current++;
      return prev.map(w => ({ ...w, isFocused: w.id === id, zIndex: w.id === id ? z : w.zIndex }));
    });
  }, []);

  const moveWindow = useCallback((id: string, { x, y }: Position) => {
    setWindows(prev => prev.map(w => (w.id === id ? { ...w, isMaximized: false, frame: { ...w.frame, x, y } } : w)));
  }, []);

  const resizeWindow = useCallback((id: string, size: Size) => {
    setWindows(prev => prev.map(w =>
      w.id === id ? { ...w, isMaximized: false, frame: { ...w.frame, width: Math.max(300, size.width), height: Math.max(200, size.height) } } : w
    ));
  }, []);

  const minimizeWindow = useCallback((id: string) => {
    setWindows(prev => prev.map(w => (w.id === id ? { ...w, isMinimized: true, isFocused: false } : w)));
  }, []);

  const restoreWindow = useCallback((id: string) => {
    const z = zRef.current++;
    setWindows(prev => prev.map(w => (w.id === id ? { ...w, isMinimized: false, isFocused: true, zIndex: z } : { ...w, isFocused: false })));
  }, []);

  const toggleMaximize = useCallback((id: string) => {
    setWindows(prev => prev.map(w => {
      if (w.id !== id) return w;
      if (w.isMaximized && w.restoreFrame) return { ...w, isMaximized: false, frame: w.restoreFrame };
      return {
        ...w,
        isMaximized: true,
        restoreFrame: w.frame,
        frame: { x: 0, y: MENU_H, width: window.innerWidth, height: window.innerHeight - MENU_H - DOCK_H },
      };
    }));
  }, []);

  const value = useMemo(() => ({
    windows, plugins, registerPlugin, openWindow, closeWindow, focusWindow, moveWindow,
    resizeWindow, minimizeWindow, restoreWindow, toggleMaximize, getPlugin,
  }), [windows, plugins, registerPlugin, openWindow, closeWindow, focusWindow, moveWindow, resizeWindow, minimizeWindow, restoreWindow, toggleMaximize, getPlugin]);

  return <DesktopContext.Provider value={value}>{children}</DesktopContext.Provider>;
}

export function useDesktop() {
  const context = useContext(DesktopContext);
  if (!context) throw new Error('useDesktop must be used within DesktopProvider');
  return context;
}
