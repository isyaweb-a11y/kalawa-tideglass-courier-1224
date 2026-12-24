// Synthesized sound for KALAWA, no audio files: a soft pentatonic gamelan
// pluck loop, wind-bell chimes on delivery, the scooter bell, and a low
// engine hum whose pitch follows the ride. Starts on the first input.

export function createAudio() {
  let ctx = null, master = null, hum = null, humGain = null, nextPluck = 0, step = 0;
  const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
  const melody = [0, 2, 4, 3, 2, 1, 2, 0, 4, 5, 4, 2, 3, 2, 1, 0];

  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    hum = ctx.createOscillator();
    hum.type = "triangle";
    hum.frequency.value = 62;
    humGain = ctx.createGain();
    humGain.gain.value = 0;
    hum.connect(humGain).connect(master);
    hum.start();
    nextPluck = ctx.currentTime + 0.4;
    return true;
  }

  function pluck(freq, when, gain = 0.14, decay = 1.6) {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "sine"; osc.frequency.value = freq;
    overtone.type = "sine"; overtone.frequency.value = freq * 2.76;
    const overGain = ctx.createGain(); overGain.gain.value = 0.25;
    env.gain.setValueAtTime(gain, when);
    env.gain.exponentialRampToValueAtTime(0.0001, when + decay);
    osc.connect(env); overtone.connect(overGain).connect(env);
    env.connect(master);
    osc.start(when); overtone.start(when);
    osc.stop(when + decay + 0.05); overtone.stop(when + decay + 0.05);
  }

  return {
    unlock() { ensure(); },
    bell() { if (ensure()) { pluck(1567.98, ctx.currentTime, 0.2, 0.9); pluck(2093, ctx.currentTime + 0.02, 0.1, 0.7); } },
    pickup() { if (ensure()) { pluck(scale[2], ctx.currentTime, 0.16, 1.1); pluck(scale[4], ctx.currentTime + 0.12, 0.16, 1.3); } },
    deliver() {
      if (!ensure()) return;
      [0, 2, 4, 6].forEach((n, i) => pluck(scale[n], ctx.currentTime + i * 0.13, 0.18, 2.0));
    },
    discover() { if (ensure()) pluck(scale[5], ctx.currentTime, 0.15, 1.8); },
    setRiding(riding, speedRatio) {
      if (!ctx) return;
      const target = riding ? 0.05 + speedRatio * 0.05 : 0;
      humGain.gain.setTargetAtTime(target, ctx.currentTime, 0.12);
      hum.frequency.setTargetAtTime(58 + speedRatio * 74, ctx.currentTime, 0.12);
    },
    update() {
      if (!ctx || ctx.currentTime < nextPluck) return;
      const note = melody[step % melody.length];
      pluck(scale[note] / 2, ctx.currentTime, 0.07, 2.4);
      if (step % 4 === 0) pluck(scale[note], ctx.currentTime + 0.02, 0.045, 1.8);
      step += 1;
      nextPluck = ctx.currentTime + 0.62;
    },
  };
}
