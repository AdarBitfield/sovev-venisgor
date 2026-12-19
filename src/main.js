import { PALETTE_LIST, getPaletteColors } from './core/palette.js';
import {
  BUILTIN_TEMPLATES,
  FONT_PRESETS,
  SessionStore,
  formatStepLabel,
} from './core/sessionStore.js';
import { feedbackService } from './services/feedback.js';
import { WheelRenderer } from './ui/wheelCanvas.js';
import { DrumReelRenderer } from './ui/drumReel.js';
import { ConfettiEngine } from './ui/confetti.js';

const DRUM_THRESHOLD = 25;

const store = new SessionStore();

// DOM references
const el = {
  html: document.documentElement,
  metaThemeColor: document.getElementById('meta-theme-color'),
  confettiCanvas: document.getElementById('confetti-canvas'),

  // Wheel & Drum stages
  liveTicker: document.getElementById('live-ticker'),
  liveTickerDot: document.getElementById('live-ticker-dot'),
  liveTickerText: document.getElementById('live-ticker-text'),
  wheelStage: document.getElementById('wheel-stage'),
  wheelCanvas: document.getElementById('wheel-canvas'),
  wheelPointer: document.getElementById('wheel-pointer'),
  drumStage: document.getElementById('drum-stage'),
  drumCanvas: document.getElementById('drum-canvas'),
  drumPointer: document.getElementById('drum-pointer'),

  btnSpin: document.getElementById('btn-spin'),
  btnSpinLabel: document.getElementById('btn-spin-label'),
  spinHint: document.getElementById('spin-hint'),

  // Header controls
  btnInstall: document.getElementById('btn-install'),
  btnHistory: document.getElementById('btn-history'),
  historyBadge: document.getElementById('history-badge'),
  btnSettings: document.getElementById('btn-settings'),
  btnSound: document.getElementById('btn-sound'),
  iconSoundOn: document.getElementById('icon-sound-on'),
  iconSoundOff: document.getElementById('icon-sound-off'),
  btnTheme: document.getElementById('btn-theme'),
  iconThemeDark: document.getElementById('icon-theme-dark'),
  iconThemeLight: document.getElementById('icon-theme-light'),

  // Mode toggle bar
  modeLabelSingle: document.getElementById('mode-label-single'),
  modeLabelDeductive: document.getElementById('mode-label-deductive'),
  modeToggleSwitch: document.getElementById('mode-toggle-switch'),
  modeDescription: document.getElementById('mode-description'),

  // Active session strip
  sessionStrip: document.getElementById('session-strip'),
  sessionDot: document.getElementById('session-dot'),
  sessionStatusLabel: document.getElementById('session-status-label'),
  sessionCountPill: document.getElementById('session-count-pill'),
  sessionPicksList: document.getElementById('session-picks-list'),
  btnUndoPick: document.getElementById('btn-undo-pick'),
  btnCopyActive: document.getElementById('btn-copy-active'),
  btnNewSession: document.getElementById('btn-new-session'),

  // Saved wheels + Options panel
  presetSelect: document.getElementById('preset-select'),
  btnSaveWheel: document.getElementById('btn-save-wheel'),
  btnShareWheel: document.getElementById('btn-share-wheel'),
  optionsPanelTitle: document.getElementById('options-panel-title'),
  optionsCounter: document.getElementById('options-counter'),
  btnShuffle: document.getElementById('btn-shuffle'),
  btnBulkPaste: document.getElementById('btn-bulk-paste'),
  btnClearAll: document.getElementById('btn-clear-all'),
  labelStyleBar: document.getElementById('label-style-bar'),
  addForm: document.getElementById('add-option-form'),
  optionInput: document.getElementById('option-input'),
  btnAddOption: document.getElementById('btn-add-option'),
  optionsList: document.getElementById('options-list'),
  eliminatedSection: document.getElementById('eliminated-section'),
  eliminatedList: document.getElementById('eliminated-list'),
  btnRestoreAll: document.getElementById('btn-restore-all'),

  // Winner modal
  winnerModal: document.getElementById('winner-modal'),
  winnerCard: document.getElementById('winner-card'),
  winnerStepBadge: document.getElementById('winner-step-badge'),
  winnerHeading: document.getElementById('winner-heading'),
  winnerLuckyBanner: document.getElementById('winner-lucky-banner'),
  winnerSubtext: document.getElementById('winner-subtext'),
  winnerSummaryBox: document.getElementById('winner-summary-box'),
  btnWinnerPrimary: document.getElementById('btn-winner-primary'),
  btnWinnerUndo: document.getElementById('btn-winner-undo'),
  btnWinnerCopy: document.getElementById('btn-winner-copy'),
  btnWinnerClose: document.getElementById('btn-winner-close'),

  // Settings modal
  settingsModal: document.getElementById('settings-modal'),
  btnSettingsClose: document.getElementById('btn-settings-close'),
  btnSettingsDone: document.getElementById('btn-settings-done'),
  fontOptionsGrid: document.getElementById('font-options-grid'),
  paletteOptionsGrid: document.getElementById('palette-options-grid'),
  toggleWeights: document.getElementById('toggle-weights'),
  weightsDeductiveRow: document.getElementById('weights-deductive-row'),
  toggleWeightsDeductive: document.getElementById('toggle-weights-deductive'),
  luckyNumberInput: document.getElementById('lucky-number-input'),
  btnLuckyClear: document.getElementById('btn-lucky-clear'),

  // Save wheel modal
  saveWheelModal: document.getElementById('save-wheel-modal'),
  btnSaveWheelClose: document.getElementById('btn-save-wheel-close'),
  saveWheelForm: document.getElementById('save-wheel-form'),
  saveWheelInput: document.getElementById('save-wheel-input'),
  savedWheelsList: document.getElementById('saved-wheels-list'),

  // Bulk paste modal
  bulkModal: document.getElementById('bulk-modal'),
  btnBulkClose: document.getElementById('btn-bulk-close'),
  bulkTextarea: document.getElementById('bulk-textarea'),
  bulkLineCount: document.getElementById('bulk-line-count'),
  btnBulkAppend: document.getElementById('btn-bulk-append'),
  btnBulkReplace: document.getElementById('btn-bulk-replace'),

  // History drawer
  historyOverlay: document.getElementById('history-overlay'),
  historyDrawer: document.getElementById('history-drawer'),
  btnHistoryClose: document.getElementById('btn-history-close'),
  historyContent: document.getElementById('history-content'),
  historyFooter: document.getElementById('history-footer'),
  btnClearHistory: document.getElementById('btn-clear-history'),

  // Toast
  toast: document.getElementById('toast'),
};

const wheel = new WheelRenderer(el.wheelCanvas);
const drum = new DrumReelRenderer(el.drumCanvas);
const confetti = new ConfettiEngine(el.confettiCanvas);

