import { ReactNode } from 'react';

export interface DesktopWindow {
  id: string;
  title: string;
  frame: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  zIndex: number;
  isFocused: boolean;
  isMinimized: boolean;
  isMaximized?: boolean;
  restoreFrame?: { x: number; y: number; width: number; height: number };
  pluginId: string;
}

export interface DesktopPlugin {
  id: string;
  displayName: string;
  icon: ReactNode;
  defaultSize: { width: number; height: number };
  component: React.ComponentType;
}

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}
