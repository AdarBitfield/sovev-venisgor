/**
 * Audio & tactile feedback service.
 * Synthesizes crisp offline sounds via Web Audio API (no external sound files required)
 * and triggers subtle Vibration API haptics on supported mobile browsers.
 * Structured as a clean swap point for Capacitor Haptics later.
 */
class FeedbackService {
  constructor() {
    /** @type {AudioContext | null} */
    this.ctx = null;
    /** @type {AudioBuffer | null} */
    this.noiseBuffer = null;
    this.soundEnabled = true;
    this.lastTickAt = 0;
  }

  /**
   * @param {boolean} enabled
   */
  setSoundEnabled(enabled) {
    this.soundEnabled = Boolean(enabled);
  }

  /**
   * Lazily initializes or resumes AudioContext on user gesture.
   * @returns {AudioContext | null}
   */
  ensureContext() {
    if (!this.soundEnabled) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      // Pre-build a tiny 30ms white-noise buffer for crisp mechanical peg snaps
      const sampleRate = this.ctx.sampleRate;
      const length = Math.max(1, Math.floor(sampleRate * 0.03));
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.28));
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  /**
   * Plays a crisp, unmistakable mechanical peg tick when a slice boundary crosses the top pointer.
   * Combines a pitched woody body pop with a sharp bandpass-filtered click transient.
   * @param {number} [intensity=1] Normalized speed intensity in [0.2, 1]
   */
  playTick(intensity = 1) {
    const nowMs = performance.now();
    if (nowMs - this.lastTickAt < 32) return;
    this.lastTickAt = nowMs;

    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(10);
      } catch {
        // Ignore vibration restrictions
      }
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const clamped = Math.min(1, Math.max(0.25, intensity));

    // Layer 1: Woody resonant peg pop
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    const startFreq = 1050 + clamped * 450;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.042);

    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.46, now + 0.003);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.046);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);

    // Layer 2: Crisp percussive click transient (makes ticks cut clearly through laptop/phone speakers)
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2300 + clamped * 600, now);
      filter.Q.setValueAtTime(1.6, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.4, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.028);
    }
  }

  /**
   * Plays an uplifting celebratory chime arpeggio when the wheel settles on a winner.
   */
  playWin() {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([35, 35, 70]);
      } catch {
        // Ignore vibration restrictions
      }
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      const peak = idx === notes.length - 1 ? 0.3 : 0.22;
      const decay = idx === notes.length - 1 ? 0.6 : 0.34;

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, start + decay);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + decay + 0.02);
    });
  }

  /**
   * Plays an extra-sparkly shimmering chord when a Lucky Number Easter Egg hits!
   */
  playLuckyWin() {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate([30, 30, 30, 30, 90]);
      } catch {
        // Ignore vibration restrictions
      }
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // Sparkling ascending major-pentatonic shimmer: C5, D5, E5, G5, A5, C6, E6
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1318.51];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx >= 4 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      const isFinal = idx === notes.length - 1;
      const peak = isFinal ? 0.32 : 0.2;
      const decay = isFinal ? 0.72 : 0.36;

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, start + decay);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      osc.stop(start + decay + 0.02);
    });
  }
}

export const feedbackService = new FeedbackService();
