// Every sound is synthesised with Web Audio, nothing loaded: a rising two-note chime on a find
// (higher with the combo, softer at dusk), a low thud on a miss, a warm swell for a lantern, a short
// fanfare on a clear and a falling tone at night.

let ac = null;
let muted = false;

function audio() {
  if (muted) return null;
  if (!ac) {
    try {
      ac = new AudioContext();
    } catch {
      return null;
    }
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function tone(freq, start, length, type, gain) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + length + 0.05);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export const sound = {
  find(combo, lit) {
    const base = 523 * 2 ** ((combo - 1) / 12) * (lit ? 1 : 0.75);
    tone(base, 0, 0.25, 'triangle', 0.22);
    tone(base * 1.5, 0.08, 0.35, 'triangle', 0.18);
  },
  miss() {
    tone(110, 0, 0.3, 'square', 0.08);
    tone(82, 0.05, 0.3, 'sine', 0.2);
  },
  lantern() {
    tone(330, 0, 0.6, 'sine', 0.12);
    tone(495, 0.1, 0.6, 'sine', 0.1);
  },
  clear() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.4, 'triangle', 0.16));
  },
  night() {
    [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.5, 'sine', 0.14));
  },
};
