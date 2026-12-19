import {
  COLOR_PALETTES,
  buildNonAdjacentColors,
  buildNonAdjacentSlots,
  getPaletteColors,
  pickStableNextSlot,
  resolveStableNonAdjacentColors,
} from './palette.js';
import { storageService } from '../services/storage.js';

const MAX_HISTORY_SESSIONS = 40;
const MAX_SAVED_WHEELS = 20;

export const FONT_PRESETS = {
  fredoka: {
    id: 'fredoka',
    name: 'עגול ושמח',
    sampleTitle: 'סובב ונסגור',
    sampleBody: 'כי למי יש כוח להחליט',
    canvasFont: "'FredokaLocal', system-ui, sans-serif",
    bodyFont: "'AssistantLocal', system-ui, sans-serif",
  },
  rubik: {
    id: 'rubik',
    name: 'נקי ומודרני',
    sampleTitle: 'סובב ונסגור',
    sampleBody: 'כי למי יש כוח להחליט',
    canvasFont: "'RubikLocal', system-ui, sans-serif",
    bodyFont: "'RubikLocal', system-ui, sans-serif",
  },
  playpen: {
    id: 'playpen',
    name: 'כתב יד כיפי',
    sampleTitle: 'סובב ונסגור',
    sampleBody: 'כי למי יש כוח להחליט',
    canvasFont: "'PlaypenLocal', system-ui, sans-serif",
    bodyFont: "'HeeboLocal', system-ui, sans-serif",
  },
};

export const STEP_LABEL_MODES = {
  numbers: { id: 'numbers', name: '#1' },
  weekdays: { id: 'weekdays', name: 'ימי השבוע' },
  ranks: { id: 'ranks', name: 'מקומות' },
};

const HEBREW_WEEKDAYS = [
  'יום ראשון',
  'יום שני',
  'יום שלישי',
  'יום רביעי',
  'יום חמישי',
  'יום שישי',
  'שבת',
];

export function formatStepLabel(step, labelStyle = 'numbers', mode = 'single') {
  if (mode !== 'deductive' || labelStyle === 'numbers') {
    return `#${step}`;
  }
  if (labelStyle === 'weekdays') {
    const day = HEBREW_WEEKDAYS[(step - 1) % 7];
    const weekNum = Math.floor((step - 1) / 7) + 1;
    return weekNum === 1 ? day : `${day} (שבוע ${weekNum})`;
  }
  if (labelStyle === 'ranks') {
    if (step === 1) return '🥇 מקום 1';
    if (step === 2) return '🥈 מקום 2';
    if (step === 3) return '🥉 מקום 3';
    return `מקום ${step}`;
  }
  return `#${step}`;
}

/**
 * Computes digital root (1..9) of any positive integer (e.g. 27 -> 9, 777 -> 3).
 * @param {number} n
 */
function digitalRoot(n) {
  const abs = Math.abs(Math.floor(n));
  if (abs === 0) return 0;
  return ((abs - 1) % 9) + 1;
}

/**
 * Evaluates whether the current spin triggered a special "Lucky Number" Easter Egg!
 * Works meaningfully for small (7), medium (27), and large (777, 1995) lucky numbers alike.
 * @param {number | null} luckyNumber
 * @param {{ totalSpins: number, winnerPosition: number, now?: Date }} ctx
 * @returns {{ hit: boolean, message: string } | null}
 */
