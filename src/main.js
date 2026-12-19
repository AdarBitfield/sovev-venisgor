import { PALETTE_LIST, getPaletteColors } from './core/palette.js';
import { getDict } from './core/i18n.js';
import {
  FONT_PRESETS,
  SessionStore,
  formatStepLabel,
  getBuiltinTemplates,
  getFontConfig,
} from './core/sessionStore.js';
import { feedbackService } from './services/feedback.js';
import { WheelRenderer } from './ui/wheelCanvas.js';
import { DrumReelRenderer } from './ui/drumReel.js';
import { ConfettiEngine } from './ui/confetti.js';

const DRUM_THRESHOLD = 25;

const store = new SessionStore();

const el = {
  html: document.documentElement,
  metaThemeColor: document.getElementById('meta-theme-color'),
  confettiCanvas: document.getElementById('confetti-canvas'),

  // Brand & Header
  appTitle: document.getElementById('app-title'),
  appSubtitle: document.getElementById('app-subtitle'),
  btnInstall: document.getElementById('btn-install'),
  lblInstall: document.getElementById('lbl-install'),
  btnHistory: document.getElementById('btn-history'),
  lblHistory: document.getElementById('lbl-history'),
  historyBadge: document.getElementById('history-badge'),
  btnSettings: document.getElementById('btn-settings'),
  lblSettings: document.getElementById('lbl-settings'),
  btnSound: document.getElementById('btn-sound'),
  iconSoundOn: document.getElementById('icon-sound-on'),
  iconSoundOff: document.getElementById('icon-sound-off'),
  btnTheme: document.getElementById('btn-theme'),
  iconThemeDark: document.getElementById('icon-theme-dark'),
  iconThemeLight: document.getElementById('icon-theme-light'),

  // Wheel & Drum stages
  btnAddQuestion: document.getElementById('btn-add-question'),
  questionActivePill: document.getElementById('question-active-pill'),
  btnQuestionDisplay: document.getElementById('btn-question-display'),
  questionInput: document.getElementById('question-input'),
  btnQuestionClear: document.getElementById('btn-question-clear'),
  liveTicker: document.getElementById('live-ticker'),
  liveTickerDot: document.getElementById('live-ticker-dot'),
  liveTickerText: document.getElementById('live-ticker-text'),
  wheelStage: document.getElementById('wheel-stage'),
  wheelCanvas: document.getElementById('wheel-canvas'),
  wheelPointer: document.getElementById('wheel-pointer'),
  btnWheelHub: document.getElementById('btn-wheel-hub'),
  btnWheelHubLabel: document.getElementById('btn-wheel-hub-label'),
  drumStage: document.getElementById('drum-stage'),
  drumCanvas: document.getElementById('drum-canvas'),
  drumPointer: document.getElementById('drum-pointer'),

  btnSpin: document.getElementById('btn-spin'),
  btnSpinLabel: document.getElementById('btn-spin-label'),
  spinHint: document.getElementById('spin-hint'),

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
  labelStyleCaption: document.getElementById('label-style-caption'),
  lblStyleNumbers: document.getElementById('lbl-style-numbers'),
  lblStyleWeekdays: document.getElementById('lbl-style-weekdays'),
  lblStyleRanks: document.getElementById('lbl-style-ranks'),
  addForm: document.getElementById('add-option-form'),
  optionInput: document.getElementById('option-input'),
  btnAddOption: document.getElementById('btn-add-option'),
  optionsList: document.getElementById('options-list'),
  eliminatedSection: document.getElementById('eliminated-section'),
  eliminatedHeaderText: document.getElementById('eliminated-header-text'),
  eliminatedList: document.getElementById('eliminated-list'),
  btnRestoreAll: document.getElementById('btn-restore-all'),

  // Winner modal
  winnerModal: document.getElementById('winner-modal'),
  winnerCard: document.getElementById('winner-card'),
  winnerStepBadge: document.getElementById('winner-step-badge'),
  winnerQuestion: document.getElementById('winner-question'),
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
  settingsHeading: document.getElementById('settings-heading'),
  settingsLangLabel: document.getElementById('settings-lang-label'),
  btnLangHe: document.getElementById('btn-lang-he'),
  btnLangEn: document.getElementById('btn-lang-en'),
  settingsFontLabel: document.getElementById('settings-font-label'),
  settingsPaletteLabel: document.getElementById('settings-palette-label'),
  settingsAdvancedLabel: document.getElementById('settings-advanced-label'),
  lblWeightsTitle: document.getElementById('lbl-weights-title'),
  lblWeightsDesc: document.getElementById('lbl-weights-desc'),
  lblWeightsDedTitle: document.getElementById('lbl-weights-ded-title'),
  lblWeightsDedDesc: document.getElementById('lbl-weights-ded-desc'),
  lblLuckyTitle: document.getElementById('lbl-lucky-title'),
  lblLuckyDesc: document.getElementById('lbl-lucky-desc'),
  lblInstallGuideTitle: document.getElementById('lbl-install-guide-title'),
  lblInstallIos: document.getElementById('lbl-install-ios'),
  lblInstallAndroid: document.getElementById('lbl-install-android'),
  settingsSignature: document.getElementById('settings-signature'),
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
  saveWheelHeading: document.getElementById('save-wheel-heading'),
  saveWheelDesc: document.getElementById('save-wheel-desc'),
  btnSaveWheelClose: document.getElementById('btn-save-wheel-close'),
  saveWheelForm: document.getElementById('save-wheel-form'),
  saveWheelInput: document.getElementById('save-wheel-input'),
  btnSaveWheelSubmit: document.getElementById('btn-save-wheel-submit'),
  savedWheelsList: document.getElementById('saved-wheels-list'),

  // Bulk paste modal
  bulkModal: document.getElementById('bulk-modal'),
  bulkHeading: document.getElementById('bulk-heading'),
  bulkDesc: document.getElementById('bulk-desc'),
  btnBulkClose: document.getElementById('btn-bulk-close'),
  bulkTextarea: document.getElementById('bulk-textarea'),
  bulkLineCount: document.getElementById('bulk-line-count'),
  btnBulkAppend: document.getElementById('btn-bulk-append'),
  btnBulkReplace: document.getElementById('btn-bulk-replace'),

  // History drawer
  historyOverlay: document.getElementById('history-overlay'),
  historyDrawer: document.getElementById('history-drawer'),
  historyHeading: document.getElementById('history-heading'),
  historySubtitle: document.getElementById('history-subtitle'),
  btnHistoryClose: document.getElementById('btn-history-close'),
  historyContent: document.getElementById('history-content'),
  historyFooter: document.getElementById('history-footer'),
  btnClearHistory: document.getElementById('btn-clear-history'),

  // Language transition overlay & Toast
  langOverlay: document.getElementById('lang-transition-overlay'),
  langOverlayText: document.getElementById('lang-overlay-text'),
  toast: document.getElementById('toast'),
};

