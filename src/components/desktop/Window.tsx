import { useRef, useState, useCallback, useEffect } from 'react';
import { useDesktop } from '@/contexts/DesktopContext';
import { DesktopWindow } from '@/types/desktop';
import { cn } from '@/lib/utils';

interface WindowProps {
  window: DesktopWindow;
}

export function Window({ window }: WindowProps) {
  const { closeWindow, focusWindow, moveWindow, resizeWindow, minimizeWindow, toggleMaximize, getPlugin } = useDesktop();
  const windowRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [initialSize, setInitialSize] = useState({ width: 0, height: 0 });
  const [initialPos, setInitialPos] = useState({ x: 0, y: 0 });

  const plugin = getPlugin(window.pluginId);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.window-controls')) return;
    
    e.preventDefault();
    focusWindow(window.id);
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - window.frame.x,
      y: e.clientY - window.frame.y,
    });
  }, [window.id, window.frame.x, window.frame.y, focusWindow]);

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    focusWindow(window.id);
    setIsResizing(true);
    setInitialSize({ width: window.frame.width, height: window.frame.height });
    setInitialPos({ x: e.clientX, y: e.clientY });
  }, [window.id, window.frame.width, window.frame.height, focusWindow]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        moveWindow(window.id, {
          x: Math.max(0, e.clientX - dragOffset.x),
          y: Math.max(28, e.clientY - dragOffset.y), // Below menu bar
        });
      }
      if (isResizing) {
        const deltaX = e.clientX - initialPos.x;
        const deltaY = e.clientY - initialPos.y;
        resizeWindow(window.id, {
          width: initialSize.width + deltaX,
          height: initialSize.height + deltaY,
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, window.id, dragOffset, initialPos, initialSize, moveWindow, resizeWindow]);

  if (window.isMinimized || !plugin) return null;

  const PluginComponent = plugin.component;

  return (
    <div
      ref={windowRef}
      className={cn(
        "absolute flex flex-col rounded-xl overflow-hidden window-shadow transition-shadow",
        "bg-[hsl(var(--window-bg))] border border-[hsl(var(--window-border))]",
        window.isFocused && "ring-1 ring-primary/20"
      )}
      style={{
        left: window.frame.x,
        top: window.frame.y,
        width: window.frame.width,
        height: window.frame.height,
        zIndex: window.zIndex,
      }}
      onMouseDown={() => focusWindow(window.id)}
    >
      {/* Title Bar */}
      <div
        className="h-9 flex items-center px-3 gap-3 bg-[hsl(var(--window-header))] cursor-grab active:cursor-grabbing select-none shrink-0"
        onMouseDown={handleMouseDown}
        onDoubleClick={(e) => { if (!(e.target as HTMLElement).closest('.window-controls')) toggleMaximize(window.id); }}
      >
        {/* Traffic Lights */}
        <div className="window-controls flex items-center gap-2">
          <button
            aria-label="Close"
            onClick={() => closeWindow(window.id)}
            className="traffic-light bg-[hsl(var(--traffic-close))] hover:brightness-110"
          />
          <button
            aria-label="Minimize"
            onClick={() => minimizeWindow(window.id)}
            className="traffic-light bg-[hsl(var(--traffic-minimize))] hover:brightness-110"
          />
          <button
            aria-label="Maximize"
            onClick={() => toggleMaximize(window.id)}
            className="traffic-light bg-[hsl(var(--traffic-maximize))] hover:brightness-110"
          />
        </div>
        
        {/* Title */}
        <div className="flex-1 text-center">
          <span className="text-xs font-medium text-muted-foreground">
            {window.title}
          </span>
        </div>
        
        {/* Spacer for symmetry */}
        <div className="w-14" />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto bg-background">
        <PluginComponent />
      </div>

      {/* Resize Handle */}
      <div
        className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
        onMouseDown={handleResizeStart}
      >
        <svg
          className="absolute bottom-1 right-1 w-2 h-2 text-muted-foreground/30"
          viewBox="0 0 8 8"
        >
          <path
            fill="currentColor"
            d="M6.5,8 L8,6.5 L8,8 L6.5,8 Z M3.5,8 L8,3.5 L8,5 L5,8 L3.5,8 Z M0.5,8 L8,0.5 L8,2 L2,8 L0.5,8 Z"
          />
        </svg>
      </div>
    </div>
  );
}
