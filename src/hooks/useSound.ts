import { useCallback, useEffect, useRef, useState } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { playTone, resumeAudio } from '../utils/audio';

export function useSound() {
  const [enabled, setEnabled] = useState(() =>
    getStorageItem<boolean>('sound-enabled', false),
  );
  const lastStep = useRef(0);

  useEffect(() => {
    setStorageItem('sound-enabled', enabled);
  }, [enabled]);

  const toggle = useCallback(async () => {
    const next = !enabled;
    if (next) await resumeAudio();
    setEnabled(next);
    playTone('ui', next);
  }, [enabled]);

  const play = useCallback(
    (kind: 'step' | 'interact' | 'transition' | 'ui') => {
      if (kind === 'step') {
        const now = performance.now();
        if (now - lastStep.current < 180) return;
        lastStep.current = now;
      }
      playTone(kind, enabled);
    },
    [enabled],
  );

  return { enabled, toggle, play };
}