let isSpinning = false;
let editingOptionId = null;
let pointerTickTimer = 0;
let toastTimer = 0;
let deferredInstallPrompt = null;
let winnerPrimaryAction = 'spin-again';
let shuffleQuipIndex = 0;

// ---------- Utilities ----------

function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.toast.classList.add('hidden');
  }, 2800);
}

function getModeLabel(mode) {
  return mode === 'deductive' ? '📋 עד האחרון' : '🎯 זוכה אחד';
}

function formatRelativeTime(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const timeStr = date.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' });
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (sameDay) return `היום, ${timeStr}`;

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  if (isYesterday) return `אתמול, ${timeStr}`;

  const dateStr = date.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' });
  return `${dateStr}, ${timeStr}`;
}

function formatPicksForClipboard(picks, mode, labelStyle = 'numbers') {
  const header =
    mode === 'deductive'
      ? '📋 סובב ונסגור — תוצאות "עד האחרון":'
      : '🎯 סובב ונסגור — תוצאות "זוכה אחד":';
  const rows = picks.map((p, idx) => {
    const label = formatStepLabel(idx + 1, labelStyle, mode);
    return `${label}: ${p.text}`;
  });
  return [header, ...rows].join('\n');
}

async function copyText(text, successMsg = 'התוצאות הועתקו ללוח!') {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    showToast(successMsg);
  } catch {
    showToast('לא ניתן להעתיק בדפדפן זה');
  }
}

function bouncePointer(pointerEl) {
  pointerEl.classList.add('tick');
  clearTimeout(pointerTickTimer);
  pointerTickTimer = window.setTimeout(() => {
    pointerEl.classList.remove('tick');
  }, 65);
}

function updateLiveTicker(option, visible) {
  if (!visible || !option) {
    el.liveTicker.classList.remove('is-visible');
    return;
  }
  el.liveTickerDot.style.backgroundColor = option.color;
  el.liveTickerText.textContent = option.text;
  el.liveTicker.classList.add('is-visible');
}

function isDrumViewActive() {
  return store.getWheelOptions().length >= DRUM_THRESHOLD;
}

// ---------- Rendering ----------

function renderAppearanceAndSound() {
  const { theme, font, soundEnabled } = store.state;
  const preset = FONT_PRESETS[font] || FONT_PRESETS.fredoka;

  el.html.setAttribute('data-theme', theme);
  el.html.setAttribute('data-font', preset.id);
  el.metaThemeColor.setAttribute('content', theme === 'dark' ? '#0b1120' : '#f4f6fb');

  wheel.setTheme(theme);
  drum.setTheme(theme);
  wheel.setFontFamily(preset.canvasFont);
  drum.setFontFamily(preset.canvasFont);

  el.iconThemeDark.classList.toggle('hidden', theme === 'dark');
  el.iconThemeLight.classList.toggle('hidden', theme !== 'dark');

  feedbackService.setSoundEnabled(soundEnabled);
  el.iconSoundOn.classList.toggle('hidden', !soundEnabled);
  el.iconSoundOff.classList.toggle('hidden', soundEnabled);
}

function renderModeToggle() {
  const { mode } = store.state;
  const isDeductive = mode === 'deductive';

  el.modeToggleSwitch.setAttribute('aria-checked', isDeductive ? 'true' : 'false');
  el.modeToggleSwitch.disabled = isSpinning;
  el.modeLabelSingle.disabled = isSpinning;
  el.modeLabelDeductive.disabled = isSpinning;

  el.modeLabelSingle.classList.toggle('is-active', !isDeductive);
  el.modeLabelDeductive.classList.toggle('is-active-deductive', isDeductive);

  el.modeDescription.textContent = isDeductive
    ? 'כל זוכה יורד מהגלגל'
    : 'זוכה אחד, האפשרויות נשארות';

  el.optionsPanelTitle.textContent = 'אפשרויות';

  el.labelStyleBar.classList.toggle('hidden', !isDeductive);
  if (isDeductive) {
    const activeStyle = store.getModeBucket('deductive').labelStyle || 'numbers';
    el.labelStyleBar.querySelectorAll('.mini-pill').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.labelStyle === activeStyle);
      btn.disabled = isSpinning;
    });
  }
}

function renderPresetSelect() {
  const { savedWheels } = store.state;
  el.presetSelect.disabled = isSpinning;
  el.btnSaveWheel.disabled = isSpinning;
  el.btnShareWheel.disabled = isSpinning || store.getModeBucket().options.length === 0;

  el.presetSelect.innerHTML = '';
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'תבניות ושמורים...';
  el.presetSelect.appendChild(placeholder);

  if (savedWheels.length > 0) {
    const customGroup = document.createElement('optgroup');
    customGroup.label = '⭐ שמורים שלי';
    savedWheels.forEach((w) => {
      const opt = document.createElement('option');
      opt.value = w.id;
      opt.textContent = `${w.name} (${w.options.length})`;
      customGroup.appendChild(opt);
    });
    el.presetSelect.appendChild(customGroup);
  }

  const tplGroup = document.createElement('optgroup');
  tplGroup.label = '✨ תבניות מוכנות';
  BUILTIN_TEMPLATES.forEach((t) => {
    const opt = document.createElement('option');
    opt.value = t.id;
    opt.textContent = t.name;
    tplGroup.appendChild(opt);
  });
  el.presetSelect.appendChild(tplGroup);
}

function renderSessionStrip() {
  const { mode } = store.state;
  const bucket = store.getModeBucket();
  const { activeSession } = bucket;
  const picks = activeSession.picks;
  const labelStyle = activeSession.labelStyle || bucket.labelStyle || 'numbers';

  if (picks.length === 0) {
    el.sessionStrip.classList.add('hidden');
    return;
  }

  el.sessionStrip.classList.remove('hidden');
  el.sessionDot.classList.toggle('completed', activeSession.completed);
  el.sessionStatusLabel.textContent = activeSession.completed ? 'הסבב הושלם ✓' : 'סבב פעיל';
  el.sessionCountPill.textContent = picks.length === 1 ? 'בחירה 1' : `${picks.length} בחירות`;

  el.btnNewSession.disabled = isSpinning;
  el.btnUndoPick.disabled = isSpinning;
  el.sessionPicksList.innerHTML = '';

  picks.forEach((p, idx) => {
    const stepText = formatStepLabel(idx + 1, labelStyle, mode);
    const chip = document.createElement('span');
    chip.className = 'pick-chip';
    chip.title = `${stepText}: ${p.text}`;

    const num = document.createElement('span');
    num.className = 'pick-chip-num';
    num.textContent = stepText;

    const dot = document.createElement('span');
    dot.className = 'pick-chip-dot';
    dot.style.backgroundColor = p.color;

    const txt = document.createElement('span');
    txt.className = 'pick-chip-text';
    txt.textContent = p.text;

    chip.append(num, dot, txt);
    el.sessionPicksList.appendChild(chip);
  });
}

