import { useEffect, useRef } from 'react';
import sleepingCatImg from '../assets/cat/sleeping cat.png';
import sittingCatImg from '../assets/cat/sitting cat.png';

interface EasterEggProps {
  x: number;
  y: number;
  found: boolean;
}

function playMeow() {
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioCtx) return;
  const ctx = new AudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(600, ctx.currentTime);
  osc.frequency.linearRampToValueAtTime(900, ctx.currentTime + 0.2);
  osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.6);
  
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(2000, ctx.currentTime);
  filter.frequency.linearRampToValueAtTime(500, ctx.currentTime + 0.5);

  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.1);
  gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + 0.6);
}

export function EasterEgg({ x, y, found }: EasterEggProps) {
  const prevFound = useRef(found);

  useEffect(() => {
    if (found && !prevFound.current) {
      playMeow();
    }
    prevFound.current = found;
  }, [found]);

  return (
    <div
      className={`easter-egg ${found ? 'is-found' : ''}`}
      style={{ left: x, top: y }}
      aria-hidden="true"
    >
      <img
        src={found ? sittingCatImg : sleepingCatImg}
        alt={found ? 'sitting cat' : 'sleeping cat'}
        className="cat-svg"
      />
    </div>
  );
}
