'use strict';

const I18N = window.MMA_I18N;
const L = (zh, en) => (I18N ? I18N.pick(zh, en) : zh);

if (I18N) {
  I18N.setPageMeta({ titleEn: 'Manman Academy · Play Home' });
  I18N.register({
    'pl.fsAria': 'Full screen',
    'pl.mapAria': 'Choose island',
    'pl.setAria': 'Settings & parent guide',
    'pl.simSwitch': 'Switch ⇄',
    'pl.whoPlays': 'Who is playing?',
    'pl.learnerGateDesc': 'Ask a grown-up to unlock before switching profiles:',
    'pl.answerPh': 'Answer',
    'pl.unlock': 'Unlock',
    'pl.tap3Unlock': 'Or tap here 3 times quickly to unlock',
    'pl.gateErr': 'Not quite — try adding again!',
    'pl.mapTitle': '🗺️ Playground Map',
    'pl.charTitle': '🔤 Pick a Chinese Character',
    'pl.tabPrefs': '🎨 Look & Buddy',
    'pl.tabParent': '🔒 Parent Guide',
    'pl.langLabel': 'Language / 界面语言',
    'pl.pickStyle': 'Pick a visual style',
    'pl.pickComp': 'Pick a buddy',
    'pl.parentGateDesc': 'Ask a grown-up to unlock tips & stats:',
    'pl.tipsTitle': '3 Gentle Tips for This Module',
    'pl.statsTitle': 'Last 7 Days Summary',
    'pl.noteTitle': 'Quick Parent Observation',
    'pl.notePh': 'e.g. Paused to check the first stroke of “方” today',
    'pl.saveNote': 'Save Note',
    'pl.resetTitle': '🔄 Reset Progress (2-tap confirm)',
    'pl.linksTitle': '🛠️ Admin · Feedback & About',
    'pl.openFamily': '🏠 Family Admin',
    'pl.openFb': '💬 Feedback',
    'pl.openAbout': 'ℹ️ About',
    'pl.levelTitle': '🌟 My Level & Stars',
    'pl.eyeTitle': 'Time for an eye break!',
    'pl.eyeDesc': 'Great focus! Put the tablet down, look far outside, drink some water, and stretch.',
    'pl.mascotIdle': 'Tap a glowing circle to start!',
  });
}

const SVG_ICONS = {
  mountain: '<svg viewBox="0 0 100 100"><circle cx="76" cy="24" r="10" fill="#fbbf24"/><path d="M8 82 L38 26 L60 64 L72 44 L94 82 Z" fill="#16a34a"/><path d="M38 26 L30 42 L38 38 L46 43 Z" fill="#fff"/><path d="M72 44 L66 56 L72 52 L78 56 Z" fill="#fff"/></svg>',
  shop: '<svg viewBox="0 0 100 100"><rect x="16" y="42" width="68" height="44" rx="6" fill="#fde68a" stroke="#d97706" stroke-width="3"/><path d="M12 42 L20 20 H80 L88 42 Z" fill="#ef4444"/><path d="M26 20 L22 42 M40 20 L38 42 M54 20 L54 42 M68 20 L70 42" stroke="#fff" stroke-width="6"/><rect x="40" y="58" width="20" height="28" rx="3" fill="#92400e"/><rect x="22" y="54" width="12" height="12" rx="2" fill="#38bdf8"/><rect x="66" y="54" width="12" height="12" rx="2" fill="#38bdf8"/></svg>',
  blue_sky: '<svg viewBox="0 0 100 100"><rect x="8" y="14" width="84" height="72" rx="18" fill="#38bdf8"/><circle cx="72" cy="34" r="11" fill="#fde047"/><path d="M22 66 a12 12 0 0 1 12-12 a14 14 0 0 1 26-4 a11 11 0 0 1 10 16 Z" fill="#fff"/></svg>',
  wolf: '<svg viewBox="0 0 100 100"><path d="M22 44 L26 16 L44 34 L56 34 L74 16 L78 44 Q82 72 50 86 Q18 72 22 44 Z" fill="#64748b"/><path d="M28 50 Q50 58 72 50 Q70 74 50 82 Q30 74 28 50 Z" fill="#e2e8f0"/><circle cx="38" cy="48" r="5" fill="#1e293b"/><circle cx="62" cy="48" r="5" fill="#1e293b"/><path d="M44 62 L50 70 L56 62 Z" fill="#1e293b"/></svg>',
  boat: '<svg viewBox="0 0 100 100"><path d="M12 66 Q50 86 88 66 L78 58 H22 Z" fill="#92400e"/><path d="M48 18 V58 H24 Z" fill="#f59e0b"/><path d="M52 24 V58 H76 Z" fill="#38bdf8"/><path d="M8 78 Q22 70 36 78 T64 78 T92 78" fill="none" stroke="#0284c7" stroke-width="5" stroke-linecap="round"/></svg>',
  bed: '<svg viewBox="0 0 100 100"><rect x="12" y="28" width="10" height="54" rx="4" fill="#92400e"/><rect x="78" y="44" width="10" height="38" rx="4" fill="#92400e"/><rect x="20" y="54" width="60" height="20" rx="5" fill="#60a5fa"/><rect x="22" y="42" width="20" height="14" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="2"/><rect x="20" y="68" width="60" height="6" fill="#d97706"/></svg>',
  plate: '<svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="36" fill="#e2e8f0" stroke="#94a3b8" stroke-width="4"/><circle cx="50" cy="52" r="24" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><circle cx="44" cy="48" r="6" fill="#ef4444"/><circle cx="58" cy="54" r="6" fill="#22c55e"/><circle cx="48" cy="60" r="5" fill="#f59e0b"/></svg>',
  beside: '<svg viewBox="0 0 100 100"><rect x="14" y="34" width="32" height="44" rx="8" fill="#cbd5e1"/><circle cx="70" cy="36" r="10" fill="#f59e0b"/><path d="M56 78 C56 54 84 54 84 78 Z" fill="#f59e0b"/><path d="M46 56 H58" stroke="#db2777" stroke-width="5" stroke-linecap="round"/><path d="M53 50 L60 56 L53 62" fill="none" stroke="#db2777" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  door: '<svg viewBox="0 0 100 100"><rect x="24" y="14" width="52" height="74" rx="6" fill="#d97706" stroke="#92400e" stroke-width="4"/><rect x="32" y="24" width="36" height="24" rx="3" fill="#fde68a"/><circle cx="64" cy="58" r="5" fill="#fef3c7"/><rect x="16" y="84" width="68" height="6" rx="3" fill="#92400e"/></svg>',
  blindfold: '<svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="34" fill="#fde68a" stroke="#d97706" stroke-width="3"/><rect x="14" y="36" width="72" height="22" rx="10" fill="#6366f1"/><circle cx="38" cy="47" r="4" fill="#fff" opacity=".6"/><circle cx="62" cy="47" r="4" fill="#fff" opacity=".6"/><path d="M38 68 Q50 76 62 68" fill="none" stroke="#92400e" stroke-width="4" stroke-linecap="round"/></svg>',
  flowerpot: '<svg viewBox="0 0 100 100"><path d="M50 56 V34" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="24" r="8" fill="#fbbf24"/><circle cx="38" cy="24" r="7" fill="#ec4899"/><circle cx="62" cy="24" r="7" fill="#ec4899"/><circle cx="50" cy="14" r="7" fill="#ec4899"/><circle cx="50" cy="34" r="7" fill="#ec4899"/><path d="M28 56 H72 L64 86 H36 Z" fill="#ea580c"/><rect x="24" y="50" width="52" height="9" rx="4" fill="#c2410c"/></svg>',
  tent: '<svg viewBox="0 0 100 100"><path d="M50 18 L12 82 H88 Z" fill="#10b981" stroke="#047857" stroke-width="3"/><path d="M50 48 L36 82 H64 Z" fill="#fef3c7"/><path d="M50 18 V48" stroke="#047857" stroke-width="3"/></svg>',
  coin: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="#fbbf24" stroke="#d97706" stroke-width="5"/><circle cx="50" cy="50" r="24" fill="none" stroke="#fde68a" stroke-width="3"/><text x="50" y="62" text-anchor="middle" font-size="34" font-weight="900" fill="#92400e">1</text></svg>',
  wind: '<svg viewBox="0 0 100 100"><path d="M12 36 H66 A10 10 0 1 0 56 26" fill="none" stroke="#38bdf8" stroke-width="7" stroke-linecap="round"/><path d="M16 54 H78 A11 11 0 1 1 68 68" fill="none" stroke="#0284c7" stroke-width="7" stroke-linecap="round"/><path d="M12 72 H48" fill="none" stroke="#7dd3fc" stroke-width="7" stroke-linecap="round"/></svg>',
  gem: '<svg viewBox="0 0 100 100"><path d="M28 22 H72 L88 42 L50 86 L12 42 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="3"/><path d="M28 22 L40 42 L50 86 L60 42 L72 22 M12 42 H88" fill="none" stroke="#e0f2fe" stroke-width="3"/></svg>',
  steamer: '<svg viewBox="0 0 100 100"><path d="M36 28 Q32 18 38 12 M50 28 Q46 18 52 12 M64 28 Q60 18 66 12" fill="none" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/><rect x="18" y="38" width="64" height="18" rx="6" fill="#fde68a" stroke="#d97706" stroke-width="3"/><rect x="18" y="58" width="64" height="18" rx="6" fill="#fcd34d" stroke="#d97706" stroke-width="3"/><path d="M14 78 H86" stroke="#92400e" stroke-width="5" stroke-linecap="round"/></svg>',
  gold: '<svg viewBox="0 0 100 100"><path d="M18 68 L28 42 H72 L82 68 Z" fill="#f59e0b" stroke="#b45309" stroke-width="3"/><path d="M28 42 L34 52 H66 L72 42 Z" fill="#fde047"/><path d="M50 18 L53 27 L62 30 L53 33 L50 42 L47 33 L38 30 L47 27 Z" fill="#fbbf24"/></svg>',
  beijing: '<svg viewBox="0 0 100 100"><path d="M12 38 Q50 20 88 38 L82 46 H18 Z" fill="#f59e0b"/><rect x="20" y="46" width="60" height="36" fill="#dc2626"/><rect x="30" y="58" width="12" height="24" rx="6" fill="#7f1d1d"/><rect x="58" y="58" width="12" height="24" rx="6" fill="#7f1d1d"/><rect x="44" y="54" width="12" height="28" rx="6" fill="#7f1d1d"/><rect x="12" y="82" width="76" height="6" rx="2" fill="#e5e7eb"/></svg>',
  heart: '<svg viewBox="0 0 100 100"><path d="M50 84 C16 62 12 32 30 22 C42 16 50 26 50 32 C50 26 58 16 70 22 C88 32 84 62 50 84 Z" fill="#ef4444"/></svg>',
  star: '<svg viewBox="0 0 100 100"><path d="M50 12 L61 36 L88 39 L68 57 L73 84 L50 70 L27 84 L32 57 L12 39 L39 36 Z" fill="#fbbf24" stroke="#d97706" stroke-width="3" stroke-linejoin="round"/></svg>',
  forest: '<svg viewBox="0 0 100 100"><rect x="28" y="58" width="10" height="26" fill="#92400e"/><circle cx="33" cy="44" r="18" fill="#16a34a"/><rect x="62" y="52" width="10" height="32" fill="#92400e"/><circle cx="67" cy="36" r="21" fill="#22c55e"/></svg>',
  bell: '<svg viewBox="0 0 100 100"><path d="M50 18 C32 18 26 36 26 58 L16 72 H84 L74 58 C74 36 68 18 50 18 Z" fill="#fbbf24" stroke="#d97706" stroke-width="3"/><circle cx="50" cy="78" r="9" fill="#d97706"/><circle cx="50" cy="14" r="5" fill="#d97706"/></svg>',
  kiss: '<svg viewBox="0 0 100 100"><circle cx="34" cy="52" r="20" fill="#fde68a"/><circle cx="66" cy="52" r="20" fill="#fecdd3"/><circle cx="28" cy="48" r="3" fill="#2b2620"/><circle cx="40" cy="48" r="3" fill="#2b2620"/><circle cx="60" cy="48" r="3" fill="#2b2620"/><circle cx="72" cy="48" r="3" fill="#2b2620"/><path d="M50 26 C42 18 46 10 50 16 C54 10 58 18 50 26 Z" fill="#ec4899"/></svg>',
  grass: '<svg viewBox="0 0 100 100"><path d="M12 84 Q20 44 34 84 M32 84 Q42 26 54 84 M50 84 Q62 36 74 84 M66 84 Q78 48 88 84" fill="#22c55e" stroke="#15803d" stroke-width="3" stroke-linejoin="round"/><rect x="8" y="80" width="84" height="8" rx="4" fill="#16a34a"/></svg>',
  cat: '<svg viewBox="0 0 100 100"><path d="M22 44 L26 18 L44 34 H56 L74 18 L78 44 Q82 78 50 82 Q18 78 22 44 Z" fill="#fb923c"/><circle cx="38" cy="50" r="5" fill="#2b2620"/><circle cx="62" cy="50" r="5" fill="#2b2620"/><path d="M46 60 H54 L50 66 Z" fill="#ec4899"/><path d="M18 58 H34 M18 66 H34 M66 58 H82 M66 66 H82" stroke="#92400e" stroke-width="3" stroke-linecap="round"/></svg>',
  dog: '<svg viewBox="0 0 100 100"><ellipse cx="22" cy="54" rx="12" ry="22" fill="#92400e"/><ellipse cx="78" cy="54" rx="12" ry="22" fill="#92400e"/><circle cx="50" cy="52" r="28" fill="#d97706"/><circle cx="40" cy="46" r="5" fill="#2b2620"/><circle cx="60" cy="46" r="5" fill="#2b2620"/><ellipse cx="50" cy="60" rx="8" ry="6" fill="#2b2620"/><path d="M45 69 Q50 78 55 69" fill="#ef4444"/></svg>',
  duck: '<svg viewBox="0 0 100 100"><circle cx="44" cy="36" r="18" fill="#facc15"/><ellipse cx="54" cy="68" rx="28" ry="18" fill="#facc15"/><path d="M24 38 L10 42 L26 48 Z" fill="#f97316"/><circle cx="38" cy="32" r="4" fill="#2b2620"/></svg>',
  elephant: '<svg viewBox="0 0 100 100"><circle cx="24" cy="48" r="18" fill="#94a3b8"/><circle cx="76" cy="48" r="18" fill="#94a3b8"/><circle cx="50" cy="48" r="26" fill="#64748b"/><path d="M44 58 Q50 88 64 76" fill="none" stroke="#64748b" stroke-width="14" stroke-linecap="round"/><circle cx="40" cy="44" r="4" fill="#1e293b"/><circle cx="60" cy="44" r="4" fill="#1e293b"/></svg>',
  apple: '<svg viewBox="0 0 100 100"><path d="M50 26 Q58 10 72 16 Q64 28 50 26 Z" fill="#16a34a"/><path d="M50 28 C28 18 14 42 22 68 C28 84 42 88 50 82 C58 88 72 84 78 68 C86 42 72 18 50 28 Z" fill="#ef4444"/></svg>',
  sun: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="22" fill="#fbbf24"/><g stroke="#f59e0b" stroke-width="6" stroke-linecap="round"><line x1="50" y1="8" x2="50" y2="20"/><line x1="50" y1="80" x2="50" y2="92"/><line x1="8" y1="50" x2="20" y2="50"/><line x1="80" y1="50" x2="92" y2="50"/><line x1="20" y1="20" x2="29" y2="29"/><line x1="71" y1="71" x2="80" y2="80"/><line x1="80" y1="20" x2="71" y2="29"/><line x1="29" y1="71" x2="20" y2="80"/></g></svg>',
  bus: '<svg viewBox="0 0 100 100"><rect x="12" y="26" width="76" height="46" rx="10" fill="#fbbf24" stroke="#d97706" stroke-width="3"/><rect x="20" y="34" width="16" height="16" rx="3" fill="#e0f2fe"/><rect x="42" y="34" width="16" height="16" rx="3" fill="#e0f2fe"/><rect x="64" y="34" width="16" height="16" rx="3" fill="#e0f2fe"/><circle cx="30" cy="74" r="10" fill="#1f2937"/><circle cx="70" cy="74" r="10" fill="#1f2937"/></svg>',
  car: '<svg viewBox="0 0 100 100"><path d="M22 52 L32 30 H68 L78 52 Z" fill="#fca5a5"/><rect x="12" y="50" width="76" height="24" rx="10" fill="#ef4444"/><circle cx="30" cy="76" r="10" fill="#1f2937"/><circle cx="70" cy="76" r="10" fill="#1f2937"/></svg>',
  train: '<svg viewBox="0 0 100 100"><rect x="18" y="26" width="64" height="46" rx="8" fill="#10b981"/><rect x="28" y="34" width="44" height="18" rx="4" fill="#d1fae5"/><circle cx="32" cy="76" r="9" fill="#1f2937"/><circle cx="68" cy="76" r="9" fill="#1f2937"/><rect x="44" y="14" width="12" height="12" rx="3" fill="#047857"/></svg>',
  plane: '<svg viewBox="0 0 100 100"><path d="M12 52 L88 38 Q92 44 82 52 L54 58 L38 82 H28 L38 58 L20 62 L14 72 H8 L12 52 Z" fill="#6366f1"/></svg>',
  fish: '<svg viewBox="0 0 100 100"><ellipse cx="46" cy="50" rx="28" ry="20" fill="#38bdf8"/><path d="M70 50 L92 32 V68 Z" fill="#0284c7"/><circle cx="32" cy="46" r="4" fill="#1e293b"/><path d="M44 36 Q52 50 44 64" fill="none" stroke="#e0f2fe" stroke-width="3"/></svg>',
  color_red: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#ef4444"/><circle cx="38" cy="36" r="8" fill="#fca5a5" opacity=".7"/></svg>',
  color_blue: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#2563eb"/><circle cx="38" cy="36" r="8" fill="#93c5fd" opacity=".7"/></svg>',
  num_ten: '<svg viewBox="0 0 100 100"><rect x="10" y="16" width="80" height="68" rx="18" fill="#8b5cf6"/><text x="50" y="66" text-anchor="middle" font-size="46" font-weight="900" fill="#fff">10</text></svg>',
  hz_fire: '<svg viewBox="0 0 100 100"><path d="M50 12 C64 32 82 44 76 68 C72 82 62 88 50 88 C36 88 24 78 24 62 C24 44 38 38 40 28 C44 36 48 36 50 12 Z" fill="#f97316"/><path d="M50 42 C58 54 64 62 60 72 C58 78 54 82 50 82 C44 82 38 76 38 66 C38 56 46 52 50 42 Z" fill="#fde047"/></svg>',
  hz_water: '<svg viewBox="0 0 100 100"><path d="M50 14 C68 42 78 56 78 68 C78 82 66 90 50 90 C34 90 22 82 22 68 C22 56 32 42 50 14 Z" fill="#38bdf8"/><path d="M38 62 Q42 74 52 76" fill="none" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round"/></svg>',
  hz_cloud: '<svg viewBox="0 0 100 100"><path d="M24 72 A16 16 0 0 1 28 40 A20 20 0 0 1 66 36 A16 16 0 0 1 78 72 Z" fill="#bae6fd" stroke="#38bdf8" stroke-width="4"/></svg>',
  // S2/S3 新增英语 8 词
  banana: '<svg viewBox="0 0 100 100"><path d="M22 68 Q56 88 80 28 Q74 22 66 26 Q52 62 24 58 Q18 62 22 68 Z" fill="#fde047" stroke="#ca8a04" stroke-width="3.5" stroke-linejoin="round"/><path d="M72 24 Q78 16 84 18" fill="none" stroke="#854d0e" stroke-width="5" stroke-linecap="round"/></svg>',
  milk: '<svg viewBox="0 0 100 100"><path d="M28 28 L38 14 H62 L72 28 V84 A6 6 0 0 1 66 90 H34 A6 6 0 0 1 28 84 Z" fill="#fff" stroke="#38bdf8" stroke-width="4" stroke-linejoin="round"/><rect x="28" y="42" width="44" height="24" fill="#bae6fd"/><text x="50" y="60" text-anchor="middle" font-size="16" font-weight="900" fill="#0369a1">MILK</text></svg>',
  cake: '<svg viewBox="0 0 100 100"><rect x="18" y="54" width="64" height="30" rx="8" fill="#fbcfe8" stroke="#ec4899" stroke-width="3"/><rect x="24" y="38" width="52" height="18" rx="6" fill="#fef3c7" stroke="#f59e0b" stroke-width="3"/><rect x="46" y="20" width="8" height="18" rx="3" fill="#60a5fa"/><path d="M50 8 Q56 15 50 20 Q44 15 50 8 Z" fill="#f97316"/><circle cx="34" cy="68" r="5" fill="#fff"/><circle cx="50" cy="68" r="5" fill="#fff"/><circle cx="66" cy="68" r="5" fill="#fff"/></svg>',
  egg: '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="54" rx="28" ry="36" fill="#fef3c7" stroke="#f59e0b" stroke-width="4"/><ellipse cx="42" cy="40" rx="7" ry="12" fill="#fff" opacity=".75" transform="rotate(-18 42 40)"/></svg>',
  hand: '<svg viewBox="0 0 100 100"><path d="M30 56 V28 A5 5 0 0 1 40 28 V48 V18 A5 5 0 0 1 50 18 V48 V20 A5 5 0 0 1 60 20 V48 V30 A5 5 0 0 1 70 30 V62 Q70 86 50 86 Q34 86 24 68 L16 56 A5 5 0 0 1 24 50 Z" fill="#fed7aa" stroke="#ea580c" stroke-width="3.5" stroke-linejoin="round"/></svg>',
  eye: '<svg viewBox="0 0 100 100"><path d="M10 50 Q50 14 90 50 Q50 86 10 50 Z" fill="#fff" stroke="#334155" stroke-width="4"/><circle cx="50" cy="50" r="18" fill="#38bdf8"/><circle cx="50" cy="50" r="9" fill="#0f172a"/><circle cx="56" cy="43" r="4" fill="#fff"/></svg>',
  book: '<svg viewBox="0 0 100 100"><path d="M14 22 Q34 16 50 28 Q66 16 86 22 V78 Q66 72 50 84 Q34 72 14 78 Z" fill="#fef3c7" stroke="#d97706" stroke-width="4" stroke-linejoin="round"/><line x1="50" y1="28" x2="50" y2="84" stroke="#d97706" stroke-width="3.5"/><path d="M24 38 H42 M24 50 H42 M58 38 H76 M58 50 H76" stroke="#b45309" stroke-width="3" stroke-linecap="round"/></svg>',
  ball: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#fff" stroke="#2563eb" stroke-width="4"/><path d="M20 34 Q50 54 80 34 M20 66 Q50 46 80 66" fill="none" stroke="#ef4444" stroke-width="6"/><circle cx="50" cy="50" r="10" fill="#fbbf24"/></svg>',
  // S3 新增拼音 8 图
  rice: '<svg viewBox="0 0 100 100"><path d="M22 50 Q50 16 78 50 Z" fill="#fff" stroke="#cbd5e1" stroke-width="3"/><circle cx="38" cy="38" r="3" fill="#e2e8f0"/><circle cx="54" cy="34" r="3" fill="#e2e8f0"/><circle cx="62" cy="42" r="3" fill="#e2e8f0"/><path d="M14 50 H86 Q82 84 50 84 Q18 84 14 50 Z" fill="#ef4444" stroke="#b91c1c" stroke-width="3"/></svg>',
  school_out: '<svg viewBox="0 0 100 100"><rect x="28" y="34" width="44" height="48" rx="12" fill="#f59e0b" stroke="#b45309" stroke-width="3"/><path d="M38 34 V24 A12 12 0 0 1 62 24 V34" fill="none" stroke="#b45309" stroke-width="5"/><rect x="38" y="48" width="24" height="16" rx="5" fill="#fef3c7"/><path d="M76 58 H90 M84 50 L92 58 L84 66" fill="none" stroke="#16a34a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  family_chen: '<svg viewBox="0 0 100 100"><rect x="14" y="14" width="72" height="72" rx="18" fill="#dbeafe" stroke="#2563eb" stroke-width="4"/><text x="50" y="64" text-anchor="middle" font-size="44" font-weight="900" fill="#1d4ed8">陈</text></svg>',
  great_wall: '<svg viewBox="0 0 100 100"><path d="M8 78 L28 38 H46 L68 58 H92 V78 Z" fill="#d6d3d1" stroke="#78716c" stroke-width="3"/><rect x="24" y="28" width="24" height="16" fill="#a8a29e" stroke="#57534e" stroke-width="2.5"/><path d="M24 28 V22 H30 V28 M34 28 V22 H40 V28 M44 28 V22 H48 V28" fill="#a8a29e" stroke="#57534e" stroke-width="2"/></svg>',
  music: '<svg viewBox="0 0 100 100"><path d="M40 70 V26 L78 16 V60" fill="none" stroke="#ec4899" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="30" cy="70" r="13" fill="#ec4899"/><circle cx="68" cy="60" r="13" fill="#8b5cf6"/></svg>',
  eagle: '<svg viewBox="0 0 100 100"><path d="M8 44 Q28 18 50 40 Q72 18 92 44 Q72 48 60 56 Q50 76 40 56 Q28 48 8 44 Z" fill="#78350f"/><circle cx="50" cy="40" r="10" fill="#fff"/><polygon points="50,42 56,48 50,51 44,48" fill="#f59e0b"/></svg>',
  close_door: '<svg viewBox="0 0 100 100"><rect x="20" y="14" width="60" height="72" rx="6" fill="#d97706" stroke="#78350f" stroke-width="4"/><line x1="50" y1="14" x2="50" y2="86" stroke="#78350f" stroke-width="3"/><circle cx="42" cy="52" r="4" fill="#fde047"/><circle cx="58" cy="52" r="4" fill="#fde047"/></svg>',
  sunlight: '<svg viewBox="0 0 100 100"><circle cx="36" cy="34" r="18" fill="#fbbf24"/><path d="M48 48 L86 86 M56 36 L90 54 M36 56 L54 90" stroke="#f59e0b" stroke-width="7" stroke-linecap="round"/></svg>',
  // S1 颜色形状大小 + 情绪习惯 + 双语儿歌（21 图）
  color_yellow: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#facc15"/><circle cx="38" cy="36" r="8" fill="#fef08a" opacity=".8"/></svg>',
  color_green: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#22c55e"/><circle cx="38" cy="36" r="8" fill="#bbf7d0" opacity=".7"/></svg>',
  shape_circle: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="#3b82f6" stroke="#fff" stroke-width="6"/></svg>',
  shape_triangle: '<svg viewBox="0 0 100 100"><polygon points="50,14 88,82 12,82" fill="#f97316" stroke="#fff" stroke-width="6" stroke-linejoin="round"/></svg>',
  shape_square: '<svg viewBox="0 0 100 100"><rect x="18" y="18" width="64" height="64" rx="10" fill="#10b981" stroke="#fff" stroke-width="6"/></svg>',
  size_big: '<svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="38" fill="#8b5cf6"/><circle cx="50" cy="52" r="24" fill="#c4b5fd"/><text x="50" y="60" text-anchor="middle" font-size="24" font-weight="900" fill="#fff">大</text></svg>',
  size_small: '<svg viewBox="0 0 100 100"><circle cx="50" cy="54" r="18" fill="#ec4899"/><text x="50" y="61" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">小</text></svg>',
  emo_happy: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#fde047" stroke="#f59e0b" stroke-width="4"/><circle cx="36" cy="42" r="5" fill="#78350f"/><circle cx="64" cy="42" r="5" fill="#78350f"/><path d="M30 58 Q50 78 70 58" fill="none" stroke="#78350f" stroke-width="6" stroke-linecap="round"/></svg>',
  emo_sad: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#bfdbfe" stroke="#3b82f6" stroke-width="4"/><circle cx="36" cy="42" r="5" fill="#1e3a8a"/><circle cx="64" cy="42" r="5" fill="#1e3a8a"/><path d="M32 68 Q50 52 68 68" fill="none" stroke="#1e3a8a" stroke-width="5" stroke-linecap="round"/><path d="M68 50 Q73 60 68 64 Q63 60 68 50 Z" fill="#38bdf8"/></svg>',
  emo_angry: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#fca5a5" stroke="#ef4444" stroke-width="4"/><path d="M28 36 L44 44 M72 36 L56 44" stroke="#7f1d1d" stroke-width="5" stroke-linecap="round"/><circle cx="36" cy="48" r="4.5" fill="#7f1d1d"/><circle cx="64" cy="48" r="4.5" fill="#7f1d1d"/><path d="M34 68 H66" stroke="#7f1d1d" stroke-width="5" stroke-linecap="round"/></svg>',
  emo_sleepy: '<svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="34" fill="#c7d2fe" stroke="#6366f1" stroke-width="4"/><path d="M30 46 Q36 52 42 46 M58 46 Q64 52 70 46" fill="none" stroke="#312e81" stroke-width="4.5" stroke-linecap="round"/><circle cx="50" cy="64" r="7" fill="#312e81"/><text x="72" y="26" font-size="20" font-weight="900" fill="#4f46e5">Zzz</text></svg>',
  habit_brush: '<svg viewBox="0 0 100 100"><rect x="14" y="54" width="72" height="14" rx="7" fill="#06b6d4"/><rect x="18" y="34" width="28" height="20" rx="4" fill="#fff" stroke="#38bdf8" stroke-width="3"/><line x1="26" y1="34" x2="26" y2="54" stroke="#bae6fd" stroke-width="2"/><line x1="36" y1="34" x2="36" y2="54" stroke="#bae6fd" stroke-width="2"/><circle cx="30" cy="24" r="6" fill="#e0f2fe"/><circle cx="44" cy="20" r="4" fill="#e0f2fe"/></svg>',
  habit_wash: '<svg viewBox="0 0 100 100"><path d="M50 14 Q72 42 72 60 A22 22 0 0 1 28 60 Q28 42 50 14 Z" fill="#38bdf8"/><circle cx="34" cy="36" r="9" fill="#e0f2fe"/><circle cx="68" cy="30" r="7" fill="#e0f2fe"/><circle cx="72" cy="70" r="8" fill="#bae6fd"/></svg>',
  habit_drink: '<svg viewBox="0 0 100 100"><path d="M26 24 H74 L66 84 H34 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="4" stroke-linejoin="round"/><path d="M30 48 H70 L66 80 H34 Z" fill="#38bdf8"/><line x1="56" y1="12" x2="50" y2="54" stroke="#f97316" stroke-width="5" stroke-linecap="round"/></svg>',
  habit_tidy: '<svg viewBox="0 0 100 100"><rect x="16" y="42" width="68" height="42" rx="10" fill="#fbbf24" stroke="#d97706" stroke-width="4"/><rect x="34" y="54" width="32" height="10" rx="5" fill="#92400e"/><circle cx="34" cy="32" r="10" fill="#ef4444"/><rect x="54" y="20" width="18" height="22" rx="4" fill="#3b82f6"/></svg>',
  song_hello: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#fbcfe8" stroke="#ec4899" stroke-width="4"/><text x="50" y="58" text-anchor="middle" font-size="22" font-weight="900" fill="#be185d">Hello</text></svg>',
  song_bye: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#fed7aa" stroke="#f97316" stroke-width="4"/><text x="50" y="58" text-anchor="middle" font-size="24" font-weight="900" fill="#c2410c">Bye!</text></svg>',
  song_thank: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#bbf7d0" stroke="#16a34a" stroke-width="4"/><text x="50" y="56" text-anchor="middle" font-size="18" font-weight="900" fill="#166534">Thanks</text></svg>',
  song_star: '<svg viewBox="0 0 100 100"><path d="M50 10 L62 35 L90 38 L69 57 L74 84 L50 70 L26 84 L31 57 L10 38 L38 35 Z" fill="#fde047" stroke="#eab308" stroke-width="3"/><circle cx="42" cy="46" r="3.5" fill="#78350f"/><circle cx="58" cy="46" r="3.5" fill="#78350f"/><path d="M44 56 Q50 62 56 56" fill="none" stroke="#78350f" stroke-width="3" stroke-linecap="round"/></svg>',
  song_clap: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="36" fill="#dbeafe" stroke="#3b82f6" stroke-width="4"/><text x="50" y="64" text-anchor="middle" font-size="42">👏</text></svg>',
  song_love: '<svg viewBox="0 0 100 100"><path d="M50 86 C14 62 10 30 30 20 C43 14 50 25 50 32 C50 25 57 14 70 20 C90 30 86 62 50 86 Z" fill="#f43f5e"/><text x="50" y="56" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">LOVE</text></svg>',
};

const GHOST_HAND_SVG = '<svg viewBox="0 0 64 64"><circle cx="28" cy="18" r="10" fill="rgba(255,255,255,0.88)" stroke="#f59e0b" stroke-width="3"/><text x="32" y="42" text-anchor="middle" font-size="34">👆</text></svg>';
const XYLOPHONE_NOTES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25];