function renderStageAndSpinButton() {
  const { mode } = store.state;
  const bucket = store.getModeBucket();
  const { options, activeSession } = bucket;
  const labelStyle = activeSession.labelStyle || bucket.labelStyle || 'numbers';
  const wheelOptions = store.getWheelOptions();
  const useDrum = wheelOptions.length >= DRUM_THRESHOLD;

  const emptyMessage =
    mode === 'deductive' && options.length > 0 && wheelOptions.length === 0
      ? 'כל האפשרויות נבחרו! 🎉'
      : 'הוסיפו אפשרויות';

  el.wheelStage.classList.toggle('hidden', useDrum);
  el.drumStage.classList.toggle('hidden', !useDrum);

  if (useDrum) {
    drum.setOptions(wheelOptions);
    drum.resize();
  } else {
    wheel.setOptions(wheelOptions, emptyMessage);
    wheel.resize();
  }

  el.spinHint.classList.remove('warning');

  if (isSpinning) {
    el.btnSpin.disabled = true;
    el.btnSpin.classList.remove('spin-btn-finish');
    el.btnSpinLabel.textContent = useDrum ? 'התוף רץ...' : 'מסתובב...';
    el.spinHint.textContent = '';
    return;
  }

  if (mode === 'deductive') {
    const nextStepLabel = formatStepLabel(activeSession.picks.length + 1, labelStyle, 'deductive');
    const totalRemainingPicks = store.getTotalRemainingPicksInDeductive();
    const totalPlannedPicks = store.isMultiPickWeightsActive()
      ? options.reduce((sum, o) => sum + (o.weight || 1), 0)
      : options.length;

    if (options.length < 2 && activeSession.picks.length === 0) {
      el.btnSpin.disabled = true;
      el.btnSpin.classList.remove('spin-btn-finish');
      el.btnSpinLabel.textContent = 'סובב! 🎲';
      el.spinHint.textContent = 'הוסיפו לפחות 2 אפשרויות';
      el.spinHint.classList.add('warning');
    } else if (wheelOptions.length === 0 && activeSession.picks.length > 0) {
      el.btnSpin.disabled = false;
      el.btnSpin.classList.add('spin-btn-finish');
      el.btnSpinLabel.textContent = 'התחל סבב חדש 🔄';
      el.spinHint.textContent = 'הסבב הושלם';
    } else if (wheelOptions.length === 1 && activeSession.picks.length > 0) {
      el.btnSpin.disabled = false;
      el.btnSpin.classList.add('spin-btn-finish');
      el.btnSpinLabel.textContent = `השלם: ${nextStepLabel} ✨`;
      el.spinHint.textContent = `נותר: ${wheelOptions[0].text}`;
    } else if (wheelOptions.length < 2) {
      el.btnSpin.disabled = true;
      el.btnSpin.classList.remove('spin-btn-finish');
      el.btnSpinLabel.textContent = 'סובב! 🎲';
      el.spinHint.textContent = 'הוסיפו לפחות 2 אפשרויות';
      el.spinHint.classList.add('warning');
    } else {
      el.btnSpin.disabled = false;
      el.btnSpin.classList.remove('spin-btn-finish');
      el.btnSpinLabel.textContent =
        activeSession.picks.length === 0 && labelStyle === 'numbers'
          ? 'סובב! 🎲'
          : `סובב ל-${nextStepLabel} 🎲`;
      el.spinHint.textContent = `נותרו ${totalRemainingPicks} מתוך ${totalPlannedPicks}`;
    }
    return;
  }

  // Single pick mode ("זוכה אחד") — clean, zero clutter below CTA when ready!
  el.btnSpin.classList.remove('spin-btn-finish');
  if (wheelOptions.length < 2) {
    el.btnSpin.disabled = true;
    el.btnSpinLabel.textContent = 'סובב! 🎲';
    el.spinHint.textContent = 'הוסיפו לפחות 2 אפשרויות';
    el.spinHint.classList.add('warning');
  } else {
    el.btnSpin.disabled = false;
    el.btnSpinLabel.textContent = 'סובב! 🎲';
    el.spinHint.textContent = '';
  }
}

