import { useDesktop } from '@/contexts/DesktopContext';
import { MenuBar } from './MenuBar';
import { Dock } from './Dock';
import { Window } from './Window';
import { RemoteCursor } from './RemoteCursor';

export function Desktop() {
  const { windows } = useDesktop();

  return (
    <div className="fixed inset-0 overflow-hidden select-none">
      {/* Wallpaper */}
      <div 
        className="absolute inset-0 bg-gradient-to-br from-[#1a1b26] via-[#24283b] to-[#1a1b26]"
        style={{
          backgroundImage: `
            radial-gradient(ellipse at 20% 80%, rgba(79, 70, 229, 0.15) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 20%, rgba(56, 189, 248, 0.1) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, rgba(139, 92, 246, 0.05) 0%, transparent 70%)
          `,
        }}
      />
      
      {/* Menu Bar */}
      <MenuBar />
      
      {/* Windows */}
      <div className="absolute inset-0 pt-7 pb-20">
        {windows.map((window) => (
          <Window key={window.id} window={window} />
        ))}
      </div>
      
      {/* Dock */}
      <Dock />
      
      {/* Remote cursor from control panel */}
      <RemoteCursor />
    </div>
  );
}