const state = {
  learnerId: '',
  simulateLearnerId: '',
  view: 'world',           // 'world' | 'island' | 'play' | 'rongbao'
  islandId: 'english',     // 'english' | 'chinese' | 'math' | 'ai' | 'games'
  islandSections: { chinese: 'pinyin', math: 'make10' },
  nodeId: '',
  activeModule: 'english', // 'english' | 'pinyin' | 'hanzi' | 'math' | 'direction' | 'rongbao'
  dirStep: 1,
  dirMistakes: 0,
  dirWrongAnchorSubject: false,
  dirReversed: false,
  dirFirstWrongDir: '',
  dirSolved: false,
  dirArrow: null,
  dirEdgeBadge: null,
  dirPlaced: null,
  dirWrongFlashId: '',
  dirStartMs: 0,
  dirTipText: '',
  dirTipTone: '',
  sessionItems: [],
  sessionIdx: 0,
  sessionDone: new Set(),
  sessionIndependent: 0,
  sessionFinished: false,
  streak: 0,
  data: null,
  stars: 0,
  eggs: 0,
  progression: null,
  lastNotifiedLevel: 1,
  capNoticeShownStageDay: '',
  lastAudioKey: 'world_welcome',
  unlockedAudio: false,
  audioCtx: null,
  hanziStep: 'demo',
  hanziMistakes: 0,
  hanziStrokeCount: 0,
  hanziUsedHint: false,
  hanziStartMs: 0,
  hanziDone: new Set(),
  learnedHanziChars: new Set(),
  hanziUnitAllItems: [],
  hanziGroupIdx: 0,
  charPickerScope: 'all',
  hanziRenderToken: 0,
  writer: null,
  pinyinTargetSide: 'left',
  pinyinSelectedSide: '',
  pinyinAnswered: false,
  pinyinStartMs: 0,
  mathInFrame: 0,
  mathUsedHint: false,
  mathSolved: false,
  mathStartMs: 0,
  break10Removed: 0,
  break10UsedHint: false,
  break10Solved: false,
  break10StartMs: 0,
  englishAnswered: false,
  englishOptions: [],
  englishStartMs: 0,
  restNotified: false,
  eyeRestTimer: null,
  eyeRestKey: '',
  eyeRestState: null,
  eyeRestGateAnswer: 20,
  eyeRestNeedVoice: false,
  parentUnlocked: false,
  gateAnswer: 19,
  learnerGateAnswer: 21,
  learnerUnlocked: false,
  gameTimers: [],
  gameState: null,
  gameHanziScope: 'all',
  gameHanziStats: {},
  gameHanziLastBatch: [],
  unlockTarget: null,
  idleTimer: null,
  celebrateNextNode: null,
};

function clearGameTimers() {
  for (const t of state.gameTimers) clearTimeout(t);
  state.gameTimers = [];
}

function scheduleGameTimer(fn, ms) {
  const t = setTimeout(fn, ms);
  state.gameTimers.push(t);
  return t;
}

const sharedAudio = new Audio();
sharedAudio.preload = 'auto';
const $ = (s, r = document) => r.querySelector(s);

function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2200);
}

/* ==================== 音效：Web Audio 木琴 + 语音 ==================== */
function unlockAudio() {
  if (state.unlockedAudio) return;
  state.unlockedAudio = true;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      state.audioCtx = new AudioCtx();
      if (state.audioCtx.state === 'suspended') state.audioCtx.resume().catch(() => {});
    }
  } catch (_) {}
}

function playXylophone(stepIndex = 0) {
  try {
    if (!state.audioCtx) return;
    if (state.audioCtx.state === 'suspended') state.audioCtx.resume().catch(() => {});
    const ctx = state.audioCtx;
    const freq = XYLOPHONE_NOTES[stepIndex % XYLOPHONE_NOTES.length];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch (_) {}
}

function playVictoryChord() {
  [0, 2, 4, 7].forEach((idx, i) => setTimeout(() => playXylophone(idx), i * 110));
}

function playAudio(key, fallbackText = '') {
  if (!key && !fallbackText) return;
  if (key) state.lastAudioKey = key;
  const url = key ? state.data?.audio?.[key] : '';
  if (!url) {
    if (fallbackText && typeof window.speechSynthesis !== 'undefined') {
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(fallbackText));
        u.lang = 'zh-CN';
        u.rate = 0.9;
        window.speechSynthesis.speak(u);
      } catch (_) {}
    }
    return;
  }
  try {
    sharedAudio.pause();
    sharedAudio.src = url;
    sharedAudio.currentTime = 0;
    const p = sharedAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => showToast('轻点左下角小可爱就能听声音啦'));
    }
  } catch (_) {}
}

/* ==================== Canvas 星星彩带粒子 ==================== */
const fxParticles = [];
let fxRaf = null;

function resizeFxCanvas() {
  const canvas = $('#fxCanvas');
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function burstFX(originX, originY, count = 28) {
  const canvas = $('#fxCanvas');
  if (!canvas) return;
  if (!canvas.width) resizeFxCanvas();
  const x = originX ?? window.innerWidth / 2;
  const y = originY ?? window.innerHeight * 0.42;
  const colors = ['#fbbf24', '#fb7185', '#38bdf8', '#4ade80', '#a78bfa', '#f97316'];
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 6.5;
    fxParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.6,
      size: 6 + Math.random() * 8,
      color: colors[i % colors.length],
      life: 1,
      decay: 0.016 + Math.random() * 0.016,
      shape: i % 2 === 0 ? 'star' : 'rect',
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.2,
    });
  }
  if (!fxRaf) fxRaf = requestAnimationFrame(stepFX);
}

function stepFX() {
  const canvas = $('#fxCanvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) { fxRaf = null; return; }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = fxParticles.length - 1; i >= 0; i -= 1) {
    const p = fxParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.16;
    p.rot += p.vrot;
    p.life -= p.decay;
    if (p.life <= 0) { fxParticles.splice(i, 1); continue; }
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.shape === 'rect') {
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
    } else {
      ctx.beginPath();
      for (let s = 0; s < 5; s += 1) {
        const a = (s * 4 * Math.PI) / 5 - Math.PI / 2;
        const r = p.size * 0.72;
        if (s === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  fxRaf = fxParticles.length ? requestAnimationFrame(stepFX) : null;
}

/* ==================== 活体学伴（同步精准 audioKey）& 5 秒唤醒 ==================== */
function setMascot(mood, text, audioKey) {
  if (audioKey) state.lastAudioKey = audioKey;
  if (text !== undefined && text !== null) $('#encourageText').textContent = text;
  const btn = $('#mascotBtn');
  if (!btn) return;
  btn.classList.remove('idle', 'happy', 'encourage', 'guide');
  void btn.offsetWidth;
  btn.classList.add(mood || 'idle');
  clearTimeout(setMascot._t);
  if (mood && mood !== 'idle') {
    setMascot._t = setTimeout(() => {
      btn.classList.remove('happy', 'encourage', 'guide');
      btn.classList.add('idle');
    }, 1400);
  }
}

function triggerGhostHand(kind) {
  const el = $('#ghostHand');
  if (!el) return;
  el.className = 'ghost-hand';
  void el.offsetWidth;
  el.classList.add(`show-${kind}`);
}

function resetIdleTimer() {
  clearTimeout(state.idleTimer);
  if (!$('#eyeRestOverlay')?.classList.contains('hidden')) return;
  if (isToyboxLearner() || state.view !== 'play') return;
  state.idleTimer = setTimeout(() => {
    if (state.view !== 'play') return;
    if (document.querySelector('.modal-scrim:not(.hidden)')) return;
    if (state.activeModule === 'hanzi') {
      setMascot('guide', '跟着发光小手画一笔哦！', 'guide_hanzi');
      triggerGhostHand('hanzi');
    } else if (state.activeModule === 'math') {
      setMascot('guide', '点颗小积木放进十格盒吧！', 'guide_math');
      triggerGhostHand('math');
    } else if (state.activeModule === 'pinyin') {
      setMascot('guide', '先点喇叭听一听声音吧！', 'guide_pinyin');
      triggerGhostHand('pinyin');
    }
  }, 5000);
}

/* ==================== 工具与数据 ==================== */
async function apiJson(url, body) {
  const opt = body === undefined ? {} : {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
  const res = await fetch(url, opt);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.code = data.code || '';
    throw err;
  }
  return data;
}

function getIsland(id) {
  return (state.data?.world_map?.islands || []).find((i) => i.id === id) || null;
}

function getNode(islandId, nodeId) {
  const isl = getIsland(islandId);
  return isl ? (isl.nodes || []).find((n) => n.id === nodeId) || null : null;
}

function getVisibleIslandNodes(isl) {
  if (!isl) return [];
  if (Array.isArray(isl.sections) && isl.sections.length > 0) {
    const curSec = state.islandSections[isl.id] || isl.recommended_section || isl.sections[0].id;
    state.islandSections[isl.id] = curSec;
    return (isl.nodes || []).filter((n) => n.section === curSec);
  }
  return isl.nodes || [];
}

function starIcons(stars, total = 3) {
  return Array.from({ length: total }, (_, i) => (i < stars ? '⭐' : '☆')).join('');
}

function buildItemLookup(mod) {
  const map = new Map();
  const list = state.data?.modules?.[mod] || [];
  for (const item of list) {
    const k = mod === 'pinyin' ? item.id : item.key;
    map.set(k, item);
  }
  return map;
}

function getLearnerObj(id) {
  return (state.data?.learners || []).find((l) => l.id === id) || state.data?.learner || null;
}

function getSimulatedLearner() {
  return state.data?.simulating || null;
}

function getEffectiveLearner() {
  return getSimulatedLearner() || state.data?.learner || null;
}

function isSimulatingChild() {
  return Boolean(isGuardianLearner() && getSimulatedLearner());
}

function getStageObj(stageId) {
  const list = state.data?.age_stages || [];
  return list.find((s) => s.id === stageId) || state.data?.active_stage || null;
}

function getEyeRestWorkSec() {
  return Number(state.data?.eye_rest?.work_sec || EYE_REST_WORK_SEC);
}

function getEyeRestBreakSec() {
  return Number(state.data?.eye_rest?.break_sec || EYE_REST_BREAK_SEC);
}

function isToyboxLearner(id) {
  const lr = id === undefined ? getEffectiveLearner() : getLearnerObj(id);
  if (lr?.age_stage) {
    const st = getStageObj(lr.age_stage);
    if (st?.ui_mode) return st.ui_mode === 'toybox';
    return lr.age_stage === 'sprout_1_3';
  }
  if (lr?.experience_mode) return lr.experience_mode === 'toybox';
  return (id === undefined ? lr?.id : id) === 'rongbao';
}

function getAvatarText(lr) {
  if (!lr) return '米';
  return (lr.avatar_text || (lr.name || '孩').slice(0, 1)).slice(0, 2);
}

function trackEvent(eventType, extra = {}) {
  if (isSimulatingChild()) return;
  try {
    fetch('/api/edu/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        learner_id: state.learnerId,
        event_type: eventType,
        island_id: extra.island_id ?? state.islandId ?? '',
        node_id: extra.node_id ?? state.nodeId ?? '',
        module: extra.module ?? state.activeModule ?? '',
        item_key: extra.item_key ?? '',
        duration_ms: extra.duration_ms ?? 0,
        payload: extra.payload || {},
      }),
    }).catch(() => {});
  } catch (_) {}
}

function applyAppearance() {
  const eff = getEffectiveLearner() || {};
  document.body.dataset.style = eff.visual_style || 'storybook';
  document.body.dataset.companion = eff.companion || (isToyboxLearner() ? 'mengke' : 'truck');
  document.body.dataset.theme = eff.theme || 'dino';
  const compObj = (state.data?.companions || []).find((c) => c.id === document.body.dataset.companion);
  $('#mascotImg').src = compObj?.avatar || '/art/mascot-truck.svg';

  const av = $('#cornerAvatarText');
  const simBanner = $('#simBanner');
  if (isSimulatingChild()) {
    const sim = getSimulatedLearner();
    av.textContent = getAvatarText(state.data?.learner || { name: '监' });
    av.className = 'avatar-circle avatar-guardian';
    if (simBanner) {
      $('#simBannerText').textContent = L(`👁️ 模拟：${sim.name} · 试玩不记分`, `👁️ Preview: ${sim.name} · Not saved`);
      simBanner.classList.remove('hidden');
    }
  } else {
    av.textContent = getAvatarText(eff);
    av.className = `avatar-circle ${isToyboxLearner() ? 'avatar-toybox' : (isGuardianLearner() ? 'avatar-guardian' : 'avatar-child')}`;
    if (simBanner) simBanner.classList.add('hidden');
  }
  const siteTitle = state.data?.site_settings?.site_profile?.site_title;
  if (siteTitle) {
    if (I18N) I18N.setPageMeta({ titleZh: siteTitle });
    else document.title = siteTitle;
  }
}

function updateEnergyUI(today) {
  const mins = Number(today?.minutes || 0);
  const goal = Number(today?.goal_minutes || 15);
  const ratio = Math.min(1, mins / goal);
  const txtEl = $('#energyText');
  if (txtEl) txtEl.textContent = `${mins.toFixed(mins >= 10 ? 0 : 1)}/${goal}分`;
  const ringEl = $('#energyRingFg');
  if (ringEl) ringEl.style.strokeDashoffset = String(Math.round(88 * (1 - ratio)));
  const scrim = $('#levelModalScrim');
  if (scrim && !scrim.classList.contains('hidden')) {
    renderLevelModal();
  }
}

/* ==================== 儿童护眼休息锁定（20 分钟使用 → 5 分钟休息） ==================== */
const EYE_REST_WORK_SEC = 20 * 60;
const EYE_REST_BREAK_SEC = 5 * 60;
const EYE_REST_RING_CIRC = 377;

function eyeRestStorageKey(learnerId = state.learnerId) {
  const famId = state.data?.learner?.family_id || 'default';
  return `fe_eye_rest_v1_${famId}_${learnerId}`;
}

function loadEyeRestRecord(key) {
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (!obj || typeof obj !== 'object') return null;
    const mode = obj.mode === 'resting' ? 'resting' : 'active';
    const usedSec = Math.max(0, Number(obj.usedSec) || 0);
    const restEndAt = Math.max(0, Number(obj.restEndAt) || 0);
    const lastActiveAt = Math.max(0, Number(obj.lastActiveAt) || 0);
    return { mode, usedSec, restEndAt, lastActiveAt };
  } catch (_) {
    return null;
  }
}

function saveEyeRestRecord(key, rec) {
  if (!key || !rec) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(rec));
  } catch (_) {}
}

function clearEyeRestForLearner(learnerId) {
  try {
    window.localStorage.removeItem(eyeRestStorageKey(learnerId));
  } catch (_) {}
}

function updateEyeRestBadge() {
  const badge = $('#restBadge');
  if (!badge) return;
  if (!state.data || isGuardianLearner() || !state.eyeRestState) {
    badge.classList.add('hidden');
    badge.classList.remove('soon');
    return;
  }
  const rec = state.eyeRestState;
  badge.classList.remove('hidden');
  if (rec.mode === 'resting') {
    badge.classList.add('soon');
    badge.textContent = L('👀 休息中', '👀 Resting');
    return;
  }
  const remSec = Math.max(0, getEyeRestWorkSec() - (rec.usedSec || 0));
  if (remSec <= 120) {
    badge.classList.add('soon');
    badge.textContent = L(
      `👀 剩${remSec >= 60 ? `${Math.ceil(remSec / 60)}分` : `${remSec}秒`}`,
      `👀 ${remSec >= 60 ? `${Math.ceil(remSec / 60)}m left` : `${remSec}s left`}`,
    );
  } else {
    badge.classList.remove('soon');
    badge.textContent = L(
      `👀 剩${Math.ceil(remSec / 60)}分`,
      `👀 ${Math.ceil(remSec / 60)}m left`,
    );
  }
}

function renderEyeRestOverlay(remSec) {
  const safeSec = Math.max(0, Math.floor(remSec));
  const mm = String(Math.floor(safeSec / 60)).padStart(2, '0');
  const ss = String(safeSec % 60).padStart(2, '0');
  const cdEl = $('#eyeRestCountdown');
  if (cdEl) cdEl.textContent = `${mm}:${ss}`;
  const fgEl = $('#eyeRestRingFg');
  if (fgEl) {
    const ratio = Math.min(1, safeSec / getEyeRestBreakSec());
    fgEl.style.strokeDashoffset = String(Math.round(EYE_REST_RING_CIRC * (1 - ratio)));
  }
}

function showEyeRestOverlay(rec, speakNow) {
  clearGameTimers();
  clearTimeout(state.idleTimer);
  $('#eyeRestParentGate')?.classList.add('hidden');
  $('#eyeRestGateError')?.classList.add('hidden');
  $('#eyeRestOverlay')?.classList.remove('hidden');
  const workMin = Math.max(1, Math.round(getEyeRestWorkSec() / 60));
  const breakMin = Math.max(1, Math.round(getEyeRestBreakSec() / 60));
  const descEl = document.querySelector('.eye-rest-desc');
  if (descEl) {
    descEl.textContent = `已经认真使用 ${workMin} 分钟啦！放下平板，看看窗外远处、喝口水、伸个懒腰，休息 ${breakMin} 分钟再继续～`;
  }
  const remSec = Math.max(0, Math.ceil((rec.restEndAt - Date.now()) / 1000));
  renderEyeRestOverlay(remSec);
  updateEyeRestBadge();
  if (speakNow) {
    playAudio('ui_rest_lock');
    if (!state.unlockedAudio) state.eyeRestNeedVoice = true;
  }
}

function hideEyeRestOverlay() {
  $('#eyeRestOverlay')?.classList.add('hidden');
  $('#eyeRestParentGate')?.classList.add('hidden');
  $('#eyeRestGateError')?.classList.add('hidden');
  state.eyeRestNeedVoice = false;
}

function triggerEyeRestLock() {
  const workSec = getEyeRestWorkSec();
  const breakSec = getEyeRestBreakSec();
  state.eyeRestState = {
    mode: 'resting',
    usedSec: workSec,
    restEndAt: Date.now() + breakSec * 1000,
    lastActiveAt: Date.now(),
  };
  saveEyeRestRecord(state.eyeRestKey, state.eyeRestState);
  showEyeRestOverlay(state.eyeRestState, true);
  trackEvent('eye_rest_start', { payload: { work_sec: workSec, break_sec: breakSec } });
}

function finishEyeRest(byParent = false) {
  const workMin = Math.max(1, Math.round(getEyeRestWorkSec() / 60));
  const breakSec = getEyeRestBreakSec();
  state.eyeRestState = {
    mode: 'active',
    usedSec: 0,
    restEndAt: 0,
    lastActiveAt: Date.now(),
  };
  saveEyeRestRecord(state.eyeRestKey, state.eyeRestState);
  hideEyeRestOverlay();
  updateEyeRestBadge();
  resetIdleTimer();
  if (byParent) {
    trackEvent('eye_rest_parent_unlock', { payload: {} });
    showToast(`家长已提前解锁，重新开始 ${workMin} 分钟护眼计时`);
  } else {
    trackEvent('eye_rest_complete', { payload: { break_sec: breakSec } });
    playVictoryChord();
    playAudio('ui_rest_done');
    setMascot('happy', '休息好啦，眼睛亮晶晶的！', 'ui_rest_done');
    showToast('护眼休息完成，继续加油！');
  }
}

function eyeRestTick() {
  if (!state.data || isGuardianLearner()) {
    hideEyeRestOverlay();
    updateEyeRestBadge();
    return;
  }
  const stored = loadEyeRestRecord(state.eyeRestKey);
  if (stored) state.eyeRestState = stored;
  const rec = state.eyeRestState;
  if (!rec) return;

  if (rec.mode === 'resting') {
    const remSec = Math.max(0, Math.ceil((rec.restEndAt - Date.now()) / 1000));
    if (remSec <= 0) {
      finishEyeRest(false);
      return;
    }
    if ($('#eyeRestOverlay')?.classList.contains('hidden')) {
      showEyeRestOverlay(rec, false);
    } else {
      renderEyeRestOverlay(remSec);
    }
    updateEyeRestBadge();
    return;
  }

  if (document.visibilityState !== 'visible') return;
  const now = Date.now();
  const workSec = getEyeRestWorkSec();
  const breakSec = getEyeRestBreakSec();
  if (rec.lastActiveAt && (now - rec.lastActiveAt >= breakSec * 1000)) {
    rec.usedSec = 0;
  }
  rec.usedSec = (rec.usedSec || 0) + 1;
  rec.lastActiveAt = now;
  if (rec.usedSec >= workSec) {
    triggerEyeRestLock();
    return;
  }
  saveEyeRestRecord(state.eyeRestKey, rec);
  updateEyeRestBadge();
}

function initEyeRestForCurrentLearner() {
  if (state.eyeRestTimer) {
    clearInterval(state.eyeRestTimer);
    state.eyeRestTimer = null;
  }
  if (!state.data || isGuardianLearner()) {
    state.eyeRestKey = '';
    state.eyeRestState = null;
    hideEyeRestOverlay();
    updateEyeRestBadge();
    return;
  }
  state.eyeRestKey = eyeRestStorageKey();
  const now = Date.now();
  let rec = loadEyeRestRecord(state.eyeRestKey) || { mode: 'active', usedSec: 0, restEndAt: 0, lastActiveAt: now };
  if (rec.mode === 'resting') {
    if (now < rec.restEndAt) {
      state.eyeRestState = rec;
      showEyeRestOverlay(rec, true);
    } else {
      rec = { mode: 'active', usedSec: 0, restEndAt: 0, lastActiveAt: now };
      state.eyeRestState = rec;
      saveEyeRestRecord(state.eyeRestKey, rec);
      hideEyeRestOverlay();
    }
  } else {
    if (rec.lastActiveAt && (now - rec.lastActiveAt >= getEyeRestBreakSec() * 1000)) {
      rec.usedSec = 0;
    }
    rec.lastActiveAt = now;
    state.eyeRestState = rec;
    saveEyeRestRecord(state.eyeRestKey, rec);
    hideEyeRestOverlay();
  }
  updateEyeRestBadge();
  state.eyeRestTimer = setInterval(eyeRestTick, 1000);
}

function showStarDeltaBadge(delta) {
  const el = $('#starDeltaFloat');
  if (!el || !delta) return;
  el.classList.remove('hidden', 'gain', 'loss');
  void el.offsetWidth;
  if (delta > 0) {
    el.textContent = `+${delta}`;
    el.classList.add('gain');
  } else {
    el.textContent = `${delta}`;
    el.classList.add('loss');
  }
  clearTimeout(showStarDeltaBadge._t);
  showStarDeltaBadge._t = setTimeout(() => {
    el.classList.add('hidden');
    el.classList.remove('gain', 'loss');
  }, 980);
}

function updateProgressionUI(prog, opts = {}) {
  const allowCelebrate = Boolean(opts.allowCelebrate);
  const showDelta = Boolean(opts.showDelta);
  if (!prog || typeof prog !== 'object') return;
  const totalStars = Math.max(0, Number(prog.total_stars ?? state.stars ?? 0));
  const level = Math.max(1, Number(prog.level ?? 1));
  const progressPct = Math.min(100, Math.max(0, Number(prog.progress_pct ?? 0)));
  const prevLevel = Math.max(1, Number(state.lastNotifiedLevel || 1));

  state.progression = prog;
  state.stars = totalStars;

  const starEl = $('#starCount');
  if (starEl) starEl.textContent = String(totalStars);
  const lvEl = $('#levelBadge');
  if (lvEl) lvEl.textContent = `L${level}`;
  const ringEl = $('#levelRingFg');
  if (ringEl) ringEl.style.strokeDashoffset = String(Math.round(88 * (1 - progressPct / 100)));
  const btnEl = $('#levelModalBtn');
  if (btnEl) {
    btnEl.title = prog.is_max_level
      ? `Lv.${level} ${prog.title || '银河筑梦师'} · 累计 ${totalStars} ⭐（已达满级殿堂）`
      : `Lv.${level} ${prog.title || '小芽芽'} · 累计 ${totalStars} ⭐（距下一级还差 ${prog.stars_to_next ?? 0} ⭐）`;
  }

  if (showDelta && !isSimulatingChild()) {
    const delta = Number(prog.last_star_delta || 0);
    if (delta > 0) {
      showStarDeltaBadge(delta);
      if (btnEl) {
        btnEl.classList.remove('star-pop', 'star-loss');
        void btnEl.offsetWidth;
        btnEl.classList.add('star-pop');
      }
    } else if (delta < 0) {
      showStarDeltaBadge(delta);
      if (btnEl) {
        btnEl.classList.remove('star-pop', 'star-loss');
        void btnEl.offsetWidth;
        btnEl.classList.add('star-loss');
      }
      setMascot('encourage', '想一想再选哦，扣掉 1 颗小星星啦～', '');
    } else if (prog.last_star_reason === 'daily_cap') {
      const stageId = getEffectiveLearner()?.age_stage || state.data?.active_stage?.id || '';
      const todayKey = `${new Date().toISOString().slice(0, 10)}|${stageId}`;
      if (state.capNoticeShownStageDay !== todayKey) {
        state.capNoticeShownStageDay = todayKey;
        showToast('这个阶段今天拿满啦！接着玩，星星不加也不扣。');
      }
    }
  }

  const scrim = $('#levelModalScrim');
  if (scrim && !scrim.classList.contains('hidden')) {
    renderLevelModal();
  }

  if (allowCelebrate && !isSimulatingChild() && level > prevLevel) {
    state.lastNotifiedLevel = level;
    openLevelUpModal(prog);
  } else if (level < prevLevel) {
    state.lastNotifiedLevel = level;
  }
}

function renderLevelModal() {
  const body = $('#levelModalBody');
  if (!body) return;
  const prog = state.progression || {
    total_stars: state.stars,
    level: 1,
    title: '小芽芽',
    icon: '🌱',
    progress_pct: 0,
    stars_in_level: 0,
    stars_needed_in_level: 10,
    stars_to_next: 10,
    next_title: '亮晶晶',
    next_icon: '✨',
    today_stars: 0,
    today_deducted: 0,
    daily_cap: 30,
    stage_breakdown: [],
    levels_preview: [],
  };
  const todayObj = state.data?.today || {};
  const todayMins = Number(todayObj.minutes || 0);
  const goalMins = Number(todayObj.goal_minutes || 15);
  const todayDeducted = Number(prog.today_deducted || 0);
  const nextLv = Number(prog.level || 1) + 1;
  const stages = Array.isArray(prog.stage_breakdown) ? prog.stage_breakdown : [];
  const levels = Array.isArray(prog.levels_preview) ? prog.levels_preview : [];
  const stagesHtml = stages.length
    ? `<div class="stage-stars-grid">${stages.map((st) => `
        <div class="stage-star-row ${st.stars > 0 ? 'has-stars' : ''} ${st.is_current ? 'is-current' : ''}">
          <div class="stage-star-left">
            <span class="stage-star-ico" aria-hidden="true">${esc(st.icon || '🏝️')}</span>
            <span class="stage-star-name">${esc(st.code)} ${esc(st.name)}</span>
            ${st.is_current ? `<span class="stage-star-tag">今日 ${Number(st.today_stars || 0)}/${Number(st.daily_cap || 30)}</span>` : ''}
          </div>
          <span class="stage-star-val">⭐ ${Number(st.stars || 0)}</span>
        </div>`).join('')}</div>`
    : '<div class="note-item">暂时还没有分阶段记录，快去点亮第一颗小星星吧！</div>';

  const roadmapHtml = levels.length
    ? (() => {
        const groups = [];
        for (const lv of levels) {
          const ph = String(lv.phase || '成长路线');
          let grp = groups.find((g) => g.phase === ph);
          if (!grp) { grp = { phase: ph, items: [] }; groups.push(grp); }
          grp.items.push(lv);
        }
        return groups.map((g) => `
          <div class="level-phase-group">
            <div class="level-phase-label">${esc(I18N ? I18N.levelPhase(g.phase) : g.phase)}</div>
            <div class="level-roadmap-grid">${g.items.map((lv) => `
              <div class="level-step-chip ${lv.is_current ? 'current' : (lv.unlocked ? 'unlocked' : '')}">
                <div class="level-step-left">
                  <span aria-hidden="true">${esc(lv.icon || '⭐')}</span>
                  <span>Lv.${Number(lv.level)} ${esc(I18N ? I18N.levelTitle(lv.level, lv.title) : lv.title)}</span>
                </div>
                <span class="level-step-req">${lv.is_current ? L('当前', 'Now') : (lv.unlocked ? '✓' : `⭐ ${Number(lv.min_stars)}`)}</span>
              </div>`).join('')}</div>
          </div>`).join('');
      })()
    : '';

  body.innerHTML = `
    <div class="level-hero-card">
      <div class="level-hero-top">
        <div class="level-hero-icon" aria-hidden="true">${esc(prog.icon || '🌱')}</div>
        <div class="level-hero-main">
          <div class="level-hero-title-row">
            <span class="level-hero-lv">Lv.${Number(prog.level || 1)}</span>
            <span class="level-hero-name">${esc(I18N ? I18N.levelTitle(prog.level || 1, prog.title || '小芽芽') : (prog.title || '小芽芽'))}</span>
          </div>
          <div class="level-hero-stats">
            <span>${L('累计', 'Total')} ⭐ ${Number(prog.total_stars || 0)}</span>
            <span class="level-today-chip">${L('今日', 'Today')} +${Number(prog.today_stars || 0)} ⭐</span>
            ${todayDeducted > 0 ? `<span class="level-deduct-chip">${L(`今日扣 ${todayDeducted} ⭐`, `Deducted ${todayDeducted} ⭐`)}</span>` : ''}
            <span class="level-time-chip">${L('今日陪学', 'Today')} ${todayMins.toFixed(todayMins >= 10 ? 0 : 1)} / ${goalMins} ${L('分', 'm')}</span>
          </div>
        </div>
      </div>
      <div class="level-progress-wrap">
        <div class="level-progress-track">
          <div class="level-progress-fill" style="width:${Math.min(100, Math.max(0, Number(prog.progress_pct || 0)))}%"></div>
        </div>
        <div class="level-progress-meta">
          ${prog.is_max_level
            ? `<span>${L(`已达满级殿堂 Lv.${Number(prog.level || 20)} · 累计 ⭐ ${Number(prog.total_stars || 0)}`, `Max Lv.${Number(prog.level || 20)} · Total ⭐ ${Number(prog.total_stars || 0)}`)}</span><span>${L('星星将继续永久累计！', 'Stars keep counting forever!')}</span>`
            : `<span>${L('当前进度', 'Progress')} ${Number(prog.stars_in_level || 0)} / ${Number(prog.stars_needed_in_level || 10)}</span><span>${L(`再得 ${Number(prog.stars_to_next ?? 10)} ⭐ 升至 Lv.${nextLv}`, `${Number(prog.stars_to_next ?? 10)} ⭐ to Lv.${nextLv}`)} ${esc(I18N ? I18N.levelTitle(nextLv, prog.next_title || '') : (prog.next_title || ''))}</span>`}
        </div>
      </div>
    </div>
    <div class="level-rule-box">${L('同一题每天答对一次得 1 ⭐。选错只会扣今天在这个阶段攒的星星。<br>这个阶段今天拿满后，继续玩不加星也不扣星。', 'First correct try per item per day earns 1 ⭐. Wrong taps only deduct today’s same-stage stars.<br>Hitting the daily cap freezes both gains and deductions.')}</div>
    <div class="level-section">
      <h3>${L('各阶段累计星星', 'Stars by Stage')}</h3>
      ${stagesHtml}
    </div>
    ${roadmapHtml ? `<div class="level-section"><h3>${L('升级勋章路线（共 20 级）', '20-Level Roadmap')}</h3>${roadmapHtml}</div>` : ''}
    <p class="level-note">${L('跨天不清零、切换阶段不丢失，认真想一想再选，每一颗星星都算数！', 'Stars carry across days and stages — every thoughtful try counts!')}</p>
  `;
}

function openLevelModal() {
  renderLevelModal();
  const scrim = $('#levelModalScrim');
  if (scrim) scrim.classList.remove('hidden');
}