function renderOptionsPanel() {
  const { mode, weightsEnabled } = store.state;
  const bucket = store.getModeBucket();
  const { options, activeSession } = bucket;
  const labelStyle = activeSession.labelStyle || bucket.labelStyle || 'numbers';
  const wheelOptions = store.getWheelOptions();
  const eliminatedOptions = mode === 'deductive' ? store.getEliminatedOptions() : [];

  if (mode === 'deductive' && (eliminatedOptions.length > 0 || activeSession.picks.length > 0)) {
    const totalRem = store.getTotalRemainingPicksInDeductive();
    const totalAll = store.isMultiPickWeightsActive()
      ? options.reduce((sum, o) => sum + (o.weight || 1), 0)
      : options.length;
    el.optionsCounter.textContent = `נותרו ${totalRem} מתוך ${totalAll}`;
  } else {
    el.optionsCounter.textContent = `${options.length}`;
  }

  el.optionInput.disabled = isSpinning;
  el.btnAddOption.disabled = isSpinning;
  el.btnShuffle.disabled = isSpinning || options.length < 2;
  el.btnBulkPaste.disabled = isSpinning;
  el.btnClearAll.disabled = isSpinning || options.length === 0;
  el.btnRestoreAll.disabled = isSpinning;

  el.optionsList.innerHTML = '';
  if (wheelOptions.length === 0) {
    const emptyLi = document.createElement('li');
    emptyLi.className = 'options-empty';
    if (mode === 'deductive' && options.length > 0) {
      emptyLi.textContent = 'כל האפשרויות נבחרו בסבב הזה 🎉';
    } else {
      const msg = document.createElement('span');
      msg.textContent = 'הרשימה ריקה';
      const sampleBtn = document.createElement('button');
      sampleBtn.type = 'button';
      sampleBtn.className = 'text-btn';
      sampleBtn.textContent = 'טען דוגמה מהירה ✨';
      sampleBtn.addEventListener('click', () => {
        store.loadSampleOptions();
        showToast('נטענו אפשרויות לדוגמה');
      });
      emptyLi.append(msg, sampleBtn);
    }
    el.optionsList.appendChild(emptyLi);
  } else {
    wheelOptions.forEach((opt) => {
      const li = document.createElement('li');
      li.className = 'option-item';

      const colorDot = document.createElement('span');
      colorDot.className = 'option-color';
      colorDot.style.backgroundColor = opt.color;

      li.appendChild(colorDot);

      if (editingOptionId === opt.id && !isSpinning) {
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'option-inline-input';
        editInput.value = opt.text;
        editInput.maxLength = 80;
        editInput.setAttribute('aria-label', 'ערוך אפשרות');

        const commitEdit = () => {
          const val = editInput.value.trim();
          editingOptionId = null;
          if (!val) {
            showToast('אי אפשר לשמור אפשרות ריקה');
            render();
            return;
          }
          store.updateOption(opt.id, val);
        };

        editInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commitEdit();
          } else if (e.key === 'Escape') {
            editingOptionId = null;
            render();
          }
        });
        editInput.addEventListener('blur', commitEdit);

        li.appendChild(editInput);
        el.optionsList.appendChild(li);
        queueMicrotask(() => {
          editInput.focus();
          editInput.select();
        });
        return;
      }

      const textBtn = document.createElement('button');
      textBtn.type = 'button';
      textBtn.className = 'option-text-btn';
      textBtn.textContent = opt.text;
      textBtn.title = 'לחצו לעריכה';
      textBtn.disabled = isSpinning;
      textBtn.addEventListener('click', () => {
        if (isSpinning) return;
        editingOptionId = opt.id;
        renderOptionsPanel();
      });

      li.appendChild(textBtn);

      if (weightsEnabled) {
        const baseW = opt.weight || 1;
        const remW = opt.effectiveWeight || 1;
        const showRemainingFraction =
          mode === 'deductive' && store.isMultiPickWeightsActive() && remW < baseW;

        const wBtn = document.createElement('button');
        wBtn.type = 'button';
        wBtn.className = `weight-pill-btn${baseW > 1 ? ' is-boosted' : ''}`;
        wBtn.textContent = showRemainingFraction ? `×${remW}/${baseW}` : `×${remW}`;
        wBtn.title = 'לחצו לשינוי המשקל (×1 עד ×5)';
        wBtn.disabled = isSpinning;
        wBtn.addEventListener('click', () => {
          if (isSpinning) return;
          const next = store.cycleOptionWeight(opt.id);
          showToast(`משקל "${opt.text}": ×${next}`);
        });
        li.appendChild(wBtn);
      }

      const actions = document.createElement('div');
      actions.className = 'option-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'item-icon-btn';
      editBtn.title = 'ערוך';
      editBtn.setAttribute('aria-label', `ערוך ${opt.text}`);
      editBtn.disabled = isSpinning;
      editBtn.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>`;
      editBtn.addEventListener('click', () => {
        if (isSpinning) return;
        editingOptionId = opt.id;
        renderOptionsPanel();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'item-icon-btn delete-btn';
      delBtn.title = 'מחק';
      delBtn.setAttribute('aria-label', `מחק ${opt.text}`);
      delBtn.disabled = isSpinning;
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', () => {
        if (isSpinning) return;
        store.deleteOption(opt.id);
      });

      actions.append(editBtn, delBtn);
      li.appendChild(actions);
      el.optionsList.appendChild(li);
    });
  }

  // Eliminated options in "עד האחרון" mode
  if (mode === 'deductive' && eliminatedOptions.length > 0) {
    el.eliminatedSection.classList.remove('hidden');
    el.eliminatedList.innerHTML = '';

    const stepsById = new Map();
    activeSession.picks.forEach((p, idx) => {
      const list = stepsById.get(p.optionId) || [];
      list.push(idx + 1);
      stepsById.set(p.optionId, list);
    });

    const sortedEliminated = [...eliminatedOptions].sort(
      (a, b) => (stepsById.get(a.id)?.[0] ?? 999) - (stepsById.get(b.id)?.[0] ?? 999)
    );

    sortedEliminated.forEach((opt) => {
      const li = document.createElement('li');
      li.className = 'option-item is-eliminated';

      const steps = stepsById.get(opt.id) || [];
      const stepTag = document.createElement('span');
      stepTag.className = 'step-tag';
      stepTag.textContent =
        steps.length > 0
          ? steps.map((s) => formatStepLabel(s, labelStyle, 'deductive')).join(', ')
          : '•';

      const txt = document.createElement('span');
      txt.className = 'option-eliminated-text';
      txt.textContent = opt.text;
      txt.title = opt.text;

      const restoreBtn = document.createElement('button');
      restoreBtn.type = 'button';
      restoreBtn.className = 'text-btn';
      restoreBtn.textContent = 'החזר';
      restoreBtn.disabled = isSpinning;
      restoreBtn.addEventListener('click', () => {
        if (isSpinning) return;
        store.restoreEliminatedOption(opt.id);
        showToast(`"${opt.text}" הוחזר לגלגל`);
      });

      li.append(stepTag, txt, restoreBtn);
      el.eliminatedList.appendChild(li);
    });
  } else {
    el.eliminatedSection.classList.add('hidden');
  }
}

function renderSettingsModalContent() {
  const { font, palette, weightsEnabled, weightsDecrementInDeductive, luckyNumber } = store.state;

  el.fontOptionsGrid.innerHTML = '';
  Object.values(FONT_PRESETS).forEach((preset) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `font-choice-card${font === preset.id ? ' is-selected' : ''}`;

    const sampleTitle = document.createElement('span');
    sampleTitle.className = 'font-choice-sample';
    sampleTitle.style.fontFamily = preset.canvasFont;
    sampleTitle.textContent = preset.sampleTitle;

    const sampleBody = document.createElement('span');
    sampleBody.className = 'font-choice-body';
    sampleBody.style.fontFamily = preset.bodyFont;
    sampleBody.textContent = preset.sampleBody;

    const tag = document.createElement('span');
    tag.className = 'font-choice-tag';
    tag.style.fontFamily = preset.bodyFont;
    tag.textContent = preset.name;

    btn.append(sampleTitle, sampleBody, tag);
    btn.addEventListener('click', () => {
      store.setFont(preset.id);
      renderSettingsModalContent();
      showToast(`סגנון גופן: ${preset.name}`);
    });
    el.fontOptionsGrid.appendChild(btn);
  });

  el.paletteOptionsGrid.innerHTML = '';
  PALETTE_LIST.forEach((pal) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `palette-choice-card${palette === pal.id ? ' is-selected' : ''}`;

    const dots = pal.colors
      .slice(0, 5)
      .map((c) => `<span class="palette-swatch-dot" style="background:${c}"></span>`)
      .join('');

    btn.innerHTML = `
      <div class="palette-choice-top">
        <span class="palette-choice-name">${pal.name}</span>
        <span class="palette-choice-desc">${pal.desc}</span>
      </div>
      <div class="palette-swatches">${dots}</div>
    `;
    btn.addEventListener('click', () => {
      store.setPalette(pal.id);
      renderSettingsModalContent();
      showToast(`פלטת צבעים: ${pal.name}`);
    });
    el.paletteOptionsGrid.appendChild(btn);
  });

  el.toggleWeights.setAttribute('aria-checked', weightsEnabled ? 'true' : 'false');
  el.weightsDeductiveRow.classList.toggle('hidden', !weightsEnabled);
  el.toggleWeightsDeductive.setAttribute(
    'aria-checked',
    weightsDecrementInDeductive ? 'true' : 'false'
  );

  const hasLucky = luckyNumber !== null && luckyNumber !== undefined;
  if (document.activeElement !== el.luckyNumberInput) {
    el.luckyNumberInput.value = hasLucky ? String(luckyNumber) : '';
  }
  el.btnLuckyClear.classList.toggle('hidden', !hasLucky);
}

function renderSavedWheelsModalList() {
  const { savedWheels } = store.state;
  el.savedWheelsList.innerHTML = '';

  if (savedWheels.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'saved-wheel-empty';
    empty.textContent = 'עדיין אין גלגלים שמורים משלך.';
    el.savedWheelsList.appendChild(empty);
    return;
  }

  savedWheels.forEach((w) => {
    const row = document.createElement('div');
    row.className = 'saved-wheel-row';

    const meta = document.createElement('div');
    meta.className = 'saved-wheel-meta';

    const name = document.createElement('span');
    name.className = 'saved-wheel-name';
    name.textContent = w.name;

    const sub = document.createElement('span');
    sub.className = 'saved-wheel-sub';
    sub.textContent = `${getModeLabel(w.mode)} • ${w.options.length} אפשרויות`;

    meta.append(name, sub);

    const actions = document.createElement('div');
    actions.className = 'option-actions';

    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'text-btn';
    loadBtn.textContent = 'טען';
    loadBtn.addEventListener('click', () => {
      store.loadSavedOrTemplate(w.id);
      closeSaveWheelModal();
      showToast(`נטען "${w.name}"`);
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'item-icon-btn delete-btn';
    delBtn.title = 'מחק גלגל שמור';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', () => {
      store.deleteSavedWheel(w.id);
      renderSavedWheelsModalList();
    });

    actions.append(loadBtn, delBtn);
    row.append(meta, actions);
    el.savedWheelsList.appendChild(row);
  });
}

function renderHistoryBadge() {
  const activeCount =
    (store.state.modes.single.activeSession.picks.length > 0 ? 1 : 0) +
    (store.state.modes.deductive.activeSession.picks.length > 0 ? 1 : 0);
  const totalSessions = store.state.history.length + activeCount;

  if (totalSessions > 0) {
    el.historyBadge.textContent = String(totalSessions);
    el.historyBadge.classList.remove('hidden');
  } else {
    el.historyBadge.classList.add('hidden');
  }
}

function renderHistoryDrawer() {
  const { history } = store.state;
  const activeSessions = [
    store.state.modes.single.activeSession,
    store.state.modes.deductive.activeSession,
  ].filter((s) => s.picks.length > 0);

  el.historyContent.innerHTML = '';

  const hasActive = activeSessions.length > 0;
  const hasPast = history.length > 0;
  el.historyFooter.classList.toggle('hidden', !hasPast);

  if (!hasActive && !hasPast) {
    const empty = document.createElement('div');
    empty.className = 'history-empty';
    empty.innerHTML = 'אין עדיין סבבים בהיסטוריה.<br/>סובבו את הגלגל כדי להתחיל!';
    el.historyContent.appendChild(empty);
    return;
  }

  if (hasActive) {
    const label = document.createElement('div');
    label.className = 'history-section-label';
    label.textContent = activeSessions.length > 1 ? 'סבבים פעילים כרגע' : 'הסבב הפעיל כרגע';
    el.historyContent.appendChild(label);

    activeSessions.forEach((sess) => {
      el.historyContent.appendChild(buildSessionCard(sess, true));
    });
  }

  if (hasPast) {
    const label = document.createElement('div');
    label.className = 'history-section-label';
    label.textContent = `סבבים קודמים (${history.length})`;
    el.historyContent.appendChild(label);

    history.forEach((session) => {
      el.historyContent.appendChild(buildSessionCard(session, false));
    });
  }
}

function buildSessionCard(session, isActive) {
  const card = document.createElement('article');
  card.className = `history-card${isActive ? ' is-active' : ''}`;
  const labelStyle = session.labelStyle || 'numbers';

  const top = document.createElement('div');
  top.className = 'history-card-top';

  const tags = document.createElement('div');
  tags.className = 'history-tags';

  if (isActive) {
    const livePill = document.createElement('span');
    livePill.className = 'mode-pill is-live';
    livePill.textContent = session.completed ? 'הושלם' : 'פעיל עכשיו';
    tags.appendChild(livePill);
  }

  const modePill = document.createElement('span');
  modePill.className = 'mode-pill';
  modePill.textContent = getModeLabel(session.mode);
  tags.appendChild(modePill);

  const time = document.createElement('span');
  time.className = 'history-time';
  time.textContent = formatRelativeTime(session.endedAt || session.startedAt);

  top.append(tags, time);

  const ul = document.createElement('ul');
  ul.className = 'history-picks';
  session.picks.forEach((p, idx) => {
    const li = document.createElement('li');
    li.className = 'history-pick-row';

    const num = document.createElement('span');
    num.className = 'pick-chip-num';
    num.textContent = `${formatStepLabel(idx + 1, labelStyle, session.mode)}:`;

    const dot = document.createElement('span');
    dot.className = 'pick-chip-dot';
    dot.style.backgroundColor = p.color;

    const txt = document.createElement('span');
    txt.textContent = p.text;

    li.append(num, dot, txt);
    ul.appendChild(li);
  });

  const actions = document.createElement('div');
  actions.className = 'history-card-actions';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'text-btn';
  copyBtn.textContent = 'העתק';
  copyBtn.addEventListener('click', () => {
    copyText(formatPicksForClipboard(session.picks, session.mode, labelStyle));
  });
  actions.appendChild(copyBtn);

  if (isActive) {
    const finishBtn = document.createElement('button');
    finishBtn.type = 'button';
    finishBtn.className = 'pill-btn-secondary';
    finishBtn.textContent = 'סגור סבב';
    finishBtn.disabled = isSpinning;
    finishBtn.addEventListener('click', () => {
      if (isSpinning) return;
      store.startNewSession(session.mode);
      showToast('הסבב נשמר בהיסטוריה');
    });
    actions.appendChild(finishBtn);
  } else {
    if (Array.isArray(session.optionsSnapshot) && session.optionsSnapshot.length > 0) {
      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'text-btn';
      loadBtn.textContent = 'טען לגלגל';
      loadBtn.disabled = isSpinning;
      loadBtn.addEventListener('click', () => {
        if (isSpinning) return;
        store.loadFromHistory(session.id);
        closeHistoryDrawer();
        showToast('האפשרויות נטענו לגלגל');
      });
      actions.appendChild(loadBtn);
    }

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'item-icon-btn delete-btn';
    delBtn.title = 'מחק סבב';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', () => {
      store.deleteHistorySession(session.id);
    });
    actions.appendChild(delBtn);
  }

  card.append(top, ul, actions);
  return card;
}

function render() {
  renderAppearanceAndSound();
  renderModeToggle();
  renderPresetSelect();
  renderSessionStrip();
  renderStageAndSpinButton();
  renderOptionsPanel();
  renderHistoryBadge();
  if (!el.historyDrawer.classList.contains('hidden')) {
    renderHistoryDrawer();
  }
}

// ---------- Spin & Modals Flow ----------

function openWinnerModal(winner, meta) {
  const { mode } = store.state;
  const bucket = store.getModeBucket();
  const { activeSession } = bucket;
  const labelStyle = activeSession.labelStyle || bucket.labelStyle || 'numbers';
  const currentStepLabel = formatStepLabel(meta.pick.step, labelStyle, mode);
  const nextStepLabel = formatStepLabel(meta.pick.step + 1, labelStyle, mode);

  const isLucky = Boolean(meta.luckyHit && meta.luckyHit.hit);
  el.winnerCard.classList.toggle('is-lucky-hit', isLucky);
  el.winnerCard.style.borderColor = isLucky ? '#f59e0b' : winner.color;
  el.winnerHeading.textContent = winner.text;

  if (isLucky) {
    el.winnerLuckyBanner.textContent = meta.luckyHit.message;
    el.winnerLuckyBanner.classList.remove('hidden');
  } else {
    el.winnerLuckyBanner.classList.add('hidden');
  }

  el.winnerSummaryBox.classList.add('hidden');
  el.winnerSummaryBox.innerHTML = '';
  el.btnWinnerCopy.classList.add('hidden');
  el.btnWinnerUndo.classList.toggle('hidden', mode !== 'deductive');

  if (mode === 'deductive') {
    if (meta.completedSession) {
      el.winnerStepBadge.textContent = `🎉 ${currentStepLabel} — הסבב הושלם!`;
      el.winnerSubtext.textContent = 'הסדר המלא:';
      el.winnerSubtext.classList.remove('hidden');

      el.winnerSummaryBox.classList.remove('hidden');
      activeSession.picks.forEach((p, idx) => {
        const row = document.createElement('div');
        row.className = 'winner-summary-row';
        const lbl = formatStepLabel(idx + 1, labelStyle, 'deductive');
        row.innerHTML = `<span class="pick-chip-num"></span><span class="pick-chip-dot" style="background:${p.color}"></span><span></span>`;
        row.firstElementChild.textContent = `${lbl}:`;
        row.lastElementChild.textContent = p.text;
        el.winnerSummaryBox.appendChild(row);
      });

      el.btnWinnerPrimary.textContent = 'התחל סבב חדש 🔄';
      winnerPrimaryAction = 'new-session';
      el.btnWinnerCopy.classList.remove('hidden');
    } else if (meta.remainingUniqueCount === 1) {
      el.winnerStepBadge.textContent = `📋 ${currentStepLabel}`;
      el.winnerSubtext.textContent =
        meta.remainingCount === 1
          ? 'נותרה אפשרות אחרונה'
          : `נותרו עוד ${meta.remainingCount}`;
      el.winnerSubtext.classList.remove('hidden');
      el.btnWinnerPrimary.textContent = `השלם: ${nextStepLabel} ✨`;
      winnerPrimaryAction = 'spin-again';
    } else {
      el.winnerStepBadge.textContent = `📋 ${currentStepLabel}`;
      el.winnerSubtext.textContent =
        meta.remainingForOption > 0
          ? `נשאר עוד ×${meta.remainingForOption} • נותרו עוד ${meta.remainingCount}`
          : `נותרו עוד ${meta.remainingCount}`;
      el.winnerSubtext.classList.remove('hidden');
      el.btnWinnerPrimary.textContent = `סובב ל-${nextStepLabel} 🎲`;
      winnerPrimaryAction = 'spin-again';
    }
  } else {
    el.winnerStepBadge.textContent =
      activeSession.picks.length > 1
        ? `🎉 סגרנו! (#${meta.pick.step})`
        : '🎉 סגרנו על זה!';
    el.winnerSubtext.textContent = '';
    el.winnerSubtext.classList.add('hidden');
    el.btnWinnerPrimary.textContent = 'סובב שוב 🎲';
    winnerPrimaryAction = 'spin-again';
  }

  el.winnerModal.classList.remove('hidden');
  el.btnWinnerPrimary.focus();
}