export function evaluateLuckyHit(luckyNumber, ctx) {
  if (luckyNumber === null || luckyNumber === undefined || !Number.isFinite(luckyNumber) || luckyNumber < 0) {
    return null;
  }

  const num = Math.floor(luckyNumber);
  const now = ctx.now || new Date();
  const minute = now.getMinutes();
  const timeStr = now.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });

  // 1. Lifetime spin count hit (e.g. Spin #27, #54, #81...)
  if (num > 0 && ctx.totalSpins > 0 && ctx.totalSpins % num === 0) {
    return {
      hit: true,
      message: `🍀 סיבוב #${ctx.totalSpins}! מספר המזל ${num} התעורר — היקום חתם על זה!`,
    };
  }

  // 2. Exact clock minute match (works for any lucky number 0..59, e.g. 11:27!)
  if (num <= 59 && minute === num) {
    return {
      hit: true,
      message: `🍀 בדיוק ב-${timeStr}! מספר המזל ${num} הופיע בשעון — אישור קוסמי סופי!`,
    };
  }

  // 3. Exact 1-based position match on wheel/drum (works for #7 or #27 in 25+ drum!)
  if (num >= 1 && ctx.winnerPosition === num) {
    return {
      hit: true,
      message: `🍀 גם פריט #${ctx.winnerPosition} וגם מספר המזל שלך (${num}) — צירוף מקרים מהשמיים!`,
    };
  }

  // 4. Large lucky numbers (>= 60): clock minute matches (num % 60) OR digital root on every 5th spin
  if (num >= 60) {
    if (minute === num % 60) {
      return {
        hit: true,
        message: `🍀 תדר המספר ${num} התחבר בדיוק ב-${timeStr} — התוצאה מאושרת קוסמית!`,
      };
    }
    const root = digitalRoot(num);
    if (ctx.winnerPosition === root && ctx.totalSpins % 5 === 0) {
      return {
        hit: true,
        message: `🍀 צמצום המזל של ${num} הוא ${root} — והפריט #${root} ניצח!`,
      };
    }
  }

  return null;
}

export const BUILTIN_TEMPLATES = [
  {
    id: 'tpl_food',
    name: '🍕 מה אוכלים הערב?',
    mode: 'single',
    labelStyle: 'numbers',
    options: ['פיצה 🍕', 'סושי 🍣', 'המבורגר 🍔', 'סלט 🥗', 'פסטה 🍝', 'מוקפץ 🍜'],
  },
  {
    id: 'tpl_week_dinners',
    name: '📅 7 ארוחות השבוע',
    mode: 'deductive',
    labelStyle: 'weekdays',
    options: [
      'פסטה ברוטב עגבניות 🍝',
      'שקשוקה 🍳',
      'שניצל וצ׳יפס 🍗',
      'מוקפץ אסייתי 🍜',
      'מרק עדשים 🍲',
      'טוסטים וסלט 🥪',
      'פיצה ביתית 🍕',
    ],
  },
  {
    id: 'tpl_yes_no',
    name: '⚡ כן או לא?',
    mode: 'single',
    labelStyle: 'numbers',
    options: ['לגמרי כן! ✅', 'עדיף שלא ❌', 'תנסו שוב 🔄', 'כן, אבל מחר 😉'],
  },
  {
    id: 'tpl_movie',
    name: '🎬 איזה סרט רואים?',
    mode: 'single',
    labelStyle: 'numbers',
    options: ['קומדיה 😂', 'מתח / אקשן 💥', 'דוקו מעניין 🎥', 'מדע בדיוני 🚀', 'דרמה טובה 🎭', 'אנימציה ✨'],
  },
];

export const DEFAULT_OPTIONS_BY_MODE = {
  single: ['פיצה 🍕', 'סושי 🍣', 'המבורגר 🍔', 'סלט 🥗'],
  deductive: ['פסטה 🍝', 'שקשוקה 🍳', 'שניצל 🍗', 'מוקפץ 🍜', 'מרק עדשים 🍲'],
};

function createId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function createEmptySession(mode, labelStyle = 'numbers') {
  return {
    id: createId('sess'),
    mode,
    labelStyle: mode === 'deductive' ? labelStyle : 'numbers',
    startedAt: Date.now(),
    completed: false,
    eliminatedIds: [],
    pickCountsByOptionId: {},
    picks: [],
  };
}

function buildDefaultOptions(mode) {
  const texts = DEFAULT_OPTIONS_BY_MODE[mode] || DEFAULT_OPTIONS_BY_MODE.single;
  const slots = buildNonAdjacentSlots(texts.length, 10);
  return texts.map((text, idx) => ({
    id: createId(`opt_${mode}_${idx}`),
    text,
    weight: 1,
    colorSlot: slots[idx],
  }));
}

