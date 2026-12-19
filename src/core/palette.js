/**
 * Curated color palettes for wheel slices & 3D drum cards.
 * Every palette has >= 10 distinct colors and pairs cleanly with both Light and Dark themes.
 */
export const COLOR_PALETTES = {
  default: {
    id: 'default',
    name: 'ברירת מחדל',
    desc: 'צבעוני ומאוזן',
    colors: [
      '#FF6B6B', // Coral Red
      '#2EC4B6', // Bright Teal
      '#FFB703', // Warm Amber
      '#6366F1', // Electric Indigo
      '#EC4899', // Vivid Pink
      '#10B981', // Emerald
      '#3B82F6', // Royal Blue
      '#F97316', // Tangy Orange
      '#8B5CF6', // Violet
      '#14B8A6', // Cyan Teal
      '#EAB308', // Sunny Gold
      '#EF4444', // Crimson
    ],
  },
  pastel: {
    id: 'pastel',
    name: 'פסטלים',
    desc: 'רך, בהיר ועדין',
    colors: [
      '#F9A8D4', // Blush Pink
      '#6EE7B7', // Mint
      '#FDE68A', // Soft Butter
      '#C4B5FD', // Lavender
      '#93C5FD', // Sky Blue
      '#FDBA74', // Peach
      '#67E8F9', // Aqua
      '#F0ABFC', // Soft Lilac
      '#BEF264', // Pastel Lime
      '#FDA4AF', // Pastel Rose
    ],
  },
  natural: {
    id: 'natural',
    name: 'טבעיים',
    desc: 'גווני אדמה, זית וחול',
    colors: [
      '#C26D4A', // Terracotta
      '#6B8E5E', // Olive Leaf
      '#D8B888', // Warm Sand
      '#4A7C7E', // Slate Teal
      '#C99A3B', // Ochre Gold
      '#8FA88B', // Sage
      '#A15C4B', // Clay
      '#52735B', // Forest Moss
      '#B89E82', // Warm Stone
      '#7A5B47', // Cedar
    ],
  },
  dark: {
    id: 'dark',
    name: 'צבעים כהים',
    desc: 'עמוק, עשיר ואלגנטי',
    colors: [
      '#991B1B', // Deep Crimson
      '#1E3A8A', // Deep Navy
      '#065F46', // Deep Forest
      '#581C87', // Royal Plum
      '#92400E', // Burnt Amber
      '#115E59', // Deep Teal
      '#831843', // Burgundy
      '#312E81', // Midnight Indigo
      '#3F6212', // Dark Olive
      '#334155', // Slate Charcoal
    ],
  },
  sunset: {
    id: 'sunset',
    name: 'שקיעה וים',
    desc: 'קייצי, חם ומרענן',
    colors: [
      '#FF5E5B', // Sunset Coral
      '#00B4D8', // Ocean Cyan
      '#FF9F1C', // Tangerine
      '#023E8A', // Deep Sea
      '#FFBF69', // Warm Sun
      '#2EC4B6', // Lagoon
      '#FF4D8D', // Flamingo
      '#0077B6', // Azure Wave
      '#F4845F', // Apricot
      '#48CAE4', // Surf Blue
    ],
  },
  neon: {
    id: 'neon',
    name: 'ניאון',
    desc: 'מסיבה עזה',
    colors: [
      '#FF007F', // Hot Pink
      '#00E5FF', // Electric Cyan
      '#A3E635', // Neon Lime
      '#A855F7', // Vivid Purple
      '#FF6D00', // Laser Orange
      '#FACC15', // Electric Yellow
      '#3B82F6', // Neon Blue
      '#10B981', // Neon Mint
      '#E879F9', // Magenta Glow
      '#FF2E4C', // Neon Red
    ],
  },
};

export const PALETTE_LIST = Object.values(COLOR_PALETTES);

export const WHEEL_PALETTE = COLOR_PALETTES.default.colors;

/**
 * Returns the colors array for the given palette ID (falls back to 'default').
 * @param {string} paletteId
 * @returns {string[]}
 */
export function getPaletteColors(paletteId) {
  return (COLOR_PALETTES[paletteId] || COLOR_PALETTES.default).colors;
}

