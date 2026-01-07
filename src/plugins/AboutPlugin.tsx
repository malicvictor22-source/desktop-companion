import { Info, Cpu, HardDrive, Monitor } from 'lucide-react';
import { DesktopPlugin } from '@/types/desktop';

function AboutApp() {
  const specs = [
    { icon: <Cpu className="w-5 h-5" />, label: 'Processor', value: 'Web Engine v8' },
    { icon: <HardDrive className="w-5 h-5" />, label: 'Storage', value: 'LocalStorage' },
    { icon: <Monitor className="w-5 h-5" />, label: 'Display', value: `${window.innerWidth} × ${window.innerHeight}` },
  ];

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center">
      <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-6 ring-1 ring-primary/20">
        <div className="text-5xl">🖥️</div>
      </div>
      
      <h1 className="text-2xl font-bold mb-1">DesktopOS</h1>
      <p className="text-muted-foreground text-sm mb-6">Version 1.0.0</p>
      
      <div className="w-full max-w-xs space-y-3">
        {specs.map((spec, i) => (
          <div 
            key={i}
            className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50"
          >
            <div className="text-muted-foreground">{spec.icon}</div>
            <div className="flex-1 text-left">
              <p className="text-xs text-muted-foreground">{spec.label}</p>
              <p className="text-sm font-medium">{spec.value}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground mt-8">
        Built with React & TypeScript
      </p>
    </div>
  );
}

export const aboutPlugin: DesktopPlugin = {
  id: 'com.desktop.about',
  displayName: 'About',
  icon: <Info className="w-6 h-6 text-blue-400" />,
  defaultSize: { width: 380, height: 480 },
  component: AboutApp,
};
