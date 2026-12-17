import { useEffect, useRef, useState } from 'react';
import { useIsCoarsePointer } from '../hooks/useMedia';

export function CustomCursor() {
  const coarse = useIsCoarsePointer();
  const elRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'default' | 'hover' | 'interact'>('default');

  useEffect(() => {
    if (coarse) {
      document.body.classList.remove('has-custom-cursor');
      return;
    }
    document.body.classList.add('has-custom-cursor');

    const el = elRef.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      el.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
      const target = e.target as HTMLElement | null;
      const interactive = target?.closest(
        'a, button, [data-interactive], [role="button"]',
      );
      if (interactive?.getAttribute('data-interactive') === 'folder') {
        setMode('interact');
      } else if (interactive) {
        setMode('hover');
      } else {
        setMode('default');
      }
    };

    window.addEventListener('mousemove', onMove);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.body.classList.remove('has-custom-cursor');
    };
  }, [coarse]);

  if (coarse) return null;

  return (
    <div
      ref={elRef}
      className={`custom-cursor ${mode === 'hover' ? 'is-hover' : ''} ${mode === 'interact' ? 'is-interact' : ''}`}
      aria-hidden="true"
    >
      <div className="dot" />
    </div>
  );
}
