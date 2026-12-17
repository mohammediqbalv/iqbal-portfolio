/**
 * Lightweight Web Audio helpers.
 * Real sound files can be wired later — tones keep the site working offline.
 */

type ToneKind = 'step' | 'interact' | 'transition' | 'ui';

let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

export async function resumeAudio(): Promise<void> {
  const audio = getCtx();
  if (audio && audio.state === 'suspended') {
    await audio.resume();
  }
}

export function playTone(kind: ToneKind, enabled: boolean): void {
  if (!enabled) return;
  const audio = getCtx();
  if (!audio) return;

  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();

  osc.connect(gain);
  gain.connect(audio.destination);

  const presets: Record<
    ToneKind,
    { freq: number; dur: number; type: OscillatorType; vol: number }
  > = {
    step: { freq: 180, dur: 0.04, type: 'square', vol: 0.15 },
    interact: { freq: 420, dur: 0.1, type: 'triangle', vol: 0.30 },
    transition: { freq: 320, dur: 0.18, type: 'sine', vol: 0.25 },
    ui: { freq: 520, dur: 0.08, type: 'square', vol: 0.20 },
  };

  const p = presets[kind];
  osc.type = p.type;
  osc.frequency.setValueAtTime(p.freq, now);
  gain.gain.setValueAtTime(p.vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + p.dur);

  osc.start(now);
  osc.stop(now + p.dur);
}

export function playSkillHover(index = 0): void {
  const audio = getCtx();
  if (!audio) return;
  if (audio.state === 'suspended') {
    audio.resume();
  }

  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();

  osc.connect(gain);
  gain.connect(audio.destination);

  // Pentatonic scale notes for musical chords as cursor sweeps across cards
  const notes = [440, 493.88, 554.37, 659.25, 739.99, 880, 987.77, 1108.73, 1318.51];
  const freq = notes[index % notes.length];

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.04);

  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

  osc.start(now);
  osc.stop(now + 0.08);
}

export function playJump(): void {
  const audio = getCtx();
  if (!audio) return;
  if (audio.state === 'suspended') {
    audio.resume();
  }

  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();

  osc.connect(gain);
  gain.connect(audio.destination);

  // Upward frequency sweep for classic 8-bit game hop sound
  osc.type = 'square';
  osc.frequency.setValueAtTime(170, now);
  osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);

  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.10);

  osc.start(now);
  osc.stop(now + 0.10);
}