const wheel = new WheelRenderer(el.wheelCanvas);
const drum = new DrumReelRenderer(el.drumCanvas);
const confetti = new ConfettiEngine(el.confettiCanvas);

let isSpinning = false;
let editingOptionId = null;
let isEditingQuestion = false;
let pointerTickTimer = 0;
let toastTimer = 0;
let deferredInstallPrompt = null;
let winnerPrimaryAction = 'spin-again';
let shuffleQuipIndex = 0;
let pendingLang = store.state.lang;
let isSwitchingLang = false;

function t() {
  return getDict(store.state.lang);
}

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
  const dict = t();
  return mode === 'deductive' ? dict.modeDeductive : dict.modeSingle;
}

function formatRelativeTime(timestamp) {
  const dict = t();
  const date = new Date(timestamp);
  const now = new Date();
  const timeStr = date.toLocaleTimeString(dict.locale, { hour: '2-digit', minute: '2-digit' });
  const sameDay =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (sameDay) return dict.todayAt(timeStr);

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  if (isYesterday) return dict.yesterdayAt(timeStr);

  const dateStr = date.toLocaleDateString(dict.locale, { day: 'numeric', month: 'numeric' });
  return `${dateStr}, ${timeStr}`;
}

function formatPicksForClipboard(picks, mode, labelStyle = 'numbers', question = '') {
  const dict = t();
  const lang = store.state.lang;
  const cleanQ = String(question || '').trim();
  const header = cleanQ
    ? `${mode === 'deductive' ? '📋' : '🎯'} ${cleanQ}:`
    : mode === 'deductive'
      ? dict.clipDeductiveHeader
      : dict.clipSingleHeader;
  const rows = picks.map((p, idx) => {
    const label = formatStepLabel(idx + 1, labelStyle, mode, lang);
    return `${label}: ${p.text}`;
  });
  return [header, ...rows].join('\n');
}

