import { useCallback, useEffect, useRef, useState } from 'react';
import { LoadingScreen } from './components/LoadingScreen';
import { Header } from './components/Header';
import { CustomCursor } from './components/CustomCursor';
import { Instructions } from './components/Instructions';
import { MobileControls } from './components/MobileControls';
import { GameWorld } from './game/GameWorld';
import { AboutSection } from './sections/AboutSection';
import { WorkSection } from './sections/WorkSection';
import { ContactSection } from './sections/ContactSection';
import { useSound } from './hooks/useSound';
import { useIsCoarsePointer, usePrefersReducedMotion } from './hooks/useMedia';
import type { FolderId, SectionId } from './types';
import './styles/global.css';

type Phase = 'loading' | 'world';

export default function App() {
  const [phase, setPhase] = useState<Phase>('loading');
  const [section, setSection] = useState<SectionId>(null);
  const [closing, setClosing] = useState(false);
  const [interactNonce, setInteractNonce] = useState(0);
  const [jumpNonce, setJumpNonce] = useState(0);

  const mobileKeysRef = useRef<Set<string>>(new Set());
  const { enabled: soundEnabled, toggle: toggleSound, play } = useSound();
  const reducedMotion = usePrefersReducedMotion();
  const coarse = useIsCoarsePointer();

  const openSection = useCallback((id: FolderId) => {
    setClosing(false);
    setSection(id);
  }, []);

  const closeSection = useCallback(() => {
    setClosing(true);
    play('transition');
    window.setTimeout(
      () => {
        setSection(null);
        setClosing(false);
      },
      reducedMotion ? 50 : 280,
    );
  }, [play, reducedMotion]);

  useEffect(() => {
    if (!section) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSection();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [section, closeSection]);

  useEffect(() => {
    document.title = 'Mohammed Iqbal V. | Full Stack Developer & DevOps Engineer';
  }, []);

  const inWorld = phase === 'world' && !section;

  return (
    <div className="game-shell">
      <CustomCursor />

      {phase === 'loading' && (
        <LoadingScreen
          reducedMotion={reducedMotion}
          onComplete={() => setPhase('world')}
        />
      )}

      {phase === 'world' && (
        <>
          <Header
            soundEnabled={soundEnabled}
            onToggleSound={toggleSound}
            onOpenSection={openSection}
            onNameClick={() => setJumpNonce((n) => n + 1)}
          />

          <GameWorld
            active={inWorld}
            reducedMotion={reducedMotion}
            onOpenSection={openSection}
            playSound={play}
            externalKeysRef={mobileKeysRef}
            interactNonce={interactNonce}
            jumpNonce={jumpNonce}
          />

          <Instructions visible={inWorld} />

          <MobileControls
            visible={coarse && inWorld}
            keysRef={mobileKeysRef}
            onInteract={() => setInteractNonce((n) => n + 1)}
          />

          <AboutSection
            isOpen={section === 'about'}
            isClosing={closing && section === 'about'}
            onBack={closeSection}
          />
          <WorkSection
            isOpen={section === 'work'}
            isClosing={closing && section === 'work'}
            onBack={closeSection}
          />
          <ContactSection
            isOpen={section === 'contact'}
            isClosing={closing && section === 'contact'}
            onBack={closeSection}
          />
        </>
      )}
    </div>
  );
}