/**
 * Assigns palette slot indices for `count` items such that NO two neighboring items
 * share the same slot — including the wrap-around seam between last and first.
 * @param {number} count
 * @param {number} paletteSize
 * @returns {number[]}
 */
export function buildNonAdjacentSlots(count, paletteSize = 10) {
  if (count <= 0) return [];
  if (count === 1) return [0];

  const result = [];
  for (let i = 0; i < count; i++) {
    let slot = i % paletteSize;
    const prev = i > 0 ? result[i - 1] : -1;
    const isLast = i === count - 1;
    const first = i > 0 ? result[0] : -1;

    if (slot === prev || (isLast && slot === first)) {
      for (let cand = 0; cand < paletteSize; cand++) {
        if (cand !== prev && (!isLast || cand !== first)) {
          slot = cand;
          break;
        }
      }
    }
    result.push(slot);
  }
  return result;
}

/**
 * Picks a stable colorSlot for a newly added item:
 * prefers the least-used slot in the palette while avoiding adjacent collisions with
 * the preceding item and (when closing the circle) the first item.
 * @param {number[]} existingSlots
 * @param {number} [paletteSize=10]
 * @returns {number}
 */
export function pickStableNextSlot(existingSlots, paletteSize = 10) {
  const counts = new Array(paletteSize).fill(0);
  existingSlots.forEach((s) => {
    if (Number.isInteger(s) && s >= 0) {
      counts[s % paletteSize] += 1;
    }
  });

  const prev = existingSlots.length > 0 ? existingSlots[existingSlots.length - 1] % paletteSize : -1;
  const first = existingSlots.length > 1 ? existingSlots[0] % paletteSize : -1;

  let bestSlot = 0;
  let bestScore = Infinity;

  for (let slot = 0; slot < paletteSize; slot++) {
    const collidesPrev = slot === prev ? 1000 : 0;
    const collidesFirst = slot === first ? 500 : 0;
    const score = counts[slot] * 10 + collidesPrev + collidesFirst;
    if (score < bestScore) {
      bestScore = score;
      bestSlot = slot;
    }
  }
  return bestSlot;
}

/**
 * Resolves display hex colors for an ordered list of options using each option's stable `colorSlot`.
 * Preserves every option's exact color whenever possible; ONLY adjusts an individual item's rendered
 * color if two currently-adjacent items (or last↔first) would otherwise collide in the active palette.
 * @param {Array<{ colorSlot?: number }>} items
 * @param {string} [paletteId='default']
 * @returns {string[]}
 */
export function resolveStableNonAdjacentColors(items, paletteId = 'default') {
  const colors = getPaletteColors(paletteId);
  const len = colors.length;
  if (items.length === 0) return [];

  const resolved = items.map((item, idx) => {
    const slot = Number.isInteger(item.colorSlot) && item.colorSlot >= 0 ? item.colorSlot : idx;
    return colors[slot % len];
  });

  if (resolved.length === 1) return resolved;

  for (let i = 0; i < resolved.length; i++) {
    const prev = i > 0 ? resolved[i - 1] : null;
    const isLast = i === resolved.length - 1;
    const first = isLast ? resolved[0] : null;
    const next = !isLast && i + 1 < resolved.length ? resolved[i + 1] : null;

    if (resolved[i] === prev || (isLast && resolved[i] === first)) {
      const safe = colors.find((c) => c !== prev && c !== first && c !== next);
      if (safe) resolved[i] = safe;
    }
  }

  return resolved;
}

/**
 * Assigns colors for a circular list of `count` items such that NO two neighboring items
 * share the same color — including the wrap-around seam between the last item and the first item!
 * @param {number} count
 * @param {string} [paletteId='default']
 * @returns {string[]}
 */
export function buildNonAdjacentColors(count, paletteId = 'default') {
  const colors = getPaletteColors(paletteId);
  const slots = buildNonAdjacentSlots(count, colors.length);
  return slots.map((s) => colors[s % colors.length]);
}

/**
 * Computes readable text color ('#FFFFFF' or '#0F172A') for a given hex background using relative luminance.
 * @param {string} hex
 * @returns {'#FFFFFF' | '#0F172A'}
 */
export function getContrastTextColor(hex) {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const toLinear = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.42 ? '#0F172A' : '#FFFFFF';
}