function closeWinnerModal() {
  el.winnerModal.classList.add('hidden');
}

function celebrateWinner(winner, meta, paletteColors) {
  if (meta.luckyHit && meta.luckyHit.hit) {
    feedbackService.playLuckyWin();
    confetti.burstGolden();
  } else {
    feedbackService.playWin();
    confetti.burst(winner.color, paletteColors);
  }
  openWinnerModal(winner, meta);
}

async function handleSpinAction(gestureOpts = {}) {
  if (isSpinning) return;

  const { mode, palette } = store.state;
  const { activeSession } = store.getModeBucket();
  const wheelOptions = store.getWheelOptions();
  const paletteColors = getPaletteColors(palette);

  if (mode === 'deductive' && wheelOptions.length === 0 && activeSession.picks.length > 0) {
    const { archived } = store.startNewSession();
    if (archived) showToast('הסבב נשמר בהיסטוריה וכל האפשרויות חזרו');
    return;
  }

  if (mode === 'deductive' && wheelOptions.length === 1 && activeSession.picks.length > 0) {
    feedbackService.ensureContext();
    const lastOption = wheelOptions[0];
    const meta = store.recordPick(lastOption, 1);
    celebrateWinner(lastOption, meta, paletteColors);
    return;
  }

  if (wheelOptions.length < 2) {
    showToast('יש להוסיף לפחות 2 אפשרויות');
    el.optionInput.focus();
    return;
  }

  const useDrum = isDrumViewActive();
  editingOptionId = null;
  isSpinning = true;
  feedbackService.ensureContext();
  render();

  const activeRenderer = useDrum ? drum : wheel;
  const activePointer = useDrum ? el.drumPointer : el.wheelPointer;

  updateLiveTicker(activeRenderer.getCurrentOptionAtPointer(), true);

  const winner = await activeRenderer.spin({
    velocityBoost: gestureOpts.velocityBoost || 0,
    direction: gestureOpts.direction || 1,
    onTick: (intensity, opt) => {
      feedbackService.playTick(intensity);
      bouncePointer(activePointer);
      if (opt) updateLiveTicker(opt, true);
    },
  });

  isSpinning = false;
  updateLiveTicker(null, false);

  if (!winner) {
    render();
    return;
  }

  const winnerPosition = Math.max(1, wheelOptions.findIndex((o) => o.id === winner.id) + 1);
  const meta = store.recordPick(winner, winnerPosition);
  celebrateWinner(winner, meta, paletteColors);
}