function openLevelUpModal(prog) {
  const iconEl = $('#levelUpIcon');
  const badgeEl = $('#levelUpBadge');
  const titleEl = $('#levelUpTitle');
  const subEl = $('#levelUpSub');
  const nextEl = $('#levelUpNext');
  const scrim = $('#levelUpModalScrim');
  if (!scrim || !prog) return;
  const curTitle = I18N ? I18N.levelTitle(prog.level || 1, prog.title || '新等级') : (prog.title || '新等级');
  const nxtTitle = I18N ? I18N.levelTitle((prog.level || 1) + 1, prog.next_title || '') : (prog.next_title || '');
  if (iconEl) iconEl.textContent = prog.icon || '✨';
  if (badgeEl) badgeEl.textContent = `Lv.${Number(prog.level || 1)}`;
  if (titleEl) {
    titleEl.textContent = prog.is_max_level
      ? L(`登上最高殿堂「${curTitle}」啦！`, `Reached Max Level: ${curTitle}!`)
      : L(`升级成「${curTitle}」啦！`, `Leveled up to ${curTitle}!`);
  }
  if (subEl) subEl.textContent = L(`累计收集到 ${Number(prog.total_stars || 0)} 颗闪亮星星，继续加油！`, `${Number(prog.total_stars || 0)} total stars collected — keep exploring!`);
  if (nextEl) {
    nextEl.textContent = prog.is_max_level
      ? L('恭喜达到 Lv.20 满级殿堂！继续自由探索，星星会一直陪你成长！', 'You reached Lv.20! Stars will keep growing with you.')
      : L(`下一站：Lv.${Number(prog.level || 1) + 1} ${prog.next_icon || '🌟'} ${nxtTitle}（还差 ${Number(prog.stars_to_next ?? 10)} ⭐）`, `Next: Lv.${Number(prog.level || 1) + 1} ${prog.next_icon || '🌟'} ${nxtTitle} (${Number(prog.stars_to_next ?? 10)} ⭐ left)`);
  }
  scrim.classList.remove('hidden');
  playVictoryChord();
  burstFX(window.innerWidth / 2, window.innerHeight * 0.35, 68);
  setMascot('happy', `太棒啦！你升级成「${prog.title || '新等级'}」啦！`, '');
}

function addStar(isEgg = false, fxX, fxY) {
  if (isSimulatingChild()) {
    state.stars += 1;
    const starEl = $('#starCount');
    if (starEl) starEl.textContent = String(state.stars);
    const btnEl = $('#levelModalBtn');
    if (btnEl) {
      btnEl.classList.remove('star-pop');
      void btnEl.offsetWidth;
      btnEl.classList.add('star-pop');
    }
  }
  if (isEgg) {
    state.eggs += 1;
    $('#eggCount').textContent = String(state.eggs);
    $('#eggPill').classList.remove('hidden');
  }
  burstFX(fxX, fxY, isEgg ? 36 : 24);
}

async function reportAttempt(payload) {
  if (isSimulatingChild()) return;
  try {
    const res = await apiJson('/api/edu/attempt', {
      learner_id: state.learnerId,
      ...payload,
    });
    if (res.today && state.data) {
      state.data.today = res.today;
      updateEnergyUI(res.today);
    }
    if (res.daily_quest && state.data) state.data.daily_quest = res.daily_quest;
    if (res.world_map && state.data) state.data.world_map = res.world_map;
    if (res.progression && state.data) {
      state.data.progression = res.progression;
      updateProgressionUI(res.progression, { allowCelebrate: true, showDelta: true });
    }
  } catch (_) {
    showToast('答题保存结果未确认，请稍后查看学习记录');
  }
}

/* ==================== 导航：四岛大地图 → 子地图 → 节点闯关 ==================== */
function openWorldMap() {
  clearGameTimers();
  state.hanziRenderToken += 1;
  state.view = 'world';
  state.nodeId = '';
  const wmIslands = state.data?.world_map?.islands || [];
  if (wmIslands.length === 0) {
    setMascot('idle', '这个阶段的专属小岛正在建设中哦！', '');
  } else {
    setMascot('idle', L('选一座小岛开始探险吧！', 'Pick an island to explore!'), 'world_welcome');
  }
  renderWorldMap();
  resetIdleTimer();
}

function getIslandWelcome(islandId, chosen, isl) {
  const islLabel = I18N ? I18N.islandTitle(isl?.id || islandId, isl?.title || L('小岛', 'island')) : (isl?.title || L('小岛', 'island'));
  if (Array.isArray(isl?.sections) && isl.sections.length > 0) {
    if (islandId === 'chinese') {
      const tip = chosen === 'listen'
        ? L('竖起小耳朵听线索猜一猜吧！', 'Listen carefully to the clues and guess!')
        : L('选拼音或写字，点关卡出发！', 'Choose Pinyin or Hanzi, then pick a lesson!');
      return [tip, chosen === 'listen' ? 'guide_listen' : 'island_chinese'];
    }
    if (islandId === 'math') {
      const mathGuides = {
        number_sense: [L('数一数、比一比，找出正确答案！', 'Count and compare to find the right answer!'), 'guide_number_sense'],
        make10: [L('欢迎来到数学岛，选关卡出发！', 'Welcome to Math Island — pick a lesson!'), 'island_math'],
        break10: [L('破十法来啦，先从左边十格盒拿走哦！', 'Break-10 time — take from the left ten-frame first!'), 'guide_break10'],
        direction: [L('先点『的』前面的中心点哦！', 'Tap the center reference object first!'), 'guide_direction'],
        life_math: [L('认钟表、算钱币，点关卡出发！', 'Read clocks and count coins — pick a lesson!'), 'guide_life_math'],
      };
      return mathGuides[chosen] || mathGuides.make10;
    }
    return [
      I18N && I18N.isEn() ? `Welcome to ${islLabel}!` : (isl?.config?.welcome_text || `欢迎来到${isl?.title || '小岛'}`),
      isl?.config?.audio_key || 'world_welcome',
    ];
  }
  if (islandId === 's2_life') {
    return [L('欢迎来到生活探索岛！选一关听问题选大图吧！', 'Welcome to Life Explorer Island! Pick a lesson and tap the big picture!'), 'island_s2_life'];
  }
  if (islandId === 'english') {
    return [L('欢迎来到英语岛，点关卡出发！', 'Welcome to English Island — pick a lesson!'), 'island_english'];
  }
  if (islandId === 'games') {
    return [L('完成对应知识点，就能解锁小游戏哦！', 'Finish the matching lessons to unlock mini-games!'), 'island_games'];
  }
  if (islandId === 'math') {
    return [L('欢迎来到数学岛，点关卡出发！', 'Welcome to Math Island — pick a lesson!'), 'island_math'];
  }
  if (islandId === 'ai') {
    return [L('欢迎来到AI岛！一起认识聪明的小机器人朋友吧！', 'Welcome to AI Island! Meet our friendly robot helpers!'), 'island_ai'];
  }
  const welcomeText = I18N && I18N.isEn()
    ? `Welcome to ${islLabel}! Pick a lesson to start!`
    : (isl?.config?.welcome_text || `欢迎来到${isl?.title || '新小岛'}，点关卡出发！`);
  return [welcomeText, isl?.config?.audio_key || 'world_welcome'];
}

function openIsland(islandId, section) {
  clearGameTimers();
  state.hanziRenderToken += 1;
  state.view = 'island';
  state.islandId = islandId;
  state.nodeId = '';
  const isl = getIsland(islandId);
  if (Array.isArray(isl?.sections) && isl.sections.length > 0) {
    const chosen = section || isl.recommended_section || state.islandSections[islandId] || isl.sections[0].id;
    state.islandSections[islandId] = chosen;
    const secNode = (isl.nodes || []).find((n) => n.section === chosen);
    state.activeModule = secNode?.module || (islandId === 'chinese' ? chosen : (chosen === 'direction' ? 'direction' : 'math'));
    const [tip, key] = getIslandWelcome(islandId, chosen, isl);
    setMascot('guide', tip, key);
  } else if (islandId === 's2_life') {
    state.activeModule = 'custom';
    const [tip, key] = getIslandWelcome(islandId, '', isl);
    setMascot('guide', tip, key);
  } else if (islandId === 'english') {
    state.activeModule = 'english';
    const [tip, key] = getIslandWelcome(islandId, '', isl);
    setMascot('guide', tip, key);
  } else if (islandId === 'games') {
    state.activeModule = 'game';
    const [tip, key] = getIslandWelcome(islandId, '', isl);
    setMascot('guide', tip, key);
  } else if (islandId === 'math') {
    state.activeModule = 'math';
    const [tip, key] = getIslandWelcome(islandId, '', isl);
    setMascot('guide', tip, key);
  } else if (islandId === 'ai') {
    state.activeModule = 'ai';
    const [tip, key] = getIslandWelcome(islandId, '', isl);
    setMascot('guide', tip, key);
  } else {
    state.activeModule = 'custom';
    const [tip, key] = getIslandWelcome(islandId, '', isl);
    setMascot('guide', tip, key);
  }
  trackEvent('enter_island', { island_id: islandId, module: state.activeModule });
  renderIslandMap(islandId);
  resetIdleTimer();
}

function isGuardianLearner() {
  const lr = state.data?.learner;
  return lr?.role === 'guardian' || state.learnerId === 'guardian';
}

function openNode(islandId, nodeId) {
  clearGameTimers();
  state.hanziRenderToken += 1;
  const node = getNode(islandId, nodeId);
  if (!node) {
    openIsland(islandId);
    return;
  }
  if (islandId === 'games' && !node.unlocked && !isGuardianLearner()) {
    openUnlockModal(node);
    return;
  }
  const mod = node.module || islandId;
  state.view = 'play';
  state.islandId = islandId;
  state.nodeId = nodeId;
  state.activeModule = mod;
  if (node.section) state.islandSections[islandId] = node.section;

  state.sessionDone = new Set();
  state.sessionIndependent = 0;
  state.sessionFinished = false;
  state.streak = 0;

  if (mod === 'game') {
    trackEvent('open_node', { island_id: islandId, node_id: nodeId, module: mod, payload: { title: node.title, game_type: node.game_type || '' } });
    initMiniGame(node);
    renderActiveStage();
    resetIdleTimer();
    return;
  }

  trackEvent('open_node', { island_id: islandId, node_id: nodeId, module: mod, payload: { title: node.title } });

  if (mod === 'custom' || mod === 'ai') {
    const customPool = [...(state.data?.modules?.custom || []), ...(state.data?.modules?.ai || [])];
    const lookup = new Map(customPool.map((it) => [it.item_key || it.key, it]));
    let items = (node.item_keys || []).map((k) => lookup.get(k)).filter(Boolean);
    if (!items.length && node.config?.prompt) {
      items = [{ item_key: node.id, title: node.title, payload: node.config }];
    }
    state.sessionItems = items;
    prepareCustomRound(0);
    const firstAudio = items[0]?.payload?.audio_key || (mod === 'ai' ? 'guide_ai' : 'world_welcome');
    setMascot('guide', items[0]?.payload?.prompt || '来点一点试试看吧！', firstAudio);
    if (items[0]?.payload?.audio_key) playAudio(items[0].payload.audio_key);
    renderActiveStage();
    resetIdleTimer();
    return;
  }

  const lookup = buildItemLookup(mod);
  let items = (node.item_keys || []).map((k) => lookup.get(k)).filter(Boolean);
  if (node.session_size && items.length > node.session_size) {
    items = [...items].sort(() => Math.random() - 0.5).slice(0, node.session_size);
  }
  state.sessionItems = items;
  state.sessionIdx = 0;

  if (mod === 'english') {
    prepareEnglishRound(0);
    const curr = state.sessionItems[0];
    setMascot('guide', '点喇叭听英文，选图片！', curr ? curr.audio_key : 'guide_english');
    playAudio('guide_english');
  } else if (mod === 'hanzi') {
    state.hanziStep = 'demo';
    state.hanziMistakes = 0;
    state.hanziUsedHint = false;
    state.hanziStartMs = Date.now();
    if (items.length > 5) {
      state.hanziUnitAllItems = items;
      const totalGroups = Math.ceil(items.length / 4);
      let pickGroup = 0;
      for (let g = 0; g < totalGroups; g += 1) {
        const chunk = items.slice(g * 4, g * 4 + 4);
        if (chunk.some((it) => !state.hanziDone.has(it.char))) {
          pickGroup = g;
          break;
        }
      }
      state.hanziGroupIdx = pickGroup;
      state.sessionItems = items.slice(pickGroup * 4, pickGroup * 4 + 4);
    } else {
      state.hanziUnitAllItems = [];
      state.hanziGroupIdx = 0;
    }
    state.sessionIdx = 0;
    const curr = state.sessionItems[0];
    setMascot('guide', curr ? `先听「${curr.char}」拼读和笔顺！` : '看右边发光小手画一画！', curr ? curr.audio_key : 'guide_hanzi');
    playAudio(curr ? curr.audio_key : 'guide_hanzi');
  } else if (mod === 'pinyin') {
    state.pinyinTargetSide = Math.random() < 0.5 ? 'left' : 'right';
    state.pinyinSelectedSide = '';
    state.pinyinAnswered = false;
    state.pinyinStartMs = Date.now();
    setMascot('guide', '先点喇叭听声音，再选卡片！', 'guide_pinyin');
    playAudio('guide_pinyin');
  } else if (mod === 'math') {
    state.mathInFrame = 0;
    state.mathUsedHint = false;
    state.mathSolved = false;
    state.mathStartMs = Date.now();
    setMascot('guide', '把十格盒装满十颗吧！', 'guide_math');
    playAudio('guide_math');
  } else if (mod === 'break10') {
    state.break10Removed = 0;
    state.break10UsedHint = false;
    state.break10Solved = false;
    state.break10StartMs = Date.now();
    setMascot('guide', '先从左边十格盒拿走哦！', 'guide_break10');
    playAudio('guide_break10');
  } else if (mod === 'direction') {
    resetDirectionRound(0);
    const curr = state.sessionItems[0];
    setMascot('guide', '先点『的』前面的中心点哦！', curr?.audio_key || 'guide_direction');
    playAudio(curr?.audio_key || 'guide_direction');
  }
  renderActiveStage();
  resetIdleTimer();
}

function playMergedBarHTML(rightButtonsHTML = '') {
  const node = getNode(state.islandId, state.nodeId);
  const nodeLbl = node ? (I18N ? I18N.nodeTitle(node.id, node.title) : node.title) : '';
  const total = state.sessionItems.length || 1;
  const dots = Array.from({ length: total }, (_, i) => {
    const cls = state.sessionDone.has(i) ? 'done' : (i === state.sessionIdx ? 'curr' : '');
    return `<span class="pdot ${cls}">${state.sessionDone.has(i) ? '★' : '●'}</span>`;
  }).join('');
  return `
    <div class="play-merged-bar">
      <div class="play-merged-left">
        <button class="compact-back-btn" id="backToIslandBtn" type="button">${L('← 回小岛', '← Island')}</button>
        <span class="play-node-name" style="font-size:16px;white-space:nowrap;">${esc(node ? `${node.icon} ${nodeLbl}` : '')}</span>
        <div class="play-progress-dots" style="padding:3px 9px;font-size:13px;">${dots} <small style="margin-left:3px;color:var(--ink-soft);">${state.sessionDone.size}/${total}</small></div>
        ${state.streak >= 2 ? `<span class="streak-badge" style="padding:3px 9px;font-size:12.5px;">🔥×${state.streak}</span>` : ''}
      </div>
      <div class="play-merged-right">${rightButtonsHTML}</div>
    </div>`;
}

function bindPlayBack() {
  const btn = $('#backToIslandBtn');
  if (btn) btn.onclick = () => { unlockAudio(); openIsland(state.islandId, state.islandSections[state.islandId]); };
}

function markSessionItemDone(idx, wasIndependent) {
  if (!state.sessionDone.has(idx)) {
    state.sessionDone.add(idx);
    if (wasIndependent) state.sessionIndependent += 1;
  }
  if (!state.sessionFinished && state.sessionDone.size >= state.sessionItems.length && state.sessionItems.length > 0) {
    state.sessionFinished = true;
    const ratio = state.sessionIndependent / state.sessionItems.length;
    const earnedStars = ratio >= 0.7 ? 3 : 2;
    setTimeout(() => showNodeCelebrate(earnedStars), 650);
  }
}

function showNodeCelebrate(earnedStars = 3) {
  const isl = getIsland(state.islandId);
  const node = getNode(state.islandId, state.nodeId);
  const hasNextHanziGroup = state.activeModule === 'hanzi'
    && state.hanziUnitAllItems.length > 5
    && (state.hanziGroupIdx + 1) * 4 < state.hanziUnitAllItems.length;
  let nextNode = null;
  if (hasNextHanziGroup) {
    state.celebrateNextNode = { islandId: state.islandId, nodeId: state.nodeId, groupIdx: state.hanziGroupIdx + 1 };
  } else {
    if (isl) {
      const visible = getVisibleIslandNodes(isl);
      const idx = visible.findIndex((n) => n.id === state.nodeId);
      if (idx >= 0 && idx + 1 < visible.length) nextNode = visible[idx + 1];
    }
    state.celebrateNextNode = nextNode ? { islandId: state.islandId, nodeId: nextNode.id } : null;
  }

  playVictoryChord();
  burstFX(window.innerWidth / 2, window.innerHeight * 0.36, 60);
  $('#celebrateIcon').textContent = node?.is_boss ? '👑' : (node?.icon || '🎉');
  $('#celebrateStars').textContent = starIcons(earnedStars, 3);
  const ndLbl = node ? (I18N ? I18N.nodeTitle(node.id, node.title) : node.title) : L('本关', 'Lesson');
  const nextLbl = nextNode ? (I18N ? I18N.nodeTitle(nextNode.id, nextNode.title) : nextNode.title) : '';
  if (hasNextHanziGroup) {
    const totalG = Math.ceil(state.hanziUnitAllItems.length / 4);
    $('#celebrateTitle').textContent = L(`第 ${state.hanziGroupIdx + 1} 组完成啦！`, `Group ${state.hanziGroupIdx + 1} Complete!`);
    $('#celebrateSub').textContent = L(`获得 ${earnedStars} 颗星！继续第 ${state.hanziGroupIdx + 2}/${totalG} 组，新字同步解锁游戏岛`, `Earned ${earnedStars} star(s)! Next: Group ${state.hanziGroupIdx + 2}/${totalG}`);
    $('#celebrateNextBtn').textContent = L('下一组 4 字 ▶', 'Next 4 Chars ▶');
  } else {
    $('#celebrateTitle').textContent = L(`「${ndLbl}」通关啦！`, `${ndLbl} Complete!`);
    $('#celebrateSub').textContent = nextNode
      ? L(`获得 ${earnedStars} 颗星！下一关「${nextLbl}」`, `Earned ${earnedStars} star(s)! Next: ${nextLbl}`)
      : L(`获得 ${earnedStars} 颗星！这一岛的关卡都亮起来啦！`, `Earned ${earnedStars} star(s)! Island cleared!`);
    $('#celebrateNextBtn').textContent = nextNode ? L('下一节点 ▶', 'Next Lesson ▶') : L('返回主岛 🌍', 'Back to Map 🌍');
  }
  const audioKey = (hasNextHanziGroup || nextNode) ? 'quest_station_done' : 'quest_all_done';
  state.lastAudioKey = audioKey;
  playAudio(audioKey);
  $('#celebrateModalScrim').classList.remove('hidden');
}

function renderIslandIcon(isl) {
  const id = isl?.id;
  if (id === 'english') {
    return `<svg class="island-svg-icon" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="53" cy="11" r="3.4" fill="#fde047" stroke="#fff" stroke-width="1.8"/>
      <g transform="rotate(-10 20 26)">
        <rect x="6" y="10" width="28" height="28" rx="8" fill="#fb7185" stroke="#fff" stroke-width="3.2"/>
        <text x="20" y="31.5" text-anchor="middle" font-family="'Arial Rounded MT Bold','Nunito','SF Pro Rounded',system-ui,sans-serif" font-size="19" font-weight="900" fill="#fff">A</text>
      </g>
      <g transform="rotate(8 44 25)">
        <rect x="30" y="12" width="27" height="27" rx="8" fill="#f59e0b" stroke="#fff" stroke-width="3.2"/>
        <text x="43.5" y="32" text-anchor="middle" font-family="'Arial Rounded MT Bold','Nunito','SF Pro Rounded',system-ui,sans-serif" font-size="18.5" font-weight="900" fill="#fff">B</text>
      </g>
      <g transform="rotate(-4 33 44)">
        <rect x="19" y="30" width="28" height="28" rx="8" fill="#0ea5e9" stroke="#fff" stroke-width="3.2"/>
        <text x="33" y="51" text-anchor="middle" font-family="'Arial Rounded MT Bold','Nunito','SF Pro Rounded',system-ui,sans-serif" font-size="19" font-weight="900" fill="#fff">C</text>
      </g>
    </svg>`;
  }
  if (id === 'chinese') {
    return `<svg class="island-svg-icon" viewBox="0 0 64 64" aria-hidden="true">
      <rect x="8" y="10" width="44" height="46" rx="10" fill="#f59e0b" stroke="#fff" stroke-width="3.2"/>
      <rect x="15" y="15" width="32" height="36" rx="6" fill="#fffbeb"/>
      <rect x="14" y="10" width="7" height="46" rx="3.5" fill="#fb7185"/>
      <text x="32.5" y="42" text-anchor="middle" font-family="'PingFang SC','Hiragino Sans GB','Kaiti SC',sans-serif" font-size="25" font-weight="900" fill="#b45309">文</text>
      <g transform="rotate(-35 50 48)">
        <rect x="44" y="36" width="9" height="22" rx="4" fill="#0ea5e9" stroke="#fff" stroke-width="2.2"/>
        <polygon points="44,58 53,58 48.5,64" fill="#fde68a"/>
      </g>
      <circle cx="52" cy="11" r="3.4" fill="#fde047" stroke="#fff" stroke-width="1.8"/>
    </svg>`;
  }
  if (id === 'math') {
    return `<svg class="island-svg-icon" viewBox="0 0 64 64" aria-hidden="true">
      <g>
        <rect x="6" y="6" width="24.5" height="24.5" rx="7.5" fill="#fb7185" stroke="#fff" stroke-width="3"/>
        <text x="18.25" y="25" text-anchor="middle" font-family="'Arial Rounded MT Bold','Nunito','SF Pro Rounded',system-ui,sans-serif" font-size="18" font-weight="900" fill="#fff">1</text>
      </g>
      <g>
        <rect x="33.5" y="6" width="24.5" height="24.5" rx="7.5" fill="#f59e0b" stroke="#fff" stroke-width="3"/>
        <text x="45.75" y="25.5" text-anchor="middle" font-family="'Arial Rounded MT Bold','Nunito','SF Pro Rounded',system-ui,sans-serif" font-size="20" font-weight="900" fill="#fff">+</text>
      </g>
      <g>
        <rect x="6" y="33.5" width="24.5" height="24.5" rx="7.5" fill="#0ea5e9" stroke="#fff" stroke-width="3"/>
        <text x="18.25" y="52.5" text-anchor="middle" font-family="'Arial Rounded MT Bold','Nunito','SF Pro Rounded',system-ui,sans-serif" font-size="18" font-weight="900" fill="#fff">2</text>
      </g>
      <g>
        <rect x="33.5" y="33.5" width="24.5" height="24.5" rx="7.5" fill="#10b981" stroke="#fff" stroke-width="3"/>
        <text x="45.75" y="52.8" text-anchor="middle" font-family="'Arial Rounded MT Bold','Nunito','SF Pro Rounded',system-ui,sans-serif" font-size="20" font-weight="900" fill="#fff">=</text>
      </g>
    </svg>`;
  }
  if (id === 'ai') {
    return `<svg class="island-svg-icon" viewBox="0 0 64 64" aria-hidden="true">
      <line x1="32" y1="11" x2="32" y2="20" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <circle cx="32" cy="9" r="5" fill="#fde047" stroke="#fff" stroke-width="2.4"/>
      <rect x="6" y="29" width="8" height="16" rx="4" fill="#fb7185" stroke="#fff" stroke-width="2.4"/>
      <rect x="50" y="29" width="8" height="16" rx="4" fill="#fb7185" stroke="#fff" stroke-width="2.4"/>
      <rect x="11" y="18" width="42" height="36" rx="13" fill="#06b6d4" stroke="#fff" stroke-width="3.2"/>
      <rect x="17" y="25" width="30" height="20" rx="8" fill="#0f172a"/>
      <circle cx="25.5" cy="34" r="3.6" fill="#fde047"/>
      <circle cx="38.5" cy="34" r="3.6" fill="#fde047"/>
      <path d="M26 40.5 Q32 44.5 38 40.5" fill="none" stroke="#67e8f9" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="53" cy="12" r="3.2" fill="#f59e0b" stroke="#fff" stroke-width="1.8"/>
    </svg>`;
  }
  if (id === 'games') {
    return `<svg class="island-svg-icon" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="51" cy="13" r="3.4" fill="#fde047" stroke="#fff" stroke-width="1.8"/>
      <path d="M18 22 H46 C54 22 59 29 58 41 C57.2 49.5 51.5 53 46.5 49 L41.5 44 H22.5 L17.5 49 C12.5 53 6.8 49.5 6 41 C5 29 10 22 18 22 Z" fill="#10b981" stroke="#fff" stroke-width="3.2" stroke-linejoin="round"/>
      <rect x="15" y="31" width="12" height="4.8" rx="2.4" fill="#fde047"/>
      <rect x="18.6" y="27.4" width="4.8" height="12" rx="2.4" fill="#fde047"/>
      <circle cx="42" cy="31" r="3.6" fill="#fb7185"/>
      <circle cx="48" cy="36.5" r="3.6" fill="#38bdf8"/>
    </svg>`;
  }
  if (id === 's2_life') {
    return `<svg class="island-svg-icon" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="43" cy="19" r="11" fill="#fbbf24" stroke="#fff" stroke-width="3"/>
      <path d="M14 48 C14 28 30 18 46 22 C44 38 34 50 14 48 Z" fill="#22c55e" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
      <path d="M16 46 Q28 36 38 28" fill="none" stroke="#dcfce7" stroke-width="3" stroke-linecap="round"/>
      <circle cx="22" cy="20" r="4.2" fill="#fb7185" stroke="#fff" stroke-width="2"/>
    </svg>`;
  }
  return esc(isl?.icon || '');
}

/* ==================== 一级视图：五大圆形浮岛大地图（错落波浪） ==================== */
function renderWorldMap() {
  const wm = state.data?.world_map || { islands: [] };
  const rawIslands = wm.islands || [];
  if (rawIslands.length === 0) {
    const st = state.data?.active_stage || {};
    const stName = I18N ? I18N.stageName(st.id, st.name) : st.name;
    const stageLabel = [st.code, stName].filter(Boolean).join(' ') || L('当前阶段', 'This Stage');
    const stageIcon = st.icon || '🚀';
    $('#stage').innerHTML = `
      <div class="empty-stage-wrap">
        <div class="empty-stage-card">
          <div class="empty-stage-icon" aria-hidden="true">${esc(stageIcon)}</div>
          <h2>${esc(stageLabel)} ${L('专属内容筹备中', 'lessons coming soon')}</h2>
          <p>${L('慢慢学院坚持严格分阶段独立内容，不会把低龄启蒙题重复放进高阶段。', 'Each age stage has its own dedicated lessons.')}</p>
          <p class="empty-stage-tip">${L('如需先从低阶段考察孩子或体验，请在右上角「⚙️ 设置 → 家长小抄 → 家庭管理后台」将阶段切为 S1–S3。', 'Switch the child’s stage to S1–S3 inside Settings → Family Admin to explore live islands.')}</p>
        </div>
      </div>
    `;
    return;
  }
  const islands = rawIslands.map((isl, idx) => {
    if (rawIslands.length === 5) return isl;
    const x = rawIslands.length === 1 ? 50 : (14 + (72 * idx) / (rawIslands.length - 1));
    const y = idx % 2 === 0 ? 58 : 36;
    return { ...isl, x: Number(x.toFixed(1)), y };
  });
  let pathD = '';
  if (islands.length >= 2) {
    pathD = `M ${islands[0].x} ${islands[0].y}`;
    for (let i = 1; i < islands.length; i += 1) {
      const p0 = islands[i - 1];
      const p1 = islands[i];
      const mx = ((p0.x + p1.x) / 2).toFixed(1);
      const my = ((p0.y + p1.y) / 2).toFixed(1);
      pathD += ` Q ${mx} ${p0.y}, ${mx} ${my} T ${p1.x} ${p1.y}`;
    }
  }

  $('#stage').innerHTML = `
    <div class="world-float-map">
      <svg class="world-sea-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="${pathD}" fill="none" stroke="rgba(255,255,255,0.9)" stroke-width="2.6" stroke-dasharray="3.2 2.4" stroke-linecap="round"/>
      </svg>
      ${islands.map((isl) => `
        <button class="island-buoy ${isl.recommended ? 'recommended' : ''}" data-open-island="${esc(isl.id)}" style="left:${isl.x}%;top:${isl.y}%;--isl-color:${esc(isl.color)}" type="button">
          ${isl.recommended ? `<span class="buoy-go-tag">${L('出发！', 'Go!')}</span>` : ''}
          <div class="buoy-orb">${renderIslandIcon(isl)}</div>
          <span class="buoy-label">${esc(I18N ? I18N.islandTitle(isl.id, isl.title) : isl.title)}</span>
          <span class="buoy-stars">★ ${isl.island_stars}/${isl.max_stars}</span>
        </button>`).join('')}
    </div>
  `;

  document.querySelectorAll('[data-open-island]').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      playXylophone(3);
      openIsland(btn.dataset.openIsland);
    };
  });
}

/* ==================== 二级视图：岛屿专属子地图 ==================== */
function buildSubmapPathD(nodes) {
  if (!nodes.length) return '';
  let d = `M ${nodes[0].x} ${nodes[0].y}`;
  for (let i = 1; i < nodes.length; i += 1) {
    const p0 = nodes[i - 1];
    const p1 = nodes[i];
    const mx = ((p0.x + p1.x) / 2).toFixed(1);
    const my = ((p0.y + p1.y) / 2).toFixed(1);
    d += ` Q ${mx} ${p0.y}, ${mx} ${my} T ${p1.x} ${p1.y}`;
  }
  return d;
}

function renderIslandMap(islandId) {
  const isl = getIsland(islandId);
  if (!isl) { openWorldMap(); return; }
  const nodes = getVisibleIslandNodes(isl);
  const pathD = buildSubmapPathD(nodes);

  const hasSections = Array.isArray(isl.sections) && isl.sections.length > 0;
  const curSectionId = hasSections ? (state.islandSections[isl.id] || isl.recommended_section || isl.sections[0].id) : '';
  const sectionToggleHTML = hasSections
    ? `<div class="section-switcher">
        ${isl.sections.map((s) => (
          `<button class="section-pill ${curSectionId === s.id ? 'active' : ''}" data-pick-sec="${esc(s.id)}" type="button">
            ${esc(s.icon)} ${esc(I18N ? I18N.moduleLabel(s.id, s.title) : s.title)} (${s.total_nodes})
          </button>`
        )).join('')}
      </div>`
    : '';

  const starsLabel = hasSections
    ? (() => {
        const cur = isl.sections.find((s) => s.id === curSectionId);
        return cur ? `★ ${cur.stars}/${cur.max_stars}` : `★ ${isl.island_stars}/${isl.max_stars}`;
      })()
    : `★ ${isl.island_stars}/${isl.max_stars}`;

  const isGuardian = isGuardianLearner();
  const trialBtnHTML = isl.id === 'games' && isGuardian
    ? `<div class="submap-pill">🔓 ${L('监护人免解锁', 'Preview Unlocked')}</div>`
    : '';

  $('#stage').innerHTML = `
    <div class="submap-wrap" style="--isl-color:${esc(isl.color)}">
      <div class="submap-head">
        <button class="submap-back-btn" id="backToWorldBtn" type="button">${L('← 返回主岛', '← All Islands')}</button>
        ${sectionToggleHTML || `<div class="submap-pill">${renderIslandIcon(isl)} <span>${esc(I18N ? I18N.islandTitle(isl.id, isl.title) : isl.title)}</span></div>`}
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          ${trialBtnHTML}
          <div class="submap-pill">${starsLabel}</div>
        </div>
      </div>

      <div class="submap-canvas">
        <svg class="submap-path-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="${pathD}" fill="none" stroke="rgba(255,255,255,0.88)" stroke-width="2.6" stroke-linecap="round"/>
          <path d="${pathD}" fill="none" stroke="${esc(isl.color)}" stroke-width="1.2" stroke-dasharray="2.4 2.2" stroke-linecap="round"/>
        </svg>

        ${nodes.map((nd) => {
          const isLocked = isl.id === 'games' && !nd.unlocked && !isGuardian;
          const isRec = !isLocked && !nd.completed && nd.id === (nodes.find((x) => !x.completed && (isl.id !== 'games' || x.unlocked || isGuardian))?.id || '');
          const cls = [
            'node-marker',
            isLocked ? 'locked' : '',
            nd.completed ? 'done' : '',
            nd.is_boss ? 'boss' : '',
            isRec ? 'recommended' : '',
          ].filter(Boolean).join(' ');
          return `
            <button class="${cls}" data-open-node="${esc(nd.id)}" style="left:${nd.x}%;top:${nd.y}%;" type="button">
              ${isRec ? `<span class="node-go-tag">${L('出发！', 'Go!')}</span>` : ''}
              <div class="node-orb">
                ${nd.is_boss ? '<span class="node-crown">👑</span>' : ''}
                <span>${esc(nd.icon)}</span>
                ${isLocked ? '<span class="node-lock-badge">🔒</span>' : ''}
              </div>
              <span class="node-label">${esc(I18N ? I18N.nodeTitle(nd.id, nd.title) : nd.title)}</span>
              <span class="node-stars">${starIcons(nd.stars, 3)}</span>
            </button>`;
        }).join('')}
      </div>
    </div>
  `;

  $('#backToWorldBtn').onclick = () => { unlockAudio(); openWorldMap(); };
  document.querySelectorAll('[data-pick-sec]').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      const sec = btn.dataset.pickSec;
      state.islandSections[islandId] = sec;
      const secNode = (isl.nodes || []).find((n) => n.section === sec);
      state.activeModule = secNode?.module || (islandId === 'chinese' ? sec : (sec === 'direction' ? 'direction' : 'math'));
      const secGuides = {
        hanzi: ['来选一关练写字吧！', 'guide_hanzi'],
        hanzi_g1s1: ['来选一关练一年级写字吧！', 'guide_hanzi'],
        hanzi_g1s2: ['来选一关练一年级写字吧！', 'guide_hanzi'],
        pinyin: ['来选一关听拼音吧！', 'guide_pinyin'],
        listen: ['竖起小耳朵听线索猜一猜！', 'guide_listen'],
        number_sense: ['用手指点数或比一比大小吧！', 'guide_number_sense'],
        math: ['来选一关凑满十吧！', 'guide_math'],
        break10: ['先破开左边十格盒再加右边！', 'guide_break10'],
        direction: ['先点『的』前面的中心点哦！', 'guide_direction'],
        life_math: ['认钟表、算钱币，来试试吧！', 'guide_life_math'],
      };
      const pickKey = state.activeModule === 'custom' ? sec : state.activeModule;
      const [gTxt, gKey] = secGuides[pickKey] || secGuides.math;
      setMascot('guide', gTxt, gKey);
      renderIslandMap(islandId);
    };
  });
  document.querySelectorAll('[data-open-node]').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      playXylophone(4);
      openNode(islandId, btn.dataset.openNode);
    };
  });
}

