import { useState, useEffect } from 'react';
import { PortfolioSection } from './PortfolioSection';
import { LiquidText } from '../components/LiquidText';
import { projects } from '../data/projects';

interface WorkSectionProps {
  isOpen: boolean;
  isClosing: boolean;
  onBack: () => void;
}

const PROJECT_COLORS = ['#93c5fd', '#6ee7b7', '#fca5a5'];
const PROJECTS = projects.map((project, index) => ({
  ...project,
  tag: project.category ?? project.technologies.slice(0, 3).join(' · '),
  color: PROJECT_COLORS[index],
}));

export function WorkSection({ isOpen, isClosing, onBack }: WorkSectionProps) {
  const [tilesContainer, setTilesContainer] = useState<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  // Scroll handler — clean single-card step with cooldown to prevent inertia skipping
  useEffect(() => {
    if (!tilesContainer) return;

    let isLocked = false;
    let lockTimeout: number;
    let accumulatedDelta = 0;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();

      if (isLocked) return;

      accumulatedDelta += e.deltaY;

      if (Math.abs(accumulatedDelta) >= 30) {
        const direction = accumulatedDelta > 0 ? 1 : -1;
        accumulatedDelta = 0;
        isLocked = true;

        setActiveIndex((prev) => Math.max(0, Math.min(prev + direction, PROJECTS.length - 1)));

        clearTimeout(lockTimeout);
        lockTimeout = window.setTimeout(() => {
          isLocked = false;
          accumulatedDelta = 0;
        }, 320);
      }
    };

    let touchStartY = 0;
    let touchStartX = 0;

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (isLocked) return;
      const touchEndY = e.changedTouches[0].clientY;
      const touchEndX = e.changedTouches[0].clientX;
      const diffY = touchStartY - touchEndY;
      const diffX = touchStartX - touchEndX;

      if (Math.abs(diffY) > 35 || Math.abs(diffX) > 35) {
        const step = (Math.abs(diffY) > Math.abs(diffX) ? diffY : diffX) > 0 ? 1 : -1;
        isLocked = true;
        setActiveIndex((prev) => Math.max(0, Math.min(prev + step, PROJECTS.length - 1)));
        clearTimeout(lockTimeout);
        lockTimeout = window.setTimeout(() => {
          isLocked = false;
        }, 300);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveIndex((prev) => Math.min(prev + 1, PROJECTS.length - 1));
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIndex((prev) => Math.max(prev - 1, 0));
      }
    };

    tilesContainer.addEventListener('wheel', onWheel, { passive: false });
    tilesContainer.addEventListener('touchstart', onTouchStart, { passive: true });
    tilesContainer.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      tilesContainer.removeEventListener('wheel', onWheel);
      tilesContainer.removeEventListener('touchstart', onTouchStart);
      tilesContainer.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      clearTimeout(lockTimeout);
    };
  }, [tilesContainer]);

  return (
    <PortfolioSection
      title="Portfolio"
      isOpen={isOpen}
      isClosing={isClosing}
      onBack={onBack}
    >
      <div className="work-layout">
        {/* ── LEFT: fluid name ── */}
        <div className="work-left">
          <LiquidText />
        </div>

        {/* ── RIGHT: 8-tile scrollable stack ── */}
        <div className="work-right" ref={setTilesContainer}>
          <p className="work-kicker">CONTENT</p>
          <h3 className="work-title">My major works and highlights</h3>

          <div className="tile-scroll-hint">scroll to browse ↕</div>

          <div className="tile-stack-wrap">
            <div className="tile-stack">
              {PROJECTS.map((proj, i) => {
                const offset = i - activeIndex;
                const isActive = i === activeIndex;
                const isBelow = offset > 0;

                // Stack spread: tiles above fan out backward, active is front
                const translateY = offset * 26;
                const scale = 1 - Math.abs(offset) * 0.045;
                const opacity = 1 - Math.abs(offset) * 0.13;
                const zIndex = PROJECTS.length - Math.abs(offset);
                const rotateX = offset * -3;
                const blur = Math.abs(offset) > 1 ? `blur(${(Math.abs(offset) - 1) * 0.8}px)` : 'none';

                return (
                  <div
                    key={proj.id}
                    className={`tile-card ${isActive ? 'is-active' : ''} ${isBelow ? 'is-below' : ''}`}
                    style={{
                      transform: `perspective(900px) translateY(${translateY}px) scale(${scale}) rotateX(${rotateX}deg)`,
                      opacity,
                      zIndex,
                      filter: blur,
                      '--tile-accent': proj.color,
                    } as React.CSSProperties}
                    onClick={() => setActiveIndex(i)}
                  >
                    <div className="tile-topbar">
                      <div className="tile-dots">
                        <span className="dot red" />
                        <span className="dot yellow" />
                        <span className="dot green" />
                      </div>
                      <span className="tile-id">{proj.id}</span>
                    </div>
                    <div className="tile-body">
                      <div className="tile-accent-bar" style={{ background: proj.color }} />
                      <div className="tile-noise" />
                      <span className="tile-title">{proj.title}</span>
                      <div className="tile-info">
                        <span className="tile-tag">{proj.tag}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Scroll indicator dots */}
            <div className="tile-dots-nav">
              {PROJECTS.map((_, i) => (
                <button
                  key={i}
                  className={`dot-nav ${i === activeIndex ? 'active' : ''}`}
                  onClick={() => setActiveIndex(i)}
                  aria-label={`Go to project ${i + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </PortfolioSection>
  );
}