// Modals & Drawers
function openSettingsModal() {
  renderSettingsModalContent();
  el.settingsModal.classList.remove('hidden');
}

function closeSettingsModal() {
  el.settingsModal.classList.add('hidden');
}

function openSaveWheelModal() {
  if (isSpinning) return;
  el.saveWheelInput.value = '';
  renderSavedWheelsModalList();
  el.saveWheelModal.classList.remove('hidden');
  queueMicrotask(() => el.saveWheelInput.focus());
}

function closeSaveWheelModal() {
  el.saveWheelModal.classList.add('hidden');
}

function updateBulkCount() {
  const lines = el.bulkTextarea.value
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  el.bulkLineCount.textContent =
    lines.length === 1 ? 'אפשרות 1 זוהתה' : `${lines.length} אפשרויות זוהו`;
}

function openBulkModal() {
  if (isSpinning) return;
  el.bulkTextarea.value = '';
  updateBulkCount();
  el.bulkModal.classList.remove('hidden');
  queueMicrotask(() => el.bulkTextarea.focus());
}

function closeBulkModal() {
  el.bulkModal.classList.add('hidden');
}

function openHistoryDrawer() {
  renderHistoryDrawer();
  el.historyOverlay.classList.remove('hidden');
  el.historyDrawer.classList.remove('hidden');
}

