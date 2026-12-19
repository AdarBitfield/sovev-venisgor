import { getContrastTextColor } from '../core/palette.js';
import {
  TWO_PI,
  buildSliceSegments,
  createSpinPlan,
  easeOutQuart,
  getSliceIndexAtPointer,
  normalizeAngle,
} from '../core/wheelEngine.js';

function fitText(ctx, text, maxWidth) {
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

export class WheelRenderer {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rotation = -Math.PI / 4;
    this.options = [];
    this.emptyMessage = 'הוסיפו אפשרויות';
    this.isSpinning = false;
    this.rafId = 0;
    this.logicalSize = 360;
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

  setOptions(options, emptyMessage) {
    this.options = options;
    if (emptyMessage) this.emptyMessage = emptyMessage;
    this.draw();
  }

  getWeights() {
    return this.options.map((o) => (o.effectiveWeight > 0 ? o.effectiveWeight : 1));
  }

  /**
   * Returns the option currently beneath the top 12 o'clock pointer.
   */
  getCurrentOptionAtPointer() {
    if (this.options.length === 0) return null;
    const idx = getSliceIndexAtPointer(this.rotation, this.getWeights());
    return this.options[idx] || null;
  }

  /**
   * Attaches tactile Swipe/Flick to Spin & Tap to Spin pointer handlers.
   * @param {(gesture: { velocityBoost: number, direction: 1 | -1 }) => void} onTriggerSpin
   */
  attachSwipeGesture(onTriggerSpin) {
    let dragging = false;
    let pointerId = null;
    let lastAngle = 0;
    let totalMoved = 0;
    let lastMoveTime = 0;
    let angularVelocity = 0; // rad / ms

    const getPointerAngle = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      return Math.atan2(e.clientY - cy, e.clientX - cx);
    };

    const shortestAngleDelta = (a, b) => {
      let d = a - b;
      while (d > Math.PI) d -= TWO_PI;
      while (d < -Math.PI) d += TWO_PI;
      return d;
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      if (this.isSpinning || this.options.length === 0) return;
      dragging = true;
      pointerId = e.pointerId;
      lastAngle = getPointerAngle(e);
      totalMoved = 0;
      angularVelocity = 0;
      lastMoveTime = performance.now();
      this.canvas.setPointerCapture?.(pointerId);
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pointerId || this.isSpinning) return;
      const angle = getPointerAngle(e);
      const delta = shortestAngleDelta(angle, lastAngle);
      const now = performance.now();
      const dt = Math.max(4, now - lastMoveTime);

      this.rotation = normalizeAngle(this.rotation + delta);
      totalMoved += Math.abs(delta);
      angularVelocity = angularVelocity * 0.45 + (delta / dt) * 0.55;
      lastAngle = angle;
      lastMoveTime = now;
      this.draw();
    });

    const finishDrag = (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      this.canvas.releasePointerCapture?.(pointerId);
      pointerId = null;

      // Quick tap (< 0.08 rad drag) -> normal spin
      if (totalMoved < 0.08) {
        onTriggerSpin({ velocityBoost: 0.2, direction: 1 });
        return;
      }

      // Flick/swipe gesture -> spin with direction & momentum proportional to flick speed
      const speed = Math.abs(angularVelocity);
      if (speed > 0.0012 || totalMoved > 0.22) {
        const direction = angularVelocity < -0.0005 ? -1 : 1;
        const velocityBoost = Math.min(1, speed * 90);
        onTriggerSpin({ velocityBoost, direction });
      }
    };

    this.canvas.addEventListener('pointerup', finishDrag);
    this.canvas.addEventListener('pointercancel', finishDrag);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0) return;
    const size = Math.max(220, Math.round(Math.min(rect.width, rect.height || rect.width)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.logicalSize = size;
    this.canvas.width = Math.round(size * dpr);
    this.canvas.height = Math.round(size * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  draw() {
    const ctx = this.ctx;
    if (!ctx) return;
    const size = this.logicalSize;
    const cx = size / 2;
    const cy = size / 2;
    const outerRadius = size / 2 - 8;
    const wheelRadius = outerRadius - 6;
    const hubRadius = Math.max(30, Math.round(size * 0.095));
    const isDark = this.theme === 'dark';

    ctx.clearRect(0, 0, size, size);

    // Outer subtle bezel ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, TWO_PI);
    ctx.fillStyle = isDark ? '#1E293B' : '#FFFFFF';
    ctx.shadowColor = isDark ? 'rgba(0, 0, 0, 0.45)' : 'rgba(15, 23, 42, 0.14)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, TWO_PI);
    ctx.strokeStyle = isDark ? '#334155' : '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.stroke();

    const count = this.options.length;

    if (count === 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, wheelRadius, 0, TWO_PI);
      ctx.fillStyle = isDark ? '#0F172A' : '#F1F5F9';
      ctx.fill();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = isDark ? '#475569' : '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = isDark ? '#94A3B8' : '#64748B';
      ctx.font = `600 ${Math.round(size * 0.048)}px ${this.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.emptyMessage, cx, cy);
      ctx.restore();
      return;
    }

    if (count === 1) {
      const opt = this.options[0];
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, wheelRadius, 0, TWO_PI);
      ctx.fillStyle = opt.color;
      ctx.fill();
      ctx.strokeStyle = isDark ? '#0F172A' : '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.stroke();

      const textColor = getContrastTextColor(opt.color);
      ctx.fillStyle = textColor;
      ctx.font = `700 ${Math.round(size * 0.062)}px ${this.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const label = fitText(ctx, opt.text, wheelRadius * 1.45);
      ctx.fillText(label, cx, cy - wheelRadius * 0.42);
      ctx.restore();
      this.drawHub(ctx, cx, cy, hubRadius, isDark);
      return;
    }

    const weights = this.getWeights();
    const segments = buildSliceSegments(weights);
    const baseFont = count <= 4 ? 17.5 : count <= 7 ? 15.5 : count <= 11 ? 13.5 : count <= 16 ? 12 : 10.5;
    const maxTextWidth = wheelRadius - hubRadius - 24;

    for (let i = 0; i < count; i++) {
      const opt = this.options[i];
      const seg = segments[i];
      const startAngle = this.rotation + seg.start;
      const endAngle = this.rotation + seg.end;
      const midAngle = this.rotation + seg.mid;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, wheelRadius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = opt.color;
      ctx.fill();

      ctx.strokeStyle = isDark ? 'rgba(15, 23, 42, 0.72)' : 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = count > 14 ? 1.5 : 2.5;
      ctx.stroke();

      // Scale font softly if a slice is narrower or wider due to weights
      const spanScale = Math.max(0.75, Math.min(1.18, seg.span / (TWO_PI / count)));
      const fontSize = Math.max(9.5, Math.round(((baseFont * size) / 360) * spanScale));

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(midAngle);

      const textColor = getContrastTextColor(opt.color);
      ctx.fillStyle = textColor;
      ctx.font = `700 ${fontSize}px ${this.fontFamily}`;
      ctx.textBaseline = 'middle';
      ctx.direction = this.dir;

      const normMid = normalizeAngle(midAngle);
      const isLeftHalf = normMid > Math.PI / 2 && normMid < (3 * Math.PI) / 2;
      const displayText = opt.effectiveWeight > 1 ? `${opt.text} (×${opt.effectiveWeight})` : opt.text;
      const label = fitText(ctx, displayText, maxTextWidth);
      const textRadius = hubRadius + (wheelRadius - hubRadius) * 0.56;

      if (textColor === '#FFFFFF') {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
        ctx.shadowBlur = 3;
      }

      if (isLeftHalf) {
        ctx.rotate(Math.PI);
        ctx.textAlign = 'center';
        ctx.fillText(label, -textRadius, 0);
      } else {
        ctx.textAlign = 'center';
        ctx.fillText(label, textRadius, 0);
      }
      ctx.restore();
    }

    const pegRadius = count > 14 ? 2.5 : 3.5;
    for (let i = 0; i < count; i++) {
      const angle = this.rotation + segments[i].start;
      const px = cx + Math.cos(angle) * (wheelRadius - 1);
      const py = cy + Math.sin(angle) * (wheelRadius - 1);
      ctx.beginPath();
      ctx.arc(px, py, pegRadius, 0, TWO_PI);
      ctx.fillStyle = isDark ? '#F8FAFC' : '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = isDark ? '#334155' : 'rgba(15, 23, 42, 0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, wheelRadius, 0, TWO_PI);
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.08)';
    ctx.lineWidth = 3;
    ctx.stroke();

    this.drawHub(ctx, cx, cy, hubRadius, isDark);
  }

  drawHub(ctx, cx, cy, hubRadius, isDark) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, hubRadius, 0, TWO_PI);
    ctx.fillStyle = isDark ? '#1E293B' : '#FFFFFF';
    ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, hubRadius, 0, TWO_PI);
    ctx.strokeStyle = isDark ? '#475569' : '#E2E8F0';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, hubRadius * 0.42, 0, TWO_PI);
    ctx.fillStyle = '#6366F1';
    ctx.fill();
  }

  /**
   * Spins the wheel smoothly to a weighted-random winning slice.
   * @param {{ onTick?: (intensity: number, option: any) => void, velocityBoost?: number, direction?: 1 | -1 }} [opts]
   */
  spin(opts = {}) {
    if (this.isSpinning || this.options.length < 2) {
      return Promise.resolve(null);
    }

    const weights = this.getWeights();
    const plan = createSpinPlan(this.rotation, weights, {
      velocityBoost: opts.velocityBoost || 0,
      direction: opts.direction || 1,
    });
    const startRotation = this.rotation;
    const totalDelta = plan.targetRotation - startRotation;
    const startTime = performance.now();

    this.isSpinning = true;
    let lastSliceIdx = getSliceIndexAtPointer(this.rotation, weights);

    return new Promise((resolve) => {
      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / plan.durationMs);
        const eased = easeOutQuart(progress);
        this.rotation = startRotation + totalDelta * eased;

        const currentSliceIdx = getSliceIndexAtPointer(this.rotation, weights);
        if (currentSliceIdx !== lastSliceIdx) {
          lastSliceIdx = currentSliceIdx;
          const remainingSpeed = Math.max(0.2, 1 - progress);
          opts.onTick?.(remainingSpeed, this.options[currentSliceIdx]);
        }

        this.draw();

        if (progress < 1) {
          this.rafId = requestAnimationFrame(step);
        } else {
          this.rotation = normalizeAngle(plan.targetRotation);
          this.isSpinning = false;
          this.draw();
          const finalIndex = getSliceIndexAtPointer(this.rotation, weights);
          const winner = this.options[finalIndex] || this.options[plan.winnerIndex] || null;
          resolve(winner);
        }
      };

      this.rafId = requestAnimationFrame(step);
    });
  }
}