/* ==================== 英语岛闯关 ==================== */
function prepareEnglishRound(idx) {
  const list = state.sessionItems.length ? state.sessionItems : (state.data.modules.english || []);
  state.sessionIdx = idx % list.length;
  state.englishAnswered = false;
  state.englishStartMs = Date.now();
  const target = list[state.sessionIdx];
  const fullPool = state.data.modules.english || [];
  const distractors = fullPool.filter((x) => x.key !== target.key).sort(() => Math.random() - 0.5).slice(0, 3);
  state.englishOptions = [target, ...distractors].sort(() => Math.random() - 0.5);
}

function renderEnglish() {
  const list = state.sessionItems.length ? state.sessionItems : (state.data.modules.english || []);
  const target = list[state.sessionIdx % list.length];
  if (!target) return;

  $('#stage').innerHTML = `
    <div class="game-panel">
      ${playMergedBarHTML(`
        <button class="big-btn primary compact-btn" id="enPlayBtn" type="button">🔊 ${L('听单词', 'Listen')}</button>
        <button class="big-btn compact-btn" id="enNextBtn" type="button">${L('下一题 →', 'Next →')}</button>
      `)}
      <div class="english-grid">
        ${state.englishOptions.map((opt) => (
          `<button class="pic-card ${state.englishAnswered && opt.key === target.key ? 'correct' : ''}" data-en-key="${esc(opt.key)}" type="button">
            ${state.englishAnswered && opt.key === target.key ? '<span class="card-emoji-badge">😄</span>' : ''}
            <div class="svg-slot">${SVG_ICONS[opt.svg_key] || SVG_ICONS.star}</div>
            <div class="card-char">${state.englishAnswered ? esc(opt.word) : '点一点'}</div>
            <div class="card-py">${state.englishAnswered ? esc(opt.zh) : ''}</div>
          </button>`
        )).join('')}
      </div>
    </div>
  `;

  bindPlayBack();
  state.lastAudioKey = target.audio_key;
  $('#enPlayBtn').onclick = () => { unlockAudio(); playAudio(target.audio_key); };
  $('#enNextBtn').onclick = () => {
    unlockAudio();
    prepareEnglishRound((state.sessionIdx + 1) % list.length);
    renderEnglish();
    playAudio(list[state.sessionIdx].audio_key);
  };

  document.querySelectorAll('[data-en-key]').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      const key = btn.dataset.enKey;
      const ok = key === target.key;
      if (state.englishAnswered) {
        const picked = state.englishOptions.find((x) => x.key === key);
        if (picked) playAudio(picked.audio_key);
        return;
      }
      if (ok) {
        state.englishAnswered = true;
        state.streak += 1;
        const rect = btn.getBoundingClientRect();
        playXylophone(Math.min(9, 4 + state.streak));
        addStar(false, rect.left + rect.width / 2, rect.top + rect.height / 2);
        playAudio('ui_english_ok');
        setMascot('happy', `Yes! ${target.word} · ${target.zh}`, target.audio_key);
        const currIdx = state.sessionIdx;
        reportAttempt({
          module: 'english',
          item_key: target.key,
          item_label: target.word,
          is_correct: true,
          independence: 'independent',
          mistakes_count: 0,
          response_ms: Date.now() - state.englishStartMs,
        });
        markSessionItemDone(currIdx, true);
        renderEnglish();
        if (!state.sessionFinished && currIdx + 1 < list.length) {
          setTimeout(() => {
            if (state.view === 'play' && state.activeModule === 'english' && state.sessionIdx === currIdx) {
              prepareEnglishRound(currIdx + 1);
              renderEnglish();
              playAudio(list[state.sessionIdx].audio_key);
            }
          }, 1250);
        }
      } else {
        if (btn.classList.contains('gentle')) return;
        state.streak = 0;
        btn.classList.add('gentle');
        setMascot('encourage', '再听一遍单词，一定找得到', target.audio_key);
        playAudio('ui_english_retry');
        reportAttempt({
          module: 'english',
          item_key: target.key,
          item_label: target.word,
          is_correct: false,
          independence: 'hinted',
          mistakes_count: 1,
          response_ms: Date.now() - state.englishStartMs,
        });
      }
    };
  });
}

/* ==================== 语文 · 写字（左信息步骤、右田字格） ==================== */
function renderHanziSpellRow(item) {
  const parts = Array.isArray(item.pinyin_parts) ? item.pinyin_parts : [];
  if (item.is_whole_syllable) {
    return `<div class="hanzi-spell-row">
      <span class="hz-spell-chip whole">整体认读</span>
      ${item.tone_label ? `<span class="hz-tone-chip">${esc(item.tone_label)}</span>` : ''}
    </div>`;
  }
  if (!parts.length) return '';
  const chips = parts.map((pt, idx) => {
    const cls = idx === 0 ? 'initial' : (parts.length === 3 && idx === 1 ? 'medial' : 'final');
    return `<span class="hz-spell-chip ${cls}">${esc(pt)}</span>`;
  }).join('<span class="hz-spell-dot">·</span>');
  return `<div class="hanzi-spell-row">
    ${chips}
    ${item.tone_label ? `<span class="hz-tone-chip">${esc(item.tone_label)}</span>` : ''}
  </div>`;
}

function renderHanzi() {
  const list = state.sessionItems.length ? state.sessionItems : (state.data.modules.hanzi || []);
  const item = list[state.sessionIdx % list.length];
  if (!item) return;

  const hasGroups = state.hanziUnitAllItems.length > 5;
  const totalGroups = hasGroups ? Math.ceil(state.hanziUnitAllItems.length / 4) : 0;
  const groupBarHTML = hasGroups
    ? `<div class="hz-group-bar">
        <span class="hz-group-label">${L(`第 ${state.hanziGroupIdx + 1}/${totalGroups} 组`, `Set ${state.hanziGroupIdx + 1}/${totalGroups}`)}</span>
        <div class="hz-group-btns">
          ${Array.from({ length: totalGroups }, (_, gi) => {
            const chunk = state.hanziUnitAllItems.slice(gi * 4, gi * 4 + 4);
            const allDone = chunk.length > 0 && chunk.every((it) => state.hanziDone.has(it.char));
            const cls = ['hz-group-btn', gi === state.hanziGroupIdx ? 'active' : '', allDone ? 'done' : ''].filter(Boolean).join(' ');
            return `<button class="${cls}" data-hz-group="${gi}" type="button">${gi + 1}</button>`;
          }).join('')}
        </div>
      </div>`
    : '';

  $('#stage').innerHTML = `
    <div class="game-panel">
      ${playMergedBarHTML(`
        <button class="big-btn compact-btn" id="hzListenBtn" type="button">🔊 ${L('拼读+笔顺', 'Listen & Strokes')}</button>
        <button class="big-btn compact-btn" id="hzPickBtn" type="button">🔤 ${(state.data.modules.hanzi || []).length}${L('字', ' chars')}</button>
        <button class="big-btn primary compact-btn" id="hzNextBtn" type="button">${L('下一字 →', 'Next →')}</button>
      `)}

      <div class="hanzi-layout">
        <div class="hanzi-side">
          ${groupBarHTML}
          <div class="node-char-strip">
            ${list.map((h, i) => (
              `<button class="node-char-chip ${i === state.sessionIdx ? 'active' : ''} ${state.sessionDone.has(i) || state.hanziDone.has(h.char) ? 'done' : ''}" data-node-hz="${i}" type="button">
                ${esc(h.char)}${state.sessionDone.has(i) || state.hanziDone.has(h.char) ? ' ★' : ''}
              </button>`
            )).join('')}
          </div>
          <button class="hanzi-word-card is-playable" id="hzReadCardBtn" type="button" aria-label="${esc(L('点我听拼读和读音', 'Tap to hear pronunciation'))}">
            <div class="hanzi-big-char">${esc(item.char)}</div>
            <div class="hanzi-word-meta">
              <div class="hanzi-py">${esc(item.pinyin)}</div>
              ${renderHanziSpellRow(item)}
              <div class="hanzi-wd">${esc(item.word)}</div>
            </div>
            <span class="hanzi-card-spk" aria-hidden="true">🔊</span>
          </button>
          <div class="hanzi-tip">💡 ${esc(item.tip)}</div>
          <div class="step-row">
            <button class="step-btn ${state.hanziStep === 'demo' ? 'active' : ''}" data-step="demo" type="button">${L('① 看动画', '① Watch')}</button>
            <button class="step-btn ${state.hanziStep === 'trace' ? 'active' : ''}" data-step="trace" type="button">${L('② 描红写', '② Trace')}</button>
            <button class="step-btn ${state.hanziStep === 'blind' ? 'active' : ''}" data-step="blind" type="button">${L('③ 自己写', '③ Write')}</button>
          </div>
        </div>
        <div class="hanzi-board-wrap">
          <div class="hanzi-grid-box" id="hanziCanvas"></div>
          <div class="ghost-hand" id="ghostHand" style="top:0;left:0;">${GHOST_HAND_SVG}</div>
          <button class="big-btn compact-btn" id="hzReplayStepBtn" type="button">${L('↻ 重玩这一步', '↻ Replay')}</button>
        </div>
      </div>
    </div>
  `;

  bindPlayBack();
  state.lastAudioKey = item.read_audio_key || item.audio_key;
  $('#hzListenBtn').onclick = () => { unlockAudio(); playAudio(item.audio_key); };
  const readBtn = $('#hzReadCardBtn');
  if (readBtn) {
    readBtn.onclick = () => {
      unlockAudio();
      playAudio(item.read_audio_key || item.audio_key);
      setMascot('guide', `${item.char}（${item.pinyin}）· ${item.word}`, item.read_audio_key || item.audio_key);
    };
  }
  $('#hzPickBtn').onclick = () => { unlockAudio(); openCharPicker(); };
  $('#hzNextBtn').onclick = () => {
    unlockAudio();
    state.sessionIdx = (state.sessionIdx + 1) % list.length;
    startHanziStep('demo');
  };
  $('#hzReplayStepBtn').onclick = () => { unlockAudio(); startHanziStep(state.hanziStep); };

  document.querySelectorAll('[data-hz-group]').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      const gi = Number(btn.dataset.hzGroup);
      if (Number.isNaN(gi) || gi === state.hanziGroupIdx) return;
      state.hanziGroupIdx = gi;
      state.sessionItems = state.hanziUnitAllItems.slice(gi * 4, gi * 4 + 4);
      state.sessionIdx = 0;
      state.sessionDone = new Set();
      state.sessionFinished = false;
      startHanziStep('demo');
    };
  });
  document.querySelectorAll('[data-node-hz]').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      state.sessionIdx = Number(btn.dataset.nodeHz);
      startHanziStep('demo');
    };
  });
  document.querySelectorAll('[data-step]').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      const targetStep = btn.dataset.step;
      if (targetStep === 'trace' && state.hanziStep === 'blind') state.hanziUsedHint = true;
      startHanziStep(targetStep);
    };
  });

  mountHanziWriter(item);
  if (state.hanziStep !== 'demo') triggerGhostHand('hanzi');
}

function openHanziCharLesson(ch) {
  const isl = getIsland('chinese');
  const nodes = isl?.nodes || [];
  const targetNode = nodes.find((n) => (n.section === 'hanzi_g1s1' || n.section === 'hanzi_g1s2') && (n.item_keys || []).includes(ch))
    || nodes.find((n) => n.section === 'hanzi' && (n.item_keys || []).includes(ch));
  if (!targetNode) return false;
  state.islandSections.chinese = targetNode.section;
  openNode('chinese', targetNode.id);
  if (state.hanziUnitAllItems.length > 5) {
    const fullIdx = state.hanziUnitAllItems.findIndex((x) => x.char === ch);
    if (fullIdx >= 0) {
      const gIdx = Math.floor(fullIdx / 4);
      state.hanziGroupIdx = gIdx;
      state.sessionItems = state.hanziUnitAllItems.slice(gIdx * 4, gIdx * 4 + 4);
      state.sessionIdx = fullIdx % 4;
      state.sessionDone = new Set();
      state.sessionFinished = false;
      startHanziStep('demo');
    }
  } else {
    const pos = state.sessionItems.findIndex((x) => x.char === ch);
    if (pos >= 0) {
      state.sessionIdx = pos;
      startHanziStep('demo');
    }
  }
  return true;
}

function getFeaturedHanziCharSet() {
  const isl = getIsland('chinese');
  const set = new Set();
  for (const n of (isl?.nodes || [])) {
    if (n.section === 'hanzi') {
      for (const k of (n.item_keys || [])) set.add(String(k));
    }
  }
  return set;
}

function renderCharPicker() {
  const all = state.data.modules.hanzi || [];
  const gameMeta = new Map((state.data.modules.game_hanzi || []).map((g) => [g.char, g]));
  const featSet = getFeaturedHanziCharSet();
  const s1List = all.filter((h) => gameMeta.get(h.char)?.term === 'g1s1');
  const s2List = all.filter((h) => gameMeta.get(h.char)?.term === 'g1s2');
  const featList = all.filter((h) => featSet.has(h.char));
  const scope = state.charPickerScope || 'all';
  const list = scope === 'featured' ? featList : (scope === 'g1s1' ? s1List : (scope === 'g1s2' ? s2List : all));
  const tabsEl = $('#charPickerTabs');
  if (tabsEl) {
    const learnedCnt = list.filter((h) => state.hanziDone.has(h.char)).length;
    const tabs = [
      { id: 'all', label: L(`全部(${all.length})`, `All(${all.length})`) },
      { id: 'featured', label: L(`精选(${featList.length})`, `Featured(${featList.length})`) },
      { id: 'g1s1', label: L(`一上(${s1List.length})`, `G1A(${s1List.length})`) },
      { id: 'g1s2', label: L(`一下(${s2List.length})`, `G1B(${s2List.length})`) },
    ];
    tabsEl.innerHTML = `
      <div class="char-picker-tab-row">
        ${tabs.map((t) => `<button class="char-picker-tab ${scope === t.id ? 'active' : ''}" data-cp-scope="${t.id}" type="button">${esc(t.label)}</button>`).join('')}
      </div>
      <span class="char-picker-stat">${L(`已写会 ${learnedCnt}/${list.length}`, `${learnedCnt}/${list.length} learned`)}</span>`;
    tabsEl.querySelectorAll('[data-cp-scope]').forEach((b) => {
      b.onclick = () => {
        state.charPickerScope = b.dataset.cpScope || 'all';
        renderCharPicker();
      };
    });
  }
  $('#charPickerGrid').innerHTML = list.map((h) => (
    `<button class="char-tile ${state.hanziDone.has(h.char) ? 'done' : ''}" data-pick-hz-ch="${esc(h.char)}" type="button">${esc(h.char)}</button>`
  )).join('');
  $('#charPickerGrid').querySelectorAll('[data-pick-hz-ch]').forEach((b) => {
    b.onclick = () => {
      const ch = b.dataset.pickHzCh;
      $('#charModalScrim').classList.add('hidden');
      if (ch) openHanziCharLesson(ch);
    };
  });
}

function openCharPicker() {
  renderCharPicker();
  $('#charModalScrim').classList.remove('hidden');
}

function startHanziStep(step) {
  state.hanziStep = step;
  state.hanziStrokeCount = 0;
  const list = state.sessionItems.length ? state.sessionItems : (state.data.modules.hanzi || []);
  const item = list[state.sessionIdx % list.length];
  if (step === 'demo') {
    state.hanziMistakes = 0;
    state.hanziUsedHint = false;
    state.hanziStartMs = Date.now();
    if (item?.audio_key) playAudio(item.audio_key);
  } else if (step === 'trace') {
    state.hanziStartMs = Date.now();
    playAudio(item?.read_audio_key || 'ui_hanzi_trace');
  } else if (step === 'blind') {
    state.hanziStartMs = Date.now();
    playAudio(item?.read_audio_key || 'ui_hanzi_blind');
  }
  renderHanzi();
}

function mountHanziWriter(item) {
  const container = $('#hanziCanvas');
  container.innerHTML = '';
  if (typeof window.HanziWriter === 'undefined') {
    container.innerHTML = `<span style="font-size:112px;font-family:serif;">${esc(item.char)}</span>`;
    return;
  }
  const boxSize = Math.max(176, Math.round((container.clientWidth || 220) - 14));
  const writer = window.HanziWriter.create(container, item.char, {
    width: boxSize,
    height: boxSize,
    padding: 10,
    showOutline: state.hanziStep !== 'blind',
    showCharacter: state.hanziStep === 'demo',
    strokeColor: '#3a2e22',
    outlineColor: '#d9c9af',
    drawingColor: '#d97706',
    highlightColor: '#16a34a',
    radicalColor: '#2563eb',
    strokeAnimationSpeed: 1.0,
    delayBetweenStrokes: 260,
    drawingWidth: Math.max(12, Math.round(boxSize * 0.068)),
    showHintAfterMisses: 1,
    highlightOnComplete: true,
    charDataLoader: (ch, onComplete, onError) => {
      fetch(`/vendor/hanzi-data/${encodeURIComponent(ch)}.json`)
        .then((r) => { if (!r.ok) throw new Error('missing'); return r.json(); })
        .then(onComplete)
        .catch(onError);
    },
  });
  state.writer = writer;
  const renderToken = (state.hanziRenderToken = (state.hanziRenderToken || 0) + 1);
  const isAlive = () => state.view === 'play' && state.activeModule === 'hanzi' && state.hanziRenderToken === renderToken;

  if (state.hanziStep === 'demo') {
    setMascot('guide', `先看「${item.char}」怎么写`, item.audio_key);
    writer.animateCharacter({
      onComplete: () => {
        if (!isAlive()) return;
        setMascot('happy', '点「② 描红写」来试试吧！', item.audio_key);
      },
    });
    return;
  }

  writer.quiz({
    onMistake: () => {
      if (!isAlive()) return;
      state.hanziMistakes += 1;
      setMascot('encourage', '没关系，看小光点起点哦！', 'ui_wrong_stroke');
      playAudio('ui_wrong_stroke');
    },
    onCorrectStroke: () => {
      if (!isAlive()) return;
      state.hanziStrokeCount += 1;
      playXylophone(state.hanziStrokeCount);
      setMascot('happy', '这一笔方向真棒！', item.audio_key);
    },
    onComplete: () => {
      if (!isAlive()) return;
      const rect = container.getBoundingClientRect();
      if (state.hanziStep === 'trace') {
        addStar(false, rect.left + rect.width / 2, rect.top + rect.height / 2);
        playVictoryChord();
        playAudio('ui_great');
        setMascot('happy', '描红过关！挑战「③ 自己写」', 'ui_hanzi_blind');
        setTimeout(() => {
          if (isAlive() && state.hanziStep === 'trace') startHanziStep('blind');
        }, 1200);
      } else {
        state.hanziDone.add(item.char);
        if (!isSimulatingChild()) state.learnedHanziChars.add(item.char);
        state.streak += 1;
        addStar(false, rect.left + rect.width / 2, rect.top + rect.height / 2);
        playVictoryChord();
        playAudio(item.read_audio_key || 'ui_hanzi_done');
        const independence = (state.hanziMistakes === 0 && !state.hanziUsedHint)
          ? 'independent'
          : (state.hanziMistakes <= 2 ? 'hinted' : 'guided');
        const currIdx = state.sessionIdx;
        setMascot('happy', `「${item.char} (${item.pinyin})」写完啦！`, item.read_audio_key || 'ui_hanzi_done');
        reportAttempt({
          module: 'hanzi',
          item_key: item.char,
          item_label: `${item.char} (${item.word})`,
          is_correct: true,
          independence,
          mistakes_count: state.hanziMistakes,
          response_ms: Date.now() - state.hanziStartMs,
          detail: { step: 'blind', used_hint: state.hanziUsedHint },
        });
        markSessionItemDone(currIdx, independence === 'independent');
        if (!state.sessionFinished && currIdx + 1 < state.sessionItems.length) {
          setTimeout(() => {
            if (state.view === 'play' && state.activeModule === 'hanzi' && state.sessionIdx === currIdx) {
              state.sessionIdx = currIdx + 1;
              startHanziStep('demo');
            }
          }, 1450);
        } else {
          renderHanzi();
        }
      }
    },
  });
}

/* ==================== 语文 · 拼音（常驻全量拼音） ==================== */
function tongueSvg(isBack) {
  return `
    <svg class="tongue-svg" viewBox="0 0 132 76">
      <rect x="2" y="2" width="128" height="72" rx="12" fill="#fff"/>
      <text x="66" y="16" text-anchor="middle" font-size="11" font-weight="800" fill="${isBack ? '#db2777' : '#2563eb'}">${isBack ? '舌根抬高 (ng)' : '舌尖抵前 (n)'}</text>
      <path d="M18 36 Q60 22 108 40" fill="none" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
      ${isBack
        ? '<path d="M28 66 Q56 64 84 42 Q98 36 108 64" fill="#fb7185" opacity=".92"/><circle cx="84" cy="42" r="5" fill="#db2777"/>'
        : '<path d="M26 58 Q34 38 58 56 Q84 66 108 66" fill="#60a5fa" opacity=".92"/><circle cx="32" cy="42" r="5" fill="#2563eb"/>'
      }
    </svg>`;
}

function renderPinyin() {
  const list = state.sessionItems.length ? state.sessionItems : (state.data.modules.pinyin || []);
  const pair = list[state.sessionIdx % list.length];
  if (!pair) return;

  const target = pair[state.pinyinTargetSide];
  const canMic = Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  const allDone = state.sessionDone.size >= list.length;

  $('#stage').innerHTML = `
    <div class="game-panel">
      ${playMergedBarHTML(`
        <button class="big-btn primary compact-btn" id="pyPlayTarget" type="button">🔊 ${L('听声音', 'Listen')}</button>
        <button class="big-btn compact-btn" id="pyPrevBtn" type="button">${L('← 上一组', '← Prev')}</button>
        ${allDone ? `<button class="big-btn primary compact-btn" id="pyFinishBtn" type="button">${L('完成本关 🎉', 'Finish 🎉')}</button>` : `<button class="big-btn compact-btn" id="pyNextBtn" type="button">${L('下一组 →', 'Next →')}</button>`}
      `)}

      <div class="pinyin-layout">
        <div class="ghost-hand" id="ghostHand" style="top:8px;right:120px;">${GHOST_HAND_SVG}</div>

        <div class="pair-grid">
          ${['left', 'right'].map((side) => {
            const card = pair[side];
            const cls = state.pinyinAnswered
              ? (side === state.pinyinTargetSide ? 'correct' : (side === state.pinyinSelectedSide ? 'gentle' : ''))
              : '';
            const emoji = state.pinyinAnswered
              ? (side === state.pinyinTargetSide ? '🎉' : (side === state.pinyinSelectedSide ? '🤔' : ''))
              : '';
            return `
              <button class="pic-card ${cls}" data-side="${side}" type="button">
                ${emoji ? `<span class="card-emoji-badge">${emoji}</span>` : ''}
                <div class="svg-slot">${SVG_ICONS[card.svg_key] || SVG_ICONS.star}</div>
                <div class="card-char-row">
                  <span class="card-char">${esc(card.char)}</span>
                  <span class="card-char-py">${esc(card.pinyin)}</span>
                </div>
                <div class="card-word-row">
                  <span class="card-word">${esc(card.word)}</span>
                  ${card.word_pinyin ? `<span class="card-word-py">${esc(card.word_pinyin)}</span>` : ''}
                </div>
              </button>`;
          }).join('')}
        </div>

        ${state.pinyinAnswered ? `
          <div class="compare-panel">
            <div class="tongue-box">
              ${tongueSvg(state.pinyinTargetSide === 'right')}
              <div>
                <b>${esc(pair.left.word)} ${esc(pair.left.word_pinyin || pair.left.pinyin)} vs ${esc(pair.right.word)} ${esc(pair.right.word_pinyin || pair.right.pinyin)}</b>
                <div style="margin-top:2px;color:var(--ink-soft);">${esc(pair.contrast_tip)}</div>
              </div>
            </div>
            <div class="cmp-btns">
              <button class="big-btn cmp-btn" id="pyCmpLeft" type="button">听 ${esc(pair.left.char)} <span class="cmp-py">${esc(pair.left.pinyin)}</span></button>
              <button class="big-btn cmp-btn" id="pyCmpRight" type="button">听 ${esc(pair.right.char)} <span class="cmp-py">${esc(pair.right.pinyin)}</span></button>
            </div>
          </div>
          <div class="rhythm-wrap">
            <button class="big-btn warn cmp-btn" id="pySpeakBtn" type="button">${canMic ? '🎙️ 录音跟读' : '🎵 大声跟读 3 秒'}</button>
            <div class="beat-bar"><div class="beat-fill" id="pyBeatFill"></div></div>
            <span id="pySpeakStatus" style="font-size:13.5px;font-weight:700;color:var(--ink-soft);">${canMic ? '可读完回放听自己' : '跟读后再听标准音核对'}</span>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  bindPlayBack();
  state.lastAudioKey = target.audio_key;
  $('#pyPlayTarget').onclick = () => { unlockAudio(); playAudio(target.audio_key); };
  $('#pyPrevBtn').onclick = () => { unlockAudio(); switchPinyin((state.sessionIdx - 1 + list.length) % list.length); };
  if ($('#pyNextBtn')) $('#pyNextBtn').onclick = () => { unlockAudio(); switchPinyin((state.sessionIdx + 1) % list.length); };
  if ($('#pyFinishBtn')) {
    $('#pyFinishBtn').onclick = () => {
      unlockAudio();
      const ratio = state.sessionIndependent / Math.max(1, list.length);
      showNodeCelebrate(ratio >= 0.7 ? 3 : 2);
    };
  }

  document.querySelectorAll('.pic-card[data-side]').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      const side = btn.dataset.side;
      if (state.pinyinAnswered) {
        playAudio(pair[side].audio_key);
        return;
      }
      const ok = side === state.pinyinTargetSide;
      state.pinyinSelectedSide = side;
      state.pinyinAnswered = true;
      const rect = btn.getBoundingClientRect();
      if (ok) {
        state.streak += 1;
        playXylophone(5);
        addStar(false, rect.left + rect.width / 2, rect.top + rect.height / 2);
        setMascot('happy', '小耳朵真灵！对比再听一遍吧', target.audio_key);
        playAudio('ui_pinyin_ok');
      } else {
        state.streak = 0;
        setMascot('encourage', '像双胞胎一样，点两边对比听', target.audio_key);
        playAudio('ui_pinyin_retry');
      }
      reportAttempt({
        module: 'pinyin',
        item_key: pair.id,
        item_label: `${pair.left.char}/${pair.right.char} (${pair.group})`,
        is_correct: ok,
        independence: ok ? 'independent' : 'hinted',
        mistakes_count: ok ? 0 : 1,
        response_ms: Date.now() - state.pinyinStartMs,
      });
      if (!state.sessionDone.has(state.sessionIdx)) {
        state.sessionDone.add(state.sessionIdx);
        if (ok) state.sessionIndependent += 1;
      }
      renderPinyin();
    };
  });

  if (state.pinyinAnswered) {
    $('#pyCmpLeft').onclick = () => { unlockAudio(); playAudio(pair.left.audio_key); };
    $('#pyCmpRight').onclick = () => { unlockAudio(); playAudio(pair.right.audio_key); };
    $('#pySpeakBtn').onclick = () => startRepeatPractice(target.audio_key, canMic);
  } else {
    triggerGhostHand('pinyin');
  }
}

function switchPinyin(idx) {
  state.sessionIdx = idx;
  state.pinyinTargetSide = Math.random() < 0.5 ? 'left' : 'right';
  state.pinyinSelectedSide = '';
  state.pinyinAnswered = false;
  state.pinyinStartMs = Date.now();
  renderPinyin();
  const list = state.sessionItems.length ? state.sessionItems : (state.data.modules.pinyin || []);
  const pair = list[idx];
  if (pair) playAudio(pair[state.pinyinTargetSide].audio_key);
}

function startRepeatPractice(targetAudioKey, canMic) {
  unlockAudio();
  const fill = $('#pyBeatFill');
  const status = $('#pySpeakStatus');
  if (!canMic) {
    status.textContent = '1… 2… 3… 大声跟读！';
    let step = 0;
    fill.style.width = '10%';
    const timer = setInterval(() => {
      step += 1;
      fill.style.width = `${Math.min(100, step * 33)}%`;
      playXylophone(step);
      if (step >= 3) {
        clearInterval(timer);
        status.textContent = '读完啦！再听标准音核对';
        playAudio(targetAudioKey);
      }
    }, 900);
    return;
  }
  navigator.mediaDevices.getUserMedia({ audio: true })
    .then((stream) => {
      if (typeof MediaRecorder === 'undefined') {
        stream.getTracks().forEach((t) => t.stop());
        startRepeatPractice(targetAudioKey, false);
        return;
      }
      const chunks = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const url = URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
        const pb = new Audio(url);
        status.textContent = '听听你自己的声音！';
        pb.play().catch(() => {});
        pb.onended = () => URL.revokeObjectURL(url);
      };
      rec.start();
      status.textContent = '正在听你跟读…';
      fill.style.width = '100%';
      setTimeout(() => { if (rec.state !== 'inactive') rec.stop(); }, 2800);
    })
    .catch(() => startRepeatPractice(targetAudioKey, false));
}

/* ==================== 数学岛（十格盒 + 拆数分叉支架） ==================== */
function buildMathChoices(q) {
  const choices = new Set([q.sum]);
  for (const off of [-2, -1, 1, 2, 3]) {
    if (choices.size >= 4) break;
    const val = q.sum + off;
    if (val >= 10 && val <= 20) choices.add(val);
  }
  return Array.from(choices).sort((a, b) => a - b);
}

function renderSplitScaffold(q, isFull) {
  const swapped = (q.a + q.need_to_ten !== 10) && (q.b + q.need_to_ten === 10);
  const splitNum = swapped ? q.a : q.b;
  const baseNum = swapped ? q.b : q.a;
  return `
    <div class="split-scaffold">
      <div class="split-tree">
        <span class="split-top">${swapped ? `巧算换位：${q.b} + ${q.a}` : `拆开 ${splitNum}`}</span>
        <div class="split-branches">
          <span class="split-box ${isFull ? 'filled' : ''}">${q.need_to_ten}</span>
          <span>+</span>
          <span class="split-box ${isFull ? 'filled' : ''}">${q.rest}</span>
        </div>
      </div>
      <div class="split-formula">
        ${baseNum} + ${q.need_to_ten} = <b>10</b> &nbsp;→&nbsp; 10 + ${q.rest} = <b>${state.mathSolved ? q.sum : '?'}</b>
      </div>
    </div>`;
}