async function copyText(text, successMsg) {
  const dict = t();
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
    showToast(successMsg || dict.toastCopied);
  } catch {
    showToast(dict.toastCopyFailed);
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

function renderLanguageAndAppearance() {
  const { lang, theme, font, soundEnabled } = store.state;
  const dict = t();
  const preset = FONT_PRESETS[font] || FONT_PRESETS.fredoka;
  const fontCfg = getFontConfig(preset.id, lang);

  // Document lang, dir, title
  el.html.setAttribute('lang', lang);
  el.html.setAttribute('dir', dict.dir);
  el.html.setAttribute('data-theme', theme);
  el.html.setAttribute('data-font', preset.id);
  document.title = dict.appTitle;
  el.metaThemeColor.setAttribute('content', theme === 'dark' ? '#0b1120' : '#f4f6fb');

  // Canvas sync
  wheel.setTheme(theme);
  drum.setTheme(theme);
  wheel.setDirection(dict.dir);
  drum.setDirection(dict.dir);
  wheel.setFontFamily(fontCfg.canvasFont);
  drum.setFontFamily(fontCfg.canvasFont);

  // Header icons & static labels
  el.appTitle.textContent = dict.appTitle;
  el.appSubtitle.textContent = dict.appSubtitle;
  el.lblInstall.textContent = dict.install;
  el.btnInstall.title = dict.installTitle;
  el.lblHistory.textContent = dict.history;
  el.btnHistory.title = dict.historyTitle;
  el.btnHistory.setAttribute('aria-label', dict.historyTitle);
  el.lblSettings.textContent = dict.settings;
  el.btnSettings.title = dict.settings;
  el.btnSettings.setAttribute('aria-label', dict.settings);
  el.btnSound.title = dict.soundTitle;
  el.btnSound.setAttribute('aria-label', dict.soundTitle);
  el.btnTheme.title = dict.themeTitle;
  el.btnTheme.setAttribute('aria-label', dict.themeTitle);

  el.iconThemeDark.classList.toggle('hidden', theme === 'dark');
  el.iconThemeLight.classList.toggle('hidden', theme !== 'dark');

  feedbackService.setSoundEnabled(soundEnabled);
  el.iconSoundOn.classList.toggle('hidden', !soundEnabled);
  el.iconSoundOff.classList.toggle('hidden', soundEnabled);

  el.btnAddQuestion.textContent = dict.addQuestionBtn;
  el.questionInput.placeholder = dict.questionPlaceholder;
  el.btnQuestionDisplay.title = dict.editQuestionTitle;
  el.btnQuestionClear.title = dict.clearQuestionTitle;
  el.btnQuestionClear.setAttribute('aria-label', dict.clearQuestionTitle);

  // Mode toggle labels
  el.modeLabelSingle.textContent = dict.modeSingle;
  el.modeLabelDeductive.textContent = dict.modeDeductive;
  el.modeToggleSwitch.setAttribute('aria-label', dict.modeSwitchAria);

  // Session strip buttons
  el.btnUndoPick.textContent = dict.undo;
  el.btnUndoPick.title = dict.undoTitle;
  el.btnCopyActive.textContent = dict.copy;
  el.btnCopyActive.title = dict.copyTitle;
  el.btnNewSession.textContent = dict.newSession;

  // Options panel chrome
  el.btnSaveWheel.textContent = dict.saveBtn;
  el.btnSaveWheel.title = dict.saveBtnTitle;
  el.btnShareWheel.textContent = dict.shareBtn;
  el.btnShareWheel.title = dict.shareBtnTitle;
  el.optionsPanelTitle.textContent = dict.optionsTitle;
  el.btnShuffle.title = dict.shuffleTitle;
  el.btnBulkPaste.textContent = dict.bulkBtn;
  el.btnBulkPaste.title = dict.bulkTitle;
  el.btnClearAll.textContent = dict.clearBtn;
  el.btnClearAll.title = dict.clearTitle;
  el.labelStyleCaption.textContent = dict.labelCaption;
  el.lblStyleNumbers.textContent = dict.labelNumbers;
  el.lblStyleWeekdays.textContent = dict.labelWeekdays;
  el.lblStyleRanks.textContent = dict.labelRanks;
  el.optionInput.placeholder = dict.addPlaceholder;
  el.btnAddOption.textContent = dict.addBtn;
  el.eliminatedHeaderText.textContent = dict.eliminatedHeader;
  el.btnRestoreAll.textContent = dict.spinNewSession.replace(' 🔄', '');

  // Modals & Drawer static text
  el.btnWinnerUndo.textContent = dict.winnerUndo;
  el.btnWinnerCopy.textContent = dict.winnerCopy;
  el.btnWinnerClose.textContent = dict.close;

  el.settingsHeading.textContent = dict.settingsTitle;
  el.settingsLangLabel.textContent = dict.settingsLanguage;
  el.settingsFontLabel.textContent = dict.settingsFont;
  el.settingsPaletteLabel.textContent = dict.settingsPalette;
  el.settingsAdvancedLabel.textContent = dict.settingsAdvanced;
  el.lblWeightsTitle.textContent = dict.weightsTitle;
  el.lblWeightsDesc.textContent = dict.weightsDesc;
  el.lblWeightsDedTitle.textContent = dict.weightsDeductiveTitle;
  el.lblWeightsDedDesc.textContent = dict.weightsDeductiveDesc;
  el.lblLuckyTitle.textContent = dict.luckyTitle;
  el.lblLuckyDesc.textContent = dict.luckyDesc;
  el.lblInstallGuideTitle.textContent = dict.installGuideTitle;
  el.lblInstallIos.innerHTML = dict.installGuideIos;
  el.lblInstallAndroid.innerHTML = dict.installGuideAndroid;
  el.settingsSignature.innerHTML = dict.settingsSignatureHtml;
  el.btnSettingsDone.textContent = dict.done;

  el.saveWheelHeading.textContent = dict.saveModalTitle;
  el.saveWheelDesc.textContent = dict.saveModalDesc;
  el.saveWheelInput.placeholder = dict.saveModalPlaceholder;
  el.btnSaveWheelSubmit.textContent = dict.saveModalSubmit;

  el.bulkHeading.textContent = dict.bulkModalTitle;
  el.bulkDesc.textContent = dict.bulkModalDesc;
  el.bulkTextarea.placeholder = dict.bulkModalPlaceholder;
  el.btnBulkAppend.textContent = dict.bulkAppend;
  el.btnBulkReplace.textContent = dict.bulkReplace;

  el.historyHeading.textContent = dict.historyTitleHeading;
  el.historySubtitle.textContent = dict.historySubtitle;
  el.btnClearHistory.textContent = dict.historyClearAll;
}

function renderModeToggle() {
  const dict = t();
  const { mode } = store.state;
  const isDeductive = mode === 'deductive';

  el.modeToggleSwitch.setAttribute('aria-checked', isDeductive ? 'true' : 'false');
  el.modeToggleSwitch.disabled = isSpinning;
  el.modeLabelSingle.disabled = isSpinning;
  el.modeLabelDeductive.disabled = isSpinning;

  el.modeLabelSingle.classList.toggle('is-active', !isDeductive);
  el.modeLabelDeductive.classList.toggle('is-active-deductive', isDeductive);

  el.modeDescription.textContent = isDeductive ? dict.modeDeductiveDesc : dict.modeSingleDesc;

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
  const dict = t();
  const { savedWheels, lang } = store.state;
  el.presetSelect.disabled = isSpinning;
  el.btnSaveWheel.disabled = isSpinning;
  el.btnShareWheel.disabled = isSpinning || store.getModeBucket().options.length === 0;

  el.presetSelect.innerHTML = '';
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = dict.presetsPlaceholder;
  el.presetSelect.appendChild(placeholder);

  if (savedWheels.length > 0) {
    const customGroup = document.createElement('optgroup');
    customGroup.label = dict.savedGroup;
    savedWheels.forEach((w) => {
      const opt = document.createElement('option');
      opt.value = w.id;
      opt.textContent = `${w.name} (${w.options.length})`;
      customGroup.appendChild(opt);
    });
    el.presetSelect.appendChild(customGroup);
  }

  const tplGroup = document.createElement('optgroup');
  tplGroup.label = dict.templatesGroup;
  getBuiltinTemplates(lang).forEach((tpl) => {
    const opt = document.createElement('option');
    opt.value = tpl.id;
    opt.textContent = tpl.name;
    tplGroup.appendChild(opt);
  });
  el.presetSelect.appendChild(tplGroup);
}

function renderQuestionBar() {
  const bucket = store.getModeBucket();
  const q = (bucket.question || '').trim();

  el.btnAddQuestion.disabled = isSpinning;
  el.btnQuestionDisplay.disabled = isSpinning;
  el.btnQuestionClear.disabled = isSpinning;

  if (isEditingQuestion && !isSpinning) {
    el.btnAddQuestion.classList.add('hidden');
    el.questionActivePill.classList.remove('hidden');
    el.questionActivePill.classList.add('is-editing');
    el.btnQuestionDisplay.classList.add('hidden');
    el.questionInput.classList.remove('hidden');
    el.btnQuestionClear.classList.add('hidden');
    return;
  }

  el.questionActivePill.classList.remove('is-editing');
  el.questionInput.classList.add('hidden');

  if (q) {
    el.btnAddQuestion.classList.add('hidden');
    el.questionActivePill.classList.remove('hidden');
    el.btnQuestionDisplay.classList.remove('hidden');
    el.btnQuestionDisplay.textContent = q;
    el.btnQuestionClear.classList.remove('hidden');
  } else {
    el.btnAddQuestion.classList.remove('hidden');
    el.questionActivePill.classList.add('hidden');
  }
}

function renderSessionStrip() {
  const dict = t();
  const { mode, lang } = store.state;
  if (mode === 'single') {
    el.sessionStrip.classList.add('hidden');
    return;
  }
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
  el.sessionStatusLabel.textContent = activeSession.completed
    ? dict.sessionCompleted
    : dict.sessionActive;
  el.sessionCountPill.textContent =
    picks.length === 1 ? dict.picksCountOne : dict.picksCountMany(picks.length);

  el.btnNewSession.disabled = isSpinning;
  el.btnUndoPick.disabled = isSpinning;
  el.sessionPicksList.innerHTML = '';

  picks.forEach((p, idx) => {
    const stepText = formatStepLabel(idx + 1, labelStyle, mode, lang);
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
  const dict = t();
  const { mode, lang } = store.state;
  const bucket = store.getModeBucket();
  const { options, activeSession } = bucket;
  const labelStyle = activeSession.labelStyle || bucket.labelStyle || 'numbers';
  const wheelOptions = store.getWheelOptions();
  const useDrum = wheelOptions.length >= DRUM_THRESHOLD;

  const emptyMessage =
    mode === 'deductive' && options.length > 0 && wheelOptions.length === 0
      ? dict.wheelAllPicked
      : dict.wheelEmpty;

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

  // Sync center tactile hub button with main Spin button state
  el.btnWheelHub.classList.toggle('hidden', wheelOptions.length === 0 && activeSession.picks.length === 0);
  el.btnWheelHub.setAttribute('aria-label', dict.hubSpin);

  if (isSpinning) {
    el.btnSpin.disabled = true;
    el.btnSpin.classList.remove('spin-btn-finish');
    el.btnSpinLabel.textContent = useDrum ? dict.spinningDrum : dict.spinningWheel;
    el.btnWheelHub.disabled = true;
    el.btnWheelHub.classList.remove('is-finish');
    el.btnWheelHubLabel.textContent = dict.hubSpinning;
    el.spinHint.textContent = '';
    return;
  }

  if (mode === 'deductive') {
    const nextStepLabel = formatStepLabel(activeSession.picks.length + 1, labelStyle, 'deductive', lang);
    const totalRemainingPicks = store.getTotalRemainingPicksInDeductive();
    const totalPlannedPicks = store.isMultiPickWeightsActive()
      ? options.reduce((sum, o) => sum + (o.weight || 1), 0)
      : options.length;

    if (options.length < 2 && activeSession.picks.length === 0) {
      el.btnSpin.disabled = true;
      el.btnSpin.classList.remove('spin-btn-finish');
      el.btnSpinLabel.textContent = dict.spinBtn;
      el.btnWheelHub.disabled = true;
      el.btnWheelHub.classList.remove('is-finish');
      el.btnWheelHubLabel.textContent = dict.hubSpin;
      el.spinHint.textContent = dict.needTwoOptions;
      el.spinHint.classList.add('warning');
    } else if (wheelOptions.length === 0 && activeSession.picks.length > 0) {
      el.btnSpin.disabled = false;
      el.btnSpin.classList.add('spin-btn-finish');
      el.btnSpinLabel.textContent = dict.spinNewSession;
      el.btnWheelHub.disabled = false;
      el.btnWheelHub.classList.add('is-finish');
      el.btnWheelHubLabel.textContent = dict.hubRestart;
      el.spinHint.textContent = dict.sessionDoneHint;
    } else if (wheelOptions.length === 1 && activeSession.picks.length > 0) {
      el.btnSpin.disabled = false;
      el.btnSpin.classList.add('spin-btn-finish');
      el.btnSpinLabel.textContent = dict.spinFinish(nextStepLabel);
      el.btnWheelHub.disabled = false;
      el.btnWheelHub.classList.add('is-finish');
      el.btnWheelHubLabel.textContent = dict.hubFinish;
      el.spinHint.textContent = dict.lastRemainingHint(wheelOptions[0].text);
    } else if (wheelOptions.length < 2) {
      el.btnSpin.disabled = true;
      el.btnSpin.classList.remove('spin-btn-finish');
      el.btnSpinLabel.textContent = dict.spinBtn;
      el.btnWheelHub.disabled = true;
      el.btnWheelHub.classList.remove('is-finish');
      el.btnWheelHubLabel.textContent = dict.hubSpin;
      el.spinHint.textContent = dict.needTwoOptions;
      el.spinHint.classList.add('warning');
    } else {
      el.btnSpin.disabled = false;
      el.btnSpin.classList.remove('spin-btn-finish');
      el.btnSpinLabel.textContent =
        activeSession.picks.length === 0 && labelStyle === 'numbers'
          ? dict.spinBtn
          : dict.spinFor(nextStepLabel);
      el.btnWheelHub.disabled = false;
      el.btnWheelHub.classList.remove('is-finish');
      el.btnWheelHubLabel.textContent = dict.hubSpin;
      el.spinHint.textContent = dict.remainingOfTotal(totalRemainingPicks, totalPlannedPicks);
    }
    return;
  }

  el.btnSpin.classList.remove('spin-btn-finish');
  el.btnWheelHub.classList.remove('is-finish');
  el.btnWheelHubLabel.textContent = dict.hubSpin;
  if (wheelOptions.length < 2) {
    el.btnSpin.disabled = true;
    el.btnSpinLabel.textContent = dict.spinBtn;
    el.btnWheelHub.disabled = true;
    el.spinHint.textContent = dict.needTwoOptions;
    el.spinHint.classList.add('warning');
  } else {
    el.btnSpin.disabled = false;
    el.btnSpinLabel.textContent = dict.spinBtn;
    el.btnWheelHub.disabled = false;
    el.spinHint.textContent = '';
  }
}

function renderOptionsPanel() {
  const dict = t();
  const { mode, lang, weightsEnabled } = store.state;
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
    el.optionsCounter.textContent = dict.remainingOfTotal(totalRem, totalAll);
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
      emptyLi.textContent = dict.emptyAllPickedMsg;
    } else {
      const msg = document.createElement('span');
      msg.textContent = dict.emptyListMsg;
      const sampleBtn = document.createElement('button');
      sampleBtn.type = 'button';
      sampleBtn.className = 'text-btn';
      sampleBtn.textContent = dict.loadSampleBtn;
      sampleBtn.addEventListener('click', () => {
        store.loadSampleOptions();
        showToast(t().toastSampleLoaded);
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

        const commitEdit = () => {
          const val = editInput.value.trim();
          editingOptionId = null;
          if (!val) {
            showToast(t().toastEmptyEdit);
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
      textBtn.title = dict.editTooltip;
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
        wBtn.title = dict.weightTooltip;
        wBtn.disabled = isSpinning;
        wBtn.addEventListener('click', () => {
          if (isSpinning) return;
          const next = store.cycleOptionWeight(opt.id);
          showToast(t().toastWeightChanged(opt.text, next));
        });
        li.appendChild(wBtn);
      }

      const actions = document.createElement('div');
      actions.className = 'option-actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'item-icon-btn';
      editBtn.title = dict.editBtnTitle;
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
      delBtn.title = dict.deleteBtnTitle;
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
          ? steps.map((s) => formatStepLabel(s, labelStyle, 'deductive', lang)).join(', ')
          : '•';

      const txt = document.createElement('span');
      txt.className = 'option-eliminated-text';
      txt.textContent = opt.text;
      txt.title = opt.text;

      const restoreBtn = document.createElement('button');
      restoreBtn.type = 'button';
      restoreBtn.className = 'text-btn';
      restoreBtn.textContent = dict.restoreBtn;
      restoreBtn.disabled = isSpinning;
      restoreBtn.addEventListener('click', () => {
        if (isSpinning) return;
        store.restoreEliminatedOption(opt.id);
        showToast(t().toastRestoredItem(opt.text));
      });

      li.append(stepTag, txt, restoreBtn);
      el.eliminatedList.appendChild(li);
    });
  } else {
    el.eliminatedSection.classList.add('hidden');
  }
}

function renderSettingsModalContent() {
  const dict = t();
  const { font, palette, weightsEnabled, weightsDecrementInDeductive, luckyNumber } = store.state;
  const previewLang = pendingLang || store.state.lang;
  const previewDict = getDict(previewLang);

  // Language switcher buttons reflect pending selection without flipping whole UI until Save
  el.btnLangHe.classList.toggle('is-selected', previewLang === 'he');
  el.btnLangEn.classList.toggle('is-selected', previewLang === 'en');

  // Font selector cards preview the exact fonts of previewLang (distinct Hebrew vs English sets!)
  el.fontOptionsGrid.innerHTML = '';
  Object.values(FONT_PRESETS).forEach((preset) => {
    const fontCopy = previewDict.fonts[preset.id];
    const fontCfg = getFontConfig(preset.id, previewLang);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `font-choice-card${font === preset.id ? ' is-selected' : ''}`;
    btn.dir = previewDict.dir;

    const textWrap = document.createElement('span');
    textWrap.className = 'font-choice-text';

    const sampleTitle = document.createElement('span');
    sampleTitle.className = 'font-choice-sample';
    sampleTitle.style.fontFamily = fontCfg.canvasFont;
    sampleTitle.style.fontSize = fontCfg.sampleSize;
    sampleTitle.textContent = fontCopy.title;

    const sampleBody = document.createElement('span');
    sampleBody.className = 'font-choice-body';
    sampleBody.style.fontFamily = fontCfg.bodyFont;
    sampleBody.textContent = fontCopy.body;

    textWrap.append(sampleTitle, sampleBody);

    const tag = document.createElement('span');
    tag.className = 'font-choice-tag';
    tag.style.fontFamily = fontCfg.bodyFont;
    tag.textContent = fontCopy.name;

    btn.append(textWrap, tag);
    btn.addEventListener('click', () => {
      store.setFont(preset.id);
      renderSettingsModalContent();
      showToast(t().toastFontChanged(previewDict.fonts[preset.id].name));
    });
    el.fontOptionsGrid.appendChild(btn);
  });

  // Palette selector cards
  el.paletteOptionsGrid.innerHTML = '';
  PALETTE_LIST.forEach((pal) => {
    const palCopy = dict.palettes[pal.id] || pal;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `palette-choice-card${palette === pal.id ? ' is-selected' : ''}`;

    const dots = pal.colors
      .slice(0, 5)
      .map((c) => `<span class="palette-swatch-dot" style="background:${c}"></span>`)
      .join('');

    btn.innerHTML = `
      <div class="palette-choice-top">
        <span class="palette-choice-name">${palCopy.name}</span>
        <span class="palette-choice-desc">${palCopy.desc}</span>
      </div>
      <div class="palette-swatches">${dots}</div>
    `;
    btn.addEventListener('click', () => {
      store.setPalette(pal.id);
      renderSettingsModalContent();
      showToast(t().toastPaletteChanged((t().palettes[pal.id] || pal).name));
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
  const dict = t();
  const { savedWheels } = store.state;
  el.savedWheelsList.innerHTML = '';

  if (savedWheels.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'saved-wheel-empty';
    empty.textContent = dict.savedEmpty;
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
    sub.textContent = `${getModeLabel(w.mode)} • ${dict.optionsCount(w.options.length)}`;

    meta.append(name, sub);

    const actions = document.createElement('div');
    actions.className = 'option-actions';

    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'text-btn';
    loadBtn.textContent = dict.loadBtn;
    loadBtn.addEventListener('click', () => {
      store.loadSavedOrTemplate(w.id);
      closeSaveWheelModal();
      showToast(t().toastPresetLoaded(w.name));
    });

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'item-icon-btn delete-btn';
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
  const activeCount = store.state.modes.deductive.activeSession.picks.length > 0 ? 1 : 0;
  const totalSessions = store.state.history.length + activeCount;

  if (totalSessions > 0) {
    el.historyBadge.textContent = String(totalSessions);
    el.historyBadge.classList.remove('hidden');
  } else {
    el.historyBadge.classList.add('hidden');
  }
}

function renderHistoryDrawer() {
  const dict = t();
  const { history } = store.state;
  const activeSessions = [store.state.modes.deductive.activeSession].filter(
    (s) => s.picks.length > 0
  );

  el.historyContent.innerHTML = '';

  const hasActive = activeSessions.length > 0;
  const hasPast = history.length > 0;
  el.historyFooter.classList.toggle('hidden', !hasPast);

  if (!hasActive && !hasPast) {
    const empty = document.createElement('div');
    empty.className = 'history-empty';
    empty.innerHTML = dict.historyEmptyHtml;
    el.historyContent.appendChild(empty);
    return;
  }

  if (hasActive) {
    const label = document.createElement('div');
    label.className = 'history-section-label';
    label.textContent = activeSessions.length > 1 ? dict.historyActiveMany : dict.historyActiveOne;
    el.historyContent.appendChild(label);

    activeSessions.forEach((sess) => {
      el.historyContent.appendChild(buildSessionCard(sess, true));
    });
  }

  if (hasPast) {
    const label = document.createElement('div');
    label.className = 'history-section-label';
    label.textContent = dict.historyPast(history.length);
    el.historyContent.appendChild(label);

    history.forEach((session) => {
      el.historyContent.appendChild(buildSessionCard(session, false));
    });
  }
}

function buildSessionCard(session, isActive) {
  const dict = t();
  const lang = store.state.lang;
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
    livePill.textContent = session.completed ? dict.historyDonePill : dict.historyLiveNow;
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
    num.textContent = `${formatStepLabel(idx + 1, labelStyle, session.mode, lang)}:`;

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
  copyBtn.textContent = dict.copy;
  copyBtn.addEventListener('click', () => {
    copyText(formatPicksForClipboard(session.picks, session.mode, labelStyle, session.question));
  });
  actions.appendChild(copyBtn);

  if (isActive) {
    const finishBtn = document.createElement('button');
    finishBtn.type = 'button';
    finishBtn.className = 'pill-btn-secondary';
    finishBtn.textContent = dict.historyFinishSession;
    finishBtn.disabled = isSpinning;
    finishBtn.addEventListener('click', () => {
      if (isSpinning) return;
      store.startNewSession(session.mode);
      showToast(t().toastSessionSaved);
    });
    actions.appendChild(finishBtn);
  } else {
    if (Array.isArray(session.optionsSnapshot) && session.optionsSnapshot.length > 0) {
      const loadBtn = document.createElement('button');
      loadBtn.type = 'button';
      loadBtn.className = 'text-btn';
      loadBtn.textContent = dict.historyLoadToWheel;
      loadBtn.disabled = isSpinning;
      loadBtn.addEventListener('click', () => {
        if (isSpinning) return;
        store.loadFromHistory(session.id);
        closeHistoryDrawer();
        showToast(t().toastHistoryLoaded);
      });
      actions.appendChild(loadBtn);
    }

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'item-icon-btn delete-btn';
    delBtn.textContent = '✕';
    delBtn.addEventListener('click', () => {
      store.deleteHistorySession(session.id);
    });
    actions.appendChild(delBtn);
  }

  if (session.question && session.question.trim()) {
    const qEl = document.createElement('div');
    qEl.className = 'history-question';
    qEl.textContent = session.question.trim();
    card.append(top, qEl, ul, actions);
  } else {
    card.append(top, ul, actions);
  }
  return card;
}

function render() {
  renderLanguageAndAppearance();
  renderModeToggle();
  renderPresetSelect();
  renderQuestionBar();
  renderSessionStrip();
  renderStageAndSpinButton();
  renderOptionsPanel();
  renderHistoryBadge();
  if (!el.settingsModal.classList.contains('hidden')) {
    renderSettingsModalContent();
  }
  if (!el.historyDrawer.classList.contains('hidden')) {
    renderHistoryDrawer();
  }
}

// ---------- Spin & Modals Flow ----------

function openWinnerModal(winner, meta) {
  const dict = t();
  const { mode, lang } = store.state;
  const bucket = store.getModeBucket();
  const { activeSession } = bucket;
  const labelStyle = activeSession.labelStyle || bucket.labelStyle || 'numbers';
  const currentStepLabel = formatStepLabel(meta.pick.step, labelStyle, mode, lang);
  const nextStepLabel = formatStepLabel(meta.pick.step + 1, labelStyle, mode, lang);

  const isLucky = Boolean(meta.luckyHit && meta.luckyHit.hit);
  el.winnerCard.classList.toggle('is-lucky-hit', isLucky);
  el.winnerCard.style.borderColor = isLucky ? '#f59e0b' : winner.color;

  const roundQuestion = (bucket.question || '').trim();
  if (roundQuestion) {
    el.winnerQuestion.textContent = roundQuestion;
    el.winnerQuestion.classList.remove('hidden');
  } else {
    el.winnerQuestion.textContent = '';
    el.winnerQuestion.classList.add('hidden');
  }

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
      el.winnerStepBadge.textContent = dict.winnerDeductiveDone(currentStepLabel);
      el.winnerSubtext.textContent = dict.winnerFullOrder;
      el.winnerSubtext.classList.remove('hidden');

      el.winnerSummaryBox.classList.remove('hidden');
      activeSession.picks.forEach((p, idx) => {
        const row = document.createElement('div');
        row.className = 'winner-summary-row';
        const lbl = formatStepLabel(idx + 1, labelStyle, 'deductive', lang);
        row.innerHTML = `<span class="pick-chip-num"></span><span class="pick-chip-dot" style="background:${p.color}"></span><span></span>`;
        row.firstElementChild.textContent = `${lbl}:`;
        row.lastElementChild.textContent = p.text;
        el.winnerSummaryBox.appendChild(row);
      });

      el.btnWinnerPrimary.textContent = dict.spinNewSession;
      winnerPrimaryAction = 'new-session';
      el.btnWinnerCopy.classList.remove('hidden');
    } else if (meta.remainingUniqueCount === 1) {
      el.winnerStepBadge.textContent = dict.winnerDeductiveStep(currentStepLabel);
      el.winnerSubtext.textContent =
        meta.remainingCount === 1
          ? dict.winnerLastOne
          : dict.winnerRemaining(meta.remainingCount);
      el.winnerSubtext.classList.remove('hidden');
      el.btnWinnerPrimary.textContent = dict.spinFinish(nextStepLabel);
      winnerPrimaryAction = 'spin-again';
    } else {
      el.winnerStepBadge.textContent = dict.winnerDeductiveStep(currentStepLabel);
      el.winnerSubtext.textContent =
        meta.remainingForOption > 0
          ? dict.winnerRemainingWithWeight(meta.remainingForOption, meta.remainingCount)
          : dict.winnerRemaining(meta.remainingCount);
      el.winnerSubtext.classList.remove('hidden');
      el.btnWinnerPrimary.textContent = dict.spinFor(nextStepLabel);
      winnerPrimaryAction = 'spin-again';
    }
  } else {
    el.winnerStepBadge.textContent = dict.winnerSingleFirst;
    el.winnerSubtext.textContent = '';
    el.winnerSubtext.classList.add('hidden');
    el.btnWinnerPrimary.textContent = dict.winnerSpinAgain;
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

  const dict = t();
  const { mode, palette } = store.state;
  const { activeSession } = store.getModeBucket();
  const wheelOptions = store.getWheelOptions();
  const paletteColors = getPaletteColors(palette);

  if (mode === 'deductive' && wheelOptions.length === 0 && activeSession.picks.length > 0) {
    const { archived } = store.startNewSession();
    if (archived) showToast(dict.toastSessionRefilled);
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
    showToast(dict.needTwoOptions);
    el.optionInput.focus();
    return;
  }

  const useDrum = isDrumViewActive();
  editingOptionId = null;
  isEditingQuestion = false;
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

function syncBodyScrollLock() {
  const anyOpen =
    !el.settingsModal.classList.contains('hidden') ||
    !el.saveWheelModal.classList.contains('hidden') ||
    !el.bulkModal.classList.contains('hidden') ||
    !el.winnerModal.classList.contains('hidden') ||
    !el.historyDrawer.classList.contains('hidden');
  document.body.classList.toggle('modal-open', anyOpen);
}

// Modals & Drawers
function openSettingsModal() {
  pendingLang = store.state.lang;
  renderSettingsModalContent();
  el.settingsModal.classList.remove('hidden');
  syncBodyScrollLock();
}

function closeSettingsModal() {
  pendingLang = store.state.lang;
  el.settingsModal.classList.add('hidden');
  syncBodyScrollLock();
}

function switchLanguageWithTransition(targetLang) {
  if (isSwitchingLang || targetLang === store.state.lang) return;
  isSwitchingLang = true;

  const currentDict = t();
  el.langOverlayText.textContent =
    targetLang === 'en' ? currentDict.switchingToEn : currentDict.switchingToHe;
  el.langOverlay.classList.remove('hidden');
  requestAnimationFrame(() => {
    el.langOverlay.classList.add('is-visible');
  });

  window.setTimeout(() => {
    store.setLang(targetLang);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        wheel.draw();
        drum.draw();
      });
    }
  }, 550);

  window.setTimeout(() => {
    el.langOverlay.classList.remove('is-visible');
    window.setTimeout(() => {
      el.langOverlay.classList.add('hidden');
      isSwitchingLang = false;
    }, 260);
  }, 1250);
}

function saveAndCloseSettings() {
  const chosenLang = pendingLang;
  el.settingsModal.classList.add('hidden');
  syncBodyScrollLock();
  if (chosenLang !== store.state.lang) {
    switchLanguageWithTransition(chosenLang);
  }
}

function openSaveWheelModal() {
  if (isSpinning) return;
  el.saveWheelInput.value = (store.getModeBucket().question || '').trim();
  renderSavedWheelsModalList();
  el.saveWheelModal.classList.remove('hidden');
  queueMicrotask(() => {
    el.saveWheelInput.focus();
    el.saveWheelInput.select();
  });
}

function closeSaveWheelModal() {
  el.saveWheelModal.classList.add('hidden');
}

function updateBulkCount() {
  const dict = t();
  const lines = el.bulkTextarea.value
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  el.bulkLineCount.textContent =
    lines.length === 1 ? dict.bulkLineOne : dict.bulkLineMany(lines.length);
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
el.btnWheelHub.addEventListener('click', () => handleSpinAction());
wheel.attachSwipeGesture((gesture) => handleSpinAction(gesture));
drum.attachSwipeGesture((gesture) => handleSpinAction(gesture));

// Optional Question / Round Title editing
function startEditingQuestion() {
  if (isSpinning) return;
  isEditingQuestion = true;
  el.questionInput.value = (store.getModeBucket().question || '').trim();
  renderQuestionBar();
  queueMicrotask(() => {
    el.questionInput.focus();
    el.questionInput.select();
  });
}

function commitQuestionEdit() {
  if (!isEditingQuestion) return;
  isEditingQuestion = false;
  store.setQuestion(el.questionInput.value);
  renderQuestionBar();
}

el.btnAddQuestion.addEventListener('click', startEditingQuestion);
el.btnQuestionDisplay.addEventListener('click', startEditingQuestion);
el.btnQuestionClear.addEventListener('click', () => {
  if (isSpinning) return;
  isEditingQuestion = false;
  store.setQuestion('');
});
el.questionInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    commitQuestionEdit();
  } else if (e.key === 'Escape') {
    isEditingQuestion = false;
    renderQuestionBar();
  }
});
el.questionInput.addEventListener('blur', commitQuestionEdit);

// Mode Toggle
el.modeToggleSwitch.addEventListener('click', () => {
  if (isSpinning) return;
  editingOptionId = null;
  isEditingQuestion = false;
  store.toggleMode();
});
el.modeLabelSingle.addEventListener('click', () => {
  if (isSpinning) return;
  editingOptionId = null;
  isEditingQuestion = false;
  store.setMode('single');
});
el.modeLabelDeductive.addEventListener('click', () => {
  if (isSpinning) return;
  editingOptionId = null;
  isEditingQuestion = false;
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
  if (loaded) showToast(t().toastPresetLoaded(loaded.name));
});

el.btnSaveWheel.addEventListener('click', openSaveWheelModal);
el.btnSaveWheelClose.addEventListener('click', closeSaveWheelModal);
el.saveWheelModal.addEventListener('click', (e) => {
  if (e.target === el.saveWheelModal) closeSaveWheelModal();
});
el.saveWheelForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (store.getModeBucket().options.length === 0) {
    showToast(t().toastNeedOptionToSave);
    return;
  }
  const saved = store.saveCurrentWheel(el.saveWheelInput.value);
  if (!saved) {
    showToast(t().toastNeedWheelName);
    return;
  }
  el.saveWheelInput.value = '';
  renderSavedWheelsModalList();
  showToast(t().toastWheelSaved(saved.name));
});

el.btnShareWheel.addEventListener('click', async () => {
  const dict = t();
  if (store.getModeBucket().options.length === 0) {
    showToast(dict.toastEmptyShare);
    return;
  }
  const url = store.buildShareUrl();
  if (navigator.share) {
    try {
      await navigator.share({
        title: `${dict.appTitle} 🎯`,
        text: dict.shareText,
        url,
      });
      return;
    } catch {
      // Fall back to clipboard copy
    }
  }
  copyText(url, dict.toastLinkCopied);
});

// Settings Modal
el.btnSettings.addEventListener('click', openSettingsModal);
el.btnSettingsClose.addEventListener('click', closeSettingsModal);
el.btnSettingsDone.addEventListener('click', saveAndCloseSettings);
el.settingsModal.addEventListener('click', (e) => {
  if (e.target === el.settingsModal) closeSettingsModal();
});

el.btnLangHe.addEventListener('click', () => {
  pendingLang = 'he';
  renderSettingsModalContent();
});
el.btnLangEn.addEventListener('click', () => {
  pendingLang = 'en';
  renderSettingsModalContent();
});

el.toggleWeights.addEventListener('click', () => {
  const next = !store.state.weightsEnabled;
  store.setWeightsEnabled(next);
  renderSettingsModalContent();
  showToast(next ? t().toastWeightsOn : t().toastWeightsOff);
});
el.toggleWeightsDeductive.addEventListener('click', () => {
  const next = !store.state.weightsDecrementInDeductive;
  store.setWeightsDecrementInDeductive(next);
  renderSettingsModalContent();
  showToast(next ? t().toastWeightsDeductiveOn : t().toastWeightsDeductiveOff);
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
  showToast(t().toastLuckyCleared);
});

// Theme & Sound
el.btnTheme.addEventListener('click', () => store.toggleTheme());
el.btnSound.addEventListener('click', () => {
  store.toggleSound();
  if (store.state.soundEnabled) {
    feedbackService.ensureContext();
    feedbackService.playTick(0.95);
  }
  showToast(store.state.soundEnabled ? t().toastSoundOn : t().toastSoundOff);
});

// Active Session Controls
el.btnUndoPick.addEventListener('click', () => {
  if (isSpinning) return;
  const undone = store.undoLastPick();
  if (undone) {
    showToast(
      store.state.mode === 'deductive'
        ? t().toastUndoneDeductive(undone.text)
        : t().toastUndoneSingle(undone.text)
    );
  }
});

el.btnNewSession.addEventListener('click', () => {
  if (isSpinning) return;
  const { archived } = store.startNewSession();
  if (archived) showToast(t().toastSessionSaved);
});

el.btnRestoreAll.addEventListener('click', () => {
  if (isSpinning) return;
  const { archived } = store.startNewSession();
  if (archived) showToast(t().toastSessionRefilled);
});

el.btnCopyActive.addEventListener('click', () => {
  const bucket = store.getModeBucket();
  const { picks, mode } = bucket.activeSession;
  if (picks.length > 0) {
    copyText(
      formatPicksForClipboard(
        picks,
        mode,
        bucket.activeSession.labelStyle || bucket.labelStyle,
        bucket.activeSession.question || bucket.question
      )
    );
  }
});

// Options Actions
el.addForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (isSpinning) return;
  const added = store.addOption(el.optionInput.value);
  if (!added) {
    showToast(t().toastEmptyAdd);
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
      showToast(count === 1 ? t().toastAddedOne : t().toastAddedMany(count));
    }
  }
});