function closeHistoryDrawer() {
  el.historyOverlay.classList.add('hidden');
  el.historyDrawer.classList.add('hidden');
}

// ---------- Event Listeners ----------

store.subscribe(render);

el.btnSpin.addEventListener('click', () => handleSpinAction());
wheel.attachSwipeGesture((gesture) => handleSpinAction(gesture));
drum.attachSwipeGesture((gesture) => handleSpinAction(gesture));

// Mode Toggle
el.modeToggleSwitch.addEventListener('click', () => {
  if (isSpinning) return;
  editingOptionId = null;
  store.toggleMode();
});
el.modeLabelSingle.addEventListener('click', () => {
  if (isSpinning) return;
  editingOptionId = null;
  store.setMode('single');
});
el.modeLabelDeductive.addEventListener('click', () => {
  if (isSpinning) return;
  editingOptionId = null;
  store.setMode('deductive');
});

// Deductive Step Label Style Pills
el.labelStyleBar.querySelectorAll('.mini-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (isSpinning) return;
    store.setDeductiveLabelStyle(btn.dataset.labelStyle);
  });
});

// Saved Wheels & Share
el.presetSelect.addEventListener('change', () => {
  const id = el.presetSelect.value;
  if (!id || isSpinning) return;
  const loaded = store.loadSavedOrTemplate(id);
  el.presetSelect.value = '';
  if (loaded) showToast(`נטען: ${loaded.name}`);
});

el.btnSaveWheel.addEventListener('click', openSaveWheelModal);
el.btnSaveWheelClose.addEventListener('click', closeSaveWheelModal);
el.saveWheelModal.addEventListener('click', (e) => {
  if (e.target === el.saveWheelModal) closeSaveWheelModal();
});
el.saveWheelForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (store.getModeBucket().options.length === 0) {
    showToast('הוסיפו לפחות אפשרות אחת לפני ששומרים');
    return;
  }
  const saved = store.saveCurrentWheel(el.saveWheelInput.value);
  if (!saved) {
    showToast('הכניסו שם לגלגל השמור');
    return;
  }
  el.saveWheelInput.value = '';
  renderSavedWheelsModalList();
  showToast(`"${saved.name}" נשמר! ⭐`);
});

el.btnShareWheel.addEventListener('click', async () => {
  if (store.getModeBucket().options.length === 0) {
    showToast('הרשימה ריקה');
    return;
  }
  const url = store.buildShareUrl();
  if (navigator.share) {
    try {
      await navigator.share({
        title: 'סובב ונסגור 🎯',
        text: 'בואו נסובב את הגלגל ונסגור עניין:',
        url,
      });
      return;
    } catch {
      // Fall back to clipboard copy
    }
  }
  copyText(url, 'קישור לגלגל הועתק! 🔗');
});

// Settings Modal
el.btnSettings.addEventListener('click', openSettingsModal);
el.btnSettingsClose.addEventListener('click', closeSettingsModal);
el.btnSettingsDone.addEventListener('click', closeSettingsModal);
el.settingsModal.addEventListener('click', (e) => {
  if (e.target === el.settingsModal) closeSettingsModal();
});
el.toggleWeights.addEventListener('click', () => {
  const next = !store.state.weightsEnabled;
  store.setWeightsEnabled(next);
  renderSettingsModalContent();
  showToast(next ? 'מצב משקלים הופעל ⚖️' : 'מצב משקלים כובה');
});
el.toggleWeightsDeductive.addEventListener('click', () => {
  const next = !store.state.weightsDecrementInDeductive;
  store.setWeightsDecrementInDeductive(next);
  renderSettingsModalContent();
  showToast(next ? 'בחירה חוזרת לפי משקל הופעלה' : 'בחירה חוזרת כובתה');
});
el.luckyNumberInput.addEventListener('input', () => {
  const digitsOnly = el.luckyNumberInput.value.replace(/\D/g, '').slice(0, 6);
  if (el.luckyNumberInput.value !== digitsOnly) {
    el.luckyNumberInput.value = digitsOnly;
  }
  store.setLuckyNumber(digitsOnly === '' ? null : digitsOnly);
  el.btnLuckyClear.classList.toggle('hidden', store.state.luckyNumber === null);
});
el.btnLuckyClear.addEventListener('click', () => {
  store.setLuckyNumber(null);
  el.luckyNumberInput.value = '';
  el.btnLuckyClear.classList.add('hidden');
  showToast('מספר המזל נוקה');
});

// Theme & Sound
el.btnTheme.addEventListener('click', () => store.toggleTheme());
el.btnSound.addEventListener('click', () => {
  store.toggleSound();
  if (store.state.soundEnabled) {
    feedbackService.ensureContext();
    feedbackService.playTick(0.95);
  }
  showToast(store.state.soundEnabled ? 'הצלילים הופעלו 🔊' : 'הצלילים הושתקו 🔇');
});

// Active Session Controls
el.btnUndoPick.addEventListener('click', () => {
  if (isSpinning) return;
  const undone = store.undoLastPick();
  if (undone) {
    showToast(
      store.state.mode === 'deductive'
        ? `"${undone.text}" הוחזר לגלגל ↩`
        : `בוטלה הבחירה "${undone.text}" ↩`
    );
  }
});