function renderMath() {
  const list = state.sessionItems.length ? state.sessionItems : (state.data.modules.math || []);
  const q = list[state.sessionIdx % list.length];
  if (!q) return;

  const filledTotal = q.a + state.mathInFrame;
  const isFull = filledTotal >= 10;
  const remaining = q.b - state.mathInFrame;
  const choices = buildMathChoices(q);
  const comp = state.data?.learner?.companion || 'truck';
  const tokenName = comp === 'mengke' ? '星愿小精灵' : '工程能量块';

  $('#stage').innerHTML = `
    <div class="game-panel">
      ${playMergedBarHTML(`
        <button class="big-btn warn compact-btn" id="mathHintBtn" type="button">💡 ${L('提示', 'Hint')}</button>
        <button class="big-btn primary compact-btn" id="mathNextBtn" type="button">${L('下一题 →', 'Next →')}</button>
      `)}

      <div class="math-layout">
        <div class="math-eq-bar">
          <span class="eq-pill">${q.a} + ${q.b}</span>
          <span>=</span>
          <span class="eq-pill ${isFull ? 'glow' : ''}">${isFull ? `10 + ${remaining}` : '?'}</span>
          ${q.is_challenge ? '<span class="badge-step badge-challenge" style="font-size:12px;">👑 彩蛋题不扣分</span>' : ''}
        </div>

        ${renderSplitScaffold(q, isFull)}

        <div class="ten-arena">
          <div class="frame-box ${isFull ? 'full' : ''}" id="tenFrameBox">
            <div class="frame-title">${isFull ? '✨ 凑满 10 啦！' : `十格盒（${filledTotal}/10，还空 ${10 - filledTotal} 格）`}</div>
            <div class="ten-grid">
              ${Array.from({ length: 10 }, (_, i) => {
                const cls = i < q.a ? 'filled-a' : (i < filledTotal ? 'filled-b' : '');
                return `<div class="ten-slot ${cls}"></div>`;
              }).join('')}
            </div>
          </div>

          <div class="arena-arrow">⬅</div>

          <div class="tray-box">
            <div class="frame-title">${isFull ? `外面还剩 ${remaining} 颗` : `轻点或拖进左边（剩 ${remaining} 颗）`}</div>
            <div class="tray-tokens">
              ${Array.from({ length: remaining }, (_, idx) => (
                `<button class="math-token" data-tok="${idx}" type="button" aria-label="放一颗${tokenName}">${comp === 'mengke' ? '✨' : '⭐'}</button>`
              )).join('')}
            </div>
          </div>
          <div class="ghost-hand" id="ghostHand" style="top:0;left:0;">${GHOST_HAND_SVG}</div>
        </div>

        ${state.mathUsedHint ? `<div class="math-hint-box">💡 ${esc(q.hint_text)}</div>` : ''}

        <div class="answer-row">
          ${choices.map((val) => `<button class="ans-btn ${state.mathSolved && val === q.sum ? 'correct' : ''}" data-ans="${val}" type="button">${val}</button>`).join('')}
        </div>
      </div>
    </div>
  `;

  bindPlayBack();
  state.lastAudioKey = q.is_challenge ? 'ui_challenge_intro' : 'guide_math';
  $('#mathHintBtn').onclick = () => { unlockAudio(); state.mathUsedHint = true; renderMath(); };
  $('#mathNextBtn').onclick = () => { unlockAudio(); switchMath((state.sessionIdx + 1) % list.length); };

  const moveOneIntoFrame = () => {
    if (q.a + state.mathInFrame >= 10 || state.mathInFrame >= q.b) return;
    unlockAudio();
    state.mathInFrame += 1;
    playXylophone(state.mathInFrame - 1);
    if (q.a + state.mathInFrame === 10) {
      const boxRect = $('#tenFrameBox').getBoundingClientRect();
      burstFX(boxRect.left + boxRect.width / 2, boxRect.top + boxRect.height / 2, 32);
      playVictoryChord();
      playAudio('ui_math_ten');
      setMascot('happy', `满十啦！外面还剩 ${q.b - state.mathInFrame} 颗`, 'ui_math_ten');
    }
    renderMath();
  };

  const frameBox = $('#tenFrameBox');
  frameBox.onclick = () => moveOneIntoFrame();

  document.querySelectorAll('.math-token').forEach((tok) => {
    let startX = 0; let startY = 0; let dragging = false;
    tok.addEventListener('pointerdown', (e) => {
      startX = e.clientX; startY = e.clientY; dragging = true;
      tok.setPointerCapture?.(e.pointerId);
    });
    tok.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      tok.style.transform = `translate(${e.clientX - startX}px, ${e.clientY - startY}px) scale(1.12)`;
    });
    tok.addEventListener('pointerup', (e) => {
      if (!dragging) return;
      dragging = false; tok.style.transform = '';
      const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
      const r = frameBox.getBoundingClientRect();
      const insideFrame = e.clientX >= r.left - 36 && e.clientX <= r.right + 36 && e.clientY >= r.top - 36 && e.clientY <= r.bottom + 36;
      if (dist < 20 || insideFrame) moveOneIntoFrame();
    });
  });

  document.querySelectorAll('.ans-btn').forEach((btn) => {
    btn.onclick = () => {
      if (state.mathSolved) return;
      unlockAudio();
      const chosen = Number(btn.dataset.ans);
      const ok = chosen === q.sum;
      const rect = btn.getBoundingClientRect();
      if (ok) {
        state.mathSolved = true;
        state.streak += 1;
        addStar(Boolean(q.is_challenge), rect.left + rect.width / 2, rect.top + rect.height / 2);
        playVictoryChord();
        playAudio('ui_math_ok');
        setMascot('happy', q.is_challenge ? `彩蛋成功！${q.english_bonus || ''}` : `凑十成功！${q.a} + ${q.b} = ${q.sum}`, 'ui_math_ok');
        const currIdx = state.sessionIdx;
        const wasInd = !state.mathUsedHint;
        reportAttempt({
          module: 'math',
          item_key: q.key,
          item_label: `${q.a}+${q.b}`,
          is_correct: true,
          independence: wasInd ? 'independent' : 'hinted',
          is_challenge: Boolean(q.is_challenge),
          mistakes_count: 0,
          response_ms: Date.now() - state.mathStartMs,
        });
        markSessionItemDone(currIdx, wasInd);
        renderMath();
        if (!state.sessionFinished && currIdx + 1 < list.length) {
          setTimeout(() => {
            if (state.view === 'play' && state.activeModule === 'math' && state.sessionIdx === currIdx) {
              switchMath(currIdx + 1);
            }
          }, 1350);
        }
      } else {
        state.streak = 0;
        btn.classList.add('gentle');
        setMascot('encourage', q.is_challenge ? '彩蛋不扣分！先凑满十看看' : '再数数十格盒还空几格哦', 'ui_math_retry');
        playAudio('ui_math_retry');
        reportAttempt({
          module: 'math',
          item_key: q.key,
          item_label: `${q.a}+${q.b}`,
          is_correct: false,
          independence: 'hinted',
          is_challenge: Boolean(q.is_challenge),
          mistakes_count: 1,
          response_ms: Date.now() - state.mathStartMs,
        });
      }
    };
  });

  if (!isFull) triggerGhostHand('math');
}

function switchMath(idx) {
  state.sessionIdx = idx;
  state.mathInFrame = 0;
  state.mathUsedHint = false;
  state.mathSolved = false;
  state.mathStartMs = Date.now();
  const list = state.sessionItems.length ? state.sessionItems : (state.data.modules.math || []);
  const q = list[idx];
  if (q?.is_challenge) playAudio('ui_challenge_intro');
  renderMath();
}

/* ==================== 数学岛 · 破十法（20 以内退位减法） ==================== */
function buildBreak10Choices(q) {
  const choices = new Set([q.diff]);
  for (const off of [-2, -1, 1, 2, 3]) {
    if (choices.size >= 4) break;
    const val = q.diff + off;
    if (val >= 1 && val <= 12) choices.add(val);
  }
  return Array.from(choices).sort((a, b) => a - b);
}

function renderBreak10() {
  const list = state.sessionItems.length ? state.sessionItems : (state.data.modules.break10 || []);
  const q = list[state.sessionIdx % list.length];
  if (!q) return;

  const removed = Math.min(q.b, state.break10Removed || 0);
  const doneBreak = removed >= q.b;
  const leftInTen = 10 - removed;
  const choices = buildBreak10Choices(q);

  $('#stage').innerHTML = `
    <div class="game-panel">
      ${playMergedBarHTML(`
        <button class="big-btn warn compact-btn" id="b10HintBtn" type="button">💡 ${L('提示', 'Hint')}</button>
        <button class="big-btn compact-btn" id="b10QuickBtn" type="button" ${doneBreak ? 'disabled' : ''}>✂️ 破十：10 拿走 ${q.b}</button>
        <button class="big-btn primary compact-btn" id="b10NextBtn" type="button">${L('下一题 →', 'Next →')}</button>
      `)}

      <div class="math-layout">
        <div class="math-eq-bar">
          <span class="eq-pill">${q.a} - ${q.b}</span>
          <span>=</span>
          <span class="eq-pill ${doneBreak ? 'glow' : ''}">${state.break10Solved ? q.diff : (doneBreak ? `${q.rem_ten} + ${q.ones}` : '?')}</span>
        </div>

        <div class="split-scaffold">
          <div class="split-tree">
            <span class="split-top">拆开 ${q.a}</span>
            <div class="split-branches">
              <span class="split-box ${doneBreak ? 'filled' : ''}">10</span>
              <span>+</span>
              <span class="split-box filled">${q.ones}</span>
            </div>
          </div>
          <div class="split-formula">
            10 - ${q.b} = <b>${doneBreak ? q.rem_ten : '?'}</b> &nbsp;→&nbsp; ${doneBreak ? q.rem_ten : '?'} + ${q.ones} = <b>${state.break10Solved ? q.diff : '?'}</b>
          </div>
        </div>

        <div class="ten-arena">
          <div class="frame-box ${doneBreak ? 'full' : ''}" id="b10FrameBox">
            <div class="frame-title">${doneBreak ? `✨ 十格拿走 ${q.b}，还剩 ${q.rem_ten} 颗` : `点掉 ${q.b} 颗（已拿 ${removed}/${q.b}，剩 ${leftInTen} 颗）`}</div>
            <div class="ten-grid">
              ${Array.from({ length: 10 }, (_, i) => {
                const isTaken = i >= (10 - removed);
                return `<button class="ten-slot ${isTaken ? 'taken' : 'filled-a'}" data-b10-slot="${i}" type="button" aria-label="${isTaken ? '已拿走' : '点我拿走'}"></button>`;
              }).join('')}
            </div>
          </div>

          <div class="arena-arrow">➕</div>

          <div class="tray-box">
            <div class="frame-title">右边个位（不变：${q.ones} 颗）</div>
            <div class="tray-tokens">
              ${Array.from({ length: q.ones }, () => `<span class="math-token" style="cursor:default;">⭐</span>`).join('')}
            </div>
          </div>
        </div>

        ${state.break10UsedHint ? `<div class="math-hint-box">💡 ${esc(q.hint_text)}</div>` : ''}

        <div class="answer-row">
          ${choices.map((val) => `<button class="ans-btn ${state.break10Solved && val === q.diff ? 'correct' : ''}" data-b10-ans="${val}" type="button">${val}</button>`).join('')}
        </div>
      </div>
    </div>
  `;

  bindPlayBack();
  state.lastAudioKey = 'guide_break10';
  $('#b10HintBtn').onclick = () => { unlockAudio(); state.break10UsedHint = true; renderBreak10(); };
  $('#b10NextBtn').onclick = () => { unlockAudio(); switchBreak10((state.sessionIdx + 1) % list.length); };

  const takeOne = () => {
    if (state.break10Removed >= q.b) return;
    unlockAudio();
    state.break10Removed += 1;
    playXylophone(state.break10Removed);
    if (state.break10Removed === q.b) {
      playVictoryChord();
      playAudio('ui_break10_taken');
      setMascot('happy', `破十完成！${q.rem_ten} + ${q.ones} 等于几？`, 'ui_break10_taken');
    }
    renderBreak10();
  };

  $('#b10QuickBtn').onclick = () => {
    if (state.break10Removed >= q.b) return;
    unlockAudio();
    state.break10Removed = q.b;
    playVictoryChord();
    playAudio('ui_break10_taken');
    setMascot('happy', `拿走 ${q.b} 颗剩 ${q.rem_ten} 颗！再加右边 ${q.ones} 颗`, 'ui_break10_taken');
    renderBreak10();
  };

  document.querySelectorAll('[data-b10-slot]').forEach((slot) => {
    slot.onclick = () => takeOne();
  });

  document.querySelectorAll('[data-b10-ans]').forEach((btn) => {
    btn.onclick = () => {
      if (state.break10Solved) return;
      unlockAudio();
      const chosen = Number(btn.dataset.b10Ans);
      const ok = chosen === q.diff;
      const rect = btn.getBoundingClientRect();
      if (ok) {
        state.break10Solved = true;
        state.break10Removed = q.b;
        state.streak += 1;
        addStar(false, rect.left + rect.width / 2, rect.top + rect.height / 2);
        playVictoryChord();
        playAudio('ui_break10_ok');
        setMascot('happy', `破十成功！${q.a} - ${q.b} = ${q.diff}`, 'ui_break10_ok');
        const currIdx = state.sessionIdx;
        const wasInd = !state.break10UsedHint;
        reportAttempt({
          module: 'break10',
          item_key: q.key,
          item_label: `${q.a}-${q.b}`,
          is_correct: true,
          independence: wasInd ? 'independent' : 'hinted',
          mistakes_count: 0,
          response_ms: Date.now() - state.break10StartMs,
        });
        markSessionItemDone(currIdx, wasInd);
        renderBreak10();
        if (!state.sessionFinished && currIdx + 1 < list.length) {
          setTimeout(() => {
            if (state.view === 'play' && state.activeModule === 'break10' && state.sessionIdx === currIdx) {
              switchBreak10(currIdx + 1);
            }
          }, 1350);
        }
      } else {
        state.streak = 0;
        btn.classList.add('gentle');
        setMascot('encourage', '再数数左边剩下的和右边合起来是多少！', 'ui_break10_retry');
        playAudio('ui_break10_retry');
        reportAttempt({
          module: 'break10',
          item_key: q.key,
          item_label: `${q.a}-${q.b}`,
          is_correct: false,
          independence: 'hinted',
          mistakes_count: 1,
          response_ms: Date.now() - state.break10StartMs,
        });
      }
    };
  });
}

function switchBreak10(idx) {
  state.sessionIdx = idx;
  state.break10Removed = 0;
  state.break10UsedHint = false;
  state.break10Solved = false;
  state.break10StartMs = Date.now();
  renderBreak10();
}

/* ==================== S1 感官声音玩具箱 ==================== */
function renderRongbao() {
  const allThemes = state.data?.world_map?.islands || [];
  const boxName = getEffectiveLearner()?.name || '宝贝';
  const workMin = Math.max(1, Math.round(getEyeRestWorkSec() / 60));
  const st = state.data?.active_stage;
  const stageBadge = st ? `${st.icon || '🌱'} ${st.code} ${st.name}` : '🌱 S1 萌芽感官';

  if (Array.isArray(allThemes) && allThemes.length > 0 && !allThemes.some((t) => t.id === state.toyboxThemeId)) {
    state.toyboxThemeId = allThemes[0].id;
  }
  const activeTheme = allThemes.find((t) => t.id === state.toyboxThemeId) || null;
  const baseCards = state.data?.modules?.rongbao || [];
  const customCards = state.data?.modules?.custom || [];
  const cardByKey = new Map([
    ...baseCards.map((c) => [c.key, c]),
    ...customCards.map((c) => [c.item_key || c.key, {
      key: c.item_key || c.key,
      label: c.title || '卡片',
      svg_key: c.payload?.svg_key || 'star',
      audio_key: c.payload?.audio_key || 'guide_rongbao',
      color: c.payload?.color || '#ec4899',
    }]),
  ]);

  let cards = [];
  if (allThemes.length > 0 && activeTheme) {
    const itemKeys = (activeTheme.nodes || []).flatMap((n) => n.item_keys || []);
    cards = itemKeys.map((k) => cardByKey.get(k)).filter(Boolean);
    if (!cards.length && activeTheme.id === 's1_sounds') cards = baseCards;
  }

  const themeTabsHTML = allThemes.length >= 2
    ? `<div class="toybox-theme-tabs">${allThemes.map((t) => `
        <button class="toybox-theme-tab ${t.id === activeTheme?.id ? 'active' : ''}" data-tb-theme="${esc(t.id)}" type="button">${esc(t.icon || '🧸')} ${esc(t.title)}</button>
      `).join('')}</div>`
    : '';

  const bodyHTML = allThemes.length === 0
    ? `<div class="game-panel" style="max-width:480px;margin:16px auto;text-align:center;padding:24px;">
        <div style="font-size:44px;">🌱</div>
        <h3 style="margin:10px 0 6px;">当前没有开启的探索主题</h3>
        <p style="margin:0;color:var(--ink-soft);font-size:14px;">家长可以在家庭后台「阶段与主题」中勾选要显示的声音玩具箱主题。</p>
      </div>`
    : `<div class="rongbao-grid ${cards.length === 6 ? 'grid-3x2' : ''}">
        ${cards.map((c, idx) => (
          `<button class="rb-card" data-rb-idx="${idx}" data-rb-key="${esc(c.key)}" data-rb-audio="${esc(c.audio_key)}" style="border-color:${esc(c.color)}" type="button">
            <div class="svg-slot">${SVG_ICONS[c.svg_key] || SVG_ICONS.star}</div>
            <div class="rb-label">${esc(c.label)}</div>
          </button>`
        )).join('')}
      </div>`;

  $('#stage').innerHTML = `
    <div class="toybox-wrap">
      <div class="toybox-badge">${esc(stageBadge)} · ${esc(activeTheme ? activeTheme.title : `${boxName}的声音玩具箱`)}</div>
      ${themeTabsHTML}
      ${bodyHTML}
      <div class="toybox-stage-note">WHO/AAP 建议：1.5–3 岁由大人陪同共玩，每次约 ${workMin} 分钟（0–1.5 岁以线下亲子互动为主）</div>
    </div>
  `;

  document.querySelectorAll('[data-tb-theme]').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      playXylophone(2);
      state.toyboxThemeId = btn.dataset.tbTheme;
      renderRongbao();
    };
  });

  document.querySelectorAll('.rb-card').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      const idx = Number(btn.dataset.rbIdx || 0);
      btn.classList.remove('bounce');
      void btn.offsetWidth;
      btn.classList.add('bounce');
      const rect = btn.getBoundingClientRect();
      playXylophone(idx);
      addStar(false, rect.left + rect.width / 2, rect.top + rect.height / 2);
      playAudio(btn.dataset.rbAudio);
      setMascot('happy', `听到「${btn.querySelector('.rb-label').textContent}」啦`, btn.dataset.rbAudio);
      reportAttempt({
        module: 'rongbao',
        item_key: btn.dataset.rbKey,
        item_label: btn.querySelector('.rb-label').textContent,
        is_correct: true,
        independence: 'independent',
        mistakes_count: 0,
        response_ms: 8000,
      });
    };
  });
}

function prepareCustomRound(idx) {
  const item = state.sessionItems[idx];
  const rawOpts = Array.isArray(item?.payload?.options) ? item.payload.options : [];
  const arr = rawOpts.map((opt, i) => ({
    label: typeof opt === 'string' ? opt : (opt?.label || ''),
    origIdx: i,
  }));
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  state.sessionIdx = idx;
  state.customShuffled = arr;
  state.customAnswerOrigIdx = Number(item?.payload?.answer_index ?? 0);
  state.customSelected = -1;
  state.customWrongIndices = new Set();
  state.customSolved = false;
  state.customAnswered = false;
  state.customMistakes = 0;
  state.customStartMs = Date.now();
}

function renderCustomVisual(p) {
  const vt = p?.visual_type || '';
  if (vt === 'clock') {
    const h = Number(p.hour ?? 3);
    const m = Number(p.minute ?? 0);
    const hDeg = ((h % 12) + m / 60) * 30;
    const mDeg = m * 6;
    const nums = Array.from({ length: 12 }, (_, idx) => {
      const n = idx + 1;
      const rad = (n * 30 - 90) * (Math.PI / 180);
      const x = (68 + 46 * Math.cos(rad)).toFixed(1);
      const y = (68 + 46 * Math.sin(rad) + 4.5).toFixed(1);
      return `<text x="${x}" y="${y}" text-anchor="middle" font-size="13" font-weight="900" fill="#334155">${n}</text>`;
    }).join('');
    return `
      <div class="custom-visual clock-visual-wrap">
        <svg viewBox="0 0 136 136" class="clock-svg" aria-label="模拟钟表">
          <circle cx="68" cy="68" r="61" fill="#fff" stroke="#6366f1" stroke-width="6"/>
          <circle cx="68" cy="68" r="56" fill="#f8fafc"/>
          ${nums}
          <g transform="rotate(${hDeg.toFixed(1)} 68 68)">
            <line x1="68" y1="68" x2="68" y2="41" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/>
          </g>
          <g transform="rotate(${mDeg.toFixed(1)} 68 68)">
            <line x1="68" y1="68" x2="68" y2="31" stroke="#2563eb" stroke-width="4" stroke-linecap="round"/>
          </g>
          <circle cx="68" cy="68" r="5" fill="#1e293b"/>
        </svg>
        <div class="clock-legend"><span class="lg-h">● 红短针：时针</span><span class="lg-m">● 蓝长针：分针</span></div>
      </div>`;
  }
  if (vt === 'money') {
    const bills = Array.isArray(p.bills) ? p.bills : [];
    const items = Array.isArray(p.shop_items) ? p.shop_items : [];
    const shopHtml = items.length
      ? `<div class="shop-row">${items.map((it) => `<div class="shop-tag"><span>${esc(it.icon || '🎁')}</span><b>${esc(it.name || '')}</b><em>${esc(it.price || '')}</em></div>`).join('')}</div>`
      : '';
    const billsHtml = bills.length
      ? `<div class="bills-row">${bills.map((b) => (
          b.kind === 'coin'
            ? `<div class="rmb-coin" style="--mc:${esc(b.color || '#d97706')}">${esc(b.label || '')}</div>`
            : `<div class="rmb-bill" style="--mc:${esc(b.color || '#16a34a')}">¥ ${esc(b.label || '')}</div>`
        )).join('')}</div>`
      : '';
    return `<div class="custom-visual money-visual-wrap">${shopHtml}${billsHtml}</div>`;
  }
  if (vt === 'emoji_count') {
    const count = Math.max(0, Math.min(12, Number(p.count || 0)));
    const emoji = esc(p.emoji || '⭐');
    return `<div class="custom-visual count-grid" style="--cnt-cols:${Math.min(5, Math.max(3, count))}">
      ${Array.from({ length: count }, () => `<span class="count-ico">${emoji}</span>`).join('')}
    </div>`;
  }
  if (vt === 'compare') {
    const renderSide = (side) => {
      if (!side) return '';
      if (side.height) {
        return `<div class="cmp-card cmp-height">
          <div class="cmp-bar" style="height:${Math.max(30, Math.min(100, Number(side.height)))}px;"><span>${esc(side.emoji || '🦒')}</span></div>
          <small>${esc(side.label || '')}</small>
        </div>`;
      }
      const c = Math.max(0, Math.min(10, Number(side.count || 0)));
      return `<div class="cmp-card">
        <div class="cmp-items">${Array.from({ length: c }, () => `<span>${esc(side.emoji || '🍎')}</span>`).join('')}</div>
        <small>${esc(side.label || '')}（${c}）</small>
      </div>`;
    };
    return `<div class="custom-visual compare-wrap">${renderSide(p.left)}<span class="cmp-vs">VS</span>${renderSide(p.right)}</div>`;
  }
  if (vt === 'pattern') {
    const arr = Array.isArray(p.pattern) ? p.pattern : [];
    return `<div class="custom-visual pattern-strip">
      ${arr.map((tok) => `<span class="pat-cell">${esc(tok)}</span>`).join('')}
      <span class="pat-cell pat-q">？</span>
    </div>`;
  }
  if (vt === 'scene_emoji') {
    const arr = Array.isArray(p.scene_emojis) ? p.scene_emojis : [];
    if (!arr.length) return '';
    return `<div class="custom-visual scene-emoji-strip">${arr.map((e) => `<span>${esc(e)}</span>`).join('')}</div>`;
  }
  return '';
}

function renderCustomNode() {
  const node = getNode(state.islandId, state.nodeId);
  const item = state.sessionItems[state.sessionIdx];
  if (!item) {
    $('#stage').innerHTML = `
      <div class="game-panel" style="text-align:center;">
        ${playMergedBarHTML('')}
        <div style="padding:28px 16px;">
          <div style="font-size:48px;">🌱</div>
          <h2 style="margin:10px 0 6px;">这一关还没有配置题目哦</h2>
          <p style="color:var(--ink-soft);">大人可以在「设置 → 家庭与课程后台 → 岛屿与步骤」中添加互动卡片内容。</p>
        </div>
      </div>`;
    bindPlayBack();
    return;
  }
  const p = item.payload || {};
  const rawOpts = Array.isArray(p.options) ? p.options : [];
  if (!Array.isArray(state.customShuffled) || state.customShuffled.length !== rawOpts.length) {
    prepareCustomRound(state.sessionIdx);
  }
  if (!(state.customWrongIndices instanceof Set)) {
    state.customWrongIndices = new Set();
  }
  const options = state.customShuffled;
  const answerOrigIdx = Number(state.customAnswerOrigIdx ?? p.answer_index ?? 0);
  const solved = Boolean(state.customSolved);
  const answered = Boolean(state.customAnswered);

  $('#stage').innerHTML = `
    <div class="game-panel custom-panel">
      ${playMergedBarHTML(`
        ${p.audio_key ? '<button class="big-btn primary compact-btn" id="customAudioBtn" type="button">🔊 听题目</button>' : ''}
        <button class="big-btn compact-btn" id="customNextBtn" type="button">${L('下一题 →', 'Next →')}</button>
      `)}
      <div class="custom-card-body">
        <div class="custom-badge">${esc(p.icon || node?.icon || '🤖')} ${esc(item.title || node?.title || '互动探索')}</div>
        ${renderCustomVisual(p)}
        <h2 class="custom-prompt">${esc(p.prompt || '想一想，哪个更合适呢？')}</h2>
        ${p.hint ? `<p class="custom-hint">💡 ${esc(p.hint)}</p>` : ''}
        <div class="custom-options">
          ${options.map((opt, idx) => {
            const isCorrectOpt = opt.origIdx === answerOrigIdx;
            const cls = [
              'custom-opt-btn',
              solved && isCorrectOpt ? 'correct' : '',
              state.customWrongIndices.has(idx) ? 'wrong' : '',
            ].filter(Boolean).join(' ');
            return `<button class="${cls}" data-custom-opt="${idx}" type="button">${esc(opt.label)}</button>`;
          }).join('')}
        </div>
        ${solved
          ? `<div class="custom-explain ok">${esc(p.explain || '答对啦，真会思考！')}</div>`
          : (answered ? '<div class="custom-explain retry">没关系，再想一想，换一个试试看！</div>' : '')}
      </div>
    </div>`;
  bindPlayBack();
  const audioBtn = $('#customAudioBtn');
  if (audioBtn && p.audio_key) {
    audioBtn.onclick = () => {
      unlockAudio();
      playAudio(p.audio_key);
      trackEvent('audio_replay', { item_key: item.item_key || item.key || '' });
    };
  }
  const nextBtn = $('#customNextBtn');
  if (nextBtn) {
    nextBtn.onclick = () => {
      unlockAudio();
      if (state.sessionIdx + 1 < state.sessionItems.length) {
        prepareCustomRound(state.sessionIdx + 1);
        const nextItem = state.sessionItems[state.sessionIdx];
        if (nextItem?.payload?.audio_key) playAudio(nextItem.payload.audio_key);
        renderCustomNode();
      } else {
        showNodeCelebrate(3);
      }
    };
  }
  document.querySelectorAll('[data-custom-opt]').forEach((btn) => {
    btn.onclick = () => {
      if (state.customSolved) return;
      unlockAudio();
      const idx = Number(btn.dataset.customOpt);
      const picked = state.customShuffled[idx];
      if (!picked) return;
      state.customSelected = idx;
      state.customAnswered = true;
      const ok = picked.origIdx === answerOrigIdx;
      const rect = btn.getBoundingClientRect();
      if (ok) {
        state.customSolved = true;
        playVictoryChord();
        addStar(false, rect.left + rect.width / 2, rect.top + rect.height / 2);
        setMascot('happy', '太棒啦！');
        reportAttempt({
          module: node?.module || 'custom',
          item_key: item.item_key || item.key || node?.id || 'custom_1',
          item_label: item.title || node?.title || '互动探索',
          is_correct: true,
          independence: state.customMistakes > 0 ? 'hinted' : 'independent',
          mistakes_count: state.customMistakes,
          response_ms: Date.now() - (state.customStartMs || Date.now()),
        });
        trackEvent('step_action', {
          item_key: item.item_key || item.key,
          payload: { ok: true, display_idx: idx, orig_idx: picked.origIdx, label: picked.label },
        });
        markSessionItemDone(state.sessionIdx, state.customMistakes === 0);
      } else {
        if (state.customWrongIndices.has(idx)) return;
        state.customMistakes += 1;
        state.customWrongIndices.add(idx);
        playXylophone(1);
        setMascot('encourage', '再想一想哦！');
        reportAttempt({
          module: node?.module || 'custom',
          item_key: item.item_key || item.key || node?.id || 'custom_1',
          item_label: item.title || node?.title || '互动探索',
          is_correct: false,
          independence: 'hinted',
          mistakes_count: 1,
          response_ms: Date.now() - (state.customStartMs || Date.now()),
        });
        trackEvent('mistake', {
          item_key: item.item_key || item.key,
          payload: { display_idx: idx, orig_idx: picked.origIdx, answer_orig_idx: answerOrigIdx, label: picked.label },
        });
      }
      renderCustomNode();
    };
  });
}

function renderActiveStage() {
  if (!state.data) return;
  if (isToyboxLearner()) {
    renderRongbao();
    return;
  }
  if (state.view === 'world') renderWorldMap();
  else if (state.view === 'island') renderIslandMap(state.islandId);
  else if (state.view === 'play') {
    if (state.activeModule === 'hanzi') renderHanzi();
    else if (state.activeModule === 'pinyin') renderPinyin();
    else if (state.activeModule === 'math') renderMath();
    else if (state.activeModule === 'break10') renderBreak10();
    else if (state.activeModule === 'direction') renderDirection();
    else if (state.activeModule === 'english') renderEnglish();
    else if (state.activeModule === 'game') renderMiniGame();
    else if (state.activeModule === 'custom' || state.activeModule === 'ai') renderCustomNode();
  }
}

/* ==================== 数学岛 · 方向与位置两步可视化引擎 ==================== */
const DIR_OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left', front: 'back', back: 'front' };
const DIR_LABELS = { up: '上', down: '下', left: '左', right: '右', front: '前', back: '后', '1F': '1F', '2F': '2F', '3F': '3F' };
const DIR_VECTORS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

function resetDirectionRound(idx) {
  state.sessionIdx = idx;
  state.dirStep = 1;
  state.dirMistakes = 0;
  state.dirWrongAnchorSubject = false;
  state.dirReversed = false;
  state.dirFirstWrongDir = '';
  state.dirSolved = false;
  state.dirArrow = null;
  state.dirEdgeBadge = null;
  state.dirPlaced = null;
  state.dirWrongFlashId = '';
  state.dirStartMs = Date.now();
  state.dirTipText = '第 1 步：先点『的』前面的中心点！';
  state.dirTipTone = '';
}

function getDirectionCellVector(scene, anchor, dirKey) {
  if (scene.layout === 'queue') {
    const sign = scene.facing === 'left' ? -1 : 1;
    if (dirKey === 'front') return [sign, 0];
    if (dirKey === 'back') return [-sign, 0];
  }
  if (scene.layout === 'building') {
    const fRow = { '3F': 0, '2F': 1, '1F': 2 }[dirKey];
    if (fRow !== undefined) return [0, fRow - anchor.row];
  }
  return DIR_VECTORS[dirKey] || [0, 0];
}

