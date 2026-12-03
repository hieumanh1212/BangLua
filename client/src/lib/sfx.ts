// Âm thanh nhỏ tạo bằng WebAudio (không cần file âm thanh)
const KEY = 'bang-lua:muted';
let ctx: AudioContext | null = null;
let muted = (() => {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
})();

export const isMuted = () => muted;
export function setMuted(v: boolean) {
  muted = v;
  try {
    localStorage.setItem(KEY, v ? '1' : '0');
  } catch {
    /* bỏ qua */
  }
}

/** Mở khóa âm thanh trên điện thoại (gọi trong sự kiện chạm) */
export function unlockAudio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    /* trình duyệt không hỗ trợ */
  }
}

function audio(): AudioContext | null {
  if (muted) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', delay = 0, vol = 0.08, slideTo?: number) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** Tiếng nổ: nhiễu trắng tắt dần */
function noise(dur: number, vol = 0.25) {
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
  const src = ac.createBufferSource();
  const gain = ac.createGain();
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  gain.gain.value = vol;
  src.buffer = buf;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

export const sfx = {
  jump: () => tone(380, 0.12, 'triangle', 0, 0.04, 620),
  gem: () => [988, 1319].forEach((f, i) => tone(f, 0.1, 'triangle', i * 0.06, 0.06)),
  lever: () => tone(240, 0.08, 'square', 0, 0.04),
  plate: () => tone(160, 0.06, 'square', 0, 0.03),
  door: () => [659, 880].forEach((f, i) => tone(f, 0.12, 'sine', i * 0.08, 0.06)),
  die: () => { noise(0.35, 0.18); [330, 262, 196].forEach((f, i) => tone(f, 0.2, 'sawtooth', i * 0.12, 0.04)); },
  start: () => [523, 659, 784].forEach((f, i) => tone(f, 0.14, 'triangle', i * 0.09)),
  pop: () => tone(900, 0.05, 'sine', 0, 0.04),
  win: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.18, 'triangle', i * 0.11)),
};
