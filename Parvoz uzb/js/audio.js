(function () {
  window.H130 = window.H130 || {};

  // Authentic Pulsed Helicopter Rotor Audio Engine ("wup-wup-wup")
  // ZERO continuous fan/hiss noise, ZERO turbine whine, ZERO electronic beeps!
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.initialized = false;
      this.volume = 0.68;
      this.rotorMuted = false;

      this.bladeTimer = 0;
      this.bladeIndex = 0;
      this.rainGain = null;
      this.noiseBuffer = null;
    }

    init() {
      if (this.initialized) {
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);

      // Clean white noise buffer (used ONLY for short gated blade air-puffs, rain, wiper, thunder)
      const bufferSize = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;

      // Rain ambient noise (strictly 0 when weather is not rainy!)
      const rainSrc = this.ctx.createBufferSource();
      rainSrc.buffer = buf;
      rainSrc.loop = true;

      const rainFilter = this.ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 1250;
      rainFilter.Q.value = 0.7;

      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = 0;

      rainSrc.connect(rainFilter);
      rainFilter.connect(this.rainGain);
      this.rainGain.connect(this.masterGain);
      rainSrc.start();

      this.initialized = true;
    }

    setVolume(v) {
      this.volume = Math.max(0, Math.min(1, v));
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
      }
    }

    toggleRotorMute() {
      this.rotorMuted = !this.rotorMuted;
      return this.rotorMuted;
    }

    // Trigger ONE crisp, deep helicopter main rotor blade thump ("wup")
    // Drops completely to 0.0 after ~65ms -> ZERO continuous laptop-fan whirring!
    _triggerBladeThump(nr, trq, atten) {
      if (!this.ctx || !this.noiseBuffer) return;
      const t = this.ctx.currentTime;
      const bladeDuration = 0.068; // Short, clean pneumatic pulse

      // Slight natural variation between the 3 blades for realism
      this.bladeIndex = (this.bladeIndex + 1) % 3;
      const varGain = this.bladeIndex === 0 ? 1.08 : (this.bladeIndex === 1 ? 0.94 : 1.0);
      const intensity = (0.28 + nr * 0.55 + trq * 0.25) * atten * varGain;

      // Layer A: Deep pneumatic air-pressure drop (96 Hz -> 36 Hz) = warm chesty "WUP"
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      const startFreq = 72 + nr * 30 + trq * 14;
      const endFreq = 32 + nr * 10;
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + bladeDuration);

      const lpOsc = this.ctx.createBiquadFilter();
      lpOsc.type = 'lowpass';
      lpOsc.frequency.value = 140 + trq * 45;

      const oscGain = this.ctx.createGain();
      oscGain.gain.setValueAtTime(0.0001, t);
      oscGain.gain.linearRampToValueAtTime(intensity * 0.44, t + 0.011);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, t + bladeDuration + 0.018);

      osc.connect(lpOsc);
      lpOsc.connect(oscGain);
      oscGain.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + bladeDuration + 0.025);

      // Layer B: Tightly gated low air-slap puff (strictly 65-160 Hz, ends cleanly at 0)
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(115 + nr * 55 + trq * 35, t);
      bp.Q.value = 1.4;

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.0001, t);
      nGain.gain.linearRampToValueAtTime(intensity * 0.34, t + 0.014);
      nGain.gain.exponentialRampToValueAtTime(0.0001, t + bladeDuration);

      src.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.masterGain);
      src.start(t, Math.random() * 1.5, bladeDuration + 0.015);
    }

    update(dt, state) {
      if (!this.initialized || !this.ctx) return;
      const t = this.ctx.currentTime;

      // Cabin acoustic dampening (closed door softens volume naturally)
      let cabinAtten = 0.92;
      if (state.insideCockpit) {
        cabinAtten = state.doorOpen ? 0.80 : 0.56;
      }

      const nr = Math.max(0, state.nr) / 100;
      const trq = Math.max(0, state.torque) / 100;

      // Pulsed blade scheduler: spins smoothly from 1.8 thumps/sec up to 9.2 thumps/sec
      if (!this.rotorMuted && nr > 0.04) {
        const thumpsPerSec = 1.6 + nr * 7.6; // ~9.2 Hz at 100% NR = unmistakable rhythmic helicopter!
        const interval = 1 / thumpsPerSec;
        this.bladeTimer -= dt;
        if (this.bladeTimer <= 0) {
          this._triggerBladeThump(nr, trq, cabinAtten);
          this.bladeTimer = interval;
        }
      } else {
        this.bladeTimer = 0;
      }

      // Rain sound (strictly 0 when dry — zero background hiss!)
      const rainAmt = state.rainIntensity || 0;
      const rainVol = rainAmt > 0.05 ? rainAmt * (state.insideCockpit ? 0.11 : 0.08) : 0;
      this.rainGain.gain.setTargetAtTime(rainVol, t, 0.15);
    }

    // Electronic beeps & tones remain off
    playSwitch() {}
    playBeep() {}

    // Soft natural mechanical door thud
    playDoor(opening) {
      if (!this.initialized || !this.ctx || !this.noiseBuffer) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(opening ? 190 : 120, t);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(t, 0, 0.13);
    }

    playWiperSwish() {
      if (!this.initialized || !this.ctx || !this.noiseBuffer) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(480, t);
      filter.frequency.exponentialRampToValueAtTime(760, t + 0.13);
      filter.Q.value = 3.0;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(t, 0, 0.22);
    }

    playThunder() {
      if (!this.initialized || !this.ctx || !this.noiseBuffer) return;
      const t = this.ctx.currentTime;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(110, t);
      filter.frequency.exponentialRampToValueAtTime(36, t + 1.8);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.3, t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.9);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      src.start(t, 0, 2.0);
    }
  }

  window.H130.AudioEngine = AudioEngine;
})();