function drawDirectionArrowSvg(sceneBox, scene, arrowSpec) {
  const svg = sceneBox.querySelector('.dir-arrow-svg');
  if (!svg || !arrowSpec) { if (svg) svg.innerHTML = ''; return; }
  const boxRect = sceneBox.getBoundingClientRect();
  const fromEl = sceneBox.querySelector(`[data-dc-col="${arrowSpec.fromCol}"][data-dc-row="${arrowSpec.fromRow}"]`);
  if (!fromEl || !boxRect.width || !boxRect.height) return;
  const fR = fromEl.getBoundingClientRect();
  const x1 = fR.left - boxRect.left + fR.width / 2;
  const y1 = fR.top - boxRect.top + fR.height / 2;
  let x2 = x1;
  let y2 = y1;
  const toEl = arrowSpec.toCol !== undefined && arrowSpec.toRow !== undefined
    ? sceneBox.querySelector(`[data-dc-col="${arrowSpec.toCol}"][data-dc-row="${arrowSpec.toRow}"]`)
    : null;
  if (toEl) {
    const tR = toEl.getBoundingClientRect();
    x2 = tR.left - boxRect.left + tR.width / 2;
    y2 = tR.top - boxRect.top + tR.height / 2;
  } else if (arrowSpec.dx || arrowSpec.dy) {
    x2 = Math.max(12, Math.min(boxRect.width - 12, x1 + arrowSpec.dx * 76));
    y2 = Math.max(12, Math.min(boxRect.height - 12, y1 + arrowSpec.dy * 76));
  }
  const color = arrowSpec.color === 'ok' ? '#16a34a' : '#ef4444';
  const dash = arrowSpec.dashed ? 'stroke-dasharray="8 6"' : '';
  const mkId = arrowSpec.color === 'ok' ? 'dirMkOk' : 'dirMkBad';
  svg.setAttribute('viewBox', `0 0 ${boxRect.width} ${boxRect.height}`);
  svg.innerHTML = `
    <defs>
      <marker id="${mkId}" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto">
        <polygon points="0 0, 8 3.5, 0 7" fill="${color}"/>
      </marker>
    </defs>
    <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
      stroke="${color}" stroke-width="5.5" stroke-linecap="round" ${dash} marker-end="url(#${mkId})"/>
  `;
}

function renderDirection() {
  const item = state.sessionItems[state.sessionIdx];
  if (!item) return;
  const scenes = state.data?.direction_scenes || {};
  const scene = scenes[item.scene] || scenes.shelf;
  if (!scene) return;
  const parts = item.prompt_parts || {};
  const anchorItem = (scene.items || []).find((it) => it.id === item.anchor_id) || null;
  const subjectItem = (scene.items || []).find((it) => it.id === item.subject_id) || null;
  const itemMap = new Map((scene.items || []).map((it) => [`${it.col},${it.row}`, it]));

  const cols = Number(scene.cols || 3);
  const rows = Number(scene.rows || 3);
  const gridCls = scene.layout === 'queue' ? 'grid-queue' : (scene.layout === 'building' ? 'grid-building' : 'grid-3x3');

  let cellsHTML = '';
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const cell = itemMap.get(`${c},${r}`);
      const isPlacedHere = state.dirPlaced && state.dirPlaced.col === c && state.dirPlaced.row === r;
      const isAnchorLocked = state.dirStep >= 2 && cell && cell.id === item.anchor_id;
      const isSubjOk = state.dirSolved && (
        (item.mode === 'anchor_only' && cell && cell.id === item.anchor_id)
        || (item.mode === 'place_grid' && isPlacedHere)
        || (cell && cell.id === item.subject_id && item.mode !== 'anchor_only')
      );
      const isWrong = cell && state.dirWrongFlashId === cell.id;
      const cls = [
        'dir-cell',
        !cell && !isPlacedHere ? 'empty' : '',
        !cell && item.mode === 'place_grid' && state.dirStep === 2 && !state.dirSolved ? 'place-ready' : '',
        isAnchorLocked ? 'is-anchor-locked' : '',
        isSubjOk ? 'is-subject-ok' : '',
        isWrong ? 'is-wrong-flash' : '',
      ].filter(Boolean).join(' ');

      const icon = isPlacedHere ? item.place_icon : (cell ? cell.icon : (item.mode === 'place_grid' && state.dirStep === 2 ? '＋' : ''));
      const label = isPlacedHere ? item.place_label : (cell ? cell.label : '');
      const floorTag = cell?.floor ? `<span class="dc-floor">${esc(cell.floor)}</span>` : '';
      cellsHTML += `
        <button class="${cls}" type="button" data-dc-col="${c}" data-dc-row="${r}" data-dc-id="${esc(cell?.id || '')}">
          ${floorTag}
          <span class="dc-ico">${esc(icon)}</span>
          ${label ? `<span class="dc-lbl">${esc(label)}</span>` : ''}
        </button>`;
    }
  }

  const opts = item.options || [];
  let controlsHTML = '';
  if (item.mode === 'anchor_only') {
    controlsHTML = `<div style="font-size:13.5px;color:var(--ink-soft);text-align:center;">点左边画面里<br>『的』前面的中心点就好！</div>`;
  } else if (item.mode === 'place_grid') {
    controlsHTML = `<div style="font-size:14px;color:var(--ink-soft);text-align:center;">
      ${state.dirStep === 1 ? '先点左边画面里的 <b>' + esc(parts.anchor || '') + '</b>' : `再点 <b>${esc(parts.anchor || '')}</b> 的 <b>${esc(parts.blank || '')}</b> 空格放上 ${esc(item.place_icon || '')}`}
    </div>`;
  } else if (opts.length === 4) {
    const dis = state.dirStep < 2 || state.dirSolved ? 'disabled' : '';
    controlsHTML = `
      <div class="dir-dpad">
        <button class="dir-opt-btn ${state.dirSolved && item.answer === 'up' ? 'ok' : ''}" data-dir="up" type="button" ${dis}>上</button>
        <button class="dir-opt-btn ${state.dirSolved && item.answer === 'left' ? 'ok' : ''}" data-dir="left" type="button" ${dis}>左</button>
        <div class="dir-dpad-center">${state.dirStep >= 2 ? '🎯' : '🔒'}</div>
        <button class="dir-opt-btn ${state.dirSolved && item.answer === 'right' ? 'ok' : ''}" data-dir="right" type="button" ${dis}>右</button>
        <button class="dir-opt-btn ${state.dirSolved && item.answer === 'down' ? 'ok' : ''}" data-dir="down" type="button" ${dis}>下</button>
      </div>`;
  } else {
    const dis = state.dirStep < 2 || state.dirSolved ? 'disabled' : '';
    controlsHTML = `
      <div class="dir-btn-row">
        ${opts.map((o) => `<button class="dir-opt-btn ${state.dirSolved && item.answer === o ? 'ok' : ''}" data-dir="${esc(o)}" type="button" ${dis}>${esc(DIR_LABELS[o] || o)}</button>`).join('')}
      </div>`;
  }

  const rightBtns = `
    <button class="btn-icon-soft" id="dirSpeakBtn" type="button">🔊 听题目</button>
    <button class="btn-icon-soft" id="dirNextBtn" type="button">${L('下一题 →', 'Next →')}</button>
  `;

  $('#stage').innerHTML = `
    <div class="game-panel dir-panel">
      ${playMergedBarHTML(rightBtns)}
      <div class="dir-prompt-bar">
        ${parts.order === 'anchor_first'
          ? `<span class="dir-tok-anchor ${state.dirStep === 1 ? 'step1-pulse' : ''}">${esc(parts.anchor || '')}</span>
             <span class="dir-tok-de">${esc(parts.de || '的')}</span>
             <span class="dir-tok-blank">${esc(parts.blank || '？面')}</span>
             <span>${esc(parts.verb || '是')}</span>
             <span class="dir-tok-subj">${esc(parts.subject || '')}</span>`
          : `<span class="dir-tok-subj">${esc(parts.subject || '')}</span>
             <span>${esc(parts.verb || '在')}</span>
             <span class="dir-tok-anchor ${state.dirStep === 1 ? 'step1-pulse' : ''}">${esc(parts.anchor || '')}</span>
             <span class="dir-tok-de">${esc(parts.de || '的')}</span>
             <span class="dir-tok-blank">${esc(parts.blank || '？面')}</span>`}
      </div>
      <div class="dir-layout ${item.mode === 'anchor_only' ? 'solo' : ''}">
        <div class="dir-scene-shell">
          ${scene.facing_label ? `<div class="dir-facing-banner">${esc(scene.facing_label)}</div>` : ''}
          <div class="dir-stage-box" id="dirStageBox">
            <div class="dir-grid ${gridCls}">${cellsHTML}</div>
            <svg class="dir-arrow-svg" aria-hidden="true"></svg>
            ${state.dirEdgeBadge ? `<div class="dir-edge-badge" style="${esc(state.dirEdgeBadge.style)}">${esc(state.dirEdgeBadge.text)}</div>` : ''}
          </div>
        </div>
        ${item.mode === 'anchor_only' ? '' : `
          <div class="dir-side-panel">
            <div class="dir-step-tip ${esc(state.dirTipTone)}">${esc(state.dirTipText)}</div>
            ${controlsHTML}
          </div>
        `}
      </div>
      ${item.mode === 'anchor_only' ? `<div class="dir-step-tip ${esc(state.dirTipTone)}" style="max-width:460px;margin:0 auto;">${esc(state.dirTipText)}</div>` : ''}
    </div>
  `;

  bindPlayBack();
  const stageBox = $('#dirStageBox');
  if (stageBox && state.dirArrow) {
    requestAnimationFrame(() => drawDirectionArrowSvg(stageBox, scene, state.dirArrow));
  }

  $('#dirSpeakBtn').onclick = () => { unlockAudio(); state.lastAudioKey = item.audio_key || 'guide_direction'; playAudio(state.lastAudioKey); };
  $('#dirNextBtn').onclick = () => {
    unlockAudio();
    const nextIdx = (state.sessionIdx + 1) % state.sessionItems.length;
    resetDirectionRound(nextIdx);
    const nextItem = state.sessionItems[nextIdx];
    setMascot('guide', '先点『的』前面的中心点！', nextItem?.audio_key || 'guide_direction');
    playAudio(nextItem?.audio_key || 'guide_direction');
    renderDirection();
  };

  const completeDirection = async (arrowSpec) => {
    state.dirSolved = true;
    state.dirArrow = arrowSpec;
    state.dirEdgeBadge = null;
    state.dirTipText = item.explain || '答对啦！';
    state.dirTipTone = 'ok';
    const ind = state.dirMistakes === 0 ? 'independent' : (state.dirMistakes === 1 ? 'hinted' : 'guided');
    playXylophone(5);
    addStar(false, window.innerWidth * 0.5, window.innerHeight * 0.42);
    setMascot('happy', item.explain || '找得真准！', item.audio_key || 'ui_great');
    playAudio('ui_great');
    state.streak += 1;
    renderDirection();
    await reportAttempt({
      module: 'direction',
      item_key: item.key,
      item_label: item.title,
      is_correct: true,
      independence: ind,
      mistakes_count: state.dirMistakes,
      response_ms: Date.now() - state.dirStartMs,
      detail: {
        mode: item.mode,
        anchor_id: item.anchor_id,
        subject_id: item.subject_id,
        wrong_anchor_clicked_subject: state.dirWrongAnchorSubject,
        reversed_direction: state.dirReversed,
        first_wrong_dir: state.dirFirstWrongDir,
      },
    });
    markSessionItemDone(state.sessionIdx, ind === 'independent');
    renderDirection();
    if (state.sessionDone.size < state.sessionItems.length) {
      scheduleGameTimer(() => {
        if (state.view === 'play' && state.activeModule === 'direction' && state.dirSolved) {
          const nextIdx = state.sessionIdx + 1;
          if (nextIdx < state.sessionItems.length) {
            resetDirectionRound(nextIdx);
            const ni = state.sessionItems[nextIdx];
            setMascot('guide', '先点『的』前面的中心点！', ni?.audio_key || 'guide_direction');
            playAudio(ni?.audio_key || 'guide_direction');
            renderDirection();
          }
        }
      }, 1500);
    }
  };

  stageBox?.querySelectorAll('.dir-cell').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      if (state.dirSolved) return;
      const col = Number(btn.dataset.dcCol);
      const row = Number(btn.dataset.dcRow);
      const cid = btn.dataset.dcId;

      if (state.dirStep === 1) {
        if (cid === item.anchor_id) {
          playXylophone(2);
          if (item.mode === 'anchor_only') {
            completeDirection({ fromCol: col, fromRow: row, toCol: col, toRow: row, color: 'ok', dashed: false });
          } else {
            state.dirStep = 2;
            state.dirWrongFlashId = '';
            state.dirTipText = `中心点已锁定！第 2 步：顺着「${parts.anchor}」找方向吧`;
            state.dirTipTone = '';
            setMascot('guide', '中心点找对啦，再找方向吧！', item.audio_key || 'guide_direction');
            renderDirection();
          }
        } else {
          state.dirMistakes += 1;
          state.dirWrongFlashId = cid || 'empty';
          if (cid === item.subject_id && item.subject_id !== item.anchor_id) {
            state.dirWrongAnchorSubject = true;
            state.dirTipText = '那是我们要找的宝贝，先点『的』前面的中心点哦！';
            trackEvent('direction_mistake', {
              island_id: state.islandId, node_id: state.nodeId, module: 'direction', item_key: item.key,
              payload: { reason: 'wrong_anchor_clicked_subject', clicked: cid, anchor_id: item.anchor_id },
            });
          } else {
            state.dirTipText = `再看看橙色『的』前面写的是谁？先点「${parts.anchor}」`;
          }
          state.dirTipTone = 'warn';
          setMascot('encourage', state.dirTipText, item.audio_key || 'guide_direction');
          reportAttempt({
            module: 'direction',
            item_key: item.key,
            item_label: item.title,
            is_correct: false,
            independence: 'hinted',
            mistakes_count: 1,
            response_ms: Date.now() - state.dirStartMs,
          });
          renderDirection();
        }
        return;
      }

      // Step 2 for place_grid
      if (item.mode === 'place_grid' && anchorItem) {
        if (col === item.target_col && row === item.target_row) {
          state.dirPlaced = { col, row };
          completeDirection({ fromCol: anchorItem.col, fromRow: anchorItem.row, toCol: col, toRow: row, color: 'ok', dashed: false });
        } else {
          state.dirMistakes += 1;
          const dx = col - anchorItem.col;
          const dy = row - anchorItem.row;
          if ((item.answer === 'up' && dy > 0) || (item.answer === 'down' && dy < 0) || (item.answer === 'left' && dx > 0) || (item.answer === 'right' && dx < 0)) {
            state.dirReversed = true;
          }
          state.dirArrow = { fromCol: anchorItem.col, fromRow: anchorItem.row, toCol: col, toRow: row, color: 'bad', dashed: true };
          state.dirTipText = `这里是别的方向哦，再找找「${parts.anchor}」的「${parts.blank}」空格`;
          state.dirTipTone = 'warn';
          reportAttempt({
            module: 'direction',
            item_key: item.key,
            item_label: item.title,
            is_correct: false,
            independence: 'hinted',
            mistakes_count: 1,
            response_ms: Date.now() - state.dirStartMs,
          });
          trackEvent('direction_mistake', {
            island_id: state.islandId, node_id: state.nodeId, module: 'direction', item_key: item.key,
            payload: { reason: 'wrong_place_cell', col, row, target_col: item.target_col, target_row: item.target_row },
          });
          renderDirection();
        }
      }
    };
  });

  document.querySelectorAll('.dir-opt-btn').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      if (state.dirStep < 2 || state.dirSolved || !anchorItem) return;
      const chosen = btn.dataset.dir;
      if (chosen === item.answer) {
        const tgt = subjectItem || anchorItem;
        completeDirection({ fromCol: anchorItem.col, fromRow: anchorItem.row, toCol: tgt.col, toRow: tgt.row, color: 'ok', dashed: false });
      } else {
        state.dirMistakes += 1;
        if (!state.dirFirstWrongDir) state.dirFirstWrongDir = chosen;
        if (DIR_OPPOSITE[item.answer] === chosen) state.dirReversed = true;
        const [dx, dy] = getDirectionCellVector(scene, anchorItem, chosen);
        const targetCol = anchorItem.col + dx;
        const targetRow = anchorItem.row + dy;
        const hitItem = (scene.items || []).find((it) => it.col === targetCol && it.row === targetRow);
        const wrongTargetName = (item.wrong_map || {})[chosen] || hitItem?.label || '外面空啦';
        state.dirArrow = hitItem
          ? { fromCol: anchorItem.col, fromRow: anchorItem.row, toCol: hitItem.col, toRow: hitItem.row, color: 'bad', dashed: true }
          : { fromCol: anchorItem.col, fromRow: anchorItem.row, dx, dy, color: 'bad', dashed: true };
        state.dirEdgeBadge = !hitItem ? {
          text: '外面空啦',
          style: dx < 0 ? 'left:8px;top:24%;' : (dx > 0 ? 'right:8px;top:24%;' : (dy < 0 ? 'top:8px;left:56%;' : 'bottom:8px;left:56%;')),
        } : null;
        state.dirTipText = `站在「${parts.anchor}」往「${DIR_LABELS[chosen] || chosen}」看是「${wrongTargetName}」哦，再找找「${parts.subject}」在哪边？`;
        state.dirTipTone = 'warn';
        btn.classList.add('wrong');
        setTimeout(() => btn.classList.remove('wrong'), 420);
        reportAttempt({
          module: 'direction',
          item_key: item.key,
          item_label: item.title,
          is_correct: false,
          independence: 'hinted',
          mistakes_count: 1,
          response_ms: Date.now() - state.dirStartMs,
        });
        trackEvent('direction_mistake', {
          island_id: state.islandId, node_id: state.nodeId, module: 'direction', item_key: item.key,
          payload: { reason: 'wrong_dir', chosen, answer: item.answer, reversed: DIR_OPPOSITE[item.answer] === chosen },
        });
        setMascot('encourage', state.dirTipText, item.audio_key || 'guide_direction');
        renderDirection();
      }
    };
  });
}

/* ==================== 解锁小任务弹窗 & 游戏岛 4 款互动小游戏 ==================== */
function openUnlockModal(node) {
  state.unlockTarget = node.requires || null;
  $('#unlockIcon').textContent = '🔒';
  $('#unlockTitle').textContent = `「${node.title}」还没解锁哦`;
  $('#unlockDesc').textContent = node.lock_reason || '先去点亮对应的知识点小星星吧！';
  setMascot('guide', node.lock_reason || '先去点亮对应的知识点！', 'guide_game_locked');
  playAudio('guide_game_locked');
  $('#unlockModalScrim').classList.remove('hidden');
}

/* ==================== 通用闯关计分引擎 ==================== */
function shuffleArr(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function buildBubbleChoices(pool, target) {
  const others = shuffleArr(pool.filter((x) => x.key !== target.key)).slice(0, 3);
  return shuffleArr([target, ...others]);
}

function buildRocketChoices(need) {
  const distractors = shuffleArr([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n !== need)).slice(0, 3);
  return shuffleArr([need, ...distractors]);
}

function gameRoundStart(gs) {
  gs.roundMistakes = 0;
  gs.roundHinted = false;
  gs.roundStartMs = Date.now();
  gs.locked = false;
}

function gameRoundWrong(gs, node, key, detail = {}) {
  gs.roundMistakes += 1;
  gs.totalMistakes += 1;
  state.streak = 0;
  reportAttempt({
    module: 'game',
    item_key: `${node.id}:${key}`,
    item_label: `${node.title}·${key}`,
    is_correct: false,
    independence: gs.roundHinted ? 'guided' : 'hinted',
    mistakes_count: 1,
    response_ms: Date.now() - gs.roundStartMs,
  });
  trackEvent('mistake', {
    module: 'game',
    item_key: `${node.id}:${key}`,
    payload: { round: gs.round, ...detail },
  });
  if (gs.roundMistakes >= 2 && !gs.roundHinted) {
    gs.roundHinted = true;
    playAudio('game_hint');
    return true;
  }
  return false;
}

function gameRoundRight(gs, node, key, label, fxRect) {
  const firstTry = gs.roundMistakes === 0;
  gs.results.push({
    key,
    label,
    firstTry,
    mistakes: gs.roundMistakes,
    hinted: gs.roundHinted,
  });
  state.sessionDone.add(gs.round);
  if (firstTry) {
    state.streak += 1;
    const fxX = fxRect ? fxRect.left + fxRect.width / 2 : undefined;
    const fxY = fxRect ? fxRect.top + fxRect.height / 2 : undefined;
    addStar(false, fxX, fxY);
  }
  if (node.id === 'gm_n4' && key && !isSimulatingChild()) {
    const prev = state.gameHanziStats[key] || { attempts: 0, ok: 0, ind_ok: 0, mistakes: 0 };
    state.gameHanziStats[key] = {
      attempts: prev.attempts + 1,
      ok: prev.ok + (firstTry ? 1 : 0),
      ind_ok: prev.ind_ok + (firstTry ? 1 : 0),
      mistakes: prev.mistakes + gs.roundMistakes,
    };
  }
  reportAttempt({
    module: 'game',
    item_key: `${node.id}:${key}`,
    item_label: `${node.title}·${label}`,
    is_correct: firstTry,
    independence: firstTry ? 'independent' : (gs.roundHinted ? 'guided' : 'hinted'),
    mistakes_count: gs.roundMistakes,
    response_ms: Date.now() - gs.roundStartMs,
  });
}

function getRawGameHanziAll() {
  const raw = state.data?.modules?.game_hanzi;
  if (Array.isArray(raw) && raw.length) return raw;
  const lookup = buildItemLookup('hanzi');
  return [
    { char: '火', term: 'g1s1', term_label: '一上', word: '火山', clue_word: '□山', emoji: '🔥', svg: 'hz_fire' },
    { char: '水', term: 'g1s1', term_label: '一上', word: '喝水', clue_word: '喝□', emoji: '💧', svg: 'hz_water' },
    { char: '山', term: 'g1s1', term_label: '一上', word: '高山', clue_word: '高□', emoji: '⛰️', svg: 'mountain' },
    { char: '云', term: 'g1s1', term_label: '一上', word: '白云', clue_word: '白□', emoji: '☁️', svg: 'hz_cloud' },
  ].map((m) => {
    const hz = lookup.get(m.char);
    return {
      ...m,
      pinyin: hz?.pinyin || '',
      read_audio_key: hz?.read_audio_key || hz?.audio_key || '',
      read_tts_text: hz?.read_tts_text || `${m.word}的${m.char}，${m.char}！`,
    };
  });
}

function getUnlockedGameHanzi(scope = 'all') {
  const all = getRawGameHanziAll();
  const learnedSet = state.learnedHanziChars || new Set();
  const learned = all.filter((it) => learnedSet.has(it.char));
  const previewFullPool = isGuardianLearner() && learned.length < 4;

  let basePool = [];
  let paddedFromStarter = false;
  if (previewFullPool) {
    basePool = all;
  } else if (learned.length >= 4) {
    basePool = learned;
  } else {
    basePool = [...learned];
    const seen = new Set(basePool.map((it) => it.char));
    for (const ch of ['火', '水', '山', '云']) {
      if (basePool.length >= 4) break;
      if (seen.has(ch)) continue;
      const found = all.find((it) => it.char === ch);
      if (found) {
        basePool.push(found);
        seen.add(ch);
      }
    }
    paddedFromStarter = basePool.length > learned.length;
  }

  const s1List = basePool.filter((it) => it.term === 'g1s1');
  const s2List = basePool.filter((it) => it.term === 'g1s2');
  let pool = basePool;
  let effectiveScope = 'all';
  if (scope === 'g1s1' && s1List.length >= 4) {
    pool = s1List;
    effectiveScope = 'g1s1';
  } else if (scope === 'g1s2' && s2List.length >= 4) {
    pool = s2List;
    effectiveScope = 'g1s2';
  }

  return {
    pool,
    basePool,
    allTotal: all.length,
    unlockedTotal: learned.length,
    s1Unlocked: s1List.length,
    s2Unlocked: s2List.length,
    effectiveScope,
    paddedFromStarter,
    previewFullPool,
  };
}

function getGameHanziPool(scope = 'all') {
  return getUnlockedGameHanzi(scope).pool;
}

function getGameHanziMasteredCount(pool) {
  let count = 0;
  for (const it of pool) {
    if ((state.gameHanziStats?.[it.char]?.ok || 0) > 0) count += 1;
  }
  return count;
}

function pickHanziGameBatch(scope = 'all', lastChars = []) {
  const pool = getGameHanziPool(scope);
  if (pool.length <= 4) return shuffleArr(pool.slice(0, 4));
  const lastSet = new Set(lastChars);
  const weak = [];
  const fresh = [];
  const mastered = [];
  for (const it of pool) {
    const st = state.gameHanziStats?.[it.char];
    if (st && st.attempts > 0 && (st.ind_ok === 0 || st.mistakes > st.ok)) weak.push(it);
    else if (!st || st.attempts === 0) fresh.push(it);
    else mastered.push(it);
  }
  const splitLast = (arr) => {
    const shuf = shuffleArr(arr);
    const keep = [];
    const defer = [];
    for (const x of shuf) {
      if (lastSet.has(x.char)) defer.push(x);
      else keep.push(x);
    }
    return [...keep, ...defer];
  };
  const wList = splitLast(weak);
  const fList = splitLast(fresh);
  const mList = splitLast(mastered);

  const ordered = [
    ...wList.slice(0, 2),
    ...fList,
    ...mList,
    ...wList.slice(2),
  ];

  const trySelect = (checkCrossChar, checkPinyin) => {
    const picked = [];
    const seenChars = new Set();
    const seenPinyin = new Set();
    const seenClues = new Set();
    for (const cand of ordered) {
      if (picked.length >= 4) break;
      if (seenChars.has(cand.char)) continue;
      if (checkPinyin && cand.pinyin && seenPinyin.has(cand.pinyin)) continue;
      if (cand.clue_word && seenClues.has(cand.clue_word)) continue;
      if (checkCrossChar) {
        const clash = picked.some((p) => (
          (cand.clue_word && cand.clue_word.includes(p.char))
          || (p.clue_word && p.clue_word.includes(cand.char))
        ));
        if (clash) continue;
      }
      picked.push(cand);
      seenChars.add(cand.char);
      if (cand.pinyin) seenPinyin.add(cand.pinyin);
      if (cand.clue_word) seenClues.add(cand.clue_word);
    }
    return picked;
  };

  let batch = trySelect(true, true);
  if (batch.length < 4) batch = trySelect(false, true);
  if (batch.length < 4) batch = trySelect(false, false);
  return batch.slice(0, 4);
}

function renderClueWordHTML(item, isMatched) {
  const word = String(item.word || item.char || '');
  const ch = String(item.char || '');
  const idx = ch ? word.indexOf(ch) : -1;
  if (idx < 0) return esc(item.clue_word || word);
  const before = esc(word.slice(0, idx));
  const after = esc(word.slice(idx + ch.length));
  const slot = isMatched
    ? `<span class="mem-filled">${esc(ch)}</span>`
    : '<span class="mem-blank" aria-hidden="true"></span>';
  return `${before}${slot}${after}`;
}

function gameHanziControlsHTML(gs, showShuffle) {
  const info = getUnlockedGameHanzi(gs.scope || state.gameHanziScope || 'all');
  const curScope = info.effectiveScope;
  const tabs = [
    {
      id: 'all',
      locked: false,
      label: info.previewFullPool
        ? L(`试玩全库(${info.allTotal})`, `Preview(${info.allTotal})`)
        : L(`已学(${info.basePool.length})`, `Learned(${info.basePool.length})`),
    },
    { id: 'g1s1', locked: info.s1Unlocked < 4, label: L(`一上(${info.s1Unlocked})`, `G1A(${info.s1Unlocked})`) },
    { id: 'g1s2', locked: info.s2Unlocked < 4, label: L(`一下(${info.s2Unlocked})`, `G1B(${info.s2Unlocked})`) },
  ];
  const progressText = info.previewFullPool
    ? L(`🔓 试玩 ${info.allTotal} 字`, `🔓 Preview ${info.allTotal}`)
    : L(`已解锁 ${info.unlockedTotal}/${info.allTotal}`, `${info.unlockedTotal}/${info.allTotal}`);
  const actionBtn = showShuffle
    ? (info.pool.length > 4
      ? `<button class="big-btn compact-btn gm-hz-action" id="gmShuffleBtn" type="button">🔀 ${L('换一组', 'New 4')}</button>`
      : `<button class="big-btn compact-btn gm-hz-action" id="gmLearnMoreBtn" type="button">🖌️ ${L('学更多字', 'Learn More')}</button>`)
    : `<button class="big-btn primary compact-btn gm-hz-action" id="gmCheckPlayBtn" type="button">🔊 ${L('再听一次', 'Replay')}</button>`;
  return `
    <div class="gm-hanzi-controls">
      <div class="gm-scope-tabs" role="tablist" aria-label="${esc(L('已学字库范围', 'Unlocked word bank'))}">
        ${tabs.map((t) => `<button class="gm-scope-tab ${curScope === t.id ? 'active' : ''} ${t.locked ? 'is-locked' : ''}" data-hz-scope="${t.id}" data-hz-locked="${t.locked ? '1' : '0'}" type="button">${esc(t.label)}</button>`).join('')}
      </div>
      <span class="gm-progress-pill">${esc(progressText)}</span>
      ${actionBtn}
    </div>`;
}

function bindGameHanziControls(node) {
  document.querySelectorAll('[data-hz-scope]').forEach((btn) => {
    btn.onclick = () => {
      unlockAudio();
      if (btn.dataset.hzLocked === '1') {
        showToast(L('先去语文岛学满 4 个该册汉字就能专项玩啦！', 'Learn 4 chars in that book on Chinese Island first!'));
        return;
      }
      const nextScope = btn.dataset.hzScope || 'all';
      if (state.gameHanziScope === nextScope) return;
      state.gameHanziScope = nextScope;
      clearGameTimers();
      initMiniGame(node);
      renderMiniGame();
    };
  });
  const shuffleBtn = $('#gmShuffleBtn');
  if (shuffleBtn) {
    shuffleBtn.onclick = () => {
      unlockAudio();
      clearGameTimers();
      initMiniGame(node);
      renderMiniGame();
    };
  }
  const learnMoreBtn = $('#gmLearnMoreBtn');
  if (learnMoreBtn) {
    learnMoreBtn.onclick = () => {
      unlockAudio();
      openIsland('chinese', 'hanzi_g1s1');
    };
  }
}

function initMiniGame(node, opts = {}) {
  const gType = node.game_type;
  state.sessionDone = new Set();
  state.sessionFinished = false;
  state.sessionStartMs = Date.now();

  if (gType === 'bubble_english') {
    const keys = ['en_cat', 'en_dog', 'en_fish', 'en_apple', 'en_sun', 'en_star'];
    const lookup = buildItemLookup('english');
    const pool = keys.map((k) => lookup.get(k)).filter(Boolean);
    const rounds = shuffleArr(pool);
    state.sessionItems = rounds;
    state.gameState = {
      type: gType,
      pool,
      rounds,
      round: 0,
      choices: rounds[0] ? buildBubbleChoices(pool, rounds[0]) : [],
      poppedKey: '',
      results: [],
      roundMistakes: 0,
      roundHinted: false,
      roundStartMs: 0,
      totalMistakes: 0,
      phase: 'play',
      locked: false,
      report: null,
      reportPlayed: false,
    };
    gameRoundStart(state.gameState);
    setMascot('guide', '听英文，戳对大泡泡！', rounds[0]?.audio_key || 'guide_game_play');
    playAudio(rounds[0]?.audio_key || 'guide_game_play');
  } else if (gType === 'catch_pinyin') {
    const lookup = buildItemLookup('pinyin');
    const pairs = ['an_ang_1', 'an_ang_2'].map((id) => lookup.get(id)).filter(Boolean);
    const cards = [];
    for (const p of pairs) {
      cards.push({ ...p.left, id: `${p.id}_l` });
      cards.push({ ...p.right, id: `${p.id}_r` });
    }
    const extras = shuffleArr(cards).slice(0, 2);
    const baseRounds = [...cards, ...extras];
    let rounds = shuffleArr(baseRounds);
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const hasAdjDup = rounds.some((c, i) => i > 0 && c.id === rounds[i - 1].id);
      if (!hasAdjDup) break;
      rounds = shuffleArr(baseRounds);
    }
    state.sessionItems = rounds;
    state.gameState = {
      type: gType,
      cards,
      rounds,
      round: 0,
      choices: shuffleArr(cards),
      caughtId: '',
      results: [],
      roundMistakes: 0,
      roundHinted: false,
      roundStartMs: 0,
      totalMistakes: 0,
      phase: 'play',
      locked: false,
      report: null,
      reportPlayed: false,
    };
    gameRoundStart(state.gameState);
    setMascot('guide', '听音符，接住对的云朵！', rounds[0]?.audio_key || 'guide_game_play');
    playAudio(rounds[0]?.audio_key || 'guide_game_play');
  } else if (gType === 'rocket_ten') {
    const picked = shuffleArr([9, 8, 7, 6, 5, 4, 3]).slice(0, 4);
    const rounds = picked.map((a) => ({ a, need: 10 - a }));
    state.sessionItems = rounds;
    state.gameState = {
      type: gType,
      rounds,
      round: 0,
      choices: rounds[0] ? buildRocketChoices(rounds[0].need) : [],
      fuel: 0,
      launched: false,
      pickedVal: null,
      results: [],
      roundMistakes: 0,
      roundHinted: false,
      roundStartMs: 0,
      totalMistakes: 0,
      phase: 'play',
      locked: false,
      report: null,
      reportPlayed: false,
    };
    gameRoundStart(state.gameState);
    setMascot('guide', '给小火箭充能量，凑满 10 起飞！', 'guide_game_play');
    playAudio('guide_game_play');
  } else if (gType === 'memory_hanzi') {
    const unlockedInfo = getUnlockedGameHanzi(state.gameHanziScope || 'all');
    const scope = unlockedInfo.effectiveScope;
    state.gameHanziScope = scope;
    const reuse = Array.isArray(opts.reuseBatch) && opts.reuseBatch.length === 4 ? opts.reuseBatch : null;
    const meta = (reuse || pickHanziGameBatch(scope, state.gameHanziLastBatch)).map((m) => ({ ...m }));
    state.gameHanziLastBatch = meta.map((m) => m.char);
    const deck = [];
    for (const m of meta) {
      deck.push({
        uid: `${m.char}_t`,
        pairKey: m.char,
        kind: 'text',
        char: m.char,
        pinyin: m.pinyin || '',
        word: m.word || '',
        clue_word: m.clue_word || '',
        read_audio_key: m.read_audio_key || '',
        read_tts_text: m.read_tts_text || '',
      });
      deck.push({
        uid: `${m.char}_c`,
        pairKey: m.char,
        kind: 'clue',
        char: m.char,
        pinyin: m.pinyin || '',
        word: m.word || '',
        clue_word: m.clue_word || '',
        emoji: m.emoji || '✨',
        svg: m.svg || '',
        read_audio_key: m.read_audio_key || '',
        read_tts_text: m.read_tts_text || '',
      });
    }
    const rounds = shuffleArr(meta);
    state.sessionItems = rounds;
    state.gameState = {
      type: gType,
      scope,
      previewFullPool: unlockedInfo.previewFullPool,
      batch: meta,
      deck: shuffleArr(deck),
      flipped: [],
      matched: new Set(),
      busy: false,
      rounds,
      round: 0,
      checkChoices: shuffleArr(rounds),
      checkPickedKey: '',
      results: [],
      roundMistakes: 0,
      roundHinted: false,
      roundStartMs: 0,
      totalMistakes: 0,
      phase: 'play',
      locked: false,
      report: null,
      reportPlayed: false,
    };
    setMascot('guide', '翻开卡片，把汉字和词语线索配成好朋友！', 'game_hanzi_memory');
    playAudio('game_hanzi_memory');
  }
}

