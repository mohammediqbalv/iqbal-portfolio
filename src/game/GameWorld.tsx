import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import type { Direction, FolderId, PlayerAnimState, Vec2 } from '../types';
import { clamp, distance, normalize } from '../utils/math';
import { playJump } from '../utils/audio';
import { Folder } from './Folder';
import { Player } from './Player';
import { FluidName } from './FluidName';
import { Environment } from './Environment';
import { EasterEgg } from './EasterEgg';

const FOLDERS: {
  id: FolderId;
  label: string;
  color: string;
  accent: string;
  relX: number;
  relY: number;
}[] = [
  {
    id: 'about',
    label: 'ABOUT',
    color: '#d4b45a',
    accent: '#f5edd4',
    relX: 0.22,
    relY: 0.7,
  },
  {
    id: 'work',
    label: 'WORK',
    color: '#6b9bd1',
    accent: '#d7e6f5',
    relX: 0.5,
    relY: 0.7,
  },
  {
    id: 'contact',
    label: 'CONTACT',
    color: '#6fad7a',
    accent: '#d9eedc',
    relX: 0.78,
    relY: 0.7,
  },
];

const INTERACT_RADIUS = 78;
const PLAYER_HALF = 24;
const MOVE_SPEED = 160;
const EASTER_REL = { x: 0.92, y: 0.88 };

interface GameWorldProps {
  active: boolean;
  reducedMotion?: boolean;
  onOpenSection: (id: FolderId) => void;
  onNearFolderChange?: (id: FolderId | null) => void;
  playSound: (kind: 'step' | 'interact' | 'transition' | 'ui') => void;
  externalKeysRef: MutableRefObject<Set<string>>;
  /** Increment to request interact (mobile E button). */
  interactNonce?: number;
  /** Increment to trigger jump (clicking top-left name badge). */
  jumpNonce?: number;
}

function keysToDir(keys: Set<string>): Vec2 {
  let x = 0;
  let y = 0;
  if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A')) x -= 1;
  if (keys.has('ArrowRight') || keys.has('d') || keys.has('D')) x += 1;
  if (keys.has('ArrowUp') || keys.has('w') || keys.has('W')) y -= 1;
  if (keys.has('ArrowDown') || keys.has('s') || keys.has('S')) y += 1;
  return normalize(x, y);
}

function dirFromVec(v: Vec2, fallback: Direction): Direction {
  if (v.x === 0 && v.y === 0) return fallback;
  if (Math.abs(v.x) > Math.abs(v.y)) return v.x > 0 ? 'right' : 'left';
  return v.y > 0 ? 'down' : 'up';
}

function animFrom(dir: Direction, moving: boolean): PlayerAnimState {
  const d = dir.toUpperCase() as 'DOWN' | 'UP' | 'LEFT' | 'RIGHT';
  return (moving ? `WALK_${d}` : `IDLE_${d}`) as PlayerAnimState;
}

