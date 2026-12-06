import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

interface ViewportLayoutContextValue {
  logicalWidth: number;
  logicalHeight: number;
  isRotatedPortrait: boolean;
  isCompactLandscape: boolean;
  forceLandscape: boolean;
  toggleLandscape: () => void;
  requestNativeLandscape: () => Promise<void>;
}

const ViewportLayoutContext = createContext<ViewportLayoutContextValue>({
  logicalWidth: 1024,
  logicalHeight: 640,
  isRotatedPortrait: false,
  isCompactLandscape: false,
  forceLandscape: true,
  toggleLandscape: () => {},
  requestNativeLandscape: async () => {},
});

export function useViewportLayout(): ViewportLayoutContextValue {
  return useContext(ViewportLayoutContext);
}

interface LandscapeShellProps {
  lockOverflow?: boolean;
  children: React.ReactNode;
}

export const LandscapeShell: React.FC<LandscapeShellProps> = ({ lockOverflow = false, children }) => {
  const [win, setWin] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 640,
  }));
  const [forceLandscape, setForceLandscape] = useState(true);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const update = () => {
      setWin({
        w: window.innerWidth,
        h: window.innerHeight,
      });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  const isPortraitViewport = win.h > win.w && win.w < 900;
  // Always enforce landscape during active kitchen gameplay; menus follow toggle (default true)
  const activeCssRotate = isPortraitViewport && (lockOverflow || forceLandscape);

  const logicalWidth = activeCssRotate ? win.h : win.w;
  const logicalHeight = activeCssRotate ? win.w : win.h;
  const isCompactLandscape = logicalHeight < 540;

  // Custom 1:1 touch-drag + inertia scrolling + wheel support when CSS-rotated 90deg
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !activeCssRotate || lockOverflow) return;

    let isDragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let startScrollTop = 0;
    let lastDelta = 0;
    let velocity = 0;
    let lastTime = 0;
    let rafId: number | null = null;

    const stopMomentum = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      stopMomentum();
      const t = e.touches[0];
      isDragging = true;
      moved = false;
      startX = t.clientX;
      startY = t.clientY;
      startScrollTop = el.scrollTop;
      lastDelta = 0;
      velocity = 0;
      lastTime = performance.now();
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;

      if (!moved && Math.hypot(dx, dy) < 7) return;
      moved = true;

      // Support natural swipe whether the user holds the phone sideways (+dx) or upright (-dy)
      const visualScrollDelta = Math.abs(dx) >= Math.abs(dy) ? dx : -dy;
      const now = performance.now();
      const dt = Math.max(8, now - lastTime);
      velocity = (visualScrollDelta - lastDelta) / dt;
      lastDelta = visualScrollDelta;
      lastTime = now;

      el.scrollTop = startScrollTop + visualScrollDelta;
      if (e.cancelable) e.preventDefault();
    };

    const onTouchEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      if (!moved) return;

      // Apply smooth deceleration momentum
      let currentVel = Math.max(-2.5, Math.min(2.5, velocity)) * 14;
      const step = () => {
        if (Math.abs(currentVel) < 0.35) {
          rafId = null;
          return;
        }
        el.scrollTop += currentVel;
        currentVel *= 0.92;
        rafId = requestAnimationFrame(step);
      };
      if (Math.abs(currentVel) >= 0.5) {
        rafId = requestAnimationFrame(step);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 0) {
        el.scrollTop += e.deltaY;
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      stopMomentum();
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
      el.removeEventListener('wheel', onWheel);
    };
  }, [activeCssRotate, lockOverflow]);

  const requestNativeLandscape = async () => {
    try {
      const docEl = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void>;
      };
      if (!document.fullscreenElement) {
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) {
          await docEl.webkitRequestFullscreen();
        }
      }
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (type: string) => Promise<void>;
      };
      if (orientation?.lock) {
        await orientation.lock('landscape');
      }
    } catch {
      // CSS landscape shell continues working seamlessly when browser restricts fullscreen/lock
    }
  };

  return (
    <ViewportLayoutContext.Provider
      value={{
        logicalWidth,
        logicalHeight,
        isRotatedPortrait: activeCssRotate,
        isCompactLandscape,
        forceLandscape,
        toggleLandscape: () => setForceLandscape((v) => !v),
        requestNativeLandscape,
      }}
    >
      <div
        ref={scrollRef}
        dir="rtl"
        style={
          activeCssRotate
            ? {
                position: 'fixed',
                top: '50%',
                left: '50%',
                width: `${win.h}px`,
                height: `${win.w}px`,
                transform: 'translate(-50%, -50%) rotate(90deg)',
                transformOrigin: 'center center',
                WebkitOverflowScrolling: 'touch',
              }
            : {
                position: 'relative',
                width: '100vw',
                height: '100dvh',
                WebkitOverflowScrolling: 'touch',
              }
        }
        className={`bg-[#1A120E] text-[#FAF5EE] ${
          lockOverflow ? 'overflow-hidden' : 'overflow-y-auto overflow-x-hidden'
        }`}
      >
        {children}
      </div>
    </ViewportLayoutContext.Provider>
  );
};
