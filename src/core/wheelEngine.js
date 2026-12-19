export const TWO_PI = Math.PI * 2;
/** Top 12 o'clock pointer angle in standard Canvas radians (0 = 3 o'clock, clockwise positive). */
export const POINTER_ANGLE = (3 * Math.PI) / 2;

/**
 * Normalizes any radian angle into [0, 2π).
 * @param {number} angle
 * @returns {number}
 */
export function normalizeAngle(angle) {
  return ((angle % TWO_PI) + TWO_PI) % TWO_PI;
}

/**
 * Cryptographically strong uniform random float in [0, 1).
 * @returns {number}
 */
export function secureRandomFloat() {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] / 0x100000000;
  }
  return Math.random();
}

/**
 * Cryptographically strong uniform random integer in [0, maxExclusive - 1].
 * @param {number} maxExclusive
 * @returns {number}
 */
export function secureRandomInt(maxExclusive) {
  if (maxExclusive <= 1) return 0;
  return Math.floor(secureRandomFloat() * maxExclusive);
}

/**
 * Builds angular segment spans [start, end) in [0, 2π) proportional to item weights.
 * @param {number[]} weights Positive weights per slice
 * @returns {Array<{ start: number, end: number, span: number, mid: number }>}
 */
export function buildSliceSegments(weights) {
  const count = weights.length;
  if (count === 0) return [];
  const safeWeights = weights.map((w) => (Number.isFinite(w) && w > 0 ? w : 1));
  const total = safeWeights.reduce((acc, w) => acc + w, 0);

  let cursor = 0;
  return safeWeights.map((w, idx) => {
    const span = (w / total) * TWO_PI;
    const start = cursor;
    const end = idx === count - 1 ? TWO_PI : cursor + span;
    cursor = end;
    return { start, end, span, mid: start + span / 2 };
  });
}

/**
 * Picks a weighted random index using cryptographically strong randomness.
 * @param {number[]} weights
 * @returns {number}
 */
export function pickWeightedIndex(weights) {
  if (weights.length <= 1) return 0;
  const safe = weights.map((w) => (Number.isFinite(w) && w > 0 ? w : 1));
  const total = safe.reduce((acc, w) => acc + w, 0);
  let target = secureRandomFloat() * total;
  for (let i = 0; i < safe.length; i++) {
    target -= safe[i];
    if (target < 0) return i;
  }
  return safe.length - 1;
}

/**
 * Returns the slice index currently positioned directly beneath the top 12 o'clock pointer.
 * Works for both uniform and weighted slices.
 * @param {number} rotation Current clockwise rotation
 * @param {number[]} weights
 * @returns {number}
 */
export function getSliceIndexAtPointer(rotation, weights) {
  const count = weights.length;
  if (count <= 0) return -1;
  if (count === 1) return 0;
  const segments = buildSliceSegments(weights);
  const localPointerAngle = normalizeAngle(POINTER_ANGLE - rotation);
  for (let i = 0; i < segments.length; i++) {
    if (localPointerAngle >= segments[i].start && localPointerAngle < segments[i].end) {
      return i;
    }
  }
  return count - 1;
}

/**
 * Computes a smooth, weighted-unbiased random spin plan mathematically guaranteed
 * to land inside the chosen winning slice beneath the top pointer.
 * Supports optional velocityBoost (0..1) from swipe/flick gestures.
 * @param {number} currentRotation
 * @param {number[]} weights
 * @param {{ velocityBoost?: number, direction?: 1 | -1 }} [opts]
 * @returns {{ winnerIndex: number, targetRotation: number, durationMs: number }}
 */
export function createSpinPlan(currentRotation, weights, opts = {}) {
  const segments = buildSliceSegments(weights);
  const winnerIndex = pickWeightedIndex(weights);
  const seg = segments[winnerIndex];

  // Stay safely inside middle 76% of the winning wedge
  const marginRatio = 0.12;
  const offsetWithinSlice = (marginRatio + secureRandomFloat() * (1 - 2 * marginRatio)) * seg.span;
  const winningLocalAngle = seg.start + offsetWithinSlice;

  const targetMod = normalizeAngle(POINTER_ANGLE - winningLocalAngle);
  const currentMod = normalizeAngle(currentRotation);

  const boost = Math.max(0, Math.min(1, opts.velocityBoost || 0));
  const direction = opts.direction === -1 ? -1 : 1;
  const extraTurns = 5 + secureRandomInt(3) + Math.round(boost * 3);

  let targetRotation;
  if (direction === 1) {
    const deltaForward = normalizeAngle(targetMod - currentMod);
    targetRotation = currentRotation + extraTurns * TWO_PI + deltaForward;
  } else {
    const deltaBackward = normalizeAngle(currentMod - targetMod);
    targetRotation = currentRotation - extraTurns * TWO_PI - deltaBackward;
  }

  const durationMs = 4100 + Math.round(secureRandomFloat() * 750) + Math.round(boost * 650);
  return { winnerIndex, targetRotation, durationMs };
}

/**
 * Quartic ease-out for smooth, natural friction deceleration.
 * @param {number} t Progress in [0, 1]
 * @returns {number}
 */
export function easeOutQuart(t) {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 4);
}
