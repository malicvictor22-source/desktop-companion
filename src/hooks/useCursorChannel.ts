import { useEffect, useCallback, useRef, useState } from 'react';

export interface CursorState {
  x: number;
  y: number;
  clicking: boolean;
}

interface CursorMessage {
  type: 'move' | 'click' | 'scroll';
  deltaX?: number;
  deltaY?: number;
  clicking?: boolean;
}

const CHANNEL_NAME = 'desktopOS-cursor';

function clamp(v: number, max: number) {
  return Math.max(0, Math.min(max - 1, v));
}

function dispatchMouse(type: string, x: number, y: number, target?: Element | null) {
  const el = target ?? document.elementFromPoint(x, y);
  if (!el) return null;
  el.dispatchEvent(
    new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: type === 'mouseup' || type === 'click' ? 0 : 1, view: window })
  );
  return el;
}

/**
 * Sender side (phone trackpad) posts deltas; receiver side (external display)
 * moves a virtual cursor and replays real mouse events on the page so windows,
 * buttons and drags all work.
 */
export function useCursorChannel(options: { receive?: boolean } = {}) {
  const { receive = false } = options;
  const channelRef = useRef<BroadcastChannel | null>(null);
  const posRef = useRef<CursorState>({ x: 200, y: 200, clicking: false });
  const downTargetRef = useRef<Element | null>(null);
  const frameRef = useRef<number | null>(null);
  const [cursorPosition, setCursorPosition] = useState<CursorState>(posRef.current);
  const [isReceiver, setIsReceiver] = useState(false);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current = channel;

    if (receive) {
      const flush = () => {
        frameRef.current = null;
        setCursorPosition({ ...posRef.current });
      };
      const schedule = () => {
        if (frameRef.current == null) frameRef.current = requestAnimationFrame(flush);
      };

      channel.onmessage = (event: MessageEvent<CursorMessage>) => {
        const data = event.data;
        const p = posRef.current;
        setIsReceiver(true);

        if (data.type === 'move') {
          p.x = clamp(p.x + (data.deltaX || 0), window.innerWidth);
          p.y = clamp(p.y + (data.deltaY || 0), window.innerHeight);
          if (p.clicking) {
            document.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: p.x, clientY: p.y, buttons: 1 }));
          } else {
            dispatchMouse('mousemove', p.x, p.y);
          }
          schedule();
        } else if (data.type === 'click') {
          const down = !!data.clicking;
          if (down && !p.clicking) {
            downTargetRef.current = dispatchMouse('mousedown', p.x, p.y);
          } else if (!down && p.clicking) {
            const upEl = dispatchMouse('mouseup', p.x, p.y);
            document.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, clientX: p.x, clientY: p.y }));
            if (upEl && upEl === downTargetRef.current) {
              (upEl as HTMLElement).click?.();
              if (upEl instanceof HTMLElement && upEl.matches('input, textarea, [contenteditable]')) upEl.focus();
            }
            downTargetRef.current = null;
          }
          p.clicking = down;
          schedule();
        } else if (data.type === 'scroll') {
          let el = document.elementFromPoint(p.x, p.y) as HTMLElement | null;
          while (el && el !== document.body) {
            const s = getComputedStyle(el);
            if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth)) break;
            el = el.parentElement;
          }
          (el ?? document.scrollingElement)?.scrollBy({ left: data.deltaX || 0, top: data.deltaY || 0 });
        }
      };
    }

    return () => {
      channel.close();
      if (frameRef.current != null) cancelAnimationFrame(frameRef.current);
    };
  }, [receive]);

  const sendMovement = useCallback((deltaX: number, deltaY: number) => {
    channelRef.current?.postMessage({ type: 'move', deltaX, deltaY });
  }, []);
  const sendClick = useCallback((clicking: boolean) => {
    channelRef.current?.postMessage({ type: 'click', clicking });
  }, []);
  const sendScroll = useCallback((deltaX: number, deltaY: number) => {
    channelRef.current?.postMessage({ type: 'scroll', deltaX, deltaY });
  }, []);

  return { cursorPosition, isReceiver, sendMovement, sendClick, sendScroll };
}
