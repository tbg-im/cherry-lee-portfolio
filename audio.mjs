// Composes the reel's soundtrack from scratch (no samples): pad, bass, drums, plucks,
// plus effects placed on the cut list — whooshes on transitions, shutter clicks on flash
// cuts, a low impact on every title card. Writes a 16-bit stereo WAV.
import fs from 'node:fs';

const SR = 44100;
const TAU = Math.PI * 2;
const midi = (m) => 440 * 2 ** ((m - 69) / 12);

export function renderAudio(tl, out) {
  const dur = tl.total / tl.fps;
  const n = Math.ceil(dur * SR);
  const L = new Float32Array(n), R = new Float32Array(n);
  const wL = new Float32Array(n), wR = new Float32Array(n); // reverb sends
  const beat = tl.beat / tl.fps;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

  // One voice: additive harmonics with an envelope function of (t, len).
  function voice(t0, len, freq, gain, { pan = 0, wet = 0, harm = [1], env, drop = 0, dropTime = 0.05 } = {}) {
    const i0 = Math.round(t0 * SR), m = Math.round(len * SR);
    const gl = gain * Math.min(1, 1 - pan), gr = gain * Math.min(1, 1 + pan);
    let ph = 0;
    for (let k = 0; k < m; k++) {
      const i = i0 + k;
      if (i < 0) continue;
      if (i >= n) break;
      const t = k / SR;
      const f = freq * (1 + drop * Math.exp(-t / dropTime));
      ph += (TAU * f) / SR;
      let s = 0;
      for (let h = 0; h < harm.length; h++) s += harm[h] * Math.sin(ph * (h + 1));
      s *= env(t, len);
      L[i] += s * gl; R[i] += s * gr;
      if (wet) { wL[i] += s * gl * wet; wR[i] += s * gr * wet; }
    }
  }
  // Noise burst through a one-pole low-pass (cut 0..1, may be a function of progress).
  function noise(t0, len, gain, { pan = 0, wet = 0, cut = 1, hp = false, env, panTo = pan } = {}) {
    const i0 = Math.round(t0 * SR), m = Math.round(len * SR);
    let y = 0, prev = 0;
    for (let k = 0; k < m; k++) {
      const i = i0 + k;
      const p = k / m;
      const x = rnd();
      const a = typeof cut === 'function' ? cut(p) : cut;
      y += a * (x - y);
      let s = hp ? x - prev : y;
      prev = x;
      if (i < 0 || i >= n) continue;
      s *= env(k / SR, len) * gain;
      const pn = pan + (panTo - pan) * p;
      L[i] += s * Math.min(1, 1 - pn); R[i] += s * Math.min(1, 1 + pn);
      if (wet) { wL[i] += s * wet; wR[i] += s * wet; }
    }
  }
  const pluckEnv = (d) => (t) => Math.min(1, t / 0.004) * Math.exp(-t / d);
  const padEnv = (t, len) => Math.min(1, t / 0.7) * Math.min(1, (len - t) / 0.9);
  const bell = (t, len) => Math.sin((Math.PI * t) / len) ** 2;

  // D minor, four chords, one bar each.
  const chords = [
    { root: 38, notes: [50, 53, 57, 60, 64] }, // Dm9
    { root: 34, notes: [46, 50, 53, 57, 62] }, // Bbmaj7
    { root: 41, notes: [53, 57, 60, 64, 67] }, // Fmaj7
    { root: 36, notes: [48, 52, 55, 57, 62] }, // C6/9
  ];
  const cards = tl.events.filter((e) => e.type === 'card');
  const tDrums = cards[1] ? cards[1].f / tl.fps : 0;
  const tOutro = cards.at(-1).f / tl.fps;
  const inCard = (t) => cards.some((c) => t >= c.f / tl.fps - 0.01 && t < (c.f + c.n) / tl.fps - 0.01);
  const beats = Math.ceil(dur / beat);

  for (let b = 0; b < beats; b++) {
    const t = b * beat;
    const bar = Math.floor(b / 4), pos = b % 4;
    const ch = chords[bar % 4];
    const body = t >= tDrums - 0.01 && t < tOutro - 0.01;
    const breath = inCard(t); // title cards thin the drums out

    if (pos === 0) {
      for (const [k, note] of ch.notes.entries()) {
        for (const d of [-0.004, 0.004]) {
          voice(t, beat * 4 + 1.1, midi(note) * (1 + d), 0.016, { pan: (k / 4 - 0.5) * 0.9 * (d < 0 ? 1 : -1), wet: 0.6, harm: [1, 0.45, 0.28, 0.16, 0.09, 0.05], env: padEnv });
        }
      }
    }
    if (body) {
      if (!breath || pos === 0) voice(t, 0.32, 47, 0.5, { harm: [1, 0.12], env: pluckEnv(0.09), drop: 2.2, dropTime: 0.022 }); // kick
      if (pos === 0 || pos === 2) voice(t + (pos === 2 ? beat / 2 : 0), 0.5, midi(ch.root), 0.2, { harm: [1, 0.35, 0.1], env: pluckEnv(0.22) }); // bass
      if (!breath) {
        noise(t + beat / 2, 0.05, 0.1, { hp: true, pan: 0.25, env: pluckEnv(0.012) }); // off-beat hat
        noise(t + beat / 4, 0.03, 0.035, { hp: true, pan: -0.3, env: pluckEnv(0.006) });
        noise(t + (beat * 3) / 4, 0.03, 0.05, { hp: true, pan: -0.2, env: pluckEnv(0.008) });
        if (pos === 1 || pos === 3) noise(t, 0.16, 0.2, { cut: 0.42, wet: 0.5, env: pluckEnv(0.045) }); // clap
      }
    }
    // Plucked arpeggio: eighths in the body, quarters in the intro and outro.
    const steps = body ? 2 : 1;
    if (t > beat * 1.5) {
      for (let s8 = 0; s8 < steps; s8++) {
        const idx = (b * 2 + s8) * 3;
        const note = ch.notes[idx % ch.notes.length] + 12 + (idx % 7 === 0 ? 12 : 0);
        voice(t + (s8 * beat) / 2, 0.7, midi(note), body ? 0.05 : 0.06, { pan: s8 ? 0.45 : -0.45, wet: 0.9, harm: [1, 0.3, 0.12, 0.05], env: pluckEnv(0.16) });
      }
    }
  }

  // Effects from the cut list.
  for (const e of tl.events) {
    const t = e.f / tl.fps;
    if (e.trans) {
      const side = rnd() > 0 ? 1 : -1;
      noise(t - 0.16, 0.6, 0.34, { cut: (p) => 0.03 + 0.5 * Math.sin(Math.PI * p) ** 2, pan: -0.7 * side, panTo: 0.7 * side, wet: 0.35, env: bell });
    }
    if (e.type === 'card') {
      voice(t, 1.1, 43, 0.3, { harm: [1, 0.2], env: pluckEnv(0.3), drop: 1.4, dropTime: 0.05, wet: 0.25 });
      noise(t, 0.5, 0.2, { cut: 0.05, env: pluckEnv(0.12), wet: 0.4 });
      voice(t, 2.2, midi(86), 0.035, { harm: [1, 0, 0.3], env: pluckEnv(0.7), wet: 1, pan: 0.2 }); // glass ping
    }
    if (e.type === 'flash') {
      noise(t, 0.02, 0.3, { hp: true, pan: rnd() * 0.5, env: pluckEnv(0.004) });
      voice(t, 0.05, 1900, 0.05, { env: pluckEnv(0.01), pan: rnd() * 0.5, wet: 0.3 });
    }
  }
  // Riser into the closing card.
  noise(tOutro - beat * 2, beat * 2, 0.22, { cut: (p) => 0.01 + 0.35 * p * p, wet: 0.4, env: (t, len) => (t / len) ** 2 });

  // Echo (dotted eighth) then a small comb reverb on the send bus.
  const d = Math.round(beat * 0.75 * SR);
  for (let i = d; i < n; i++) { wL[i] += wR[i - d] * 0.36; wR[i] += wL[i - d] * 0.36; }
  for (const [bus, outb, off] of [[wL, L, 0], [wR, R, 23]]) {
    for (const len of [1557, 1617, 1491, 1422]) {
      const buf = new Float32Array(len + off);
      let p = 0, lp = 0;
      for (let i = 0; i < n; i++) {
        const y = buf[p];
        lp += 0.35 * (y - lp);
        buf[p] = bus[i] + lp * 0.8;
        p = (p + 1) % buf.length;
        outb[i] += y * 0.16;
      }
    }
  }

  // Master: fades, soft clip, normalise.
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const g = Math.min(1, t / 0.4) * Math.min(1, (dur - t) / 2.2);
    L[i] = Math.tanh(L[i] * 1.4) * g; R[i] = Math.tanh(R[i] * 1.4) * g;
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  }
  const k = 0.9 / peak;
  const pcm = Buffer.alloc(44 + n * 4);
  pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + n * 4, 4); pcm.write('WAVEfmt ', 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22);
  pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 4, 28); pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34);
  pcm.write('data', 36); pcm.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    pcm.writeInt16LE(Math.round(L[i] * k * 32767), 44 + i * 4);
    pcm.writeInt16LE(Math.round(R[i] * k * 32767), 46 + i * 4);
  }
  fs.writeFileSync(out, pcm);
}
