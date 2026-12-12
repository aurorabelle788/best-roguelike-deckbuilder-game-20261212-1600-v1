// audio.js — procedural WebAudio sound effects, no audio files.
// Short oscillator/noise blips for playing cards, hits, blocks, poison
// ticks, coins and victories. M toggles mute. The context is created on
// the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, delay = 0, lowpass = 1200) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

// Named effects the game calls. Unknown names are silent.
export function sfx(name) {
  if (muted) return;
  switch (name) {
    case 'card': noise(0.08, 0.06, 0, 3000); tone(660, 0.07, 'triangle', 0.05, 880); break;
    case 'draw': noise(0.06, 0.04, 0, 4000); break;
    case 'hit': noise(0.12, 0.16, 0, 900); tone(160, 0.14, 'square', 0.08, 70); break;
    case 'bigHit': noise(0.22, 0.22, 0, 700); tone(110, 0.25, 'square', 0.12, 45); break;
    case 'block': tone(320, 0.1, 'triangle', 0.1, 240); noise(0.05, 0.05, 0, 2000); break;
    case 'poison': tone(520, 0.16, 'sine', 0.07, 240); tone(390, 0.16, 'sine', 0.05, 180, 0.07); break;
    case 'heal': tone(523, 0.14, 'sine', 0.08); tone(659, 0.14, 'sine', 0.08, null, 0.1); tone(784, 0.2, 'sine', 0.08, null, 0.2); break;
    case 'coin': tone(988, 0.08, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, null, 0.07); break;
    case 'buff': tone(392, 0.12, 'triangle', 0.09); tone(587, 0.18, 'triangle', 0.09, null, 0.09); break;
    case 'debuff': tone(440, 0.16, 'sawtooth', 0.05, 220); break;
    case 'death': tone(300, 0.4, 'sawtooth', 0.07, 60); noise(0.3, 0.08, 0, 600); break;
    case 'victory': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.1, null, i * 0.13)); break;
    case 'defeat': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, null, i * 0.16)); break;
    case 'click': tone(740, 0.05, 'triangle', 0.05); break;
    case 'endTurn': tone(494, 0.09, 'triangle', 0.07, 370); break;
    case 'relic': tone(784, 0.14, 'sine', 0.09); tone(1175, 0.26, 'sine', 0.09, null, 0.11); break;
    default: break;
  }
}
