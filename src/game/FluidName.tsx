import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { site } from '../data/site';

interface FluidNameProps {
  reducedMotion?: boolean;
}

export function FluidName({ reducedMotion }: FluidNameProps) {
  const rootRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion) return;

    const letters = Array.from(root.querySelectorAll<HTMLElement>('.letter'));
    if (!letters.length) return;

    const onMove = (e: MouseEvent) => {
      const mx = e.clientX;
      const my = e.clientY;

      letters.forEach((el) => {
        if (el.classList.contains('space')) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dx = mx - cx;
        const dy = my - cy;
        const dist = Math.hypot(dx, dy);
        const radius = 140;
        if (dist > radius) {
          gsap.to(el, {
            x: 0,
            y: 0,
            scaleY: 1,
            scaleX: 1,
            duration: 0.45,
            ease: 'power2.out',
            overwrite: true,
          });
          return;
        }
        const force = (1 - dist / radius) * 14;
        gsap.to(el, {
          x: (dx / dist) * force * 0.35,
          y: (dy / dist) * force * 0.25,
          scaleY: 1 + force * 0.012,
          scaleX: 1 - force * 0.006,
          duration: 0.28,
          ease: 'power2.out',
          overwrite: true,
        });
      });
    };

    const onLeave = () => {
      gsap.to(letters, {
        x: 0,
        y: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 0.55,
        ease: 'elastic.out(1, 0.55)',
        overwrite: true,
      });
    };

    window.addEventListener('mousemove', onMove);
    root.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      root.removeEventListener('mouseleave', onLeave);
      gsap.killTweensOf(letters);
    };
  }, [reducedMotion]);

  return (
    <div className="world-title-block">
      <h1 className="pixel-title" aria-label={site.name}>
        {site.name}
      </h1>
      <p className="world-role">{site.role}</p>
    </div>
  );
}
