export type Direction = 'down' | 'up' | 'left' | 'right';

export type PlayerAnimState =
  | 'IDLE_DOWN'
  | 'IDLE_UP'
  | 'IDLE_LEFT'
  | 'IDLE_RIGHT'
  | 'WALK_DOWN'
  | 'WALK_UP'
  | 'WALK_LEFT'
  | 'WALK_RIGHT';

export type SectionId = 'about' | 'work' | 'contact' | null;

export type FolderId = 'about' | 'work' | 'contact';

export interface Vec2 {
  x: number;
  y: number;
}

export interface FolderConfig {
  id: FolderId;
  label: string;
  color: string;
  accent: string;
}

export interface WorldBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export type AppPhase = 'loading' | 'ready' | 'playing' | 'section';
