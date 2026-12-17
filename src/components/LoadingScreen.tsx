import { useEffect, useState } from 'react';
import { PlayerSprite } from '../game/Player';

interface LoadingScreenProps {
  onComplete: () => void;
  reducedMotion?: boolean;
}

export function LoadingScreen({ onComplete, reducedMotion }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const duration = reducedMotion ? 400 : 1800 + Math.random() * 600;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Ease out cubic for a snappy finish
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setReady(true);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  useEffect(() => {
    if (!ready) return;

    const enter = () => {
      setExiting(true);
      window.setTimeout(onComplete, 420);
    };

    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      enter();
    };

    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', enter);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', enter);
    };
  }, [ready, onComplete]);

  return (
    <div
      className={`loading-screen ${exiting ? 'is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={ready ? 'Press any key to start' : `Loading ${progress}%`}
    >
      <div className="loading-inner">
        <h1 className="loading-title">LOADING</h1>
        <div className="loading-bar" aria-hidden="true">
          <div className="loading-bar-fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="loading-pct">{progress}%</p>
        <div className="loading-char">
          <PlayerSprite animState="IDLE_DOWN" />
        </div>
        <p className="loading-press">{ready ? 'PRESS ANY KEY' : '\u00A0'}</p>
      </div>
    </div>
  );
}
