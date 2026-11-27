// Sounds for the simulated phone: the ring of the call back, and street noise for testing
// how the call copes with a noisy shop. Built with the Web Audio API, no audio files.

let ctx = null;
const audio = () => {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
};

export class Ringer {
  start() {
    this.stop();
    const ring = () => {
      const a = audio();
      const gain = a.createGain();
      gain.gain.value = 0.06;
      gain.connect(a.destination);
      for (const [start, stop] of [[0, 0.4], [0.6, 1.0]]) {
        for (const freq of [400, 450]) {
          const osc = a.createOscillator();
          osc.frequency.value = freq;
          osc.connect(gain);
          osc.start(a.currentTime + start);
          osc.stop(a.currentTime + stop);
        }
      }
    };
    ring();
    this.timer = setInterval(ring, 3000);
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
  }
}

export class StreetNoise {
  start(level = 0.12) {
    if (this.source) return;
    const a = audio();
    const seconds = 4;
    const buffer = a.createBuffer(1, a.sampleRate * seconds, a.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i += 1) {
      // Brown noise: traffic rumble rather than hiss.
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      data[i] = last * 3.5;
    }
    this.gain = a.createGain();
    this.gain.gain.value = level;
    this.gain.connect(a.destination);
    this.source = a.createBufferSource();
    this.source.buffer = buffer;
    this.source.loop = true;
    this.source.connect(this.gain);
    this.source.start();
    this.horns = setInterval(() => this.horn(), 5000 + Math.random() * 4000);
  }

  horn() {
    const a = audio();
    const osc = a.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 330 + Math.random() * 80;
    const g = a.createGain();
    g.gain.value = 0.03;
    osc.connect(g).connect(a.destination);
    osc.start();
    osc.stop(a.currentTime + 0.35);
  }

  stop() {
    clearInterval(this.horns);
    this.source?.stop();
    this.source = null;
  }
}

/** Unlocks audio on the first tap, as browsers require. */
export const unlockAudio = () => audio();
