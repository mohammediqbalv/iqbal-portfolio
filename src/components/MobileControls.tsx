import type { MutableRefObject } from 'react';

interface MobileControlsProps {
  keysRef: MutableRefObject<Set<string>>;
  onInteract: () => void;
  visible: boolean;
}

function bindHold(
  keysRef: MutableRefObject<Set<string>>,
  key: string,
) {
  return {
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      keysRef.current.add(key);
      e.currentTarget.classList.add('is-active');
    },
    onPointerUp: (e: React.PointerEvent) => {
      keysRef.current.delete(key);
      e.currentTarget.classList.remove('is-active');
    },
    onPointerCancel: (e: React.PointerEvent) => {
      keysRef.current.delete(key);
      e.currentTarget.classList.remove('is-active');
    },
  };
}

export function MobileControls({
  keysRef,
  onInteract,
  visible,
}: MobileControlsProps) {
  if (!visible) return null;

  return (
    <div className="mobile-controls" aria-label="Touch controls">
      <div className="dpad">
        <button type="button" className="up" aria-label="Move up" {...bindHold(keysRef, 'ArrowUp')}>
          ▲
        </button>
        <button type="button" className="left" aria-label="Move left" {...bindHold(keysRef, 'ArrowLeft')}>
          ◀
        </button>
        <button type="button" className="down" aria-label="Move down" {...bindHold(keysRef, 'ArrowDown')}>
          ▼
        </button>
        <button type="button" className="right" aria-label="Move right" {...bindHold(keysRef, 'ArrowRight')}>
          ▶
        </button>
      </div>
      <button
        type="button"
        className="mobile-interact"
        aria-label="Interact"
        onPointerDown={(e) => {
          e.preventDefault();
          onInteract();
        }}
      >
        E
      </button>
    </div>
  );
}
