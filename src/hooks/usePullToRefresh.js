import { useRef, useEffect, useState } from 'react';

const THRESHOLD = 72;

export function usePullToRefresh(onRefresh, enabled = true) {
  const [state, setState] = useState('idle'); // idle | pulling | ready | refreshing
  const [pullY,  setPullY]  = useState(0);
  const startY  = useRef(null);
  const current = useRef(0);

  useEffect(() => {
    if (!enabled) return;

    function onTouchStart(e) {
      if (window.scrollY === 0) startY.current = e.touches[0].clientY;
    }

    function onTouchMove(e) {
      if (startY.current === null) return;
      const delta = e.touches[0].clientY - startY.current;
      if (delta <= 0) return;
      current.current = delta;
      const clamped = Math.min(delta, THRESHOLD * 1.5);
      setPullY(clamped);
      setState(delta >= THRESHOLD ? 'ready' : 'pulling');
    }

    function onTouchEnd() {
      if (startY.current === null) return;
      if (current.current >= THRESHOLD) {
        setState('refreshing');
        setPullY(THRESHOLD * 0.6);
        onRefresh().finally(() => {
          setState('idle');
          setPullY(0);
        });
      } else {
        setState('idle');
        setPullY(0);
      }
      startY.current  = null;
      current.current = 0;
    }

    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove',  onTouchMove,  { passive: true });
    document.addEventListener('touchend',   onTouchEnd);
    return () => {
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove',  onTouchMove);
      document.removeEventListener('touchend',   onTouchEnd);
    };
  }, [onRefresh, enabled]);

  return { state, pullY };
}
