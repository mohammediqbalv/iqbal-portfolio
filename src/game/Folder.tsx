import type { CSSProperties } from 'react';
import type { FolderId } from '../types';
import { InteractionPrompt } from '../components/InteractionPrompt';

import aboutImg from '../assets/folder icons/about.png';
import workImg from '../assets/folder icons/work.png';
import contactImg from '../assets/folder icons/contact.png';

const folderImages: Record<FolderId, string> = {
  about: aboutImg,
  work: workImg,
  contact: contactImg,
};

interface FolderProps {
  id: FolderId;
  label: string;
  color: string;
  accent: string;
  x: number;
  y: number;
  isNear: boolean;
  isOpen: boolean;
  showPrompt: boolean;
  onInteract: (id: FolderId) => void;
}

export function Folder({
  id,
  label,
  color,
  accent,
  x,
  y,
  isNear,
  isOpen,
  showPrompt,
  onInteract,
}: FolderProps) {
  return (
    <button
      type="button"
      className={`folder ${isNear ? 'is-near' : ''} ${isOpen ? 'is-open' : ''}`}
      style={
        {
          left: x,
          top: y,
          '--folder-color': color,
          '--folder-accent': accent,
        } as CSSProperties
      }
      onClick={() => onInteract(id)}
      aria-label={`Open ${label}`}
      data-interactive="folder"
    >
      <InteractionPrompt visible={showPrompt} />
      <div className="folder-icon" aria-hidden="true">
        <img 
          src={folderImages[id]} 
          alt="" 
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }} 
        />
      </div>
      <span className="folder-label">{label}</span>
    </button>
  );
}
