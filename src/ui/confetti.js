import { WHEEL_PALETTE } from '../core/palette.js';

/**
 * Lightweight, smooth full-screen <canvas> confetti engine with zero external dependencies.
 */
export class ConfettiEngine {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.rafId = 0;
    this.running = false;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * Launches a joyful burst of confetti matching the active palette & winning accent.
   * @param {string} [accentColor]
   * @param {string[]} [paletteColors]
   */
  burst(accentColor, paletteColors) {
    this.resize();
    const baseColors = Array.isArray(paletteColors) && paletteColors.length > 0 ? paletteColors : WHEEL_PALETTE;
    const colors = accentColor ? [accentColor, accentColor, ...baseColors] : baseColors;
    const count = Math.min(130, Math.max(85, Math.round(this.width / 8)));

    for (let i = 0; i < count; i++) {
      const originBucket = i % 3;
      let x = this.width * 0.5;
      let y = this.height * 0.32;
      let vx = (Math.random() - 0.5) * 14;
      let vy = -Math.random() * 11 - 4;

      if (originBucket === 0) {
        x = this.width * 0.15;
        y = this.height * 0.45;
        vx = Math.random() * 9 + 3;
        vy = -Math.random() * 13 - 5;
      } else if (originBucket === 2) {
        x = this.width * 0.85;
        y = this.height * 0.45;
        vx = -(Math.random() * 9 + 3);
        vy = -Math.random() * 13 - 5;
      }

      this.particles.push({
        x,
        y,
        vx,
        vy,
        w: Math.random() * 8 + 6,
        h: Math.random() * 5 + 4,
        shape: Math.random() > 0.25 ? 'rect' : 'circle',
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.24,
        tiltPhase: Math.random() * Math.PI * 2,
        tiltSpeed: Math.random() * 0.18 + 0.08,
        alpha: 1,
        life: 0,
        maxLife: 130 + Math.random() * 70,
      });
    }

    if (!this.running) {
      this.running = true;
      this.loop();
    }
  }

  /**
   * Launches a sparkling golden confetti shower for Lucky Number Easter Egg hits!
   */
  burstGolden() {
    const goldPalette = ['#FACC15', '#FDE047', '#F59E0B', '#FEF08A', '#FBBF24', '#FFFFFF', '#D97706'];
    this.burst('#FACC15', goldPalette);
  }

  stop() {
    this.particles = [];
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  loop() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += 1;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.vx *= 0.985;
      p.rotation += p.rotSpeed;
      p.tiltPhase += p.tiltSpeed;

      if (p.life > p.maxLife * 0.72) {
        p.alpha = Math.max(0, 1 - (p.life - p.maxLife * 0.72) / (p.maxLife * 0.28));
      }

      if (p.life >= p.maxLife || p.y > this.height + 30) {
        this.particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.scale(1, Math.cos(p.tiltPhase));
      ctx.fillStyle = p.color;

      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.w * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }

    if (this.particles.length > 0) {
      this.rafId = requestAnimationFrame(() => this.loop());
    } else {
      this.running = false;
      ctx.clearRect(0, 0, this.width, this.height);
    }
  }
}
