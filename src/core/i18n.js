/**
 * Bilingual i18n dictionary for Hebrew (RTL) & English (LTR).
 */

export const SUPPORTED_LANGS = ['he', 'en'];

/**
 * Detects initial language from browser/phone locale:
 * Hebrew ('he' / legacy 'iw') -> 'he'; anything else -> 'en'.
 * @returns {'he' | 'en'}
 */
export function detectInitialLang() {
  if (typeof navigator !== 'undefined') {
    const primary = (navigator.language || (navigator.languages && navigator.languages[0]) || '').toLowerCase();
    if (primary.startsWith('he') || primary.startsWith('iw')) {
      return 'he';
    }
    return 'en';
  }
  return 'he';
}

export const TRANSLATIONS = {
  he: {
    dir: 'rtl',
    locale: 'he-IL',
    appTitle: 'סובב ונסגור',
    appSubtitle: 'כי למי יש כוח להחליט',

    // Header
    install: 'התקן',
    installTitle: 'התקן כאפליקציה',
    history: 'היסטוריה',
    historyTitle: 'היסטוריית סבבים',
    settings: 'הגדרות',
    soundTitle: 'צלילים',
    themeTitle: 'מצב בהיר / כהה',

    // Mode Toggle
    modeSingle: '🎯 זוכה אחד',
    modeDeductive: '📋 עד האחרון',
    modeSingleDesc: 'זוכה אחד, האפשרויות נשארות',
    modeDeductiveDesc: 'כל זוכה יורד מהגלגל',
    modeSwitchAria: 'החלף בין זוכה אחד לבין עד האחרון',

    // Session Strip
    sessionActive: 'סבב פעיל',
    sessionCompleted: 'הסבב הושלם ✓',
    picksCountOne: 'בחירה 1',
    picksCountMany: (n) => `${n} בחירות`,
    undo: '↩ בטל',
    undoTitle: 'בטל את הבחירה האחרונה',
    copy: 'העתק',
    copyTitle: 'העתק תוצאות סבב',
    newSession: 'סבב חדש',

    // Spin Controls
    addQuestionBtn: '+ הוסף שאלה או כותרת לסבב...',
    questionPlaceholder: 'למשל: מה אוכלים הערב?',
    editQuestionTitle: 'לחצו לעריכת השאלה',
    clearQuestionTitle: 'נקה שאלה',
    spinBtn: 'סובב! 🎲',
    hubSpin: 'סובב',
    hubSpinning: '•••',
    hubFinish: '✨',
    hubRestart: '🔄',
    spinFor: (label) => `סובב ל-${label} 🎲`,
    spinFinish: (label) => `השלם: ${label} ✨`,
    spinNewSession: 'התחל סבב חדש 🔄',
    spinningWheel: 'מסתובב...',
    spinningDrum: 'התוף רץ...',
    needTwoOptions: 'הוסיפו לפחות 2 אפשרויות',
    sessionDoneHint: 'הסבב הושלם',
    lastRemainingHint: (text) => `נותר: ${text}`,
    remainingOfTotal: (rem, total) => `נותרו ${rem} מתוך ${total}`,
    wheelEmpty: 'הוסיפו אפשרויות',
    wheelAllPicked: 'כל האפשרויות נבחרו! 🎉',

    // Options Panel
    presetsPlaceholder: 'תבניות ושמורים...',
    savedGroup: '⭐ שמורים שלי',
    templatesGroup: '✨ תבניות מוכנות',
    saveBtn: '💾 שמור',
    saveBtnTitle: 'שמור או נהל גלגלים שמורים',
    shareBtn: '🔗 שתף',
    shareBtnTitle: 'שתף את הגלגל בקישור',
    optionsTitle: 'אפשרויות',
    shuffleTitle: 'ערבב את סדר האפשרויות',
    bulkBtn: 'הדבקה',
    bulkTitle: 'הדבקת רשימה מרובה',
    clearBtn: 'נקה',
    clearTitle: 'נקה את כל הרשימה',
    labelCaption: 'תיוג:',
    labelNumbers: '#1',
    labelWeekdays: 'ימי השבוע',
    labelRanks: 'מקומות',
    addPlaceholder: 'אפשרות חדשה...',
    addBtn: 'הוסף',
    emptyListMsg: 'הרשימה ריקה',
    emptyAllPickedMsg: 'כל האפשרויות נבחרו בסבב הזה 🎉',
    loadSampleBtn: 'טען דוגמה מהירה ✨',
    editTooltip: 'לחצו לעריכה',
    editBtnTitle: 'ערוך',
    deleteBtnTitle: 'מחק',
    weightTooltip: 'לחצו לשינוי המשקל (×1 עד ×5)',
    eliminatedHeader: 'כבר נבחרו בסבב זה',
    restoreBtn: 'החזר',

    // Winner Modal
    winnerSingleFirst: '🎉 סגרנו על זה!',
    winnerSingleNth: (n) => `🎉 סגרנו! (#${n})`,
    winnerDeductiveDone: (lbl) => `🎉 ${lbl} — הסבב הושלם!`,
    winnerDeductiveStep: (lbl) => `📋 ${lbl}`,
    winnerFullOrder: 'הסדר המלא:',
    winnerLastOne: 'נותרה אפשרות אחרונה',
    winnerRemaining: (n) => `נותרו עוד ${n}`,
    winnerRemainingWithWeight: (remOpt, remTotal) => `נשאר עוד ×${remOpt} • נותרו עוד ${remTotal}`,
    winnerSpinAgain: 'סובב שוב 🎲',
    winnerUndo: '↩ בטל בחירה',
    winnerCopy: 'העתק תוצאות',
    close: 'סגור',
    done: 'שמור',
    switchingToEn: 'עוברים לאנגלית...',
    switchingToHe: 'עוברים לעברית...',

    // Settings Modal
    settingsTitle: 'הגדרות',
    settingsLanguage: 'שפה / Language',
    settingsFont: 'גופן האפליקציה',
    settingsPalette: 'פלטת צבעים לגלגל',
    settingsAdvanced: 'אפשרויות מתקדמות',
    weightsTitle: '⚖️ משקלים (סיכוי מוגבר)',
    weightsDesc: 'פלח גדול יותר וסיכוי כפול לפריטים נבחרים (×2 עד ×5)',
    weightsDeductiveTitle: 'בחירה חוזרת ב"עד האחרון"',
    weightsDeductiveDesc: 'כל זכייה מורידה 1 מהמשקל (×3 ← ×2 ← ×1)',
    luckyTitle: '🍀 מספר המזל שלי',
    luckyDesc: 'כל מספר שבא לך (7, 27, 777...) — לרגעי מזל וקריצות',
    installGuideTitle: '📱 איך מתקינים כאפליקציה בטלפון?',
    installGuideIos: '<strong>באייפון (Safari):</strong> לחצו על כפתור השיתוף ⬆️ בתחתית המסך ← בחרו <strong>"הוסף למסך הבית"</strong>.',
    installGuideAndroid: '<strong>באנדרואיד (Chrome):</strong> לחצו על תפריט ⋮ למעלה ← בחרו <strong>"התקן אפליקציה"</strong> (או על כפתור "התקן" בראש המסך).',
    settingsSignatureHtml: 'נבנה ע"י <span dir="ltr">AdarBitfield</span> • v1.0',

    // Save Wheel Modal
    saveModalTitle: 'הגלגלים השמורים שלי',
    saveModalDesc: 'שמרו את הרשימה הנוכחית כדי לחזור אליה בקליק בכל זמן:',
    saveModalPlaceholder: 'למשל: ארוחות ערב, משימות בית...',
    saveModalSubmit: 'שמור',
    savedEmpty: 'עדיין אין גלגלים שמורים משלך.',
    loadBtn: 'טען',
    optionsCount: (n) => `${n} אפשרויות`,

    // Bulk Paste Modal
    bulkModalTitle: 'הדבקה מרובה',
    bulkModalDesc: 'שורה אחת לכל אפשרות:',
    bulkModalPlaceholder: 'פסטה\nשקשוקה\nשניצל\nסלט עשיר',
    bulkLineOne: 'אפשרות 1 זוהתה',
    bulkLineMany: (n) => `${n} אפשרויות זוהו`,
    bulkAppend: 'הוסף לרשימה',
    bulkReplace: 'החלף את הרשימה',

    // History Drawer
    historyTitleHeading: 'היסטוריית סבבים',
    historySubtitle: 'כל סבב נשמר כרצף אחד עד שלוחצים "סבב חדש"',
    historyEmptyHtml: 'אין עדיין סבבים בהיסטוריה.<br/>סובבו את הגלגל כדי להתחיל!',
    historyActiveOne: 'הסבב הפעיל כרגע',
    historyActiveMany: 'סבבים פעילים כרגע',
    historyPast: (n) => `סבבים קודמים (${n})`,
    historyLiveNow: 'פעיל עכשיו',
    historyDonePill: 'הושלם',
    historyFinishSession: 'סגור סבב',
    historyLoadToWheel: 'טען לגלגל',
    historyClearAll: 'נקה את כל ההיסטוריה',
    todayAt: (t) => `היום, ${t}`,
    yesterdayAt: (t) => `אתמול, ${t}`,

    // Font Presets
    fonts: {
      fredoka: { name: 'עגול ושמח', title: 'סובב ונסגור', body: 'כי למי יש כוח להחליט' },
      rubik: { name: 'נקי ומודרני', title: 'סובב ונסגור', body: 'כי למי יש כוח להחליט' },
      playpen: { name: 'כתב יד כיפי', title: 'סובב ונסגור', body: 'כי למי יש כוח להחליט' },
    },

    // Palettes
    palettes: {
      default: { name: 'ברירת מחדל', desc: 'צבעוני ומאוזן' },
      pastel: { name: 'פסטלים', desc: 'רך, בהיר ועדין' },
      natural: { name: 'טבעיים', desc: 'גווני אדמה, זית וחול' },
      dark: { name: 'צבעים כהים', desc: 'עמוק, עשיר ואלגנטי' },
      sunset: { name: 'שקיעה וים', desc: 'קייצי, חם ומרענן' },
      neon: { name: 'ניאון', desc: 'מסיבה עזה' },
    },

    // Weekdays & Ranks
    weekdays: ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת'],
    weekdayWeekSuffix: (day, week) => `${day} (שבוע ${week})`,
    rankLabel: (step) => (step === 1 ? '🥇 מקום 1' : step === 2 ? '🥈 מקום 2' : step === 3 ? '🥉 מקום 3' : `מקום ${step}`),

    // Default Options & Built-in Templates
    defaultSingle: ['פיצה 🍕', 'סושי 🍣', 'המבורגר 🍔', 'סלט 🥗'],
    defaultDeductive: ['פסטה 🍝', 'שקשוקה 🍳', 'שניצל 🍗', 'מוקפץ 🍜', 'מרק עדשים 🍲'],
    templates: [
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
        options: ['פסטה ברוטב עגבניות 🍝', 'שקשוקה 🍳', 'שניצל וצ׳יפס 🍗', 'מוקפץ אסייתי 🍜', 'מרק עדשים 🍲', 'טוסטים וסלט 🥪', 'פיצה ביתית 🍕'],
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
    ],

    // Clipboard & Share
    clipSingleHeader: '🎯 סובב ונסגור — תוצאות "זוכה אחד":',
    clipDeductiveHeader: '📋 סובב ונסגור — תוצאות "עד האחרון":',
    shareText: 'בואו נסובב את הגלגל ונסגור עניין:',

    // Lucky Number Messages
    luckySpinMultiple: (spins, num) => `🍀 סיבוב #${spins}! מספר המזל ${num} התעורר — היקום חתם על זה!`,
    luckyMinute: (timeStr, num) => `🍀 בדיוק ב-${timeStr}! מספר המזל ${num} הופיע בשעון — אישור קוסמי סופי!`,
    luckyPosition: (pos, num) => `🍀 גם פריט #${pos} וגם מספר המזל שלך (${num}) — צירוף מקרים מהשמיים!`,
    luckyLargeMinute: (num, timeStr) => `🍀 תדר המספר ${num} התחבר בדיוק ב-${timeStr} — התוצאה מאושרת קוסמית!`,
    luckyDigitalRoot: (num, root) => `🍀 צמצום המזל של ${num} הוא ${root} — והפריט #${root} ניצח!`,
    luckyShuffleQuips: (num) => [
      `עורבב בקארמה של ${num} 🔮`,
      `פיזרנו אבקת מזל של ${num} על הגלגל ✨`,
      `עורבב לפי תדר ${num} 🍀`,
    ],

    // Toasts
    toastCopied: 'התוצאות הועתקו ללוח!',
    toastCopyFailed: 'לא ניתן להעתיק בדפדפן זה',
    toastLinkCopied: 'קישור לגלגל הועתק! 🔗',
    toastSharedLoaded: 'נטען גלגל משותף! 🎉',
    toastSampleLoaded: 'נטענו אפשרויות לדוגמה',
    toastEmptyEdit: 'אי אפשר לשמור אפשרות ריקה',
    toastEmptyAdd: 'הקלידו אפשרות לפני ההוספה',
    toastAddedOne: 'נוספה אפשרות אחת',
    toastAddedMany: (n) => `נוספו ${n} אפשרויות!`,
    toastReplacedMany: (n) => `הרשימה הוחלפה ב-${n} אפשרויות!`,
    toastNoOptionsFound: 'לא נמצאו אפשרויות',
    toastNeedOneReplace: 'הדביקו לפחות אפשרות אחת',
    toastWeightChanged: (text, w) => `משקל "${text}": ×${w}`,
    toastRestoredItem: (text) => `"${text}" הוחזר לגלגל`,
    toastUndoneDeductive: (text) => `"${text}" הוחזר לגלגל ↩`,
    toastUndoneSingle: (text) => `בוטלה הבחירה "${text}" ↩`,
    toastShuffled: 'הסדר עורבב 🔀',
    toastCleared: 'הרשימה נוקתה',
    toastClearedArchived: 'הרשימה נוקתה (הסבב נשמר בהיסטוריה)',
    toastSessionSaved: 'הסבב נשמר בהיסטוריה',
    toastSessionRefilled: 'הסבב נשמר והגלגל התמלא מחדש',
    toastHistoryCleared: 'ההיסטוריה נוקתה',
    toastHistoryLoaded: 'האפשרויות נטענו לגלגל',
    toastPresetLoaded: (name) => `נטען: ${name}`,
    toastWheelSaved: (name) => `"${name}" נשמר! ⭐`,
    toastNeedOptionToSave: 'הוסיפו לפחות אפשרות אחת לפני ששומרים',
    toastNeedWheelName: 'הכניסו שם לגלגל השמור',
    toastEmptyShare: 'הרשימה ריקה',
    toastFontChanged: (name) => `סגנון גופן: ${name}`,
    toastPaletteChanged: (name) => `פלטת צבעים: ${name}`,
    toastWeightsOn: 'מצב משקלים הופעל ⚖️',
    toastWeightsOff: 'מצב משקלים כובה',
    toastWeightsDeductiveOn: 'בחירה חוזרת לפי משקל הופעלה',
    toastWeightsDeductiveOff: 'בחירה חוזרת כובתה',
    toastLuckyCleared: 'מספר המזל נוקה',
    toastSoundOn: 'הצלילים הופעלו 🔊',
    toastSoundOff: 'הצלילים הושתקו 🔇',
    toastInstalled: 'האפליקציה הותקנה בהצלחה! 🎉',
  },

  en: {
    dir: 'ltr',
    locale: 'en-US',
    appTitle: 'Spin & Settle',
    appSubtitle: 'Because deciding is overrated',

    // Header
    install: 'Install',
    installTitle: 'Install as app',
    history: 'History',
    historyTitle: 'Spin history',
    settings: 'Settings',
    soundTitle: 'Sound',
    themeTitle: 'Light / Dark mode',

    // Mode Toggle
    modeSingle: '🎯 One Winner',
    modeDeductive: '📋 Last One Standing',
    modeSingleDesc: 'One winner, options stay',
    modeDeductiveDesc: 'Each winner leaves the wheel',
    modeSwitchAria: 'Switch between One Winner and Last One Standing',

    // Session Strip
    sessionActive: 'Active round',
    sessionCompleted: 'Round complete ✓',
    picksCountOne: '1 pick',
    picksCountMany: (n) => `${n} picks`,
    undo: '↩ Undo',
    undoTitle: 'Undo last pick',
    copy: 'Copy',
    copyTitle: 'Copy round results',
    newSession: 'New round',

    // Spin Controls
    addQuestionBtn: '+ Add a question or round title...',
    questionPlaceholder: 'e.g. What’s for dinner?',
    editQuestionTitle: 'Click to edit question',
    clearQuestionTitle: 'Clear question',
    spinBtn: 'Spin! 🎲',
    hubSpin: 'Spin',
    hubSpinning: '•••',
    hubFinish: '✨',
    hubRestart: '🔄',
    spinFor: (label) => `Spin for ${label} 🎲`,
    spinFinish: (label) => `Reveal ${label} ✨`,
    spinNewSession: 'Start new round 🔄',
    spinningWheel: 'Spinning...',
    spinningDrum: 'Rolling...',
    needTwoOptions: 'Add at least 2 options',
    sessionDoneHint: 'Round complete',
    lastRemainingHint: (text) => `Last up: ${text}`,
    remainingOfTotal: (rem, total) => `${rem} of ${total} left`,
    wheelEmpty: 'Add options',
    wheelAllPicked: 'All options picked! 🎉',

    // Options Panel
    presetsPlaceholder: 'Templates & saved...',
    savedGroup: '⭐ My saved wheels',
    templatesGroup: '✨ Quick templates',
    saveBtn: '💾 Save',
    saveBtnTitle: 'Save or manage wheels',
    shareBtn: '🔗 Share',
    shareBtnTitle: 'Share wheel link',
    optionsTitle: 'Options',
    shuffleTitle: 'Shuffle order',
    bulkBtn: 'Paste',
    bulkTitle: 'Paste multiple options',
    clearBtn: 'Clear',
    clearTitle: 'Clear entire list',
    labelCaption: 'Labels:',
    labelNumbers: '#1',
    labelWeekdays: 'Weekdays',
    labelRanks: 'Ranks',
    addPlaceholder: 'Add an option...',
    addBtn: 'Add',
    emptyListMsg: 'List is empty',
    emptyAllPickedMsg: 'All options were picked in this round 🎉',
    loadSampleBtn: 'Load quick sample ✨',
    editTooltip: 'Click to edit',
    editBtnTitle: 'Edit',
    deleteBtnTitle: 'Delete',
    weightTooltip: 'Click to adjust weight (×1 to ×5)',
    eliminatedHeader: 'Picked in this round',
    restoreBtn: 'Restore',

    // Winner Modal
    winnerSingleFirst: '🎉 Settled!',
    winnerSingleNth: (n) => `🎉 Settled! (#${n})`,
    winnerDeductiveDone: (lbl) => `🎉 ${lbl} — Round complete!`,
    winnerDeductiveStep: (lbl) => `📋 ${lbl}`,
    winnerFullOrder: 'Full order:',
    winnerLastOne: '1 option remaining',
    winnerRemaining: (n) => `${n} remaining`,
    winnerRemainingWithWeight: (remOpt, remTotal) => `×${remOpt} left • ${remTotal} total remaining`,
    winnerSpinAgain: 'Spin again 🎲',
    winnerUndo: '↩ Undo pick',
    winnerCopy: 'Copy results',
    close: 'Close',
    done: 'Save',
    switchingToEn: 'Switching to English...',
    switchingToHe: 'Switching to Hebrew...',

    // Settings Modal
    settingsTitle: 'Settings',
    settingsLanguage: 'Language / שפה',
    settingsFont: 'App font',
    settingsPalette: 'Wheel color palette',
    settingsAdvanced: 'Advanced options',
    weightsTitle: '⚖️ Weights (boosted odds)',
    weightsDesc: 'Wider slices and higher odds for chosen items (×2 to ×5)',
    weightsDeductiveTitle: 'Repeat picks in "Last One Standing"',
    weightsDeductiveDesc: 'Each win reduces weight by 1 (×3 → ×2 → ×1)',
    luckyTitle: '🍀 My lucky number',
    luckyDesc: 'Any number you like (7, 27, 777...) — for lucky moments & quips',
    installGuideTitle: '📱 How to install on your phone?',
    installGuideIos: '<strong>iPhone (Safari):</strong> Tap the Share button ⬆️ at the bottom → choose <strong>"Add to Home Screen"</strong>.',
    installGuideAndroid: '<strong>Android (Chrome):</strong> Tap menu ⋮ at the top → choose <strong>"Install app"</strong> (or tap "Install" in the header).',
    settingsSignatureHtml: 'Built by AdarBitfield • v1.0',

    // Save Wheel Modal
    saveModalTitle: 'My saved wheels',
    saveModalDesc: 'Save your current list to load it anytime with one click:',
    saveModalPlaceholder: 'e.g. Weekly dinners, Movie night...',
    saveModalSubmit: 'Save',
    savedEmpty: 'No saved wheels yet.',
    loadBtn: 'Load',
    optionsCount: (n) => `${n} options`,

    // Bulk Paste Modal
    bulkModalTitle: 'Bulk paste',
    bulkModalDesc: 'One option per line:',
    bulkModalPlaceholder: 'Pasta\nTacos\nSushi\nCaesar Salad',
    bulkLineOne: '1 option detected',
    bulkLineMany: (n) => `${n} options detected`,
    bulkAppend: 'Add to list',
    bulkReplace: 'Replace list',

    // History Drawer
    historyTitleHeading: 'Round history',
    historySubtitle: 'Each round stays active until you start a new one',
    historyEmptyHtml: 'No rounds in history yet.<br/>Spin the wheel to get started!',
    historyActiveOne: 'Active round',
    historyActiveMany: 'Active rounds',
    historyPast: (n) => `Past rounds (${n})`,
    historyLiveNow: 'Live now',
    historyDonePill: 'Completed',
    historyFinishSession: 'Finish round',
    historyLoadToWheel: 'Load to wheel',
    historyClearAll: 'Clear all history',
    todayAt: (t) => `Today, ${t}`,
    yesterdayAt: (t) => `Yesterday, ${t}`,

    // Font Presets
    fonts: {
      fredoka: { name: 'Rounded & Fun', title: 'Spin & Settle', body: 'Because deciding is overrated' },
      rubik: { name: 'Clean & Modern', title: 'Spin & Settle', body: 'Because deciding is overrated' },
      playpen: { name: 'Playful Hand', title: 'Spin & Settle', body: 'Because deciding is overrated' },
    },

    // Palettes
    palettes: {
      default: { name: 'Default', desc: 'Vibrant & balanced' },
      pastel: { name: 'Pastels', desc: 'Soft, bright & gentle' },
      natural: { name: 'Natural', desc: 'Earth, olive & sand' },
      dark: { name: 'Deep Dark', desc: 'Rich & elegant tones' },
      sunset: { name: 'Sunset & Sea', desc: 'Warm summer vibes' },
      neon: { name: 'Neon', desc: 'Bold party glow' },
    },

    // Weekdays & Ranks
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    weekdayWeekSuffix: (day, week) => `${day} (Week ${week})`,
    rankLabel: (step) => {
      if (step === 1) return '🥇 1st';
      if (step === 2) return '🥈 2nd';
      if (step === 3) return '🥉 3rd';
      const mod100 = step % 100;
      const suffix =
        mod100 >= 11 && mod100 <= 13
          ? 'th'
          : step % 10 === 1
            ? 'st'
            : step % 10 === 2
              ? 'nd'
              : step % 10 === 3
                ? 'rd'
                : 'th';
      return `${step}${suffix}`;
    },

    // Default Options & Built-in Templates
    defaultSingle: ['Pizza 🍕', 'Sushi 🍣', 'Burger 🍔', 'Salad 🥗'],
    defaultDeductive: ['Pasta 🍝', 'Tacos 🌮', 'Stir-Fry 🍜', 'Roast Chicken 🍗', 'Lentil Soup 🍲'],
    templates: [
      {
        id: 'tpl_food',
        name: '🍕 Dinner tonight?',
        mode: 'single',
        labelStyle: 'numbers',
        options: ['Pizza 🍕', 'Sushi 🍣', 'Burger 🍔', 'Salad 🥗', 'Pasta 🍝', 'Tacos 🌮'],
      },
      {
        id: 'tpl_week_dinners',
        name: '📅 7 Weekly Dinners',
        mode: 'deductive',
        labelStyle: 'weekdays',
        options: ['Tomato Pasta 🍝', 'Tacos 🌮', 'Crispy Chicken 🍗', 'Asian Stir-Fry 🍜', 'Lentil Soup 🍲', 'Grilled Cheese & Salad 🥪', 'Homemade Pizza 🍕'],
      },
      {
        id: 'tpl_yes_no',
        name: '⚡ Yes or No?',
        mode: 'single',
        labelStyle: 'numbers',
        options: ['Definitely Yes! ✅', 'Better Not ❌', 'Spin Again 🔄', 'Yes, Tomorrow 😉'],
      },
      {
        id: 'tpl_movie',
        name: '🎬 Movie Night',
        mode: 'single',
        labelStyle: 'numbers',
        options: ['Comedy 😂', 'Action / Thriller 💥', 'Documentary 🎥', 'Sci-Fi 🚀', 'Drama 🎭', 'Animation ✨'],
      },
    ],

    // Clipboard & Share
    clipSingleHeader: '🎯 Spin & Settle — "One Winner" results:',
    clipDeductiveHeader: '📋 Spin & Settle — "Last One Standing" results:',
    shareText: 'Let’s spin the wheel and settle it:',

    // Lucky Number Messages
    luckySpinMultiple: (spins, num) => `🍀 Spin #${spins}! Lucky number ${num} just woke up — cosmically approved!`,
    luckyMinute: (timeStr, num) => `🍀 Right at ${timeStr}! Lucky number ${num} hit the clock — fate has spoken!`,
    luckyPosition: (pos, num) => `🍀 Item #${pos} matches your lucky number (${num}) — pure cosmic alignment!`,
    luckyLargeMinute: (num, timeStr) => `🍀 Frequency ${num} synced at ${timeStr} — cosmically signed & sealed!`,
    luckyDigitalRoot: (num, root) => `🍀 Lucky number ${num} reduces to ${root} — and item #${root} won!`,
    luckyShuffleQuips: (num) => [
      `Shuffled with the karma of ${num} 🔮`,
      `Sprinkled lucky dust of ${num} on the wheel ✨`,
      `Tuned to lucky frequency ${num} 🍀`,
    ],

    // Toasts
    toastCopied: 'Results copied to clipboard!',
    toastCopyFailed: 'Clipboard unavailable in this browser',
    toastLinkCopied: 'Wheel link copied! 🔗',
    toastSharedLoaded: 'Shared wheel loaded! 🎉',
    toastSampleLoaded: 'Sample options loaded',
    toastEmptyEdit: 'Option cannot be empty',
    toastEmptyAdd: 'Type an option first',
    toastAddedOne: 'Added 1 option',
    toastAddedMany: (n) => `Added ${n} options!`,
    toastReplacedMany: (n) => `List replaced with ${n} options!`,
    toastNoOptionsFound: 'No options found',
    toastNeedOneReplace: 'Paste at least one option',
    toastWeightChanged: (text, w) => `Weight for "${text}": ×${w}`,
    toastRestoredItem: (text) => `"${text}" restored to wheel`,
    toastUndoneDeductive: (text) => `"${text}" returned to wheel ↩`,
    toastUndoneSingle: (text) => `Undid pick "${text}" ↩`,
    toastShuffled: 'Order shuffled 🔀',
    toastCleared: 'List cleared',
    toastClearedArchived: 'List cleared (round saved to history)',
    toastSessionSaved: 'Round saved to history',
    toastSessionRefilled: 'Round saved & wheel refilled',
    toastHistoryCleared: 'History cleared',
    toastHistoryLoaded: 'Options loaded to wheel',
    toastPresetLoaded: (name) => `Loaded: ${name}`,
    toastWheelSaved: (name) => `"${name}" saved! ⭐`,
    toastNeedOptionToSave: 'Add at least one option before saving',
    toastNeedWheelName: 'Enter a name for the wheel',
    toastEmptyShare: 'List is empty',
    toastFontChanged: (name) => `Font style: ${name}`,
    toastPaletteChanged: (name) => `Color palette: ${name}`,
    toastWeightsOn: 'Weights enabled ⚖️',
    toastWeightsOff: 'Weights disabled',
    toastWeightsDeductiveOn: 'Repeat weighted picks enabled',
    toastWeightsDeductiveOff: 'Repeat weighted picks disabled',
    toastLuckyCleared: 'Lucky number cleared',
    toastSoundOn: 'Sound enabled 🔊',
    toastSoundOff: 'Sound muted 🔇',
    toastInstalled: 'App installed successfully! 🎉',
  },
};

/**
 * Returns the translation dictionary for the given language ('he' | 'en').
 * @param {string} lang
 */
export function getDict(lang) {
  return lang === 'en' ? TRANSLATIONS.en : TRANSLATIONS.he;
}