function finishMiniGame(node) {
  const gs = state.gameState;
  if (!gs || state.sessionFinished) return;
  state.sessionFinished = true;
  const n = gs.results.length;
  const ft = gs.results.filter((r) => r.firstTry).length;
  const acc = n ? ft / n : 0;
  const stars = acc >= 0.8 ? 3 : (acc >= 0.5 ? 2 : 1);
  const passed = acc >= 0.5;
  const weak = gs.results.filter((r) => !r.firstTry);
  gs.report = { n, ft, acc, stars, passed, weak };
  reportAttempt({
    module: 'game',
    item_key: node.id,
    item_label: node.title,
    is_correct: passed,
    independence: acc >= 0.8 ? 'independent' : 'hinted',
    mistakes_count: Math.min(99, gs.totalMistakes),
    response_ms: Date.now() - (state.sessionStartMs || Date.now()),
    detail: {
      accuracy: Number(acc.toFixed(4)),
      rounds: n,
      first_try: ft,
      weak: weak.map((r) => r.key),
    },
  });
  gs.phase = 'report';
  gs.reportPlayed = false;
  renderMiniGame();
}

function renderMiniGame() {
  const node = getNode('games', state.nodeId);
  const gs = state.gameState;
  if (!node || !gs) return;

  if (gs.phase === 'report' && gs.report) {
    const r = gs.report;
    const req = node.requires;
    const weakLabels = r.weak.map((w) => w.label).join('、');
    const isHanziMem = gs.type === 'memory_hanzi';
    const unlockedInfo = isHanziMem ? getUnlockedGameHanzi(gs.scope || 'all') : null;
    const scopePool = unlockedInfo ? unlockedInfo.pool : [];
    const scopeMastered = isHanziMem ? getGameHanziMasteredCount(scopePool) : 0;
    const weakHTML = r.weak.length
      ? (isHanziMem
        ? `<div class="report-weak-box">
             <div>${L('建议回语文岛再写一写：', 'Practice writing on Chinese Island: ')}${esc(weakLabels)}</div>
             <div class="report-weak-btns">
               ${r.weak.map((w) => `<button class="btn-action secondary compact-btn" data-jump-hz="${esc(w.key)}" type="button">${L(`去写「${w.key}」`, `Write "${w.key}"`)}</button>`).join('')}
             </div>
           </div>`
        : (req
          ? `<div class="report-weak-box">
               <div>建议回到「${esc(req.label)}」再练练：${esc(weakLabels)}</div>
               <button class="btn-action secondary compact-btn" id="gmReviewReqBtn" type="button">去复习「${esc(req.label)}」</button>
             </div>`
          : ''))
      : '';
    const hanziProgressHTML = isHanziMem && unlockedInfo
      ? `<div class="gm-report-progress">${
          unlockedInfo.previewFullPool
            ? L(`🔓 监护人试玩全库 ${unlockedInfo.allTotal} 字（孩子需在语文岛写字逐个解锁）`, `🔓 Previewing all ${unlockedInfo.allTotal} chars`)
            : L(`语文岛已解锁 ${unlockedInfo.unlockedTotal}/${unlockedInfo.allTotal} 字 · 本词库已认对 ${scopeMastered}/${scopePool.length} 字`, `Unlocked ${unlockedInfo.unlockedTotal}/${unlockedInfo.allTotal} · Matched ${scopeMastered}/${scopePool.length}`)
        }</div>`
      : '';
    const reportActionsHTML = isHanziMem && unlockedInfo
      ? (unlockedInfo.pool.length > 4
        ? `<button class="btn-action primary" id="gmNextBatchBtn" type="button">${L('下一组已学字 →', 'Next 4 Learned →')}</button>
           <button class="btn-action secondary" id="gmReplayBtn" type="button">${L('再玩这组', 'Replay Set')}</button>
           <button class="btn-action secondary" id="gmBackGamesBtn" type="button">${L('回游戏岛', 'Back to Games')}</button>`
        : `<button class="btn-action primary" id="gmLearnMoreReportBtn" type="button">${L('去语文岛学新字 →', 'Learn New Chars →')}</button>
           <button class="btn-action secondary" id="gmReplayBtn" type="button">${L('再玩一次', 'Play Again')}</button>
           <button class="btn-action secondary" id="gmBackGamesBtn" type="button">${L('回游戏岛', 'Back to Games')}</button>`)
      : `<button class="btn-action primary" id="gmReplayBtn" type="button">${L('再玩一次', 'Play Again')}</button>
         <button class="btn-action secondary" id="gmBackGamesBtn" type="button">${L('回游戏岛', 'Back to Games')}</button>`;
    $('#stage').innerHTML = `
      <div class="game-panel">
        ${playMergedBarHTML('')}
        <div class="game-report">
          <h2 class="game-report-title">${r.passed ? `闯关成功 ${starIcons(r.stars, 3)}` : '差一点点！'}</h2>
          <p class="game-report-sub">一次答对 ${r.ft}/${r.n} 题</p>
          ${hanziProgressHTML}
          <div class="report-chips">
            ${gs.results.map((it) => (
              `<span class="report-chip ${it.firstTry ? 'ok' : 'retry'}">${it.firstTry ? '✓' : '🔁'} ${esc(it.label)}</span>`
            )).join('')}
          </div>
          ${weakHTML}
          <div class="report-actions">
            ${reportActionsHTML}
          </div>
        </div>
      </div>`;
    bindPlayBack();
    if (!gs.reportPlayed) {
      gs.reportPlayed = true;
      if (r.passed) {
        playVictoryChord();
        burstFX(window.innerWidth / 2, window.innerHeight * 0.36, 52);
        setMascot('happy', `闯关成功！一次答对 ${r.ft}/${r.n} 题！`, 'game_report_pass');
        playAudio('game_report_pass');
      } else {
        setMascot('encourage', '差一点点！再玩一次就能点亮星星啦。', 'game_report_retry');
        playAudio('game_report_retry');
      }
    }
    const revBtn = $('#gmReviewReqBtn');
    if (revBtn && req) {
      revBtn.onclick = () => {
        unlockAudio();
        if (req.section) state.islandSections[req.island_id] = req.section;
        openNode(req.island_id, req.node_id);
      };
    }
    document.querySelectorAll('[data-jump-hz]').forEach((btn) => {
      btn.onclick = () => {
        unlockAudio();
        openHanziCharLesson(btn.dataset.jumpHz);
      };
    });
    const learnMoreReportBtn = $('#gmLearnMoreReportBtn');
    if (learnMoreReportBtn) {
      learnMoreReportBtn.onclick = () => {
        unlockAudio();
        openIsland('chinese', 'hanzi_g1s1');
      };
    }
    const nextBatchBtn = $('#gmNextBatchBtn');
    if (nextBatchBtn) {
      nextBatchBtn.onclick = () => {
        unlockAudio();
        clearGameTimers();
        initMiniGame(node);
        renderMiniGame();
      };
    }
    $('#gmReplayBtn').onclick = () => {
      unlockAudio();
      clearGameTimers();
      initMiniGame(node, isHanziMem ? { reuseBatch: gs.batch } : {});
      renderMiniGame();
    };
    $('#gmBackGamesBtn').onclick = () => {
      unlockAudio();
      openIsland('games');
    };
    return;
  }

  if (gs.type === 'bubble_english') {
    const target = gs.rounds[gs.round] || gs.rounds[gs.rounds.length - 1];
    $('#stage').innerHTML = `
      <div class="game-panel">
        ${playMergedBarHTML(`<button class="big-btn primary compact-btn" id="gmPlayBtn" type="button">🔊 ${L('听单词', 'Listen')}</button>`)}
        <div class="bubble-arena">
          ${gs.choices.map((item) => {
            const isPopped = gs.poppedKey === item.key && gs.locked;
            const isHint = gs.roundHinted && item.key === target.key && !gs.locked;
            const cls = ['bubble-item', isPopped ? 'popped' : '', isHint ? 'hint-glow' : ''].filter(Boolean).join(' ');
            return `<button class="${cls}" data-bub="${esc(item.key)}" type="button" aria-label="${esc(item.word)}">
              ${SVG_ICONS[item.svg_key] || SVG_ICONS.star}
            </button>`;
          }).join('')}
        </div>
      </div>`;
    bindPlayBack();
    state.lastAudioKey = target.audio_key;
    $('#gmPlayBtn').onclick = () => { unlockAudio(); playAudio(target.audio_key); };
    document.querySelectorAll('[data-bub]').forEach((btn) => {
      btn.onclick = () => {
        unlockAudio();
        if (gs.locked || state.sessionFinished) return;
        const key = btn.dataset.bub;
        if (key === target.key) {
          gs.locked = true;
          gs.poppedKey = key;
          const rect = btn.getBoundingClientRect();
          const firstTry = gs.roundMistakes === 0;
          playXylophone(Math.min(9, gs.round + 2));
          gameRoundRight(gs, node, target.key, `${target.word} ${target.zh}`, rect);
          setMascot('happy', firstTry ? `啪！${target.word} · ${target.zh}` : `对啦！${target.word} · ${target.zh}`, target.audio_key);
          btn.classList.add('popped');
          scheduleGameTimer(() => {
            if (state.view !== 'play' || state.nodeId !== node.id) return;
            if (gs.round + 1 >= gs.rounds.length) {
              finishMiniGame(node);
            } else {
              gs.round += 1;
              gs.poppedKey = '';
              gs.choices = buildBubbleChoices(gs.pool, gs.rounds[gs.round]);
              gameRoundStart(gs);
              renderMiniGame();
              playAudio(gs.rounds[gs.round].audio_key);
            }
          }, 420);
        } else {
          const justHinted = gameRoundWrong(gs, node, target.key, { clicked: key, target: target.key });
          if (!justHinted) playAudio(target.audio_key);
          setMascot('encourage', gs.roundHinted ? '别着急，看看发光的那一个！' : '再听一遍，戳对那个泡泡哦', justHinted ? 'game_hint' : target.audio_key);
          renderMiniGame();
          const badBtn = document.querySelector(`[data-bub="${CSS.escape(key)}"]`);
          if (badBtn) {
            badBtn.classList.remove('wobble');
            void badBtn.offsetWidth;
            badBtn.classList.add('wobble');
          }
        }
      };
    });
  } else if (gs.type === 'catch_pinyin') {
    const target = gs.rounds[gs.round] || gs.rounds[gs.rounds.length - 1];
    $('#stage').innerHTML = `
      <div class="game-panel">
        ${playMergedBarHTML(`<button class="big-btn primary compact-btn" id="gmPlayBtn" type="button">🔊 听音符</button>`)}
        <div class="cloud-arena">
          ${gs.choices.map((c) => {
            const isCaught = gs.locked && gs.caughtId === c.id;
            const isHint = gs.roundHinted && c.id === target.id && !gs.locked;
            const cls = ['cloud-pill', isCaught ? 'caught' : '', isHint ? 'hint-glow' : ''].filter(Boolean).join(' ');
            return `<button class="${cls}" data-cloud="${esc(c.id)}" type="button">
              <div class="cloud-svg">${SVG_ICONS[c.svg_key] || SVG_ICONS.star}</div>
              <div class="cloud-text">
                <span class="cloud-char">${esc(c.char)}</span>
                <span class="cloud-py">${esc(c.pinyin)}</span>
              </div>
            </button>`;
          }).join('')}
        </div>
      </div>`;
    bindPlayBack();
    state.lastAudioKey = target.audio_key;
    $('#gmPlayBtn').onclick = () => { unlockAudio(); playAudio(target.audio_key); };
    document.querySelectorAll('[data-cloud]').forEach((btn) => {
      btn.onclick = () => {
        unlockAudio();
        if (gs.locked || state.sessionFinished) return;
        const picked = btn.dataset.cloud;
        if (picked === target.id) {
          gs.locked = true;
          gs.caughtId = picked;
          btn.classList.add('caught');
          const rect = btn.getBoundingClientRect();
          playXylophone(Math.min(9, gs.round + 2));
          gameRoundRight(gs, node, target.id, `${target.char} ${target.pinyin}`, rect);
          setMascot('happy', `接住「${target.char} ${target.pinyin}」啦！`, target.audio_key);
          scheduleGameTimer(() => {
            if (state.view !== 'play' || state.nodeId !== node.id) return;
            if (gs.round + 1 >= gs.rounds.length) {
              finishMiniGame(node);
            } else {
              gs.round += 1;
              gs.caughtId = '';
              gs.choices = shuffleArr(gs.cards);
              gameRoundStart(gs);
              renderMiniGame();
              playAudio(gs.rounds[gs.round].audio_key);
            }
          }, 680);
        } else {
          const justHinted = gameRoundWrong(gs, node, target.id, { clicked: picked, target: target.id });
          if (!justHinted) playAudio(target.audio_key);
          setMascot('encourage', gs.roundHinted ? '别着急，看看发光的那一朵！' : '再听一听，接住对的云朵！', justHinted ? 'game_hint' : target.audio_key);
          renderMiniGame();
          const badBtn = document.querySelector(`[data-cloud="${CSS.escape(picked)}"]`);
          if (badBtn) {
            badBtn.classList.remove('wobble');
            void badBtn.offsetWidth;
            badBtn.classList.add('wobble');
          }
        }
      };
    });
  } else if (gs.type === 'rocket_ten') {
    const q = gs.rounds[gs.round] || gs.rounds[gs.rounds.length - 1];
    const filled = q.a + (gs.locked ? q.need : 0);
    $('#stage').innerHTML = `
      <div class="game-panel">
        ${playMergedBarHTML('')}
        <div class="rocket-arena">
          <div class="rocket-pad">
            <div class="rocket-ship ${gs.launched ? 'launch' : ''}">🚀</div>
            <div class="fuel-gauge">
              ${Array.from({ length: 4 }, (_, i) => `<div class="fuel-cell ${i < gs.fuel ? 'filled' : ''}"></div>`).join('')}
            </div>
            <div class="fuel-label">${gs.launched ? '发射成功！' : `能量 ${gs.fuel}/4`}</div>
          </div>
          <div class="rocket-panel">
            <div class="math-eq-bar">
              <span class="eq-pill">${q.a} + ${gs.locked ? q.need : '?'}</span>
              <span>=</span>
              <span class="eq-pill ${gs.locked ? 'glow' : ''}">10</span>
            </div>
            <div class="frame-box" style="width:100%;max-width:420px;">
              <div class="ten-grid">
                ${Array.from({ length: 10 }, (_, i) => {
                  const slotCls = i < q.a
                    ? 'filled-a'
                    : (i < filled ? 'filled-b' : (gs.roundHinted && !gs.locked ? 'hint-glow' : ''));
                  return `<div class="ten-slot ${slotCls}"></div>`;
                }).join('')}
              </div>
            </div>
            <div class="crystal-row">
              ${gs.choices.map((num) => {
                const isOk = gs.locked && gs.pickedVal === num;
                const isHint = gs.roundHinted && num === q.need && !gs.locked;
                const cls = ['crystal-btn', isOk ? 'ok' : '', isHint ? 'hint-glow' : ''].filter(Boolean).join(' ');
                return `<button class="${cls}" data-crys="${num}" type="button">${num}</button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>`;
    bindPlayBack();
    state.lastAudioKey = 'guide_game_play';
    document.querySelectorAll('[data-crys]').forEach((btn) => {
      btn.onclick = () => {
        unlockAudio();
        if (gs.locked || state.sessionFinished) return;
        const val = Number(btn.dataset.crys);
        if (val === q.need) {
          gs.locked = true;
          gs.pickedVal = val;
          gs.fuel += 1;
          const rect = btn.getBoundingClientRect();
          playXylophone(gs.fuel + 3);
          gameRoundRight(gs, node, `${q.a}+${q.need}`, `${q.a}+${q.need}=10`, rect);
          if (gs.round + 1 >= gs.rounds.length) {
            gs.launched = true;
            setMascot('happy', '哇！凑十火箭发射升空啦！', 'quest_station_done');
            renderMiniGame();
            scheduleGameTimer(() => {
              if (state.view !== 'play' || state.nodeId !== node.id) return;
              finishMiniGame(node);
            }, 750);
          } else {
            setMascot('happy', `充能 ${gs.fuel}/4！继续凑满 10`, 'ui_math_ok');
            renderMiniGame();
            scheduleGameTimer(() => {
              if (state.view !== 'play' || state.nodeId !== node.id) return;
              gs.round += 1;
              gs.pickedVal = null;
              gs.choices = buildRocketChoices(gs.rounds[gs.round].need);
              gameRoundStart(gs);
              renderMiniGame();
            }, 720);
          }
        } else {
          const justHinted = gameRoundWrong(gs, node, `${q.a}+${q.need}`, { chosen: val, need: q.need, a: q.a });
          if (!justHinted) playAudio('ui_math_retry');
          setMascot('encourage', gs.roundHinted ? '别着急，看看发光的空格和水晶！' : '数数盒子里还空几个格哦！', justHinted ? 'game_hint' : 'ui_math_retry');
          renderMiniGame();
          const badBtn = document.querySelector(`[data-crys="${val}"]`);
          if (badBtn) {
            badBtn.classList.remove('wobble');
            void badBtn.offsetWidth;
            badBtn.classList.add('wobble');
          }
        }
      };
    });
  } else if (gs.type === 'memory_hanzi') {
    if (gs.phase === 'check') {
      const target = gs.rounds[gs.round] || gs.rounds[gs.rounds.length - 1];
      $('#stage').innerHTML = `
        <div class="game-panel">
          ${playMergedBarHTML(gameHanziControlsHTML(gs, false))}
          <div class="check-hanzi-wrap">
            <div class="check-hanzi-prompt">${L('听一听，点出你听到的那个字！', 'Listen and tap the character you hear!')}</div>
            <div class="check-hanzi-grid">
              ${gs.checkChoices.map((m) => {
                const isPickedOk = gs.locked && gs.checkPickedKey === m.char;
                const isHint = gs.roundHinted && m.char === target.char && !gs.locked;
                const cls = ['mem-card', isPickedOk ? 'check-ok' : '', isHint ? 'hint-glow' : ''].filter(Boolean).join(' ');
                return `<button class="${cls}" data-check-hz="${esc(m.char)}" type="button">
                  <span class="mem-char">${esc(m.char)}</span>
                  ${isPickedOk ? `<span class="mem-py">${esc(m.pinyin)}</span>` : ''}
                </button>`;
              }).join('')}
            </div>
          </div>
        </div>`;
      bindPlayBack();
      bindGameHanziControls(node);
      state.lastAudioKey = target.read_audio_key || 'game_hanzi_check';
      $('#gmCheckPlayBtn').onclick = () => {
        unlockAudio();
        state.lastAudioKey = target.read_audio_key;
        playAudio(target.read_audio_key, target.read_tts_text);
      };
      document.querySelectorAll('[data-check-hz]').forEach((btn) => {
        btn.onclick = () => {
          unlockAudio();
          if (gs.locked || state.sessionFinished) return;
          const ch = btn.dataset.checkHz;
          if (ch === target.char) {
            gs.locked = true;
            gs.checkPickedKey = ch;
            const rect = btn.getBoundingClientRect();
            playXylophone(Math.min(9, gs.round + 3));
            gameRoundRight(gs, node, target.char, target.char, rect);
            setMascot('happy', `认对「${target.char} ${target.pinyin}」啦！`, target.read_audio_key);
            renderMiniGame();
            scheduleGameTimer(() => {
              if (state.view !== 'play' || state.nodeId !== node.id) return;
              if (gs.round + 1 >= gs.rounds.length) {
                finishMiniGame(node);
              } else {
                gs.round += 1;
                gs.checkPickedKey = '';
                gs.checkChoices = shuffleArr(gs.rounds);
                gameRoundStart(gs);
                renderMiniGame();
                const nextT = gs.rounds[gs.round];
                playAudio(nextT.read_audio_key, nextT.read_tts_text);
              }
            }, 700);
          } else {
            const justHinted = gameRoundWrong(gs, node, target.char, { clicked: ch, target: target.char });
            if (!justHinted) playAudio(target.read_audio_key, target.read_tts_text);
            setMascot('encourage', gs.roundHinted ? '别着急，看看发光的那一个！' : '再听一遍，点出听到的那个字哦！', justHinted ? 'game_hint' : target.read_audio_key);
            renderMiniGame();
            const badBtn = document.querySelector(`[data-check-hz="${CSS.escape(ch)}"]`);
            if (badBtn) {
              badBtn.classList.remove('wobble');
              void badBtn.offsetWidth;
              badBtn.classList.add('wobble');
            }
          }
        };
      });
      return;
    }

    // 阶段 play：翻翻配对热身（字卡不显示拼音，线索卡挖空藏字；配对成功后露拼音、补全词语并播 read_audio_key）
    $('#stage').innerHTML = `
      <div class="game-panel">
        ${playMergedBarHTML(gameHanziControlsHTML(gs, true))}
        <div class="memory-grid">
          ${gs.deck.map((card, idx) => {
            const isMatched = gs.matched.has(card.pairKey);
            const isFlipped = gs.flipped.includes(idx);
            const showFace = isMatched || isFlipped;
            const cls = `mem-card ${showFace ? 'revealed' : ''} ${card.kind === 'clue' && showFace ? 'is-clue' : ''} ${isMatched ? 'matched' : ''}`;
            let inner = '<span>❓</span>';
            if (showFace) {
              if (card.kind === 'text') {
                inner = `<span class="mem-char">${esc(card.char)}</span>${isMatched ? `<span class="mem-py">${esc(card.pinyin)}</span>` : ''}`;
              } else {
                const visual = card.svg && SVG_ICONS[card.svg]
                  ? `<div class="mem-pic">${SVG_ICONS[card.svg]}</div>`
                  : `<div class="mem-emoji">${esc(card.emoji || '✨')}</div>`;
                inner = `${visual}<div class="mem-clue-word">${renderClueWordHTML(card, isMatched)}</div>`;
              }
            }
            return `<button class="${cls}" data-mem="${idx}" type="button">${inner}</button>`;
          }).join('')}
        </div>
      </div>`;
    bindPlayBack();
    bindGameHanziControls(node);
    state.lastAudioKey = 'game_hanzi_memory';
    document.querySelectorAll('[data-mem]').forEach((btn) => {
      btn.onclick = () => {
        unlockAudio();
        if (gs.busy || state.sessionFinished) return;
        const idx = Number(btn.dataset.mem);
        const card = gs.deck[idx];
        if (!card || gs.matched.has(card.pairKey) || gs.flipped.includes(idx)) return;
        gs.flipped.push(idx);
        playXylophone(gs.flipped.length);
        renderMiniGame();
        if (gs.flipped.length === 2) {
          const [i1, i2] = gs.flipped;
          const c1 = gs.deck[i1];
          const c2 = gs.deck[i2];
          if (c1.pairKey === c2.pairKey) {
            gs.matched.add(c1.pairKey);
            gs.flipped = [];
            playVictoryChord();
            if (c1.read_audio_key || c1.read_tts_text) playAudio(c1.read_audio_key, c1.read_tts_text);
            setMascot('happy', `「${c1.char} (${c1.pinyin}) · ${c1.word}」配对成功！`, c1.read_audio_key);
            renderMiniGame();
            if (gs.matched.size >= gs.rounds.length) {
              gs.busy = true;
              scheduleGameTimer(() => {
                if (state.view !== 'play' || state.nodeId !== node.id) return;
                gs.busy = false;
                gs.phase = 'check';
                gs.round = 0;
                gs.checkPickedKey = '';
                gs.checkChoices = shuffleArr(gs.rounds);
                gameRoundStart(gs);
                playAudio('game_hanzi_check');
                setMascot('guide', '配对完成啦！听一听，点出听到的字！', gs.rounds[0]?.read_audio_key || 'game_hanzi_check');
                renderMiniGame();
                scheduleGameTimer(() => {
                  if (state.view === 'play' && state.nodeId === node.id && gs.phase === 'check') {
                    playAudio(gs.rounds[0]?.read_audio_key, gs.rounds[0]?.read_tts_text);
                  }
                }, 2600);
              }, 750);
            }
          } else {
            gs.busy = true;
            trackEvent('game_memory_mismatch', {
              module: 'game',
              item_key: `${node.id}:${c1.pairKey}`,
              payload: { c1: c1.uid, c2: c2.uid },
            });
            setMascot('encourage', '差一点点，再翻翻看！', 'game_hanzi_memory');
            scheduleGameTimer(() => {
              if (state.view !== 'play' || state.nodeId !== node.id) return;
              gs.flipped = [];
              gs.busy = false;
              renderMiniGame();
            }, 1000);
          }
        }
      };
    });
  }
}

/* ==================== 弹窗：角色（家长门槛）/ 选游戏 / 设置与家长小抄 ==================== */
function newLearnerGate() {
  const a = 11 + Math.floor(Math.random() * 14);
  const b = 3 + Math.floor(Math.random() * 9);
  state.learnerGateAnswer = a + b;
  $('#learnerGateQuestion').textContent = `${a} + ${b} = ?`;
  $('#learnerGateInput').value = '';
  $('#learnerGateError').classList.add('hidden');
}

function renderLearnerPicker() {
  const learners = state.data?.learners || [];
  const children = learners.filter((l) => l.role !== 'guardian' && l.id !== 'guardian');
  const guardian = learners.find((l) => l.role === 'guardian' || l.id === 'guardian');

  const childCards = children.map((l) => {
    const isToy = isToyboxLearner(l.id);
    const cls = isToy ? 'avatar-toybox' : 'avatar-child';
    const txt = getAvatarText(l);
    const st = getStageObj(l.age_stage);
    const desc = st ? `${st.code} ${st.name} · ${st.age_label}` : (isToy ? '声音玩具箱' : (l.grade || l.stage_note || '多岛冒险'));
    const isActive = !isSimulatingChild() && l.id === state.learnerId;
    return `<button class="choice-card ${isActive ? 'active' : ''}" data-pick-learner="${esc(l.id)}" data-pick-sim="" type="button">
      <div class="choice-avatar ${cls}">${esc(txt)}</div>
      <div class="choice-title">${esc(l.name)}</div>
      <div class="choice-desc">${esc(desc)}</div>
    </button>`;
  }).join('');

  let guardianSection = '';
  if (guardian) {
    const simCards = children.length
      ? children.map((c) => {
        const isToy = isToyboxLearner(c.id);
        const st = getStageObj(c.age_stage);
        const desc = st ? `${st.code} ${st.name} · 免锁不记分` : (isToy ? '声音玩具箱 · 不记分' : '多岛闯关 · 免锁不记分');
        const isActive = isSimulatingChild() && state.simulateLearnerId === c.id;
        return `<button class="choice-card sim-card ${isActive ? 'active' : ''}" data-pick-learner="${esc(guardian.id)}" data-pick-sim="${esc(c.id)}" type="button">
          <div class="choice-avatar avatar-sim">👁️</div>
          <div class="choice-title">模拟 ${esc(c.name)}</div>
          <div class="choice-desc">${esc(desc)}</div>
        </button>`;
      }).join('')
      : `<button class="choice-card sim-card ${isGuardianLearner() ? 'active' : ''}" data-pick-learner="${esc(guardian.id)}" data-pick-sim="" type="button">
          <div class="choice-avatar avatar-guardian">${esc(getAvatarText(guardian))}</div>
          <div class="choice-title">${esc(guardian.name)}</div>
          <div class="choice-desc">爸妈测试 · 免锁</div>
        </button>`;
    guardianSection = `
      <div>
        <div class="learner-section-title">👨‍👩‍👧 ${L('监护人模拟测试（免锁 · 不记分 · 不污染孩子档案）', 'Guardian Preview (Unlocked · No stats saved)')}</div>
        <div class="learner-section-grid">${simCards}</div>
      </div>`;
  }

  $('#learnerPickerGrid').innerHTML = `
    ${children.length ? `<div>
      <div class="learner-section-title">👦👧 孩子正式使用</div>
      <div class="learner-section-grid">${childCards}</div>
    </div>` : ''}
    ${guardianSection}
  `;

  $('#learnerPickerGrid').querySelectorAll('[data-pick-learner]').forEach((b) => {
    b.onclick = () => {
      unlockAudio();
      closeLearnerModal();
      loadBootstrap(b.dataset.pickLearner, b.dataset.pickSim || '');
    };
  });
}

function closeLearnerModal() {
  state.learnerUnlocked = false;
  $('#learnerModalScrim').classList.add('hidden');
  $('#learnerGate').classList.remove('hidden');
  $('#learnerPickerGrid').classList.add('hidden');
}

function openLearnerModal() {
  if (isGuardianLearner()) {
    state.learnerUnlocked = true;
    $('#learnerGate').classList.add('hidden');
    renderLearnerPicker();
    $('#learnerPickerGrid').classList.remove('hidden');
  } else {
    state.learnerUnlocked = false;
    $('#learnerGate').classList.remove('hidden');
    $('#learnerPickerGrid').classList.add('hidden');
    if (typeof state._resetLearnerTap === 'function') state._resetLearnerTap();
    newLearnerGate();
  }
  $('#learnerModalScrim').classList.remove('hidden');
}

function openMapModal() {
  if (isToyboxLearner()) {
    $('#mapPickerGrid').innerHTML = `<button class="choice-card active" data-map-pick="rongbao" type="button">
      <div style="font-size:38px;">🧸</div>
      <div class="choice-title">${L('声音玩具箱', 'Sound Toybox')}</div>
    </button>`;
  } else {
    const islands = state.data?.world_map?.islands || [];
    $('#mapPickerGrid').innerHTML = `
      <button class="choice-card ${state.view === 'world' ? 'active' : ''}" data-map-pick="world" type="button">
        <div class="choice-icon">🌍</div>
        <div class="choice-title">${L('返回主岛', 'All Islands')}</div>
      </button>
      ${islands.map((isl) => (
        `<button class="choice-card ${state.view !== 'world' && state.islandId === isl.id ? 'active' : ''}" data-map-pick="${esc(isl.id)}" type="button">
          <div class="choice-icon">${renderIslandIcon(isl)}</div>
          <div class="choice-title">${esc(I18N ? I18N.islandTitle(isl.id, isl.title) : isl.title)}</div>
          <div class="choice-desc">★ ${isl.island_stars}/${isl.max_stars}</div>
        </button>`
      )).join('')}`;
  }
  $('#mapPickerGrid').querySelectorAll('[data-map-pick]').forEach((b) => {
    b.onclick = () => {
      unlockAudio();
      $('#mapModalScrim').classList.add('hidden');
      const pick = b.dataset.mapPick;
      if (pick === 'rongbao') renderRongbao();
      else if (pick === 'world') openWorldMap();
      else openIsland(pick);
    };
  });
  $('#mapModalScrim').classList.remove('hidden');
}

function renderPrefsPane() {
  const learner = getEffectiveLearner() || {};
  const curStyle = learner.visual_style || 'storybook';
  const curComp = learner.companion || 'truck';

  $('#stylePickerGrid').innerHTML = (state.data?.visual_styles || []).map((s) => (
    `<button class="choice-card ${s.id === curStyle ? 'active' : ''}" data-pick-style="${esc(s.id)}" type="button">
      <div style="font-size:38px;">${esc(s.badge)}</div>
      <div class="choice-title">${esc(I18N ? I18N.styleName(s.id, s.name) : s.name)}</div>
      <div class="choice-desc">${esc(I18N ? I18N.styleDesc(s.id, s.desc) : s.desc)}</div>
    </button>`
  )).join('');

  $('#companionPickerGrid').innerHTML = (state.data?.companions || []).map((c) => (
    `<button class="choice-card ${c.id === curComp ? 'active' : ''}" data-pick-comp="${esc(c.id)}" type="button">
      <div class="choice-avatar"><img src="${esc(c.avatar)}" alt="${esc(I18N ? I18N.companionName(c.id, c.name) : c.name)}"></div>
      <div class="choice-title">${esc(I18N ? I18N.companionName(c.id, c.name) : c.name)}</div>
      <div class="choice-desc">${esc(I18N ? I18N.companionDesc(c.id, c.desc) : c.desc)}</div>
    </button>`
  )).join('');

  $('#stylePickerGrid').querySelectorAll('[data-pick-style]').forEach((b) => {
    b.onclick = () => saveLearnerPrefs({ visual_style: b.dataset.pickStyle });
  });
  $('#companionPickerGrid').querySelectorAll('[data-pick-comp]').forEach((b) => {
    b.onclick = () => saveLearnerPrefs({ companion: b.dataset.pickComp });
  });
}

async function saveLearnerPrefs(patch) {
  unlockAudio();
  if (isSimulatingChild()) {
    Object.assign(state.data.simulating, patch);
    applyAppearance();
    renderPrefsPane();
    if (state.view === 'play' && state.activeModule === 'math') renderMath();
    playXylophone(4);
    setMascot('happy', '模拟预览已换装！');
    showToast('模拟预览已换装（不会修改孩子正式设置）');
    return;
  }
  if (state.data?.learner) Object.assign(state.data.learner, patch);
  applyAppearance();
  renderPrefsPane();
  if (state.view === 'play' && state.activeModule === 'math') renderMath();
  try {
    const res = await apiJson('/api/edu/learner/prefs', {
      learner_id: state.learnerId,
      ...patch,
    });
    if (res.learner && state.data) {
      state.data.learner = res.learner;
      applyAppearance();
    }
    playXylophone(4);
    setMascot('happy', '换装成功！真好看');
  } catch (_) {}
}

function newParentGate() {
  const a = 11 + Math.floor(Math.random() * 14);
  const b = 3 + Math.floor(Math.random() * 9);
  state.gateAnswer = a + b;
  $('#gateQuestion').textContent = `${a} + ${b} = ?`;
  $('#gateInput').value = '';
  $('#gateError').classList.add('hidden');
}

async function loadParentContent() {
  const modKey = isToyboxLearner() ? 'rongbao' : (state.view === 'world' ? 'hanzi' : state.activeModule);
  const rawHints = state.data?.parent_cheatsheet?.[modKey] || [];
  const hints = I18N ? I18N.translateParentCheatsheet(modKey, rawHints) : [...rawHints];
  const st = state.data?.active_stage;
  const workMin = Math.max(1, Math.round(getEyeRestWorkSec() / 60));
  const breakMin = Math.max(1, Math.round(getEyeRestBreakSec() / 60));
  const items = [];
  if (st) {
    const stTitle = I18N ? I18N.stageTitle(st.id, st.title || st.name) : (st.title || st.name);
    const stAge = I18N ? I18N.stageAge(st.id, st.age_label || '') : (st.age_label || '');
    items.push(`<li><strong>${L('当前阶段：', 'Stage: ')}</strong>${esc(st.icon || '')} ${esc(stTitle)} (${esc(stAge)}) · ${L(`护眼节奏 ${workMin}/${breakMin} 分钟`, `Eye break ${workMin}/${breakMin}m`)}${!I18N?.isEn() && st.standard_ref ? ` · ${esc(st.standard_ref)}` : ''}</li>`);
  }
  for (const h of hints) items.push(`<li>${esc(h)}</li>`);
  if (st?.id === 'sprout_1_3') {
    const guideList = I18N ? I18N.translateInfantGuide(state.data?.infant_offline_guide || []) : (state.data?.infant_offline_guide || []);
    for (const g of guideList) {
      items.push(`<li>🌱 ${esc(g)}</li>`);
    }
  }
  $('#parentHintList').innerHTML = items.join('');
  try {
    const summary = await apiJson('/api/edu/summary?days=7');
    const mHelp = (key) => (window.MetricHelp ? window.MetricHelp.btn(key) : '');
    $('#parentStats').innerHTML = `
      <div class="stat-card"><small>${L('近 7 天练习次数', '7d Attempts')}${mHelp('attempts_7d')}</small><b>${summary.total_attempts}${L(' 次', '')}</b></div>
      <div class="stat-card"><small>${L('估算练习时长', 'Est. Study Time')}${mHelp('minutes_7d')}</small><b>${summary.estimated_minutes}${L(' 分', ' min')}</b></div>
      <div class="stat-card"><small>${L('独立完成率', 'Independence')}${mHelp('independence_7d')}</small><b>${summary.independence_rate == null ? '—' : `${summary.independence_rate}%`}</b></div>
      <div class="stat-card"><small>${L('彩蛋挑战数', 'Bonus Challenges')}${mHelp('challenge_7d')}</small><b>${summary.challenge_count}${L(' 次', '')}</b></div>
    `;
    $('#parentRecentNotes').innerHTML = (summary.recent_notes || []).slice(0, 5).map((n) => (
      `<div class="note-item">${esc(n.note)} <small style="display:block;opacity:.65;">${esc((n.created_at || '').slice(5, 16))}</small></div>`
    )).join('') || `<div class="note-item">${L('还没有记录观察', 'No notes yet')}</div>`;
    renderParentResetList(summary.learner_counts || []);
  } catch (_) {}
}

function renderParentResetList(counts) {
  const wrap = $('#parentResetList');
  if (!wrap) return;
  wrap.innerHTML = counts.map((c) => {
    const desc = c.id === 'guardian' ? L('测试角色', 'Preview') : L('孩子档案', 'Child');
    return `<div class="reset-row">
      <div class="reset-meta">
        <b>${esc(c.name)}</b> <small>${desc} · ${L(`练习 ${c.attempts} 条 · 偏好 ${c.interest_events} 条`, `${c.attempts} attempts · ${c.interest_events} events`)}</small>
      </div>
      <button class="btn-reset" data-reset-learner="${esc(c.id)}" data-reset-name="${esc(c.name)}" type="button">${L('重置得分', 'Reset')}</button>
    </div>`;
  }).join('');
  wrap.querySelectorAll('[data-reset-learner]').forEach((btn) => {
    let armTimer = null;
    btn.onclick = async () => {
      if (!btn.classList.contains('armed')) {
        btn.classList.add('armed');
        btn.textContent = '再点确认清空';
        clearTimeout(armTimer);
        armTimer = setTimeout(() => {
          btn.classList.remove('armed');
          btn.textContent = '重置得分';
        }, 4000);
        return;
      }
      clearTimeout(armTimer);
      btn.disabled = true;
      btn.textContent = '清空中…';
      try {
        const res = await apiJson('/api/edu/learner/reset', {
          learner_id: btn.dataset.resetLearner,
          include_notes: false,
        });
        clearEyeRestForLearner(btn.dataset.resetLearner);
        if (btn.dataset.resetLearner === state.learnerId || btn.dataset.resetLearner === state.simulateLearnerId) {
          state.stars = 0;
          state.eggs = 0;
          state.lastNotifiedLevel = 1;
          state.hanziDone = new Set();
          state.learnedHanziChars = new Set();
          state.hanziUnitAllItems = [];
          state.hanziGroupIdx = 0;
          state.gameHanziStats = {};
          state.gameHanziLastBatch = [];
          state.sessionDone = new Set();
          state.restNotified = false;
          $('#starCount').textContent = '0';
          $('#eggCount').textContent = '0';
          $('#eggPill').classList.add('hidden');
          if (state.data) {
            state.data.today = res.today;
            state.data.daily_quest = res.daily_quest;
            if (res.world_map) state.data.world_map = res.world_map;
            if (res.progression) state.data.progression = res.progression;
          }
          updateProgressionUI(res.progression || {
            total_stars: 0,
            level: 1,
            title: '小芽芽',
            icon: '🌱',
            progress_pct: 0,
            stars_in_level: 0,
            stars_needed_in_level: 10,
            stars_to_next: 10,
            next_title: '亮晶晶',
            next_icon: '✨',
            today_stars: 0,
            today_deducted: 0,
            stage_breakdown: state.progression?.stage_breakdown?.map((s) => ({ ...s, stars: 0, attempts: 0, today_stars: 0 })) || [],
            levels_preview: state.progression?.levels_preview?.map((lv) => ({ ...lv, unlocked: lv.level === 1, is_current: lv.level === 1 })) || [],
          }, { allowCelebrate: false, showDelta: false });
          updateEnergyUI(res.today);
          initEyeRestForCurrentLearner();
          renderActiveStage();
        }
        renderParentResetList(res.learner_counts || []);
        await loadParentContent();
        showToast(`已清空「${btn.dataset.resetName}」的得分与进度`);
      } catch (err) {
        btn.disabled = false;
        btn.classList.remove('armed');
        btn.textContent = '重置得分';
        showToast(`重置失败：${err.message}`);
      }
    };
  });
}

function switchSettingsTab(tab) {
  document.querySelectorAll('[data-settings-tab]').forEach((b) => {
    b.classList.toggle('active', b.dataset.settingsTab === tab);
  });
  $('#panePrefs').classList.toggle('hidden', tab !== 'prefs');
  $('#paneParent').classList.toggle('hidden', tab !== 'parent');
  if (tab === 'prefs') {
    state.parentUnlocked = false;
    $('#parentGate').classList.remove('hidden');
    $('#parentContent').classList.add('hidden');
    if (typeof state._resetParentTap === 'function') state._resetParentTap();
    renderPrefsPane();
  } else if (state.parentUnlocked || isGuardianLearner()) {
    $('#parentGate').classList.add('hidden');
    $('#parentContent').classList.remove('hidden');
    loadParentContent();
  } else {
    $('#parentGate').classList.remove('hidden');
    $('#parentContent').classList.add('hidden');
    if (typeof state._resetParentTap === 'function') state._resetParentTap();
    newParentGate();
  }
}

function closeSettingsModal() {
  state.parentUnlocked = false;
  $('#settingsModalScrim').classList.add('hidden');
  $('#parentGate').classList.remove('hidden');
  $('#parentContent').classList.add('hidden');
  if (typeof state._resetParentTap === 'function') state._resetParentTap();
}

function openSettingsModal() {
  state.parentUnlocked = false;
  $('#parentGate').classList.remove('hidden');
  $('#parentContent').classList.add('hidden');
  if (typeof state._resetParentTap === 'function') state._resetParentTap();
  switchSettingsTab('prefs');
  syncFullscreenBtn();
  $('#settingsModalScrim').classList.remove('hidden');
}

/* ==================== 平板全屏切换与 PWA 检测 ==================== */
function isStandalonePwa() {
  try {
    if (window.navigator && window.navigator.standalone === true) return true;
    if (window.matchMedia && (
      window.matchMedia('(display-mode: standalone)').matches
      || window.matchMedia('(display-mode: fullscreen)').matches
    )) return true;
  } catch (_) {}
  return false;
}

function getFullscreenElement() {
  return document.fullscreenElement
    || document.webkitFullscreenElement
    || document.mozFullScreenElement
    || document.msFullscreenElement
    || null;
}

function syncFullscreenBtn() {
  const enterBtn = $('#enterFullscreenBtn');
  const exitBtn = $('#fullscreenBtn');
  const active = Boolean(getFullscreenElement());
  const standalone = !active && isStandalonePwa();

  if (enterBtn) {
    enterBtn.classList.toggle('hidden', standalone || active);
  }
  if (exitBtn) {
    exitBtn.classList.toggle('hidden', standalone || !active);
    exitBtn.classList.toggle('is-fs', active);
    exitBtn.setAttribute('aria-label', '缩小恢复');
    exitBtn.setAttribute('title', '缩小恢复（退出全屏）');
  }
}

function openFullscreenGuide() {
  $('#fullscreenGuideScrim')?.classList.remove('hidden');
}

async function exitFullscreen() {
  unlockAudio();
  if (!getFullscreenElement()) {
    syncFullscreenBtn();
    return;
  }
  const exitFn = document.exitFullscreen
    || document.webkitExitFullscreen
    || document.mozCancelFullScreen
    || document.msExitFullscreen;
  if (exitFn) {
    try {
      await exitFn.call(document);
    } catch (_) {}
  }
  syncFullscreenBtn();
  setTimeout(resizeFxCanvas, 120);
}

async function enterFullscreen() {
  unlockAudio();
  if (getFullscreenElement()) {
    syncFullscreenBtn();
    return;
  }
  const root = document.documentElement;
  const reqFn = root.requestFullscreen
    || root.webkitRequestFullscreen
    || root.mozRequestFullScreen
    || root.msRequestFullscreen;
  if (!reqFn) {
    openFullscreenGuide();
    return;
  }
  try {
    const ret = reqFn.call(root, { navigationUI: 'hide' });
    if (ret && typeof ret.then === 'function') await ret;
    setTimeout(() => {
      syncFullscreenBtn();
      resizeFxCanvas();
      if (!getFullscreenElement()) openFullscreenGuide();
    }, 180);
  } catch (_) {
    openFullscreenGuide();
  }
}

function bindModals() {
  $('#learnerModalBtn').onclick = () => { unlockAudio(); openLearnerModal(); };
  const simBannerBtn = $('#simBanner');
  if (simBannerBtn) simBannerBtn.onclick = () => { unlockAudio(); openLearnerModal(); };
  const enterFsBtn = $('#enterFullscreenBtn');
  const exitFsBtn = $('#fullscreenBtn');
  if (enterFsBtn) enterFsBtn.onclick = () => { enterFullscreen(); };
  if (exitFsBtn) exitFsBtn.onclick = () => { exitFullscreen(); };
  if (enterFsBtn || exitFsBtn) {
    ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'].forEach((evt) => {
      document.addEventListener(evt, () => {
        syncFullscreenBtn();
        setTimeout(resizeFxCanvas, 120);
      });
    });
    syncFullscreenBtn();
  }
  $('#mapModalBtn').onclick = () => { unlockAudio(); openMapModal(); };
  $('#settingsModalBtn').onclick = () => { unlockAudio(); openSettingsModal(); };
  const levelModalBtn = $('#levelModalBtn');
  if (levelModalBtn) levelModalBtn.onclick = () => { unlockAudio(); playXylophone(3); openLevelModal(); };
  const levelUpOkBtn = $('#levelUpOkBtn');
  if (levelUpOkBtn) levelUpOkBtn.onclick = () => { $('#levelUpModalScrim').classList.add('hidden'); };

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.closeModal;
      if (id === 'learnerModalScrim') closeLearnerModal();
      else if (id === 'settingsModalScrim') closeSettingsModal();
      else $(`#${id}`).classList.add('hidden');
    };
  });
  document.querySelectorAll('.modal-scrim').forEach((scrim) => {
    scrim.addEventListener('click', (e) => {
      if (e.target === scrim) {
        if (scrim.id === 'learnerModalScrim') closeLearnerModal();
        else if (scrim.id === 'settingsModalScrim') closeSettingsModal();
        else scrim.classList.add('hidden');
      }
    });
  });

  // 左上角切换角色家长门禁
  $('#learnerGateForm').onsubmit = (e) => {
    e.preventDefault();
    if (Number($('#learnerGateInput').value) === state.learnerGateAnswer) {
      state.learnerUnlocked = true;
      $('#learnerGate').classList.add('hidden');
      renderLearnerPicker();
      $('#learnerPickerGrid').classList.remove('hidden');
    } else {
      $('#learnerGateError').classList.remove('hidden');
    }
  };