el.btnNewSession.addEventListener('click', () => {
  if (isSpinning) return;
  const { archived } = store.startNewSession();
  if (archived) showToast('הסבב נשמר בהיסטוריה');
});

el.btnRestoreAll.addEventListener('click', () => {
  if (isSpinning) return;
  const { archived } = store.startNewSession();
  if (archived) showToast('הסבב נשמר והגלגל התמלא מחדש');
});

el.btnCopyActive.addEventListener('click', () => {
  const bucket = store.getModeBucket();
  const { picks, mode } = bucket.activeSession;
  if (picks.length > 0) {
    copyText(formatPicksForClipboard(picks, mode, bucket.activeSession.labelStyle || bucket.labelStyle));
  }
});

// Options Actions
el.addForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (isSpinning) return;
  const added = store.addOption(el.optionInput.value);
  if (!added) {
    showToast('הקלידו אפשרות לפני ההוספה');
    el.optionInput.focus();
    return;
  }
  el.optionInput.value = '';
  el.optionInput.focus();
});

el.optionInput.addEventListener('paste', (e) => {
  if (isSpinning) return;
  const pasted = e.clipboardData?.getData('text') || '';
  if (pasted.includes('\n')) {
    e.preventDefault();
    const count = store.addMultipleOptions(pasted, false);
    if (count > 0) {
      el.optionInput.value = '';
      showToast(count === 1 ? 'נוספה אפשרות אחת' : `נוספו ${count} אפשרויות!`);
    }
  }
});

el.btnShuffle.addEventListener('click', () => {
  if (isSpinning) return;
  if (store.shuffleCurrentOptions()) {
    const lucky = store.state.luckyNumber;
    if (lucky !== null && lucky !== undefined) {
      const quips = [
        `עורבב בקארמה של ${lucky} 🔮`,
        `פיזרנו אבקת מזל של ${lucky} על הגלגל ✨`,
        `עורבב לפי תדר ${lucky} 🍀`,
      ];
      showToast(quips[shuffleQuipIndex % quips.length]);
      shuffleQuipIndex += 1;
    } else {
      showToast('הסדר עורבב 🔀');
    }
  }
});

el.btnClearAll.addEventListener('click', () => {
  if (isSpinning) return;
  const { archived } = store.clearCurrentOptions();
  showToast(archived ? 'הרשימה נוקתה (הסבב נשמר בהיסטוריה)' : 'הרשימה נוקתה');
});

// Bulk Paste Modal
el.btnBulkPaste.addEventListener('click', openBulkModal);
el.btnBulkClose.addEventListener('click', closeBulkModal);
el.bulkModal.addEventListener('click', (e) => {
  if (e.target === el.bulkModal) closeBulkModal();
});
el.bulkTextarea.addEventListener('input', updateBulkCount);

el.btnBulkAppend.addEventListener('click', () => {
  const count = store.addMultipleOptions(el.bulkTextarea.value, false);
  if (count === 0) {
    showToast('לא נמצאו אפשרויות');
    return;
  }
  closeBulkModal();
  showToast(count === 1 ? 'נוספה אפשרות אחת' : `נוספו ${count} אפשרויות!`);
});

el.btnBulkReplace.addEventListener('click', () => {
  const count = store.addMultipleOptions(el.bulkTextarea.value, true);
  if (count === 0) {
    showToast('הדביקו לפחות אפשרות אחת');
    return;
  }
  closeBulkModal();
  showToast(`הרשימה הוחלפה ב-${count} אפשרויות!`);
});

// Winner Modal
el.btnWinnerClose.addEventListener('click', closeWinnerModal);
el.winnerModal.addEventListener('click', (e) => {
  if (e.target === el.winnerModal) closeWinnerModal();
});
el.btnWinnerCopy.addEventListener('click', () => {
  const bucket = store.getModeBucket();
  const { picks, mode } = bucket.activeSession;
  if (picks.length > 0) {
    copyText(formatPicksForClipboard(picks, mode, bucket.activeSession.labelStyle || bucket.labelStyle));
  }
});
el.btnWinnerUndo.addEventListener('click', () => {
  closeWinnerModal();
  const undone = store.undoLastPick();
  if (undone) showToast(`"${undone.text}" הוחזר לגלגל ↩`);
});
el.btnWinnerPrimary.addEventListener('click', () => {
  closeWinnerModal();
  if (winnerPrimaryAction === 'new-session') {
    const { archived } = store.startNewSession();
    if (archived) showToast('הסבב נשמר והגלגל התמלא מחדש');
  } else {
    handleSpinAction();
  }
});

// History Drawer
el.btnHistory.addEventListener('click', openHistoryDrawer);
el.btnHistoryClose.addEventListener('click', closeHistoryDrawer);
el.historyOverlay.addEventListener('click', closeHistoryDrawer);
el.btnClearHistory.addEventListener('click', () => {
  store.clearHistory();
  showToast('ההיסטוריה נוקתה');
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

  if (e.key === 'Escape') {
    if (!el.winnerModal.classList.contains('hidden')) closeWinnerModal();
    if (!el.settingsModal.classList.contains('hidden')) closeSettingsModal();
    if (!el.saveWheelModal.classList.contains('hidden')) closeSaveWheelModal();
    if (!el.bulkModal.classList.contains('hidden')) closeBulkModal();
    if (!el.historyDrawer.classList.contains('hidden')) closeHistoryDrawer();
    return;
  }

  if (
    e.code === 'Space' &&
    !typing &&
    el.winnerModal.classList.contains('hidden') &&
    el.settingsModal.classList.contains('hidden') &&
    el.saveWheelModal.classList.contains('hidden') &&
    el.bulkModal.classList.contains('hidden') &&
    el.historyDrawer.classList.contains('hidden')
  ) {
    e.preventDefault();
    handleSpinAction();
  }
});

// Responsive canvas observers
const resizeObserver = new ResizeObserver(() => {
  if (isDrumViewActive()) {
    drum.resize();
  } else {
    wheel.resize();
  }
});
resizeObserver.observe(el.wheelStage);
resizeObserver.observe(el.drumStage);

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    wheel.draw();
    drum.draw();
  });
}

// Check for Shared Wheel Link (#share=...) on load
function checkIncomingShareLink() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#share=')) return;
  const encoded = hash.slice('#share='.length);
  if (store.applySharedPayload(encoded)) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    showToast('נטען גלגל משותף! 🎉');
  }
}

window.addEventListener('hashchange', checkIncomingShareLink);

// PWA Service Worker & Install Prompt
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  el.btnInstall.classList.remove('hidden');
});

el.btnInstall.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  el.btnInstall.classList.add('hidden');
});

window.addEventListener('appinstalled', () => {
  el.btnInstall.classList.add('hidden');
  showToast('האפליקציה הותקנה בהצלחה! 🎉');
});

// Boot
checkIncomingShareLink();
render();
