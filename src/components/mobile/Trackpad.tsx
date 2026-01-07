import { useRef, useCallback, useState } from 'react';
import { useCursorChannel } from '@/hooks/useCursorChannel';
import { cn } from '@/lib/utils';

interface TrackpadProps {
  sensitivity?: number;
  className?: string;
}

export function Trackpad({ sensitivity = 2, className }: TrackpadProps) {
  const { sendMovement, sendClick } = useCursorChannel();
  const lastTouchRef = useRef<{ x: number; y: number } | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [tapStart, setTapStart] = useState<number | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    const touch = e.touches[0];
    lastTouchRef.current = { x: touch.clientX, y: touch.clientY };
    setIsActive(true);
    setTapStart(Date.now());
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    if (!lastTouchRef.current) return;

    const touch = e.touches[0];
    const deltaX = (touch.clientX - lastTouchRef.current.x) * sensitivity;
    const deltaY = (touch.clientY - lastTouchRef.current.y) * sensitivity;

    sendMovement(deltaX, deltaY);
    lastTouchRef.current = { x: touch.clientX, y: touch.clientY };
    setTapStart(null); // Movement cancels tap
  }, [sendMovement, sensitivity]);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    e.preventDefault();
    setIsActive(false);
    lastTouchRef.current = null;

    // Detect tap (short touch without movement)
    if (tapStart && Date.now() - tapStart < 200) {
      sendClick(true);
      setTimeout(() => sendClick(false), 100);
    }
    setTapStart(null);
  }, [sendClick, tapStart]);

  // Handle two-finger tap for right-click (simplified)
  const handleTwoFingerTap = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      // Could implement right-click or scroll here
    }
  }, []);

  return (
    <div
      className={cn(
        "relative rounded-2xl bg-gradient-to-b from-secondary to-secondary/80 border border-border overflow-hidden touch-none select-none",
        isActive && "ring-2 ring-primary/30",
        className
      )}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      {/* Trackpad surface texture */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.02)_100%)]" />
      
      {/* Center indicator */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className={cn(
          "w-16 h-16 rounded-full border-2 border-dashed transition-all duration-150",
          isActive 
            ? "border-primary/40 bg-primary/5 scale-90" 
            : "border-border/50"
        )}>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className={cn(
              "w-2 h-2 rounded-full transition-colors",
              isActive ? "bg-primary" : "bg-muted-foreground/30"
            )} />
          </div>
        </div>
      </div>

      {/* Touch feedback ripple */}
      {isActive && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-24 h-24 rounded-full bg-primary/10 animate-ping" />
        </div>
      )}

      {/* Instructions */}
      <div className="absolute bottom-3 left-0 right-0 text-center pointer-events-none">
        <p className="text-xs text-muted-foreground/60">
          {isActive ? 'Moving cursor...' : 'Swipe to move • Tap to click'}
        </p>
      </div>
    </div>
  );
}