function bindTripleTapUnlock(btn, baseLabel, onUnlock, windowMs = 1200) {
  if (!btn) return () => {};
  const getLabel = typeof baseLabel === 'function' ? baseLabel : () => baseLabel;
  let tapCount = 0;
  let resetTimer = null;
  const reset = () => {
    tapCount = 0;
    clearTimeout(resetTimer);
    resetTimer = null;
    btn.classList.remove('holding');
    btn.textContent = getLabel();
  };
  btn.textContent = getLabel();
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    tapCount += 1;
    clearTimeout(resetTimer);
    if (tapCount >= 3) {
      reset();
      onUnlock();
      return;
    }
    resetTimer = setTimeout(reset, windowMs);
  });
  return reset;
}

  const lHoldBtn = $('#learnerHoldUnlockBtn');
  state._resetLearnerTap = bindTripleTapUnlock(lHoldBtn, () => L('或者连续快点这里 3 下解锁', 'Or tap here 3 times quickly to unlock'), () => {
    state.learnerUnlocked = true;
    $('#learnerGate').classList.add('hidden');
    renderLearnerPicker();
    $('#learnerPickerGrid').classList.remove('hidden');
  });

  document.querySelectorAll('[data-settings-tab]').forEach((btn) => {
    btn.onclick = () => switchSettingsTab(btn.dataset.settingsTab);
  });

  $('#gateForm').onsubmit = (e) => {
    e.preventDefault();
    if (Number($('#gateInput').value) === state.gateAnswer) {
      state.parentUnlocked = true;
      switchSettingsTab('parent');
    } else {
      $('#gateError').classList.remove('hidden');
    }
  };

  const holdBtn = $('#holdUnlockBtn');
  state._resetParentTap = bindTripleTapUnlock(holdBtn, () => L('或者连续快点这里 3 下解锁', 'Or tap here 3 times quickly to unlock'), () => {
    state.parentUnlocked = true;
    switchSettingsTab('parent');
  });

  $('#parentNoteForm').onsubmit = async (e) => {
    e.preventDefault();
    const note = $('#parentNoteInput').value.trim();
    if (!note) return;
    try {
      await apiJson('/api/edu/note', {
        learner_id: getEffectiveLearner()?.id || state.learnerId,
        module: isToyboxLearner() ? 'rongbao' : (state.view === 'world' ? 'hanzi' : state.activeModule),
        note,
      });
      $('#parentNoteInput').value = '';
      showToast('已保存家长观察');
      loadParentContent();
    } catch (err) {
      showToast(err.message);
    }
  };

  $('#celebrateMapBtn').onclick = () => {
    $('#celebrateModalScrim').classList.add('hidden');
    openIsland(state.islandId, state.islandSections[state.islandId]);
  };
  $('#unlockGoBtn').onclick = () => {
    const req = state.unlockTarget;
    $('#unlockModalScrim').classList.add('hidden');
    if (req?.island_id && req?.node_id) {
      if (req.section) state.islandSections[req.island_id] = req.section;
      openNode(req.island_id, req.node_id);
    } else {
      openWorldMap();
    }
  };
  $('#celebrateNextBtn').onclick = () => {
    $('#celebrateModalScrim').classList.add('hidden');
    if (state.celebrateNextNode) {
      if (state.celebrateNextNode.groupIdx !== undefined && state.hanziUnitAllItems.length > 5) {
        const gi = state.celebrateNextNode.groupIdx;
        state.hanziGroupIdx = gi;
        state.sessionItems = state.hanziUnitAllItems.slice(gi * 4, gi * 4 + 4);
        state.sessionIdx = 0;
        state.sessionDone = new Set();
        state.sessionFinished = false;
        startHanziStep('demo');
      } else {
        openNode(state.celebrateNextNode.islandId, state.celebrateNextNode.nodeId);
      }
    } else {
      openWorldMap();
    }
  };

  const openFbBtn = $('#openFeedbackModalBtn');
  if (openFbBtn) openFbBtn.onclick = () => openFeedbackModal();
  const openDonateBtn = $('#openDonateModalBtn');
  if (openDonateBtn) openDonateBtn.onclick = () => openDonateModal();

  const eyeOverlay = $('#eyeRestOverlay');
  if (eyeOverlay) {
    eyeOverlay.addEventListener('pointerdown', () => {
      if (state.eyeRestNeedVoice) {
        unlockAudio();
        state.eyeRestNeedVoice = false;
        playAudio('ui_rest_lock');
      }
    });
  }
  const eyeReplayBtn = $('#eyeRestReplayBtn');
  if (eyeReplayBtn) {
    eyeReplayBtn.onclick = () => {
      unlockAudio();
      state.eyeRestNeedVoice = false;
      playAudio('ui_rest_lock');
    };
  }
  const eyeParentBtn = $('#eyeRestParentBtn');
  if (eyeParentBtn) {
    eyeParentBtn.onclick = () => {
      const gate = $('#eyeRestParentGate');
      if (!gate) return;
      const willOpen = gate.classList.contains('hidden');
      gate.classList.toggle('hidden', !willOpen);
      if (willOpen) {
        const a = 11 + Math.floor(Math.random() * 14);
        const b = 3 + Math.floor(Math.random() * 9);
        state.eyeRestGateAnswer = a + b;
        $('#eyeRestGateQuestion').textContent = `${a} + ${b} = ?`;
        $('#eyeRestGateInput').value = '';
        $('#eyeRestGateError').classList.add('hidden');
        setTimeout(() => $('#eyeRestGateInput')?.focus(), 60);
      }
    };
  }
  const eyeGateForm = $('#eyeRestGateForm');
  if (eyeGateForm) {
    eyeGateForm.onsubmit = (e) => {
      e.preventDefault();
      if (Number($('#eyeRestGateInput').value) === state.eyeRestGateAnswer) {
        finishEyeRest(true);
      } else {
        $('#eyeRestGateError').classList.remove('hidden');
      }
    };
  }
  const fbForm = $('#feedbackForm');
  if (fbForm) {
    fbForm.onsubmit = async (e) => {
      e.preventDefault();
      const content = $('#fbContent').value.trim();
      if (!content) { showToast('请先写点留言内容'); return; }
      try {
        await apiJson('/api/edu/feedback', {
          category: $('#fbCategory').value,
          sender_name: $('#fbSenderName').value.trim() || state.data?.family?.guardian_name || '家长',
          title: $('#fbTitle').value.trim(),
          content,
          learner_id: state.learnerId,
        });
        $('#fbTitle').value = '';
        $('#fbContent').value = '';
        showToast('已提交留言，感谢反馈！');
        loadFeedbackModal();
      } catch (err) {
        showToast(err.message);
      }
    };
  }
}

async function loadFeedbackModal() {
  const listEl = $('#fbThreadList');
  if (!listEl) return;
  try {
    const res = await apiJson('/api/edu/feedback');
    const threads = res.threads || [];
    if (!threads.length) {
      listEl.innerHTML = '<div class="note-item">还没有留言，欢迎写下第一条建议或共创想法。</div>';
      return;
    }
    const statusMap = { open: '待回复', replied: '已回复', resolved: '已解决' };
    listEl.innerHTML = threads.map((t) => `
      <div class="fb-thread-card">
        <div class="fb-thread-head">
          <b>[${esc(t.category)}] ${esc(t.title)}</b>
          <span class="fb-status fb-${esc(t.status)}">${statusMap[t.status] || t.status}</span>
        </div>
        <div class="fb-msgs">
          ${(t.messages || []).map((m) => `
            <div class="fb-msg ${m.sender_role === 'platform' ? 'is-platform' : ''}">
              <small>${m.sender_role === 'platform' ? '🛠️ ' : '👨‍👩‍👧 '}${esc(m.sender_name)} · ${esc((m.created_at || '').slice(5, 16))}</small>
              <div>${esc(m.content)}</div>
            </div>`).join('')}
        </div>
      </div>`).join('');
  } catch (err) {
    listEl.innerHTML = `<div class="note-item">加载失败：${esc(err.message)}</div>`;
  }
}

function openFeedbackModal() {
  $('#feedbackModalScrim').classList.remove('hidden');
  loadFeedbackModal();
}

function openDonateModal() {
  const s = state.data?.site_settings || {};
  const sp = s.site_profile || {};
  const dn = s.donation || {};
  const repoUrl = String(sp.repo_url || '').trim() || 'https://github.com/chendlcom/manman-academy';
  const donateUrl = String(dn.donate_url || '').trim();
  const qrData = String(dn.qr_image_data || '').trim();
  const showDonate = dn.enabled !== false && Boolean(donateUrl || qrData);
  $('#donateHeadline').textContent = L('关于慢慢学院', 'About Manman Academy');
  $('#donateBody').innerHTML = I18N
    ? I18N.aboutHtml({ repoUrl, donateUrl, qrData, showDonate, dn, mode: 'play' })
    : '';
  $('#donateModalScrim').classList.remove('hidden');
}

/* ==================== 启动 ==================== */
function setChromeVisible(visible) {
  const val = visible ? '' : 'none';
  ['#learnerModalBtn', '#energyPill', '#simBanner', '.corner-tr', '#mascotDock'].forEach((sel) => {
    const el = $(sel);
    if (el) el.style.display = val;
  });
}

// Keep each tab on its own child. Guardian previews and unlock state never persist.
const LAST_CHILD_KEY = 'fe_play_child_v1';

function lastChildInTab() {
  try {
    return sessionStorage.getItem(LAST_CHILD_KEY) || '';
  } catch {
    return '';
  }
}

async function loadBootstrap(learnerId = '', simulateId = '') {
  clearGameTimers();
  state.hanziRenderToken += 1;
  const params = new URLSearchParams();
  if (learnerId) {
    params.set('learner', learnerId);
  } else {
    const savedChild = lastChildInTab();
    if (savedChild) params.set('resume_child', savedChild);
  }
  if (simulateId) params.set('simulate', simulateId);
  const qs = params.toString() ? `?${params.toString()}` : '';
  state.data = await apiJson(`/api/edu/bootstrap${qs}`);
  const initialLearned = Array.isArray(state.data.learned_hanzi_chars) ? state.data.learned_hanzi_chars : [];
  state.learnedHanziChars = new Set(initialLearned);
  state.gameHanziStats = { ...(state.data.game_hanzi_stats || {}) };
  state.gameHanziLastBatch = [];
  state.hanziUnitAllItems = [];
  state.hanziGroupIdx = 0;
  setChromeVisible(true);
  state.learnerId = state.data?.learner?.id || learnerId || '';
  state.simulateLearnerId = state.data?.simulating?.id || '';
  if (state.learnerId && !isGuardianLearner() && !state.simulateLearnerId) {
    try {
      sessionStorage.setItem(LAST_CHILD_KEY, state.learnerId);
    } catch {
      // Storage can be disabled. The current session can still play and switch.
    }
  }
  const isToy = isToyboxLearner();
  state.view = isToy ? 'rongbao' : 'world';
  state.activeModule = isToy ? 'rongbao' : 'english';
  state.nodeId = '';
  const initialProg = state.data.progression || null;
  state.stars = Number(initialProg?.total_stars ?? state.data.today?.stars ?? 0);
  state.lastNotifiedLevel = Math.max(1, Number(initialProg?.level || 1));
  state.eggs = 0;
  state.hanziDone = new Set(initialLearned);
  state.sessionDone = new Set();
  state.streak = 0;
  state.restNotified = false;
  if (initialProg) {
    updateProgressionUI(initialProg, { allowCelebrate: false });
  } else {
    $('#starCount').textContent = String(state.stars);
  }
  $('#eggCount').textContent = '0';
  $('#eggPill').classList.add('hidden');
  applyAppearance();
  updateEnergyUI(state.data.today);
  if (isSimulatingChild()) {
    setMascot(
      'idle',
      isToy ? L('模拟体验声音玩具箱，点卡片试试看！', 'Previewing Toybox — tap any card!') : L('模拟体验中，全关卡免锁且不记分！', 'Preview mode — unlocked & not saved!'),
      isToy ? 'guide_rongbao' : 'world_welcome',
    );
  } else if (isToy) {
    setMascot('idle', L('点一张大卡片听声音吧！', 'Tap a big card to listen!'), 'guide_rongbao');
  } else {
    setMascot('idle', L('选一座小岛开始探险吧！', 'Pick an island to explore!'), 'world_welcome');
  }
  renderActiveStage();
  initEyeRestForCurrentLearner();
  resetIdleTimer();
}

function init() {
  resizeFxCanvas();
  window.addEventListener('resize', resizeFxCanvas);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') eyeRestTick();
  });
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    closeLearnerModal();
    closeSettingsModal();
    loadBootstrap().catch(() => window.location.reload());
  });
  document.body.addEventListener('pointerdown', () => { unlockAudio(); resetIdleTimer(); });
  document.body.addEventListener('keydown', resetIdleTimer);

  const replayMascot = () => {
    unlockAudio();
    playXylophone(2);
    setMascot('happy');
    playAudio(state.lastAudioKey || (isToyboxLearner() ? 'guide_rongbao' : 'world_welcome'));
  };
  $('#mascotBtn').onclick = replayMascot;
  $('#mascotBubble').onclick = replayMascot;

  function renderAuthRequiredCard() {
    setChromeVisible(false);
    const sw = I18N ? I18N.switcherHtml() : '';
    $('#stage').innerHTML = `
      <div class="game-panel" style="max-width:440px;margin:auto;text-align:center;padding:28px 24px;">
        <div class="gate-card-lang-top">${sw}</div>
        <div style="font-size:48px;margin-bottom:8px;">🏠</div>
        <h2 style="margin:0 0 8px;">${L('请爸爸妈妈先登录家庭账号', 'Please ask a parent to sign in')}</h2>
        <p style="margin:0 0 18px;color:#64748b;font-size:14px;line-height:1.6;">${L('这个家庭已开启账号保护，登录家庭账号后就能直接回到孩子的学习主页。', 'This family space is protected. Sign in to return straight to Play Home.')}</p>
        <a class="btn-action primary" href="/about#login" style="display:inline-flex;align-items:center;justify-content:center;text-decoration:none;padding:12px 24px;">${L('前往登录慢慢学院 ▶', 'Sign In to Manman Academy ▶')}</a>
      </div>`;
  }

  let needsAuthGate = false;
  window.addEventListener('mma:langchange', () => {
    if (needsAuthGate || !state.data) {
      renderAuthRequiredCard();
      return;
    }
    const isToy = isToyboxLearner();
    applyAppearance();
    updateEyeRestBadge();
    state._resetLearnerTap?.();
    state._resetParentTap?.();
    if (isSimulatingChild()) {
      setMascot('idle', isToy ? L('模拟体验声音玩具箱，点卡片试试看！', 'Previewing Toybox — tap any card!') : L('模拟体验中，全关卡免锁且不记分！', 'Preview mode — unlocked & not saved!'));
    } else if (state.view === 'world') {
      setMascot('idle', L('选一座小岛开始探险吧！', 'Pick an island to explore!'));
    } else if (state.view === 'island' && state.islandId) {
      const isl = getIsland(state.islandId);
      const chosen = state.islandSections[state.islandId] || isl?.recommended_section || '';
      const [tip, key] = getIslandWelcome(state.islandId, chosen, isl);
      setMascot('guide', tip, key);
    } else if (isToy) {
      setMascot('idle', L('点一张大卡片听声音吧！', 'Tap a big card to listen!'));
    }
    renderActiveStage();
    if (!$('#settingsModalScrim').classList.contains('hidden')) {
      renderPrefsPane();
      if (!$('#parentContent').classList.contains('hidden')) loadParentContent();
    }
    if (!$('#mapModalScrim').classList.contains('hidden')) openMapModal();
    if (!$('#levelModalScrim').classList.contains('hidden')) renderLevelModal();
    if (!$('#donateModalScrim').classList.contains('hidden')) openDonateModal();
  });

  bindModals();
  loadBootstrap().catch((err) => {
    if (err.status === 401 || err.code === 'auth_required') {
      needsAuthGate = true;
      renderAuthRequiredCard();
      return;
    }
    $('#stage').innerHTML = `<div class="game-panel" style="text-align:center;"><h2>${L('加载失败', 'Load Failed')}</h2><p>${esc(err.message)}</p></div>`;
  });
}

init();