el.btnShuffle.addEventListener('click', () => {
  if (isSpinning) return;
  if (store.shuffleCurrentOptions()) {
    const lucky = store.state.luckyNumber;
    if (lucky !== null && lucky !== undefined) {
      const quips = t().luckyShuffleQuips(lucky);
      showToast(quips[shuffleQuipIndex % quips.length]);
      shuffleQuipIndex += 1;
    } else {
      showToast(t().toastShuffled);
    }
  }
});

el.btnClearAll.addEventListener('click', () => {
  if (isSpinning) return;
  const { archived } = store.clearCurrentOptions();
  showToast(archived ? t().toastClearedArchived : t().toastCleared);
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
    showToast(t().toastNoOptionsFound);
    return;
  }
  closeBulkModal();
  showToast(count === 1 ? t().toastAddedOne : t().toastAddedMany(count));
});

el.btnBulkReplace.addEventListener('click', () => {
  const count = store.addMultipleOptions(el.bulkTextarea.value, true);
  if (count === 0) {
    showToast(t().toastNeedOneReplace);
    return;
  }
  closeBulkModal();
  showToast(t().toastReplacedMany(count));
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
    copyText(
      formatPicksForClipboard(
        picks,
        mode,
        bucket.activeSession.labelStyle || bucket.labelStyle,
        bucket.activeSession.question || bucket.question
      )
    );
  }
});
el.btnWinnerUndo.addEventListener('click', () => {
  closeWinnerModal();
  const undone = store.undoLastPick();
  if (undone) showToast(t().toastUndoneDeductive(undone.text));
});
el.btnWinnerPrimary.addEventListener('click', () => {
  closeWinnerModal();
  if (winnerPrimaryAction === 'new-session') {
    const { archived } = store.startNewSession();
    if (archived) showToast(t().toastSessionRefilled);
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
  showToast(t().toastHistoryCleared);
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
    showToast(t().toastSharedLoaded);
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
  showToast(t().toastInstalled);
});

// Prevent iOS Safari / mobile pinch-to-zoom so the app feels strictly native stand-alone
['gesturestart', 'gesturechange', 'gestureend'].forEach((evtName) => {
  document.addEventListener(evtName, (e) => e.preventDefault(), { passive: false });
});
document.addEventListener(
  'touchstart',
  (e) => {
    if (e.touches && e.touches.length > 1) {
      e.preventDefault();
    }
  },
  { passive: false }
);

// Boot
checkIncomingShareLink();
render();