export function GameWorld({
  active,
  reducedMotion,
  onOpenSection,
  onNearFolderChange,
  playSound,
  externalKeysRef,
  interactNonce = 0,
  jumpNonce = 0,
}: GameWorldProps) {
  const playfieldRef = useRef<HTMLDivElement>(null);
  const playerElRef = useRef<HTMLDivElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const posRef = useRef<Vec2>({ x: 0, y: 0 });
  const dirRef = useRef<Direction>('down');
  const walkFrameRef = useRef(0);
  const walkTimerRef = useRef(0);
  const nearRef = useRef<FolderId | null>(null);
  const sizeRef = useRef({ w: 800, h: 400 });
  const openingRef = useRef(false);
  const lastProcessedNonce = useRef(0);
  const lastProcessedJumpNonce = useRef(0);
  const isJumpingRef = useRef(false);
  const jumpTimeoutRef = useRef<number | undefined>(undefined);

  const [folderPositions, setFolderPositions] = useState<
    Record<FolderId, Vec2>
  >({
    about: { x: 0, y: 0 },
    work: { x: 0, y: 0 },
    contact: { x: 0, y: 0 },
  });
  const [easterPos, setEasterPos] = useState<Vec2>({ x: 0, y: 0 });
  const [nearFolder, setNearFolder] = useState<FolderId | null>(null);
  const [openingFolder, setOpeningFolder] = useState<FolderId | null>(null);
  const [animState, setAnimState] = useState<PlayerAnimState>('IDLE_DOWN');
  const [moving, setMoving] = useState(false);
  const [isJumping, setIsJumping] = useState(false);
  const [walkFrame, setWalkFrame] = useState(0);
  const [playerPos, setPlayerPos] = useState<Vec2>({ x: 0, y: 0 });
  const [easterFound, setEasterFound] = useState(false);
  const [layoutReady, setLayoutReady] = useState(false);

  const triggerJump = useCallback(() => {
    if (!active || isJumpingRef.current) return;
    isJumpingRef.current = true;
    setIsJumping(true);
    playJump();

    if (playerElRef.current) {
      playerElRef.current.classList.remove('is-jumping');
      void playerElRef.current.offsetWidth;
      playerElRef.current.classList.add('is-jumping');
    }

    clearTimeout(jumpTimeoutRef.current);
    jumpTimeoutRef.current = window.setTimeout(() => {
      isJumpingRef.current = false;
      setIsJumping(false);
      if (playerElRef.current) {
        playerElRef.current.classList.remove('is-jumping');
      }
    }, 300);
  }, [active]);

  const layout = useCallback(() => {
    const el = playfieldRef.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    sizeRef.current = { w: width, h: height };

    const nextFolders = {} as Record<FolderId, Vec2>;
    FOLDERS.forEach((f) => {
      nextFolders[f.id] = { x: width * f.relX, y: height * f.relY };
    });
    setFolderPositions(nextFolders);
    setEasterPos({ x: width * EASTER_REL.x, y: height * EASTER_REL.y });

    const start = { x: width * 0.5, y: 220 };

    posRef.current = start;
    setPlayerPos(start);
    setLayoutReady(true);
  }, []);

  useEffect(() => {
    layout();
    const ro = new ResizeObserver(layout);
    if (playfieldRef.current) ro.observe(playfieldRef.current);
    window.addEventListener('resize', layout);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', layout);
    };
  }, [layout]);

  const openFolder = useCallback(
    (id: FolderId) => {
      if (openingRef.current) return;
      openingRef.current = true;
      setOpeningFolder(id);
      playSound('interact');
      window.setTimeout(() => {
        playSound('transition');
        onOpenSection(id);
        openingRef.current = false;
        setOpeningFolder(null);
      }, reducedMotion ? 80 : 320);
    },
    [onOpenSection, playSound, reducedMotion],
  );

  // Keyboard
  useEffect(() => {
    if (!active) return;

    const down = (e: KeyboardEvent) => {
      const k = e.key;
      if (
        [
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
          ' ',
          'w',
          'a',
          's',
          'd',
          'W',
          'A',
          'S',
          'D',
        ].includes(k)
      ) {
        e.preventDefault();
      }
      keysRef.current.add(k);

      if (k === ' ' || k === 'Spacebar') {
        triggerJump();
      }

      if ((k === 'e' || k === 'E') && nearRef.current && !openingRef.current) {
        openFolder(nearRef.current);
      }
    };

    const up = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key);
    };

    const blur = () => keysRef.current.clear();

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
      clearTimeout(jumpTimeoutRef.current);
    };
  }, [active, openFolder, triggerJump]);

  useEffect(() => {
    if (!interactNonce || interactNonce <= lastProcessedNonce.current || !active) return;
    lastProcessedNonce.current = interactNonce;
    if (nearRef.current) openFolder(nearRef.current);
  }, [interactNonce, active, openFolder]);

  useEffect(() => {
    if (!jumpNonce || jumpNonce <= lastProcessedJumpNonce.current || !active) return;
    lastProcessedJumpNonce.current = jumpNonce;
    triggerJump();
  }, [jumpNonce, active, triggerJump]);

  // RAF movement loop — mutate DOM, batch React updates sparingly
  useEffect(() => {
    if (!active || !layoutReady) return;

    let raf = 0;
    let last = performance.now();
    let reactSync = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const merged = new Set([...keysRef.current, ...externalKeysRef.current]);
      const vel = keysToDir(merged);
      const isMoving = vel.x !== 0 || vel.y !== 0;
      const { w, h } = sizeRef.current;

      if (isMoving) {
        posRef.current = {
          x: clamp(
            posRef.current.x + vel.x * MOVE_SPEED * dt,
            PLAYER_HALF,
            w - PLAYER_HALF,
          ),
          y: clamp(
            posRef.current.y + vel.y * MOVE_SPEED * dt,
            PLAYER_HALF,
            h - PLAYER_HALF,
          ),
        };
        dirRef.current = dirFromVec(vel, dirRef.current);
        playSound('step');

        if (walkFrameRef.current === 0) {
          walkFrameRef.current = 1;
          walkTimerRef.current = 0;
        } else {
          walkTimerRef.current += dt;
          if (walkTimerRef.current > 0.15) {
            walkTimerRef.current = 0;
            walkFrameRef.current = walkFrameRef.current === 1 ? 2 : 1;
          }
        }
      } else {
        walkFrameRef.current = 0;
        walkTimerRef.current = 0;
      }

      // Direct DOM write for position (avoid React 60fps)
      const node = playerElRef.current;
      if (node) {
        node.style.left = `${posRef.current.x}px`;
        node.style.top = `${posRef.current.y}px`;
        node.classList.toggle('is-moving', isMoving);
      }

      // Proximity
      let closest: FolderId | null = null;
      let closestDist = Infinity;
      (Object.keys(folderPositions) as FolderId[]).forEach((id) => {
        const p = folderPositions[id];
        const d = distance(posRef.current, p);
        if (d < INTERACT_RADIUS && d < closestDist) {
          closest = id;
          closestDist = d;
        }
      });

      if (closest !== nearRef.current) {
        if (closest !== null) {
          playSound('ui');
        }
        nearRef.current = closest;
        setNearFolder(closest);
        onNearFolderChange?.(closest);
      }

      // Easter egg
      const nearCat = distance(posRef.current, easterPos) < 40;
      if (nearCat !== easterFound) {
        setEasterFound(nearCat);
      }

      // Sync anim state ~12fps — also refresh pos so React style doesn't snap back
      reactSync += dt;
      if (reactSync > 0.08) {
        reactSync = 0;
        const nextAnim = animFrom(dirRef.current, isMoving);
        setAnimState((prev) => (prev === nextAnim ? prev : nextAnim));
        setMoving((prev) => (prev === isMoving ? prev : isMoving));
        setWalkFrame(walkFrameRef.current);
        setPlayerPos({ x: posRef.current.x, y: posRef.current.y });
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [
    active,
    layoutReady,
    folderPositions,
    easterPos,
    easterFound,
    playSound,
    externalKeysRef,
    onNearFolderChange,
  ]);

  // Position persistence removed as per request

  return (
    <div className="game-world" aria-label="Portfolio game world">
      <div className="world-stage">
        <FluidName reducedMotion={reducedMotion} />
        <div className="playfield" ref={playfieldRef} data-playfield>
          <Environment />
          <EasterEgg x={easterPos.x} y={easterPos.y} found={easterFound} />

          {FOLDERS.map((f) => (
            <Folder
              key={f.id}
              id={f.id}
              label={f.label}
              color={f.color}
              accent={f.accent}
              x={folderPositions[f.id].x}
              y={folderPositions[f.id].y}
              isNear={nearFolder === f.id}
              isOpen={openingFolder === f.id}
              showPrompt={nearFolder === f.id && active}
              onInteract={openFolder}
            />
          ))}

          {layoutReady && (
            <Player
              ref={playerElRef}
              x={playerPos.x}
              y={playerPos.y}
              animState={animState}
              moving={moving}
              walkFrame={walkFrame}
              jumping={isJumping}
            />
          )}
        </div>
      </div>
    </div>
  );
}
