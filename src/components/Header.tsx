import { site } from '../data/site';
import { SoundToggle } from './SoundToggle';

interface HeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSection: (id: 'about' | 'work' | 'contact') => void;
  onNameClick?: () => void;
}

export function Header({
  soundEnabled,
  onToggleSound,
  onOpenSection,
  onNameClick,
}: HeaderProps) {
  return (
    <header className="app-header">
      <div 
        className="brand-chip" 
        aria-label={site.name}
        onClick={onNameClick}
        role="button"
        tabIndex={0}
        title="Click or press Spacebar to jump!"
      >
        {site.name}
      </div>
      <nav className="fallback-nav" aria-label="Section navigation">
        <a
          href="#about"
          onClick={(e) => {
            e.preventDefault();
            onOpenSection('about');
          }}
        >
          ABOUT
        </a>
        <a
          href="#work"
          onClick={(e) => {
            e.preventDefault();
            onOpenSection('work');
          }}
        >
          WORK
        </a>
        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            onOpenSection('contact');
          }}
        >
          CONTACT
        </a>
      </nav>
      <SoundToggle enabled={soundEnabled} onToggle={onToggleSound} />
    </header>
  );
}
