import { forwardRef } from 'react';
import type { PlayerAnimState } from '../types';

import idleDown from '../assets/character/idle-down.png';
import idleUp from '../assets/character/idle-up.png';
import idleLeft from '../assets/character/idle-left.png';
import idleRight from '../assets/character/idle-right.png';
import walkDown1 from '../assets/character/walk-down-1.png';
import walkDown2 from '../assets/character/walk-down-2.png';
import walkUp1 from '../assets/character/walk-up-1.png';
import walkUp2 from '../assets/character/walk-up-2.png';
import walkRight1 from '../assets/character/walk-right-1.png';
import walkRight2 from '../assets/character/walk-right-2.png';
import walkLeft1 from '../assets/character/walk-left-1.png';
import walkLeft2 from '../assets/character/walk-left-2.png';

const dirImages = {
  down: idleDown,
  up: idleUp,
  left: idleLeft,
  right: idleRight,
};

interface PlayerProps {
  animState: PlayerAnimState;
  walkFrame?: number;
  className?: string;
}

export function PlayerSprite({
  animState,
  walkFrame = 0,
  className = '',
}: PlayerProps) {
  const dir = (animState.split('_')[1]?.toLowerCase() || 'down') as 'down' | 'up' | 'left' | 'right';
  let src = dirImages[dir];
  
  // Test only down, up, and right direction walking frames
  if (walkFrame > 0) {
    if (dir === 'down') {
      src = walkFrame === 1 ? walkDown1 : walkDown2;
    } else if (dir === 'up') {
      src = walkFrame === 1 ? walkUp1 : walkUp2;
    } else if (dir === 'right') {
      src = walkFrame === 1 ? walkRight1 : walkRight2;
    } else if (dir === 'left') {
      src = walkFrame === 1 ? walkLeft1 : walkLeft2;
    }
  }

  return (
    <div className={`player-sprite-container ${className}`}>
      <div className="player-shadow" />
      <img
        src={src}
        alt={`Player facing ${dir}`}
        className="player-sprite-image"
        data-dir={dir}
      />
    </div>
  );
}

interface PlayerEntityProps {
  x: number;
  y: number;
  animState: PlayerAnimState;
  moving: boolean;
  walkFrame?: number;
  jumping?: boolean;
}

/** Position is owned by the RAF loop via ref — props x/y are initial only. */
export const Player = forwardRef<HTMLDivElement, PlayerEntityProps>(
  function Player({ x, y, animState, moving, walkFrame = 0, jumping = false }, ref) {
    return (
      <div
        ref={ref}
        className={`player ${moving ? 'is-moving' : ''} ${jumping ? 'is-jumping' : ''}`}
        style={{ left: x, top: y }}
        aria-hidden="true"
      >
        <div className="player-dust" />
        <PlayerSprite animState={animState} walkFrame={walkFrame} />
      </div>
    );
  },
);
