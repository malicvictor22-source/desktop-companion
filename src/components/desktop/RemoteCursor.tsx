import { useCursorChannel } from '@/hooks/useCursorChannel';
import { cn } from '@/lib/utils';

export function RemoteCursor() {
  const { cursorPosition, isReceiver } = useCursorChannel({ receive: true });

  // Only shown once the phone trackpad starts sending input
  if (!isReceiver) return null;

  return (
    <div
      className="fixed left-0 top-0 pointer-events-none z-[9999] will-change-transform"
      style={{ transform: `translate3d(${cursorPosition.x}px, ${cursorPosition.y}px, 0)` }}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" className={cn('drop-shadow-lg transition-transform duration-75 origin-top-left', cursorPosition.clicking && 'scale-90')}>
        <path d="M4 2L4 19L8.5 14.5L11.5 21L14 20L11 13.5L17 13.5Z" fill="white" stroke="black" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
      {cursorPosition.clicking && <div className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-primary/30 animate-ping" />}
    </div>
  );
}
