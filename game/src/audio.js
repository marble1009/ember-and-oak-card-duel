// Tiny synthesized sound kit — no audio files, everything is oscillators
// and filtered noise through WebAudio. Created lazily on first user gesture
// so browsers never block it.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  draw() { noise(0.09, 0.05, 2400); },
  play() { tone(520, 0.12, 'triangle', 0.1, 780); noise(0.08, 0.06, 1600); },
  hit() { noise(0.16, 0.16, 420); tone(140, 0.18, 'sawtooth', 0.08, 70); },
  shield() { tone(340, 0.22, 'sine', 0.1, 510); tone(680, 0.18, 'sine', 0.05, null, 0.05); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, 0.24, 'sine', 0.08, null, i * 0.09)); },
  poison() { tone(300, 0.3, 'sine', 0.09, 140); noise(0.25, 0.05, 700); },
  coin() { tone(1320, 0.1, 'square', 0.05); tone(1760, 0.16, 'square', 0.05, null, 0.08); },
  turn() { tone(392, 0.14, 'triangle', 0.09); tone(587, 0.18, 'triangle', 0.09, null, 0.1); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, 'triangle', 0.12, null, i * 0.14)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, 'triangle', 0.11, null, i * 0.16)); },
  click() { tone(700, 0.06, 'triangle', 0.06); },
};
