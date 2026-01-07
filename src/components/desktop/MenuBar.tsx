import { useState, useEffect } from 'react';
import { Apple, Wifi, Battery, Search } from 'lucide-react';

export function MenuBar() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="fixed top-0 left-0 right-0 h-7 glass-panel z-[1000] flex items-center justify-between px-4 select-none">
      <div className="flex items-center gap-5">
        <Apple className="w-4 h-4 text-foreground/90" />
        <span className="text-xs font-semibold text-foreground/90">Finder</span>
        <span className="text-xs text-foreground/70">File</span>
        <span className="text-xs text-foreground/70">Edit</span>
        <span className="text-xs text-foreground/70">View</span>
        <span className="text-xs text-foreground/70">Go</span>
        <span className="text-xs text-foreground/70">Window</span>
        <span className="text-xs text-foreground/70">Help</span>
      </div>
      
      <div className="flex items-center gap-4">
        <Battery className="w-4 h-4 text-foreground/70" />
        <Wifi className="w-4 h-4 text-foreground/70" />
        <Search className="w-4 h-4 text-foreground/70" />
        <span className="text-xs text-foreground/90">
          {formatDate(time)} {formatTime(time)}
        </span>
      </div>
    </div>
  );
}
