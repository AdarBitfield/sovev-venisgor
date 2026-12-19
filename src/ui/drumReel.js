import { getContrastTextColor } from '../core/palette.js';
import { easeOutQuart, pickWeightedIndex, secureRandomFloat } from '../core/wheelEngine.js';

function fitCardText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  const ellipsis = '…';
  let low = 0;
  let high = text.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const candidate = text.slice(0, mid).trimEnd() + ellipsis;
    if (ctx.measureText(candidate).width <= maxWidth) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }
  return low <= 0 ? ellipsis : text.slice(0, low).trimEnd() + ellipsis;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export class DrumReelRenderer {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.options = [];
    this.scrollPos = 0;
    this.isSpinning = false;
    this.rafId = 0;
    this.width = 420;
    this.height = 190;
    this.theme = 'light';
    this.dir = 'rtl';
    this.fontFamily = "'FredokaLocal', system-ui, sans-serif";
  }

  setTheme(theme) {
    this.theme = theme;
    this.draw();
  }

  setDirection(dir) {
    this.dir = dir === 'ltr' ? 'ltr' : 'rtl';
    this.draw();
  }

  setFontFamily(fontFamily) {
    this.fontFamily = fontFamily;
    this.draw();
  }

  setOptions(options) {
    this.options = options;
    if (options.length > 0) {
      this.scrollPos = ((this.scrollPos % options.length) + options.length) % options.length;
    } else {
      this.scrollPos = 0;
    }
    this.draw();
  }

  getCurrentOptionAtPointer() {
    const count = this.options.length;
    if (count === 0) return null;
    const idx = ((Math.round(this.scrollPos) % count) + count) % count;
    return this.options[idx] || null;
  }

  /**
   * Attaches tactile horizontal Swipe/Flick to Spin & Tap to Spin pointer handlers.
   * @param {(gesture: { velocityBoost: number, direction: 1 | -1 }) => void} onTriggerSpin
   */
  attachSwipeGesture(onTriggerSpin) {
    let dragging = false;
    let pointerId = null;
    let lastX = 0;
    let totalMoved = 0;
    let lastTime = 0;
    let velocityPxPerMs = 0;

    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      if (this.isSpinning || this.options.length === 0) return;
      dragging = true;
      pointerId = e.pointerId;
      lastX = e.clientX;
      totalMoved = 0;
      velocityPxPerMs = 0;
      lastTime = performance.now();
      this.canvas.setPointerCapture?.(pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pointerId || this.isSpinning) return;
      const dx = e.clientX - lastX;
      const now = performance.now();
      const dt = Math.max(4, now - lastTime);

      const count = this.options.length;
      const cardStepPx = Math.min(132, Math.max(98, Math.round(this.width * 0.27))) + 12;
      this.scrollPos = ((this.scrollPos + dx / cardStepPx) % count + count) % count;
      totalMoved += Math.abs(dx);
      velocityPxPerMs = velocityPxPerMs * 0.45 + (dx / dt) * 0.55;
      lastX = e.clientX;
      lastTime = now;
      this.draw();
    });

    const finishDrag = (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      this.canvas.releasePointerCapture?.(pointerId);
      pointerId = null;

      if (totalMoved < 10) {
        onTriggerSpin({ velocityBoost: 0.2, direction: 1 });
        return;
      }

      const speed = Math.abs(velocityPxPerMs);
      if (speed > 0.12 || totalMoved > 32) {
        const direction = velocityPxPerMs < -0.05 ? -1 : 1;
        const velocityBoost = Math.min(1, speed * 0.65);
        onTriggerSpin({ velocityBoost, direction });
      }
    };

    this.canvas.addEventListener('pointerup', finishDrag);
    this.canvas.addEventListener('pointercancel', finishDrag);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.width = Math.max(260, Math.round(rect.width));
    this.height = Math.max(168, Math.round(rect.height || 188));
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  draw() {
    const ctx = this.ctx;
    if (!ctx) return;

    const w = this.width;
    const h = this.height;
    const isDark = this.theme === 'dark';
    const count = this.options.length;

    ctx.clearRect(0, 0, w, h);

    drawRoundedRect(ctx, 2, 10, w - 4, h - 20, 22);
    const bgGrad = ctx.createLinearGradient(0, 10, 0, h - 10);
    if (isDark) {
      bgGrad.addColorStop(0, '#0F172A');
      bgGrad.addColorStop(0.5, '#1B2742');
      bgGrad.addColorStop(1, '#0F172A');
    } else {
      bgGrad.addColorStop(0, '#E2E8F0');
      bgGrad.addColorStop(0.5, '#F8FAFC');
      bgGrad.addColorStop(1, '#E2E8F0');
    }
    ctx.fillStyle = bgGrad;
    ctx.fill();
    ctx.strokeStyle = isDark ? '#334155' : '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (count === 0) return;

    const centerX = w / 2;
    const centerY = h / 2 + 2;
    const baseCardW = Math.min(132, Math.max(98, Math.round(w * 0.27)));
    const baseCardH = Math.min(112, Math.round(h * 0.58));
    const slotStep = baseCardW + 12;

    ctx.save();
    drawRoundedRect(ctx, 4, 12, w - 8, h - 24, 20);
    ctx.clip();

    const visibleHalf = Math.ceil(w / (2 * slotStep)) + 2;
    const centerFloat = this.scrollPos;
    const baseIdx = Math.floor(centerFloat);
    const frac = centerFloat - baseIdx;

    const offsets = [];
    for (let d = -visibleHalf; d <= visibleHalf; d++) {
      offsets.push(d);
    }
    offsets.sort((a, b) => Math.abs(b - frac) - Math.abs(a - frac));

    for (const d of offsets) {
      const distSlots = d - frac;
      const xCenter = centerX - distSlots * slotStep;
      const normDist = Math.min(1.3, Math.abs(xCenter - centerX) / (w * 0.52));
      const scale = Math.max(0.76, 1.06 - normDist * 0.28);
      const alpha = Math.max(0.18, 1 - Math.pow(normDist, 1.7) * 0.85);

      const idx = ((baseIdx + d) % count + count) % count;
      const opt = this.options[idx];
      const cw = baseCardW * scale;
      const ch = baseCardH * scale;
      const x = xCenter - cw / 2;
      const y = centerY - ch / 2;

      ctx.save();
      ctx.globalAlpha = alpha;

      ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.45)' : 'rgba(15, 23, 42, 0.16)';
      ctx.shadowBlur = normDist < 0.15 ? 16 : 8;
      ctx.shadowOffsetY = normDist < 0.15 ? 5 : 2;

      drawRoundedRect(ctx, x, y, cw, ch, 15 * scale);
      ctx.fillStyle = opt.color;
      ctx.fill();

      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      ctx.strokeStyle =
        normDist < 0.16
          ? 'rgba(255, 255, 255, 0.92)'
          : isDark
            ? 'rgba(15, 23, 42, 0.5)'
            : 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = normDist < 0.16 ? 2.5 : 1.5;
      ctx.stroke();

      const textColor = getContrastTextColor(opt.color);
      ctx.fillStyle = textColor;
      ctx.direction = this.dir;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const mainFontSize = Math.max(12, Math.round(16 * scale));
      ctx.font = `700 ${mainFontSize}px ${this.fontFamily}`;
      const fitted = fitCardText(ctx, opt.text, cw - 16);
      ctx.fillText(fitted, xCenter, centerY - 6 * scale);

      ctx.globalAlpha = alpha * 0.82;
      ctx.font = `600 ${Math.max(10, Math.round(11.5 * scale))}px ${this.fontFamily}`;
      const subLabel = opt.effectiveWeight > 1 ? `#${idx + 1} • ×${opt.effectiveWeight}` : `#${idx + 1}`;
      ctx.fillText(subLabel, xCenter, centerY + ch * 0.27);

      ctx.restore();
    }

    const edgeW = Math.min(82, w * 0.22);
    const fadeColor = isDark ? 'rgba(15, 23, 42, 0.92)' : 'rgba(226, 232, 240, 0.92)';
    const leftGrad = ctx.createLinearGradient(4, 0, 4 + edgeW, 0);
    leftGrad.addColorStop(0, fadeColor);
    leftGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(4, 12, edgeW, h - 24);

    const rightGrad = ctx.createLinearGradient(w - 4 - edgeW, 0, w - 4, 0);
    rightGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    rightGrad.addColorStop(1, fadeColor);
    ctx.fillStyle = rightGrad;
    ctx.fillRect(w - 4 - edgeW, 12, edgeW, h - 24);

    ctx.restore();

    const frameW = baseCardW * 1.09 + 8;
    const frameH = baseCardH * 1.09 + 8;
    drawRoundedRect(ctx, centerX - frameW / 2, centerY - frameH / 2, frameW, frameH, 18);
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  /**
   * Sweeps smoothly across ALL options in a continuous cylindrical pass and lands
   * dead-center on a weighted-random winning card.
   * @param {{ onTick?: (intensity: number, option: any) => void, velocityBoost?: number, direction?: 1 | -1 }} [opts]
   */
  spin(opts = {}) {
    if (this.isSpinning || this.options.length < 2) {
      return Promise.resolve(null);
    }

    const count = this.options.length;
    const weights = this.options.map((o) => (o.effectiveWeight > 0 ? o.effectiveWeight : 1));
    const winnerIndex = pickWeightedIndex(weights);

    const startPos = this.scrollPos;
    const startMod = ((startPos % count) + count) % count;
    const boost = Math.max(0, Math.min(1, opts.velocityBoost || 0));
    const direction = opts.direction === -1 ? -1 : 1;

    const fullPasses = count <= 45 ? 2 : 1;
    const minExtraCards = Math.max(fullPasses * count, 46) + Math.round(boost * 24);
    const extraLoops = Math.ceil(minExtraCards / count);

    let totalTravel;
    if (direction === 1) {
      let delta = (winnerIndex - startMod + count) % count;
      if (delta < 0.01) delta += count;
      totalTravel = extraLoops * count + delta;
    } else {
      let delta = (startMod - winnerIndex + count) % count;
      if (delta < 0.01) delta += count;
      totalTravel = -(extraLoops * count + delta);
    }

    const durationMs = 4400 + Math.round(secureRandomFloat() * 750) + Math.round(boost * 550);
    const startTime = performance.now();

    this.isSpinning = true;
    let lastCardIndex = Math.round(this.scrollPos);

    return new Promise((resolve) => {
      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = easeOutQuart(progress);
        this.scrollPos = startPos + totalTravel * eased;

        const currentCard = Math.round(this.scrollPos);
        if (currentCard !== lastCardIndex) {
          lastCardIndex = currentCard;
          const wrappedIdx = ((currentCard % count) + count) % count;
          const remainingSpeed = Math.max(0.22, 1 - progress);
          opts.onTick?.(remainingSpeed, this.options[wrappedIdx]);
        }

        this.draw();

        if (progress < 1) {
          this.rafId = requestAnimationFrame(step);
        } else {
          this.scrollPos = ((winnerIndex % count) + count) % count;
          this.isSpinning = false;
          this.draw();
          resolve(this.options[winnerIndex] || null);
        }
      };

      this.rafId = requestAnimationFrame(step);
    });
  }
}
