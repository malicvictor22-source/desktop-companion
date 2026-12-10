import { useRef, useCallback, useState } from 'react';
import { useCursorChannel } from '@/hooks/useCursorChannel';
import { cn } from '@/lib/utils';

interface TrackpadProps {
  sensitivity?: number;
  className?: string;
}

const TAP_MS = 200;
const TAP_MOVE_PX = 6;
const HOLD_MS = 450;

/**
 * One finger: move. Tap: click. Double-tap-and-hold or long-press then move: drag.
 * Two fingers: scroll.
 */
export function Trackpad({ sensitivity = 2, className }: TrackpadProps) {
  const { sendMovement, sendClick, sendScroll } = useCursorChannel();
  const last = useRef<{ x: number; y: number } | null>(null);
  const start = useRef({ t: 0, moved: 0, fingers: 0 });
  const dragging = useRef(false);
  const holdTimer = useRef<ReturnType<typeof setTimeout>>();
  const [isActive, setIsActive] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const center = (t: React.TouchList) => {
    let x = 0, y = 0;
    for (let i = 0; i < t.length; i++) { x += t[i].clientX; y += t[i].clientY; }
    return { x: x / t.length, y: y / t.length };
  };

  const onStart = useCallback((e: React.TouchEvent) => {
    last.current = center(e.touches);
    start.current = { t: Date.now(), moved: 0, fingers: e.touches.length };
    setIsActive(true);
    clearTimeout(holdTimer.current);
    if (e.touches.length === 1) {
      holdTimer.current = setTimeout(() => {
        if (start.current.moved < TAP_MOVE_PX) {
          dragging.current = true;
          setIsDragging(true);
          sendClick(true);
          navigator.vibrate?.(10);
        }
      }, HOLD_MS);
    }
  }, [sendClick]);

  const onMove = useCallback((e: React.TouchEvent) => {
    if (!last.current) return;
    const c = center(e.touches);
    const dx = c.x - last.current.x;
    const dy = c.y - last.current.y;
    start.current.moved += Math.abs(dx) + Math.abs(dy);
    start.current.fingers = Math.max(start.current.fingers, e.touches.length);
    if (start.current.moved >= TAP_MOVE_PX) clearTimeout(holdTimer.current);
    if (e.touches.length >= 2) sendScroll(-dx * 2, -dy * 2);
    else {
      // light acceleration for faster swipes
      const accel = 1 + Math.min(Math.hypot(dx, dy) / 20, 1.5);
      sendMovement(dx * sensitivity * accel, dy * sensitivity * accel);
    }
    last.current = c;
  }, [sendMovement, sendScroll, sensitivity]);

  const onEnd = useCallback((e: React.TouchEvent) => {
    if (e.touches.length > 0) { last.current = center(e.touches); return; }
    clearTimeout(holdTimer.current);
    setIsActive(false);
    last.current = null;
    if (dragging.current) {
      dragging.current = false;
      setIsDragging(false);
      sendClick(false);
      return;
    }
    const { t, moved, fingers } = start.current;
    if (fingers === 1 && Date.now() - t < TAP_MS && moved < TAP_MOVE_PX) {
      sendClick(true);
      setTimeout(() => sendClick(false), 40);
    }
  }, [sendClick]);

  return (
    <div
      className={cn(
        'relative rounded-2xl bg-gradient-to-b from-secondary to-secondary/80 border border-border overflow-hidden touch-none select-none',
        isActive && 'ring-2 ring-primary/30',
        className
      )}
      onTouchStart={onStart}
      onTouchMove={onMove}
      onTouchEnd={onEnd}
      onTouchCancel={onEnd}
    >
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className={cn('relative w-16 h-16 rounded-full border-2 border-dashed transition-all duration-150', isActive ? 'border-primary/40 bg-primary/5 scale-90' : 'border-border/50')}>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className={cn('w-2 h-2 rounded-full transition-colors', isActive ? 'bg-primary' : 'bg-muted-foreground/30')} />
          </div>
        </div>
      </div>
      <div className="absolute bottom-3 left-0 right-0 text-center pointer-events-none">
        <p className="text-xs text-muted-foreground/60">
          {isDragging ? 'Dragging…' : isActive ? 'Moving cursor…' : 'Swipe to move • Tap to click • Hold to drag • Two fingers to scroll'}
        </p>
      </div>
    </div>
  );
}
