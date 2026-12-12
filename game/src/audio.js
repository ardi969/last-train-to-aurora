// Synthesized WebAudio: train whistle, card snaps, hits and chimes.
// No audio files, nothing loaded — oscillators and filtered noise only.
"use strict";

const Sound = (() => {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
      catch { ctx = null; }
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  function noise(dur, gain = 0.1, freq = 1200, delay = 0) {
    if (muted || !ensure()) return;
    const t = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = freq;
    const amp = ctx.createGain(); amp.gain.value = gain;
    src.connect(filter).connect(amp).connect(ctx.destination);
    src.start(t);
  }
  return {
    get muted() { return muted; },
    toggle() { muted = !muted; return muted; },
    unlock() { ensure(); },
    card() { noise(0.09, 0.08, 2400); tone(660, 0.07, "triangle", 0.05); },
    hit() { noise(0.14, 0.16, 500); tone(150, 0.16, "square", 0.07, 70); },
    block() { tone(320, 0.12, "triangle", 0.1, 210); noise(0.06, 0.05, 900); },
    hurt() { tone(220, 0.22, "sawtooth", 0.08, 110); },
    coin() { tone(1180, 0.09, "square", 0.045); tone(1560, 0.14, "square", 0.045, null, 0.07); },
    whistle() { tone(740, 0.5, "sine", 0.09, 880); tone(988, 0.5, "sine", 0.06, 1175, 0.02); noise(0.4, 0.03, 3000); },
    chime() { [880, 1175, 1568].forEach((f, i) => tone(f, 0.3, "sine", 0.07, null, i * 0.09)); },
    doom() { tone(98, 0.9, "sawtooth", 0.1, 55); tone(147, 0.9, "triangle", 0.08, 73, 0.05); },
    turn() { noise(0.12, 0.06, 700); tone(440, 0.1, "triangle", 0.05, 587); },
  };
})();
