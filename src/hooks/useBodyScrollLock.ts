import { useEffect } from 'react';

let activeLocks = 0;

/**
 * Prevents background page scrolling and wheel scroll-chaining whenever a modal or overlay is open.
 */
export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;

    const root = document.documentElement;
    const body = document.body;

    if (activeLocks === 0) {
      const scrollbarWidth = Math.max(0, window.innerWidth - root.clientWidth);
      root.classList.add('modal-scroll-locked');
      body.classList.add('modal-scroll-locked');
      if (scrollbarWidth > 0) {
        body.style.paddingRight = `${scrollbarWidth}px`;
      }
    }
    activeLocks += 1;

    return () => {
      activeLocks = Math.max(0, activeLocks - 1);
      if (activeLocks === 0) {
        root.classList.remove('modal-scroll-locked');
        body.classList.remove('modal-scroll-locked');
        body.style.paddingRight = '';
      }
    };
  }, [locked]);
}
