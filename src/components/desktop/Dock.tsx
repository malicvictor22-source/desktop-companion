import { useDesktop } from '@/contexts/DesktopContext';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function Dock() {
  const { plugins, openWindow, windows, restoreWindow } = useDesktop();

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-[999]">
      <div className="glass-panel rounded-2xl p-2 flex items-end gap-1">
        {plugins.map((plugin) => {
          const hasOpenWindow = windows.some(w => w.pluginId === plugin.id && !w.isMinimized);
          
          return (
            <Tooltip key={plugin.id}>
              <TooltipTrigger asChild>
                <button
                  aria-label={plugin.displayName}
                  onClick={() => {
                    const minimized = windows.find(w => w.pluginId === plugin.id && w.isMinimized);
                    if (minimized && !hasOpenWindow) restoreWindow(minimized.id);
                    else openWindow(plugin.id);
                  }}
                  className="dock-item relative w-12 h-12 flex items-center justify-center rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
                >
                  <div className="text-2xl">
                    {plugin.icon}
                  </div>
                  {hasOpenWindow && (
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-foreground/60" />
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="glass-panel border-none">
                <p className="text-xs font-medium">{plugin.displayName}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
        
        {windows.some(w => w.isMinimized) && <div className="w-px h-10 bg-border mx-1" />}
        
        {/* Minimized windows */}
        {windows.filter(w => w.isMinimized).map((window) => {
          const plugin = plugins.find(p => p.id === window.pluginId);
          if (!plugin) return null;
          
          return (
            <Tooltip key={window.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => restoreWindow(window.id)}
                  aria-label={`Restore ${window.title}`}
                  className="dock-item w-12 h-12 flex items-center justify-center rounded-xl bg-secondary/30 opacity-60 hover:opacity-100 transition-opacity"
                >
                  <div className="text-xl">{plugin.icon}</div>
                </button>
              </TooltipTrigger>
              <TooltipContent side="top" className="glass-panel border-none">
                <p className="text-xs">{window.title}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </div>
  );
}
