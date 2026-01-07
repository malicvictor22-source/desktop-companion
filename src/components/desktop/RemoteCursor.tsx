import { useCursorChannel } from '@/hooks/useCursorChannel';
import { cn } from '@/lib/utils';

export function RemoteCursor() {
  const { cursorPosition, isReceiver } = useCursorChannel();

  // Only show cursor on receiver (external display)
  if (!isReceiver) return null;

  return (
    <div
      className="fixed pointer-events-none z-[9999] transition-transform duration-[16ms] ease-out"
      style={{
        transform: `translate(${cursorPosition.x}px, ${cursorPosition.y}px)`,
      }}
    >
      {/* Cursor pointer */}
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        className={cn(
          "drop-shadow-lg transition-transform duration-75",
          cursorPosition.clicking && "scale-90"
        )}
      >
        <path
          d="M4 4L12 20L14 14L20 12L4 4Z"
          fill="white"
          stroke="black"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      
      {/* Click feedback */}
      {cursorPosition.clicking && (
        <div className="absolute top-0 left-0 w-6 h-6 rounded-full bg-primary/30 animate-ping" />
      )}
    </div>
  );
}
