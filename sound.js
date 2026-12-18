/* sound.js — Motor de som (Web Audio): combos, golpes, roleta, chuva.
   (parte do antigo app.js; os scripts carregam em ordem, veja index.html) */

/* =========================================================================
   2. ENHANCED SOUND ENGINE (Web Audio API - Combos, Boss Hit, Roulette, Rain)
   ========================================================================= */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.rainNode = null;
    this.rainGain = null;
    this.rainActive = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, type = 'sine', duration = 0.15, vol = 0.12, delay = 0) {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
      gain.gain.setValueAtTime(vol, this.ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(this.ctx.currentTime + delay);
      osc.stop(this.ctx.currentTime + delay + duration);
    } catch (e) {}
  }

  playClick() {
    this.playTone(540, 'triangle', 0.06, 0.08);
  }

  playError() {
    this.playTone(170, 'sawtooth', 0.14, 0.09, 0);
    this.playTone(130, 'sawtooth', 0.18, 0.09, 0.09);
  }

  playTaskComplete(isCrit = false, comboCount = 1) {
    const semitones = Math.min(12, Math.max(0, comboCount - 1));
    const mult = Math.pow(2, semitones / 12);

    if (isCrit) {
      this.playTone(587.33 * mult, 'triangle', 0.14, 0.15, 0);
      this.playTone(880.00 * mult, 'triangle', 0.16, 0.16, 0.07);
      this.playTone(1174.66 * mult, 'sine', 0.28, 0.18, 0.14);
    } else {
      this.playTone(523.25 * mult, 'sine', 0.12, 0.12, 0);
      this.playTone(783.99 * mult, 'triangle', 0.22, 0.14, 0.07);
    }
  }

  playBossHit() {
    if (this.muted) return;
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(42, this.ctx.currentTime + 0.24);
      gain.gain.setValueAtTime(0.14, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.25);
    } catch (e) {}
  }

  playRouletteSpin(durationMs = 4200) {
    if (this.muted) return;
    let elapsed = 0;
    let interval = 55;
    const step = () => {
      if (elapsed >= durationMs - 150) return;
      this.playTone(680 + Math.random() * 140, 'triangle', 0.04, 0.07);
      elapsed += interval;
      interval = Math.min(340, interval * 1.11);
      setTimeout(step, interval);
    };
    step();
  }

  playRareWin() {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    chord.forEach((freq, i) => {
      this.playTone(freq, 'triangle', 0.35, 0.16, i * 0.07);
    });
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
    notes.forEach((n, idx) => {
      this.playTone(n, 'triangle', 0.32, 0.17, idx * 0.085);
    });
  }

  playPurchase() {
    this.playTone(987.77, 'sine', 0.1, 0.12, 0);
    this.playTone(1318.51, 'sine', 0.2, 0.14, 0.08);
  }

  toggleRain() {
    this.init();
    if (!this.ctx) return false;
    if (this.rainActive) {
      if (this.rainNode) {
        try { this.rainNode.stop(); } catch (e) {}
        this.rainNode = null;
      }
      this.rainActive = false;
      return false;
    } else {
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
        b6 = white * 0.115926;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 950;

      const gain = this.ctx.createGain();
      gain.gain.value = 0.18;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();

      this.rainNode = noise;
      this.rainGain = gain;
      this.rainActive = true;
      return true;
    }
  }
}

const sfx = new SoundEngine();