function detectInitialTheme() {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

function createInitialState() {
  return {
    version: 4,
    mode: 'single',
    theme: detectInitialTheme(),
    font: 'fredoka',
    palette: 'default',
    soundEnabled: true,
    weightsEnabled: false,
    weightsDecrementInDeductive: false,
    luckyNumber: null,
    totalSpins: 0,
    modes: {
      single: {
        labelStyle: 'numbers',
        options: buildDefaultOptions('single'),
        activeSession: createEmptySession('single', 'numbers'),
      },
      deductive: {
        labelStyle: 'numbers',
        options: buildDefaultOptions('deductive'),
        activeSession: createEmptySession('deductive', 'numbers'),
      },
    },
    savedWheels: [],
    history: [],
  };
}

function clampWeight(w) {
  const n = Math.round(Number(w));
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(5, n);
}

function sanitizeLuckyNumber(val) {
  if (val === null || val === undefined || val === '') return null;
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.min(999999, n);
}

function sanitizeOptions(rawOptions, fallbackMode, allowEmpty = false) {
  if (!Array.isArray(rawOptions)) return buildDefaultOptions(fallbackMode);
  const filtered = rawOptions.filter((o) => o && typeof o.text === 'string' && o.text.trim().length > 0);
  const fallbackSlots = buildNonAdjacentSlots(filtered.length, 10);
  const cleaned = filtered.map((o, idx) => ({
    id: typeof o.id === 'string' ? o.id : createId(`opt${idx}`),
    text: o.text.trim(),
    weight: clampWeight(o.weight),
    colorSlot: Number.isInteger(o.colorSlot) && o.colorSlot >= 0 ? o.colorSlot : fallbackSlots[idx],
  }));
  if (cleaned.length === 0 && !allowEmpty) return [];
  return cleaned;
}

function sanitizeModeBucket(rawBucket, mode) {
  const labelStyle =
    mode === 'deductive' && STEP_LABEL_MODES[rawBucket?.labelStyle]
      ? rawBucket.labelStyle
      : 'numbers';

  const options = sanitizeOptions(rawBucket?.options, mode, true);
  const optionIdSet = new Set(options.map((o) => o.id));
  const rawSess =
    rawBucket?.activeSession && typeof rawBucket.activeSession === 'object'
      ? rawBucket.activeSession
      : createEmptySession(mode, labelStyle);

  const eliminatedIds = Array.isArray(rawSess.eliminatedIds)
    ? rawSess.eliminatedIds.filter((id) => optionIdSet.has(id))
    : [];

  const picks = Array.isArray(rawSess.picks) ? rawSess.picks : [];

  // Reconstruct or sanitize pickCountsByOptionId
  const pickCountsByOptionId = {};
  if (rawSess.pickCountsByOptionId && typeof rawSess.pickCountsByOptionId === 'object') {
    Object.entries(rawSess.pickCountsByOptionId).forEach(([id, cnt]) => {
      if (optionIdSet.has(id) && Number(cnt) > 0) {
        pickCountsByOptionId[id] = Math.floor(Number(cnt));
      }
    });
  } else {
    picks.forEach((p) => {
      if (p && p.optionId && optionIdSet.has(p.optionId)) {
        pickCountsByOptionId[p.optionId] = (pickCountsByOptionId[p.optionId] || 0) + 1;
      }
    });
  }

  return {
    labelStyle,
    options,
    activeSession: {
      id: typeof rawSess.id === 'string' ? rawSess.id : createId('sess'),
      mode,
      labelStyle: STEP_LABEL_MODES[rawSess.labelStyle] ? rawSess.labelStyle : labelStyle,
      startedAt: typeof rawSess.startedAt === 'number' ? rawSess.startedAt : Date.now(),
      completed: Boolean(rawSess.completed),
      eliminatedIds,
      pickCountsByOptionId,
      picks,
    },
  };
}

function loadOrInitState() {
  const saved = storageService.load();
  if (!saved || typeof saved !== 'object') {
    return createInitialState();
  }

  const mode = saved.mode === 'deductive' ? 'deductive' : 'single';
  const theme = saved.theme === 'dark' ? 'dark' : 'light';
  const font = FONT_PRESETS[saved.font] ? saved.font : 'fredoka';
  const palette = COLOR_PALETTES[saved.palette] ? saved.palette : 'default';
  const soundEnabled = typeof saved.soundEnabled === 'boolean' ? saved.soundEnabled : true;
  const weightsEnabled = Boolean(saved.weightsEnabled);
  const weightsDecrementInDeductive = Boolean(saved.weightsDecrementInDeductive);
  const luckyNumber = sanitizeLuckyNumber(saved.luckyNumber);
  const totalSpins =
    typeof saved.totalSpins === 'number' && saved.totalSpins >= 0 ? Math.floor(saved.totalSpins) : 0;

  const history = Array.isArray(saved.history) ? saved.history.slice(0, MAX_HISTORY_SESSIONS) : [];
  const savedWheels = Array.isArray(saved.savedWheels)
    ? saved.savedWheels
        .filter((w) => w && typeof w.name === 'string' && Array.isArray(w.options) && w.options.length > 0)
        .slice(0, MAX_SAVED_WHEELS)
    : [];

  if (saved.modes && typeof saved.modes === 'object') {
    return {
      version: 4,
      mode,
      theme,
      font,
      palette,
      soundEnabled,
      weightsEnabled,
      weightsDecrementInDeductive,
      luckyNumber,
      totalSpins,
      modes: {
        single: sanitizeModeBucket(saved.modes.single, 'single'),
        deductive: sanitizeModeBucket(saved.modes.deductive, 'deductive'),
      },
      savedWheels,
      history,
    };
  }

  const migratedBucket = sanitizeModeBucket(
    { options: saved.options, activeSession: saved.activeSession },
    mode
  );
  const otherMode = mode === 'single' ? 'deductive' : 'single';

  return {
    version: 4,
    mode,
    theme,
    font,
    palette,
    soundEnabled,
    weightsEnabled,
    weightsDecrementInDeductive,
    luckyNumber,
    totalSpins,
    modes: {
      [mode]: migratedBucket,
      [otherMode]: {
        labelStyle: 'numbers',
        options: buildDefaultOptions(otherMode),
        activeSession: createEmptySession(otherMode, 'numbers'),
      },
    },
    savedWheels,
    history,
  };
}

export function encodeSharePayload(payload) {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeSharePayload(encoded) {
  const pad = encoded.length % 4 === 0 ? '' : '='.repeat(4 - (encoded.length % 4));
  const b64 = encoded.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

export class SessionStore {
  constructor() {
    this.state = loadOrInitState();
    /** @type {Set<() => void>} */
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    storageService.save(this.state);
    this.listeners.forEach((fn) => fn());
  }

  getModeBucket(mode = this.state.mode) {
    return this.state.modes[mode];
  }

  isMultiPickWeightsActive() {
    return Boolean(this.state.weightsEnabled && this.state.weightsDecrementInDeductive);
  }

  /**
   * Computes remaining weight for an option in deductive mode.
   */
  getRemainingWeight(opt, session) {
    const baseWeight = this.state.weightsEnabled ? clampWeight(opt.weight) : 1;
    if (this.isMultiPickWeightsActive()) {
      const pickedCount = (session.pickCountsByOptionId && session.pickCountsByOptionId[opt.id]) || 0;
      return Math.max(0, baseWeight - pickedCount);
    }
    return session.eliminatedIds.includes(opt.id) ? 0 : baseWeight;
  }

  /**
   * Returns active wheel/drum options decorated with circular non-adjacent colors
   * and live effectiveWeight (decremented per pick when weightsDecrementInDeductive is ON).
   */
  getWheelOptions(mode = this.state.mode) {
    const bucket = this.getModeBucket(mode);
    const activeEntries = [];

    bucket.options.forEach((opt) => {
      if (mode === 'single') {
        activeEntries.push({
          ...opt,
          effectiveWeight: this.state.weightsEnabled ? clampWeight(opt.weight) : 1,
        });
      } else {
        const rem = this.getRemainingWeight(opt, bucket.activeSession);
        if (rem > 0) {
          activeEntries.push({
            ...opt,
            effectiveWeight: rem,
          });
        }
      }
    });

    const colors = resolveStableNonAdjacentColors(activeEntries, this.state.palette);
    return activeEntries.map((opt, idx) => ({
      ...opt,
      color: colors[idx],
    }));
  }

  /**
   * Returns options completely exhausted/eliminated in the current deductive session.
   */
  getEliminatedOptions() {
    const bucket = this.getModeBucket('deductive');
    return bucket.options.filter(
      (opt) => this.getRemainingWeight(opt, bucket.activeSession) === 0
    );
  }

  /**
   * Total remaining picks left in the current deductive session (accounts for multi-pick weights).
   */
  getTotalRemainingPicksInDeductive() {
    const active = this.getWheelOptions('deductive');
    if (this.isMultiPickWeightsActive()) {
      return active.reduce((sum, o) => sum + o.effectiveWeight, 0);
    }
    return active.length;
  }

  archiveSessionIfNonEmpty(mode = this.state.mode) {
    const bucket = this.getModeBucket(mode);
    const sess = bucket.activeSession;
    if (!sess.picks || sess.picks.length === 0) return false;

    const paletteColors = resolveStableNonAdjacentColors(bucket.options, this.state.palette);
    const optionsSnapshot = bucket.options.map((o, idx) => ({
      text: o.text,
      weight: clampWeight(o.weight),
      colorSlot: o.colorSlot,
      color: paletteColors[idx],
    }));

    const entry = {
      id: sess.id,
      mode: sess.mode,
      labelStyle: sess.labelStyle || bucket.labelStyle || 'numbers',
      startedAt: sess.startedAt,
      endedAt: Date.now(),
      completed: sess.completed,
      optionsSnapshot,
      picks: sess.picks.map((p) => ({ ...p })),
    };

    this.state.history = [entry, ...this.state.history].slice(0, MAX_HISTORY_SESSIONS);
    return true;
  }

  startNewSession(mode = this.state.mode) {
    const archived = this.archiveSessionIfNonEmpty(mode);
    const bucket = this.getModeBucket(mode);
    bucket.activeSession = createEmptySession(mode, bucket.labelStyle);
    this.notify();
    return { archived };
  }

  setMode(newMode) {
    if (newMode !== 'single' && newMode !== 'deductive') return;
    if (this.state.mode === newMode) return;
    this.state.mode = newMode;
    this.notify();
  }

  toggleMode() {
    this.setMode(this.state.mode === 'single' ? 'deductive' : 'single');
  }

  setDeductiveLabelStyle(styleId) {
    if (!STEP_LABEL_MODES[styleId]) return;
    const bucket = this.getModeBucket('deductive');
    bucket.labelStyle = styleId;
    bucket.activeSession.labelStyle = styleId;
    this.notify();
  }

  setTheme(theme) {
    this.state.theme = theme === 'dark' ? 'dark' : 'light';
    this.notify();
  }

  toggleTheme() {
    this.setTheme(this.state.theme === 'dark' ? 'light' : 'dark');
  }

  setFont(fontId) {
    if (!FONT_PRESETS[fontId]) return;
    this.state.font = fontId;
    this.notify();
  }

  setPalette(paletteId) {
    if (!COLOR_PALETTES[paletteId]) return;
    this.state.palette = paletteId;
    this.notify();
  }

  toggleSound() {
    this.state.soundEnabled = !this.state.soundEnabled;
    this.notify();
  }

  setWeightsEnabled(enabled) {
    this.state.weightsEnabled = Boolean(enabled);
    if (!this.state.weightsEnabled) {
      this.state.weightsDecrementInDeductive = false;
    }
    this.notify();
  }

  setWeightsDecrementInDeductive(enabled) {
    this.state.weightsDecrementInDeductive = Boolean(enabled);
    // Re-sync completion status if toggled mid-session
    const bucket = this.getModeBucket('deductive');
    bucket.activeSession.completed =
      bucket.activeSession.picks.length > 0 && this.getWheelOptions('deductive').length === 0;
    this.notify();
  }

  setLuckyNumber(rawValue) {
    this.state.luckyNumber = sanitizeLuckyNumber(rawValue);
    this.notify();
    return this.state.luckyNumber;
  }

  addOption(rawText) {
    const text = String(rawText ?? '').trim();
    if (!text) return false;
    const bucket = this.getModeBucket();
    const paletteLen = getPaletteColors(this.state.palette).length;
    const existingSlots = bucket.options.map((o, idx) =>
      Number.isInteger(o.colorSlot) ? o.colorSlot : idx
    );
    bucket.options.push({
      id: createId('opt'),
      text,
      weight: 1,
      colorSlot: pickStableNextSlot(existingSlots, paletteLen),
    });
    if (this.state.mode === 'deductive' && bucket.activeSession.completed) {
      bucket.activeSession.completed = false;
    }
    this.notify();
    return true;
  }

  addMultipleOptions(rawText, replaceExisting = false) {
    const lines = String(rawText ?? '')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length === 0) return 0;

    const mode = this.state.mode;
    const bucket = this.getModeBucket(mode);
    const paletteLen = getPaletteColors(this.state.palette).length;

    if (replaceExisting) {
      this.archiveSessionIfNonEmpty(mode);
      const slots = buildNonAdjacentSlots(lines.length, paletteLen);
      bucket.options = lines.map((text, idx) => ({
        id: createId(`opt${idx}`),
        text,
        weight: 1,
        colorSlot: slots[idx],
      }));
      bucket.activeSession = createEmptySession(mode, bucket.labelStyle);
    } else {
      lines.forEach((text) => {
        const existingSlots = bucket.options.map((o, idx) =>
          Number.isInteger(o.colorSlot) ? o.colorSlot : idx
        );
        bucket.options.push({
          id: createId('opt'),
          text,
          weight: 1,
          colorSlot: pickStableNextSlot(existingSlots, paletteLen),
        });
      });
      if (mode === 'deductive' && bucket.activeSession.completed) {
        bucket.activeSession.completed = false;
      }
    }

    this.notify();
    return lines.length;
  }

  updateOption(id, rawText) {
    const text = String(rawText ?? '').trim();
    if (!text) return false;
    const bucket = this.getModeBucket();
    const item = bucket.options.find((o) => o.id === id);
    if (!item) return false;
    if (item.text === text) return true;
    item.text = text;
    this.notify();
    return true;
  }

  cycleOptionWeight(id) {
    const bucket = this.getModeBucket();
    const item = bucket.options.find((o) => o.id === id);
    if (!item) return 1;
    const current = clampWeight(item.weight);
    item.weight = current >= 5 ? 1 : current + 1;
    if (this.state.mode === 'deductive') {
      const rem = this.getRemainingWeight(item, bucket.activeSession);
      if (rem > 0) {
        bucket.activeSession.eliminatedIds = bucket.activeSession.eliminatedIds.filter((eid) => eid !== id);
        bucket.activeSession.completed = false;
      }
    }
    this.notify();
    return item.weight;
  }

  deleteOption(id) {
    const mode = this.state.mode;
    const bucket = this.getModeBucket(mode);
    bucket.options = bucket.options.filter((o) => o.id !== id);
    bucket.activeSession.eliminatedIds = bucket.activeSession.eliminatedIds.filter((eid) => eid !== id);
    if (bucket.activeSession.pickCountsByOptionId) {
      delete bucket.activeSession.pickCountsByOptionId[id];
    }
    if (mode === 'deductive') {
      const remaining = this.getWheelOptions('deductive');
      if (remaining.length === 0 && bucket.activeSession.picks.length > 0) {
        bucket.activeSession.completed = true;
      }
    }
    this.notify();
  }

  clearCurrentOptions() {
    const mode = this.state.mode;
    const bucket = this.getModeBucket(mode);
    const archived = this.archiveSessionIfNonEmpty(mode);
    bucket.options = [];
    bucket.activeSession = createEmptySession(mode, bucket.labelStyle);
    this.notify();
    return { archived };
  }

  loadSampleOptions() {
    const mode = this.state.mode;
    const bucket = this.getModeBucket(mode);
    bucket.options = buildDefaultOptions(mode);
    bucket.activeSession = createEmptySession(mode, bucket.labelStyle);
    this.notify();
  }

  shuffleCurrentOptions() {
    const bucket = this.getModeBucket();
    if (bucket.options.length < 2) return false;
    const arr = [...bucket.options];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    bucket.options = arr;
    this.notify();
    return true;
  }

  restoreEliminatedOption(id) {
    const bucket = this.getModeBucket('deductive');
    bucket.activeSession.eliminatedIds = bucket.activeSession.eliminatedIds.filter((eid) => eid !== id);
    if (bucket.activeSession.pickCountsByOptionId) {
      delete bucket.activeSession.pickCountsByOptionId[id];
    }
    bucket.activeSession.completed = false;
    this.notify();
  }

  undoLastPick() {
    const mode = this.state.mode;
    const bucket = this.getModeBucket(mode);
    const picks = bucket.activeSession.picks;
    if (picks.length === 0) return null;

    const last = picks.pop();
    if (mode === 'deductive' && last.optionId) {
      const counts = bucket.activeSession.pickCountsByOptionId || {};
      const nextCount = Math.max(0, (counts[last.optionId] || 1) - 1);
      if (nextCount === 0) {
        delete counts[last.optionId];
      } else {
        counts[last.optionId] = nextCount;
      }
      bucket.activeSession.pickCountsByOptionId = counts;
      bucket.activeSession.eliminatedIds = bucket.activeSession.eliminatedIds.filter(
        (eid) => eid !== last.optionId
      );
      bucket.activeSession.completed = false;
    }
    this.notify();
    return last;
  }

  /**
   * Records a winning pick, increments lifetime spin counter, and evaluates Lucky Number Easter Egg!
   * @param {{ id: string, text: string, color: string }} option
   * @param {number} [winnerPosition=1] 1-based position on the wheel/drum when picked
   */
  recordPick(option, winnerPosition = 1) {
    const mode = this.state.mode;
    const bucket = this.getModeBucket(mode);

    this.state.totalSpins = (this.state.totalSpins || 0) + 1;
    const luckyHit = evaluateLuckyHit(this.state.luckyNumber, {
      totalSpins: this.state.totalSpins,
      winnerPosition,
    });

    const pick = {
      step: bucket.activeSession.picks.length + 1,
      optionId: option.id,
      text: option.text,
      color: option.color,
      timestamp: Date.now(),
    };

    bucket.activeSession.picks.push(pick);

    let completedSession = false;
    let remainingForOption = 0;

    if (mode === 'deductive') {
      const counts = bucket.activeSession.pickCountsByOptionId || {};
      counts[option.id] = (counts[option.id] || 0) + 1;
      bucket.activeSession.pickCountsByOptionId = counts;

      const masterOpt = bucket.options.find((o) => o.id === option.id);
      if (this.isMultiPickWeightsActive() && masterOpt) {
        remainingForOption = Math.max(0, clampWeight(masterOpt.weight) - counts[option.id]);
        if (remainingForOption === 0 && !bucket.activeSession.eliminatedIds.includes(option.id)) {
          bucket.activeSession.eliminatedIds.push(option.id);
        }
      } else {
        if (!bucket.activeSession.eliminatedIds.includes(option.id)) {
          bucket.activeSession.eliminatedIds.push(option.id);
        }
      }

      const remainingWheelOptions = this.getWheelOptions('deductive');
      const totalRemainingPicks = this.getTotalRemainingPicksInDeductive();
      if (remainingWheelOptions.length === 0) {
        bucket.activeSession.completed = true;
        completedSession = true;
      }

      this.notify();
      return {
        pick,
        remainingCount: totalRemainingPicks,
        remainingUniqueCount: remainingWheelOptions.length,
        remainingForOption,
        completedSession,
        luckyHit,
      };
    }

    this.notify();
    return {
      pick,
      remainingCount: bucket.options.length,
      remainingUniqueCount: bucket.options.length,
      remainingForOption: 0,
      completedSession: false,
      luckyHit,
    };
  }

  // ---------- Saved Wheels & Templates ----------

  saveCurrentWheel(rawName) {
    const name = String(rawName ?? '').trim();
    const mode = this.state.mode;
    const bucket = this.getModeBucket(mode);
    if (!name || bucket.options.length === 0) return null;

    const existingIdx = this.state.savedWheels.findIndex(
      (w) => w.name === name && w.mode === mode
    );

    const entry = {
      id: existingIdx >= 0 ? this.state.savedWheels[existingIdx].id : createId('wheel'),
      name,
      mode,
      labelStyle: bucket.labelStyle,
      updatedAt: Date.now(),
      options: bucket.options.map((o) => ({
        text: o.text,
        weight: clampWeight(o.weight),
        colorSlot: o.colorSlot,
      })),
    };

    if (existingIdx >= 0) {
      this.state.savedWheels.splice(existingIdx, 1);
    }
    this.state.savedWheels = [entry, ...this.state.savedWheels].slice(0, MAX_SAVED_WHEELS);
    this.notify();
    return entry;
  }

  loadSavedOrTemplate(presetId) {
    const custom = this.state.savedWheels.find((w) => w.id === presetId);
    const tpl = BUILTIN_TEMPLATES.find((t) => t.id === presetId);
    const target = custom || tpl;
    if (!target) return null;

    const targetMode = target.mode === 'deductive' ? 'deductive' : 'single';
    this.archiveSessionIfNonEmpty(targetMode);
    this.state.mode = targetMode;

    const bucket = this.getModeBucket(targetMode);
    if (targetMode === 'deductive' && target.labelStyle && STEP_LABEL_MODES[target.labelStyle]) {
      bucket.labelStyle = target.labelStyle;
    }

    const paletteLen = getPaletteColors(this.state.palette).length;
    const slots = buildNonAdjacentSlots(target.options.length, paletteLen);
    bucket.options = target.options.map((item, idx) => {
      if (typeof item === 'string') {
        return { id: createId(`opt${idx}`), text: item, weight: 1, colorSlot: slots[idx] };
      }
      return {
        id: createId(`opt${idx}`),
        text: String(item.text || '').trim(),
        weight: clampWeight(item.weight),
        colorSlot: Number.isInteger(item.colorSlot) ? item.colorSlot : slots[idx],
      };
    });

    bucket.activeSession = createEmptySession(targetMode, bucket.labelStyle);
    this.notify();
    return target;
  }

  deleteSavedWheel(wheelId) {
    this.state.savedWheels = this.state.savedWheels.filter((w) => w.id !== wheelId);
    this.notify();
  }

  // ---------- Shareable Link ----------

  buildShareUrl() {
    const mode = this.state.mode;
    const bucket = this.getModeBucket(mode);
    const hasWeights =
      this.state.weightsEnabled && bucket.options.some((o) => clampWeight(o.weight) > 1);

    const payload = {
      m: mode === 'deductive' ? 'd' : 's',
      l: bucket.labelStyle || 'numbers',
      w: hasWeights ? 1 : 0,
      wd: hasWeights && this.state.weightsDecrementInDeductive ? 1 : 0,
      o: bucket.options.map((o) => (hasWeights ? [o.text, clampWeight(o.weight)] : o.text)),
    };

    const encoded = encodeSharePayload(payload);
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}#share=${encoded}`;
  }

  applySharedPayload(encoded) {
    try {
      const data = decodeSharePayload(encoded);
      if (!data || !Array.isArray(data.o) || data.o.length === 0) return false;

      const targetMode = data.m === 'd' ? 'deductive' : 'single';
      this.archiveSessionIfNonEmpty(targetMode);
      this.state.mode = targetMode;

      const bucket = this.getModeBucket(targetMode);
      if (targetMode === 'deductive' && STEP_LABEL_MODES[data.l]) {
        bucket.labelStyle = data.l;
      }
      if (data.w === 1) {
        this.state.weightsEnabled = true;
      }
      if (data.wd === 1) {
        this.state.weightsDecrementInDeductive = true;
      }

      const paletteLen = getPaletteColors(this.state.palette).length;
      const slots = buildNonAdjacentSlots(data.o.length, paletteLen);
      bucket.options = data.o
        .map((entry, idx) => {
          if (Array.isArray(entry)) {
            const text = String(entry[0] ?? '').trim();
            return text
              ? { id: createId(`sh${idx}`), text, weight: clampWeight(entry[1]), colorSlot: slots[idx] }
              : null;
          }
          const text = String(entry ?? '').trim();
          return text ? { id: createId(`sh${idx}`), text, weight: 1, colorSlot: slots[idx] } : null;
        })
        .filter(Boolean);

      if (bucket.options.length === 0) return false;
      bucket.activeSession = createEmptySession(targetMode, bucket.labelStyle);
      this.notify();
      return true;
    } catch {
      return false;
    }
  }

  // ---------- History ----------

  loadFromHistory(sessionId) {
    const target = this.state.history.find((h) => h.id === sessionId);
    if (!target || !Array.isArray(target.optionsSnapshot) || target.optionsSnapshot.length === 0) {
      return false;
    }
    const targetMode = target.mode === 'deductive' ? 'deductive' : 'single';
    this.archiveSessionIfNonEmpty(targetMode);
    this.state.mode = targetMode;
    const bucket = this.getModeBucket(targetMode);
    if (targetMode === 'deductive' && STEP_LABEL_MODES[target.labelStyle]) {
      bucket.labelStyle = target.labelStyle;
    }
    const paletteLen = getPaletteColors(this.state.palette).length;
    const slots = buildNonAdjacentSlots(target.optionsSnapshot.length, paletteLen);
    bucket.options = target.optionsSnapshot.map((o, idx) => ({
      id: createId(`opt${idx}`),
      text: o.text,
      weight: clampWeight(o.weight),
      colorSlot: Number.isInteger(o.colorSlot) ? o.colorSlot : slots[idx],
    }));
    bucket.activeSession = createEmptySession(targetMode, bucket.labelStyle);
    this.notify();
    return true;
  }

  deleteHistorySession(sessionId) {
    this.state.history = this.state.history.filter((h) => h.id !== sessionId);
    this.notify();
  }

  clearHistory() {
    this.state.history = [];
    this.notify();
  }
}
