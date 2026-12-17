import { useEffect, useState } from 'react';
import { getStorageItem, setStorageItem } from '../utils/storage';

interface InstructionsProps {
  visible: boolean;
}

export function Instructions({ visible }: InstructionsProps) {
  const [show, setShow] = useState(() => !getStorageItem('seen-instructions', false));

  useEffect(() => {
    if (!visible || !show) return;
    const hideAt = window.setTimeout(() => {
      setShow(false);
      setStorageItem('seen-instructions', true);
    }, 4500);
    return () => window.clearTimeout(hideAt);
  }, [visible, show]);

  if (!visible) return null;

  return (
    <div className="instructions persistent" role="note">
      <span>WASD OR ARROW KEYS TO MOVE</span>
    </div>
  );
}
