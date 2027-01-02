/* Shared Chinese/English i18n runtime across Landing, Play, Family Admin, Platform Admin, and Admin Portal */
(() => {
  'use strict';

  const STORAGE_KEY = 'mma_lang';
  const SUPPORTED = ['zh', 'en'];

  function normalizeLang(v) {
    const s = String(v || '').trim().toLowerCase();
    if (s === 'en' || s.startsWith('en-')) return 'en';
    return 'zh';
  }

  function detectInitialLang() {
    try {
      const qs = new URLSearchParams(window.location.search || '');
      const urlLang = qs.get('lang');
      if (urlLang && SUPPORTED.includes(urlLang.toLowerCase())) {
        const norm = normalizeLang(urlLang);
        try { localStorage.setItem(STORAGE_KEY, norm); } catch (_) {}
        return norm;
      }
    } catch (_) {}
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch (_) {}
    return 'zh';
  }

  let currentLang = detectInitialLang();
  const dict = Object.create(null);
  const origText = new WeakMap();
  const origHtml = new WeakMap();
  const origAttr = new WeakMap();
  let pageMeta = { titleZh: document.title, titleEn: '', descZh: '', descEn: '' };
  const descEl = document.querySelector('meta[name="description"]');
  if (descEl) pageMeta.descZh = descEl.getAttribute('content') || '';

  function syncHtmlAttrs() {
    document.documentElement.lang = currentLang === 'en' ? 'en' : 'zh-CN';
    document.documentElement.dataset.lang = currentLang;
  }
  syncHtmlAttrs();

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getLang() {
    return currentLang;
  }

  function isEn() {
    return currentLang === 'en';
  }

  function pick(zh, en) {
    return isEn() ? en : zh;
  }

  function register(enMap) {
    if (!enMap || typeof enMap !== 'object') return;
    Object.assign(dict, enMap);
    if (isEn()) applyDom(document);
  }

  function setPageMeta({ titleZh, titleEn, descZh, descEn } = {}) {
    if (titleZh !== undefined) pageMeta.titleZh = titleZh;
    if (titleEn !== undefined) pageMeta.titleEn = titleEn;
    if (descZh !== undefined) pageMeta.descZh = descZh;
    if (descEn !== undefined) pageMeta.descEn = descEn;
    applyPageMeta();
  }

  function applyPageMeta() {
    if (isEn()) {
      if (pageMeta.titleEn) document.title = pageMeta.titleEn;
      if (descEl && pageMeta.descEn) descEl.setAttribute('content', pageMeta.descEn);
    } else {
      if (pageMeta.titleZh) document.title = pageMeta.titleZh;
      if (descEl && pageMeta.descZh) descEl.setAttribute('content', pageMeta.descZh);
    }
  }

  function rememberAttr(el, attr) {
    let map = origAttr.get(el);
    if (!map) {
      map = Object.create(null);
      origAttr.set(el, map);
    }
    if (!(attr in map)) {
      map[attr] = el.getAttribute(attr) ?? '';
    }
    return map[attr];
  }

  function applyDom(root = document) {
    syncHtmlAttrs();
    applyPageMeta();

    const en = isEn();
    const q = (sel) => {
      const list = [...root.querySelectorAll(sel)];
      if (root instanceof Element && root.matches(sel)) list.unshift(root);
      return list;
    };

    for (const el of q('[data-i18n]')) {
      const key = el.getAttribute('data-i18n');
      if (!origText.has(el)) origText.set(el, el.textContent);
      if (en && key && dict[key] !== undefined) {
        el.textContent = dict[key];
      } else if (!en) {
        el.textContent = origText.get(el);
      }
    }

    for (const el of q('[data-i18n-html]')) {
      const key = el.getAttribute('data-i18n-html');
      if (!origHtml.has(el)) origHtml.set(el, el.innerHTML);
      if (en && key && dict[key] !== undefined) {
        el.innerHTML = dict[key];
      } else if (!en) {
        el.innerHTML = origHtml.get(el);
      }
    }

    const attrPairs = [
      ['data-i18n-placeholder', 'placeholder'],
      ['data-i18n-aria', 'aria-label'],
      ['data-i18n-title', 'title'],
    ];
    for (const [dataAttr, realAttr] of attrPairs) {
      for (const el of q(`[${dataAttr}]`)) {
        const key = el.getAttribute(dataAttr);
        const fallback = rememberAttr(el, realAttr);
        if (en && key && dict[key] !== undefined) {
          el.setAttribute(realAttr, dict[key]);
        } else if (!en) {
          el.setAttribute(realAttr, fallback);
        }
      }
    }

    for (const btn of q('[data-set-lang]')) {
      const target = normalizeLang(btn.getAttribute('data-set-lang'));
      const active = target === currentLang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    }

    for (const btn of q('[data-toggle-lang]')) {
      const label = btn.querySelector('span') || btn;
      label.textContent = en ? '中' : 'EN';
      btn.setAttribute('aria-label', en ? '切换到中文' : 'Switch to English');
      btn.setAttribute('title', en ? '切换到中文' : 'Switch to English');
    }
  }

  function setLang(next, { persist = true, notify = true } = {}) {
    const norm = normalizeLang(next);
    const changed = norm !== currentLang;
    currentLang = norm;
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, norm); } catch (_) {}
      try {
        const url = new URL(window.location.href);
        const urlLang = url.searchParams.get('lang');
        if (urlLang !== null && normalizeLang(urlLang) !== norm) {
          url.searchParams.delete('lang');
          window.history.replaceState(null, '', url.pathname + url.search + url.hash);
        }
      } catch (_) {}
    }
    if (window.MetricHelp && typeof window.MetricHelp.close === 'function') {
      window.MetricHelp.close(false);
    }
    applyDom(document);
    if (notify && changed) {
      window.dispatchEvent(new CustomEvent('mma:langchange', { detail: { lang: norm } }));
    }
  }

  function toggleLang() {
    setLang(isEn() ? 'zh' : 'en');
  }

  function switcherHtml(extraClass = '') {
    const cls = extraClass ? ` ${esc(extraClass)}` : '';
    const zhActive = !isEn() ? ' active' : '';
    const enActive = isEn() ? ' active' : '';
    return `<div class="lang-switch${cls}" role="group" aria-label="Language">` +
      `<button type="button" data-set-lang="zh" class="${zhActive.trim()}" aria-pressed="${String(!isEn())}">中文</button>` +
      `<button type="button" data-set-lang="en" class="${enActive.trim()}" aria-pressed="${String(isEn())}">EN</button>` +
      `</div>`;
  }

  // Event delegation for language controls
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    const setBtn = t.closest('[data-set-lang]');
    if (setBtn) {
      e.preventDefault();
      setLang(setBtn.getAttribute('data-set-lang'));
      return;
    }
    const togBtn = t.closest('[data-toggle-lang]');
    if (togBtn) {
      e.preventDefault();
      toggleLang();
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY || !e.newValue) return;
    const norm = normalizeLang(e.newValue);
    if (norm !== currentLang) {
      setLang(norm, { persist: false, notify: true });
    }
  });

  // ==================== Domain Dictionaries ====================
  const STAGES_EN = {
    sprout_1_3: {
      name: 'Sprout Sensory',
      title: 'S1 Sprout Sensory Mode',
      age: '1.5–3 yrs',
      summary: 'No-pressure big-card sound toybox: tap to hear and play, no right/wrong or stars lock.',
    },
    preschool_3_6: {
      name: 'Wonder Preschool',
      title: 'S2 Wonder Preschool Mode',
      age: '3–6 yrs',
      summary: 'Illustrated exploration islands with voice and large visuals for number sense, listening, and life habits.',
    },
    primary_low_6_8: {
      name: 'Foundation Quest',
      title: 'S3 Foundation Quest Mode',
      age: '6–8 yrs',
      summary: 'Five interactive islands covering Chinese Hanzi stroke order, Mandarin Pinyin, Make-10/Break-10 math, English listening, and AI literacy.',
    },
    primary_high_9_12: {
      name: 'Explorer Camp',
      title: 'S4 Explorer Camp Mode',
      age: '9–12 yrs',
      summary: 'Focused reading, multi-step logic, science inquiry, and practical AI literacy.',
    },
    teen_12_15: {
      name: 'Teen Discovery',
      title: 'S5 Teen Discovery Mode',
      age: '12–15 yrs',
      summary: 'Independent research, structured reasoning, and responsible AI creation.',
    },
  };

  const ISLANDS_EN = {
    s1_sounds: 'Sounds & World',
    s1_shapes: 'Colors, Shapes & Sizes',
    s1_habits: 'Body, Feelings & Habits',
    s1_bilingual: 'Bilingual Nursery Rhymes',
    s2_life: 'Life & Habits Island',
    english: 'English Island',
    chinese: 'Chinese Island',
    math: 'Math Island',
    ai: 'AI Island',
    games: 'Games Island',
  };

  const NODES_EN = {
    // S1
    s1_sounds_n1: 'Animal & Vehicle Sounds',
    s1_shapes_n1: 'Shapes & Colors Box',
    s1_habits_n1: 'Feelings & Habits Box',
    s1_bilingual_n1: 'Bilingual Nursery Box',
    // S2 Life
    life_n1: 'Seasons & Weather',
    life_n2: 'Fruits & Animals',
    life_n3: 'Safety Guardian',
    life_n4: 'Good Habits',
    // English
    en_n1: 'Animal Friends',
    en_n2: 'Rainbow Colors',
    en_n3: 'Nature & Food',
    en_n4: 'Travel & Numbers',
    en_n5: 'Final Challenge',
    en_n6: 'Tasty Snacks',
    en_n7: 'Body & Backpack',
    // Chinese (Listening, Pinyin, Hanzi)
    ls_n1: 'Sound Riddles',
    ls_n2: 'Opposites',
    ls_n3: 'Measure Words',
    py_n1: 'an/ang Valley',
    py_n2: 'an/ang Harbor',
    py_n3: 'en/eng Cottage',
    py_n4: 'en/eng Wind Valley',
    py_n5: 'in/ing Star City',
    py_n6: 'in/ing Bell Woods',
    py_n7: 'Campus & Meals',
    py_n8: 'Music & Sunshine',
    hz_n1: 'Nature',
    hz_n2: 'Weather',
    hz_n3: 'Countryside',
    hz_n4: 'Directions',
    hz_n5: 'Travel',
    hz_n6: 'Art & Books',
    hz_n7: 'Feelings',
    hz_n8: 'Strength',
    hz_n9: 'Tricky Strokes',
    hz_n10: 'Spring',
    hz_n11: 'Body',
    hz_n12: 'Heaven & Earth',
    hz_n13: 'Growth',
    hz_s1_u1: 'G1A Unit 1',
    hz_s1_u2: 'G1A Unit 2',
    hz_s1_u3: 'G1A Unit 3',
    hz_s1_u4: 'G1A Unit 4',
    hz_s1_u5: 'G1A Unit 5',
    hz_s1_u6: 'G1A Unit 6',
    hz_s2_u1: 'G1B Unit 1',
    hz_s2_u2: 'G1B Unit 2',
    hz_s2_u3: 'G1B Unit 3',
    hz_s2_u4: 'G1B Unit 4',
    hz_s2_u5: 'G1B Unit 5',
    hz_s2_u6: 'G1B Unit 6',
    hz_s2_u7: 'G1B Unit 7',
    hz_s2_u8: 'G1B Unit 8',
    // Math
    ns_n1: 'Count 1–5',
    ns_n2: 'Count 6–10',
    ns_n3: 'Compare Sizes',
    ns_n4: 'Shapes & Patterns',
    ma_n1: 'Make-10: 9 Basics',
    ma_n2: 'Make-10: 9+ More',
    ma_n3: 'Make-10 with 8',
    ma_n4: 'Make-10 with 7',
    ma_n5: 'Make-10 with 6',
    ma_n6: 'Bonus Challenge',
    br_n1: 'Subtract 9',
    br_n2: 'Subtract 8',
    br_n3: 'Subtract 7',
    br_n4: 'Subtract 6 & 5',
    dir_n1: 'Find the Anchor',
    dir_n2: 'Up, Down, Left, Right',
    dir_n3: 'Who Is Where',
    dir_n4: 'Line Up: Front & Back',
    dir_n5: 'Build the Floors',
    clk_n1: 'Read O’Clock',
    clk_n2: 'Read Half Past',
    rmb_n1: 'Yuan & Jiao Coins',
    rmb_n2: 'Little Cashier',
    // AI
    ai_n1: 'Eyes & Ears',
    ai_n2: 'Teach It to Sort',
    ai_n3: 'Guess What’s Next',
    ai_n4: 'Say It Clearly',
    ai_n5: 'AI Boundaries',
    // Games
    gm_n1: 'Bubble Pop English',
    gm_n2: 'Catch the Pinyin Cloud',
    gm_n3: 'Make-10 Rocket',
    gm_n4: 'Hanzi Memory Match',
  };

  const MODULES_EN = {
    hanzi: 'Featured Writing',
    hanzi_g1s1: 'Grade 1A Writing',
    hanzi_g1s2: 'Grade 1B Writing',
    pinyin: 'Chinese · Pinyin Listening',
    math: 'Math · Make-10',
    break10: 'Math · Break-10',
    direction: 'Math · Direction & Position',
    english: 'English Island',
    rongbao: 'S1 Sensory Toybox',
    game: 'Games Island',
    ai: 'AI Literacy',
    custom: 'Interactive Exploration',
  };

  const STYLES_EN = {
    storybook: { name: 'Storybook Warm', desc: 'Cream paper feel · Eye-friendly palette' },
    candy: { name: 'Bright Candy', desc: 'Vibrant rainbow · 3D tactile buttons' },
  };

  const COMPANIONS_EN = {
    mengke: { name: 'Starry Sprite', desc: 'Magic stars · Gentle encouragement' },
    truck: { name: 'Truck Buddy', desc: 'Building blocks · Quest captain' },
  };

  const LEVEL_PHASES_EN = {
    '萌芽启程': 'Sprout Launch',
    '群岛航行': 'Island Voyage',
    '智慧远航': 'Wisdom Odyssey',
    '星海筑梦': 'Starfield Dreams',
  };

  const LEVEL_TITLES_EN = {
    1: 'Little Sprout',
    2: 'Bright Spark',
    3: 'Tiny Explorer',
    4: 'Star Catcher',
    5: 'Island Guide',
    6: 'Wind Captain',
    7: 'Treasure Scout',
    8: 'Wise Owl',
    9: 'Star Observer',
    10: 'Archipelago Star',
    11: 'Wisdom Pilot',
    12: 'Logic Maker',
    13: 'Young Scholar',
    14: 'Curious Pioneer',
    15: 'Grand Adventurer',
    16: 'Moonlight Sailor',
    17: 'Star Dreamer',
    18: 'Astral Voyager',
    19: 'Cosmos Finder',
    20: 'Galaxy Builder',
  };

  const INTEGRATION_EN = {
    enabled: ['Enabled', 'Family Agent API is enabled with an active token'],
    pending_token: ['Needs token', 'Enabled, but generate a family token to connect'],
    disabled: ['Disabled', 'Family Agent API is turned off'],
    configured: ['Configured', 'Base URL and model name filled (connection not tested)'],
    incomplete: ['Incomplete', 'Fill in both base URL and model name'],
    unconfigured: ['Not set', 'Not configured yet'],
  };

  const EVENT_TYPES_EN = {
    enter_island: 'Entered Island',
    open_node: 'Opened Lesson',
    step_action: 'Interaction',
    mistake: 'Practice Hiccup',
    direction_mistake: 'Direction Mix-up',
    eye_rest_start: 'Eye Break Started',
    eye_rest_complete: 'Eye Break Done',
    eye_rest_parent_unlock: 'Parent Unlock',
    audio_replay: 'Replayed Audio',
    game_memory_mismatch: 'Memory Retry',
    island_open: 'Entered Island',
    ui_action: 'UI Action',
  };

  const FB_CATEGORY_EN = {
    '功能建议': 'Feature Idea',
    '内容纠错': 'Content Fix',
    '陪学困惑': 'Parenting Question',
    '共创共建': 'Co-creation',
    '其他': 'Other',
  };

  const FB_STATUS_EN = {
    open: 'Awaiting Reply',
    replied: 'Replied',
    resolved: 'Resolved',
  };

  const WEEKDAYS_EN = {
    '周日': 'Sun', '周一': 'Mon', '周二': 'Tue', '周三': 'Wed',
    '周四': 'Thu', '周五': 'Fri', '周六': 'Sat',
  };

  const ERROR_EN = {
    '请爸爸妈妈先登录慢慢学院家庭账号': 'Please ask a parent to sign in first.',
    '请先登录家庭账号': 'Please sign in to your family account first.',
    '请先登录平台管理员账号': 'Please sign in as a platform administrator.',
    '账号或密码错误': 'Incorrect email/family name or password.',
    '家庭名称已被占用': 'That family name is already taken.',
    '该邮箱已被注册': 'That email address is already registered.',
    '当前平台暂停开放新家庭注册': 'New family registration is currently paused.',
    'API 不存在': 'API endpoint not found.',
    '禁止访问': 'Access denied.',
    '资源不存在': 'Resource not found.',
    '家庭已停用': 'This family account is disabled.',
    '请求体过大': 'Request payload is too large.',
    '请输入正确的旧密码': 'Current password is incorrect.',
    '请填写留言内容': 'Please enter your message.',
    '请先输入观察内容': 'Please enter an observation note.',
    '未配置大模型 API': 'No LLM API is configured yet.',
  };

  const CHEATSHEET_EN = {
    hanzi: [
      'Spot where the glowing stroke starts before tracing — no need to rush.',
      'Instead of “Wrong stroke!”, try “Let’s see where this Hanzi hides its tricky turn.”',
      'Trace once with the outline on, then try once from memory; celebrate direction over neatness.',
    ],
    pinyin: [
      'Mandarin front (-n) vs back (-ng) nasals take patient ears. Replay both cards side by side.',
      'Let your child feel the tongue tip touch behind the teeth (-n) vs lifting the back of the tongue (-ng).',
      'Pair sounds with real objects at home so Mandarin tones and finals feel playful.',
    ],
    math: [
      'Fill the ten-frame together before picking an answer so “make 10” becomes visual.',
      'Ask “How many empty slots are left in the box of ten?” instead of giving the sum.',
      'Bonus eggs never lose stars — encourage wild guesses and checking them on the grid.',
    ],
    break10: [
      'Always split the teen number into 10 + ones first, then take away from the 10-box.',
      'Say it aloud: “Take away from 10 first, then add back the ones waiting on the right.”',
      'Use coins or blocks on the table if your child prefers touching real items.',
    ],
    direction: [
      'Step 1: always tap the anchor object before the character “的” (of) first.',
      'Step 2: stand on that anchor and look up, down, left, right, front, or back.',
      'Practice at dinner: “What is to the left of the bowl? Who is in front of Mom?”',
    ],
    english: [
      'Replay the word freely — listening carefully matters more than picking quickly.',
      'Connect the English word with the Mandarin word or real item around the house.',
      'Keep sessions short and upbeat; celebrate recognizing the sound without rushing.',
    ],
    rongbao: [
      'Sit together and echo the card sounds playfully — 10 minutes is plenty for ages 1.5–3.',
      'Point to matching real objects nearby (cup, cat, rain) after tapping a card.',
      'There is no right or wrong here — curiosity and shared laughter are the whole goal.',
    ],
    game: [
      'Games reinforce English, Pinyin, Make-10, and Hanzi already seen on the islands.',
      'Pause briefly after a tricky round and replay the matching island lesson together.',
      'Cheer effort and first-try listening rather than speed.',
    ],
    ai: [
      'Ask “What clues did the computer use?” to build healthy curiosity about how AI works.',
      'Remind kids that AI makes mistakes too and needs clear instructions and human judgment.',
      'Turn everyday sorting or guessing games into playful AI-thinking chats.',
    ],
    custom: [
      'Read the prompt together first, then let your child tap and explain why.',
      'Treat wrong taps as clues rather than mistakes.',
      'Stop while curiosity is still high so tomorrow feels exciting.',
    ],
  };

  const INFANT_GUIDE_EN = [
    '0–18 months: keep screens off whenever possible; sing, read board books, and narrate daily routines.',
    '18–36 months: co-play for ~10 minutes per session and point from cards to real household items.',
    'Follow the eye-break reminder to look outside, stretch, and sip water together.',
  ];

  // ==================== Domain Helpers ====================
  function stageName(id, zhFallback = '') {
    return isEn() && STAGES_EN[id] ? STAGES_EN[id].name : (zhFallback || id || '');
  }
  function stageAge(id, zhFallback = '') {
    return isEn() && STAGES_EN[id] ? STAGES_EN[id].age : (zhFallback || '');
  }
  function stageTitle(id, zhFallback = '') {
    return isEn() && STAGES_EN[id] ? STAGES_EN[id].title : (zhFallback || stageName(id));
  }
  function stageSummary(id, zhFallback = '') {
    return isEn() && STAGES_EN[id] ? STAGES_EN[id].summary : (zhFallback || '');
  }
  function islandTitle(id, zhFallback = '') {
    return isEn() && ISLANDS_EN[id] ? ISLANDS_EN[id] : (zhFallback || id || '');
  }
  function nodeTitle(id, zhFallback = '') {
    return isEn() && NODES_EN[id] ? NODES_EN[id] : (zhFallback || id || '');
  }
  function moduleLabel(modKey, zhFallback = '') {
    return isEn() && MODULES_EN[modKey] ? MODULES_EN[modKey] : (zhFallback || modKey || '');
  }
  function styleName(id, zhFallback = '') {
    return isEn() && STYLES_EN[id] ? STYLES_EN[id].name : (zhFallback || id || '');
  }
  function styleDesc(id, zhFallback = '') {
    return isEn() && STYLES_EN[id] ? STYLES_EN[id].desc : (zhFallback || '');
  }
  function companionName(id, zhFallback = '') {
    return isEn() && COMPANIONS_EN[id] ? COMPANIONS_EN[id].name : (zhFallback || id || '');
  }
  function companionDesc(id, zhFallback = '') {
    return isEn() && COMPANIONS_EN[id] ? COMPANIONS_EN[id].desc : (zhFallback || '');
  }
  function levelTitle(level, zhFallback = '') {
    return isEn() && LEVEL_TITLES_EN[Number(level)] ? LEVEL_TITLES_EN[Number(level)] : (zhFallback || '');
  }
  function levelPhase(phaseZh) {
    return isEn() && LEVEL_PHASES_EN[phaseZh] ? LEVEL_PHASES_EN[phaseZh] : (phaseZh || '');
  }
  function integrationLabel(status) {
    if (isEn()) return INTEGRATION_EN[status] || ['—', 'No status available'];
    return null;
  }
  function eventTypeLabel(type, zhFallback = '') {
    return isEn() && EVENT_TYPES_EN[type] ? EVENT_TYPES_EN[type] : (zhFallback || type || '');
  }
  function feedbackCategory(zhCat) {
    return isEn() && FB_CATEGORY_EN[zhCat] ? FB_CATEGORY_EN[zhCat] : (zhCat || '');
  }
  function feedbackStatus(status) {
    if (isEn()) return FB_STATUS_EN[status] || status || '';
    return status === 'resolved' ? '已解决' : (status === 'replied' ? '已回复' : '待回复');
  }
  function formatWeekday(zhDay) {
    return isEn() && WEEKDAYS_EN[zhDay] ? WEEKDAYS_EN[zhDay] : (zhDay || '');
  }
  function formatRelativeDay(iso) {
    if (!iso) return pick('暂无', 'None');
    const day = String(iso).slice(0, 10);
    const nowSh = Date.now() + 8 * 3600 * 1000;
    const dt = new Date(nowSh);
    const today = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
    if (day === today) return pick('今天', 'Today');
    const yDt = new Date(nowSh - 86400 * 1000);
    const yesterday = `${yDt.getUTCFullYear()}-${String(yDt.getUTCMonth() + 1).padStart(2, '0')}-${String(yDt.getUTCDate()).padStart(2, '0')}`;
    if (day === yesterday) return pick('昨天', 'Yesterday');
    return day.slice(5);
  }
  function formatDurationMs(ms) {
    const n = Number(ms || 0);
    if (!n) return '—';
    if (n < 1000) return `${n}ms`;
    const sec = Math.round(n / 100) / 10;
    if (sec >= 60) {
      const mins = Math.round(sec / 6) / 10;
      return isEn() ? `${mins}m` : `${mins}分`;
    }
    return isEn() ? `${sec}s` : `${sec}秒`;
  }
  function formatNumber(n) {
    return Number(n || 0).toLocaleString(isEn() ? 'en-US' : 'zh-CN');
  }
  function translateError(msg) {
    const s = String(msg || '').trim();
    if (!isEn() || !s) return s;
    return ERROR_EN[s] || s;
  }

  function translateInsight(ins) {
    if (!isEn() || !ins) return ins;
    const title = String(ins.title || '');
    const text = String(ins.text || '');

    if (title === '等待开启新旅程') {
      const m = text.match(/近\s*(\d+)\s*天/);
      const days = m ? m[1] : '14';
      return {
        ...ins,
        title: 'Ready to Begin',
        text: `No practice records in the last ${days} days. Play one mini-lesson with your child to start building trends and independence insights.`,
      };
    }
    if (title === '陪学节奏') {
      const m = text.match(/近\s*(\d+)\s*天共活跃\s*(\d+)\s*天（累计约\s*([\d.]+)\s*分钟，达标\s*(\d+)\s*天）(?:，已连续陪学\s*(\d+)\s*天)?/);
      if (m) {
        return {
          ...ins,
          title: 'Study Rhythm',
          text: `Active ${m[2]} of the last ${m[1]} days (~${m[3]} min total, ${m[4]} goal day(s))${m[5] ? `, on a ${m[5]}-day streak` : ''}.`,
        };
      }
    }
    if (title === '独立性稳步上升') {
      const m = text.match(/([\d.]+)%[^0-9]+([\d.]+)%[^+0-9]+(\+[\d.]+)/);
      if (m) {
        return {
          ...ins,
          title: 'Growing Independence',
          text: `Independence rose from ${m[1]}% last period to ${m[2]}% (${m[3]} pp). Your child is trying more independently!`,
        };
      }
    }
    if (title === '挑战变难时的正常波动') {
      const m = text.match(/变化\s*([-\d.]+)[^0-9]+([\d.]+)%/);
      if (m) {
        return {
          ...ins,
          title: 'Normal Dip on Harder Tasks',
          text: `Independence shifted by ${m[1]} pp (now ${m[2]}%) — likely new concepts. Give a little extra thinking pause.`,
        };
      }
    }
    if (title === '独立性表现平稳') {
      const m = text.match(/稳定在\s*([\d.]+)%[^0-9]+([\d.]+)%/);
      if (m) {
        return {
          ...ins,
          title: 'Steady Independence',
          text: `Independence stayed steady around ${m[1]}% (previous period ${m[2]}%). Nice, calm pacing.`,
        };
      }
    }
    if (title === '本周期后半段更熟练' || title === '本周期起步记录') {
      const m = text.match(/前半段独立率\s*([\d.]+)%[^0-9]+([\d.]+)%（([+-]?[\d.]+)/);
      if (m) {
        return {
          ...ins,
          title: title === '本周期后半段更熟练' ? 'Stronger in the Second Half' : 'Early Baseline Recorded',
          text: `First half independence ${m[1]}% → second half ${m[2]}% (${m[3]} pp). Period-over-period comparisons appear after two full cycles.`,
        };
      }
    }
    if (title === '最顺手的探索模块') {
      const m = text.match(/「([^」]+)」完成\s*(\d+)\s*次，独立完成率达\s*([\d.]+)%/);
      if (m) {
        const modEntry = Object.entries(MODULES_EN).find(([, en]) => en === m[1]);
        const label = modEntry ? modEntry[1] : translateModuleLabelByZh(m[1]);
        return {
          ...ins,
          title: 'Strongest Module',
          text: `${label}: ${m[2]} attempts with ${m[3]}% independence — a great area to keep exploring.`,
        };
      }
    }
    if (title === '建议温柔巩固') {
      const m = text.match(/近期在\s*(.+?)\s*停顿或提示较多/);
      if (m) {
        return {
          ...ins,
          title: 'Gentle Review Suggested',
          text: `A few extra hints popped up in ${m[1]}. No rush — revisit one item a day in a playful way.`,
        };
      }
    }
    return ins;
  }

  function translateModuleLabelByZh(zh) {
    const map = {
      '语文 · 写字': MODULES_EN.hanzi,
      '语文 · 拼音': MODULES_EN.pinyin,
      '数学岛': MODULES_EN.math,
      '数学 · 破十法': MODULES_EN.break10,
      '数学 · 方向与位置': MODULES_EN.direction,
      '英语岛': MODULES_EN.english,
      '萌芽启蒙': MODULES_EN.rongbao,
      '游戏岛': MODULES_EN.game,
      'AI 岛': MODULES_EN.ai,
      '主题互动': MODULES_EN.custom,
      '通用观察': 'General Note',
    };
    return map[zh] || zh;
  }

  function translateParentCheatsheet(modKey, zhList) {
    if (isEn() && CHEATSHEET_EN[modKey]) return CHEATSHEET_EN[modKey];
    return Array.isArray(zhList) ? zhList : [];
  }

  function translateInfantGuide(zhList) {
    if (isEn()) return INFANT_GUIDE_EN;
    return Array.isArray(zhList) ? zhList : [];
  }

  function aboutHtml({ repoUrl = 'https://github.com/chendlcom/manman-academy', donateUrl = '', qrData = '', showDonate = false, dn = {}, mode = 'family' } = {}) {
    const btnPrimaryCls = mode === 'play' ? 'about-btn-primary' : 'btn primary sm';
    const btnGhostCls = mode === 'play' ? 'about-btn-ghost' : 'btn ghost sm';
    const rowCls = mode === 'play' ? 'parent-action-row' : 'row-actions';
    const qr = qrData ? `<img class="donate-qr-img" src="${esc(qrData)}" alt="${esc(pick('赞赏二维码', 'Donation QR code'))}">` : '';
    const link = donateUrl ? `<a class="${btnPrimaryCls}" href="${esc(donateUrl)}" target="_blank" rel="noopener">${esc(pick('前往支持链接 ↗', 'Open Support Link ↗'))}</a>` : '';
    const repo = `<a class="${btnGhostCls}" href="${esc(repoUrl)}" target="_blank" rel="noopener">${esc(pick('慢慢学院开源仓库（GitHub）↗', 'GitHub Repository ↗'))}</a>`;

    const donateSection = showDonate ? `
      <div class="about-section donate-section">
        <h3>${esc(dn.headline || pick('自愿支持', 'Voluntary Support'))}</h3>
        ${dn.description ? `<p class="donate-section-desc">${esc(dn.description)}</p>` : ''}
        ${qr}
        ${link ? `<div class="${rowCls}" style="margin-top:10px;">${link}</div>` : ''}
        ${dn.thank_you_note ? `<p class="donate-section-note">${esc(dn.thank_you_note)}</p>` : ''}
      </div>` : '';

    if (isEn()) {
      return `
        <div class="about-section">
          <h2>About Manman Academy &amp; Its Creator</h2>
          <div class="creator-box">
            <div class="creator-mark" aria-hidden="true">DC</div>
            <div class="creator-body">
              <strong>Devin Chen</strong>
              <p class="creator-role">Dad of two · Founder · Creator · AI Researcher · Initiator of Manman Academy</p>
              <p class="creator-bio">In the software industry since 2007, with past roles at Alibaba (Senior Engineer) and Huawei (Technical Expert) focused on software architecture and engineering efficiency. Since 2025, building real-world ventures, writing, and exploring AI — including TomMall and the free, open-source Manman Academy.</p>
              <div class="creator-origin">
                <p><strong>Built for Learning Chinese (Mandarin) &amp; Core Foundations:</strong> Manman Academy supports interactive <strong>Chinese learning</strong> — 52 high-frequency Hanzi characters with stroke-order animation and anti-reverse-stroke tracing, 16 Mandarin Pinyin front/back nasal listening pairs, bilingual S1 sensory cards, and printable A4 Hanzi worksheets — alongside Make-10/Break-10 Math, Direction &amp; Position, English Listening, and AI Literacy.</p>
                <p><strong>Why It Exists:</strong> “Slow down, take your time, and truly understand the world.” No red X marks or leaderboards — just low-friction 15-minute daily co-learning sessions that protect independent thinking and curiosity. Permanently free, ad-free, and open source.</p>
              </div>
              <div class="${rowCls}" style="margin-top:10px;">
                <a class="${btnPrimaryCls}" href="https://devinchen.cc/" target="_blank" rel="noopener">Visit devinchen.cc ↗</a>
                ${repo}
              </div>
            </div>
          </div>
        </div>
        ${donateSection}
        <div class="about-section disclaimer-box">
          <h3>Disclaimer</h3>
          <ol>
            <li><strong>Supplementary Co-learning Tool:</strong> Manman Academy supports everyday family learning at home. It does not replace formal schooling, educational assessments, counseling, or medical advice.</li>
            <li><strong>Supervision &amp; Eye Care:</strong> Please use under parental awareness and supervision, balance screen sessions with paper-and-pencil practice and outdoor play, and respect the built-in eye-break timer.</li>
            <li><strong>Content &amp; AI Guidance:</strong> Lessons, audio clips, statistics, and AI coaching suggestions are for parent reference only and make no guarantees of exam scores. Let us know in Feedback if you spot anything to improve.</li>
            <li><strong>Free Service &amp; Data Backup:</strong> Family data is strictly isolated per account, though cloud/network uptime is not guaranteed indefinitely. Export important notes and reports periodically.</li>
          </ol>
        </div>`;
    }

    return `
      <div class="about-section">
        <h2>关于慢慢学院与发起人</h2>
        <div class="creator-box">
          <div class="creator-mark" aria-hidden="true">DC</div>
          <div class="creator-body">
            <strong>德文陈（Devin Chen）</strong>
            <p class="creator-role">两个孩子的爸爸 · 创业者 · 内容创作者 · AI 研究者 · 慢慢学院发起人</p>
            <p class="creator-bio">2007 年进入软件行业，先后在阿里巴巴（资深开发）、华为（技术专家）从事软件架构与工程效率实践。2025 年离开大厂投入真实创业、内容创作与 AI 研究，发起健康商品严选平台「汤姆店」，并结合家庭陪学实践持续打磨免费的「慢慢学院」。</p>
            <div class="creator-origin">
              <p><strong>为什么做慢慢学院：</strong>作为两个孩子的爸爸（大娃刚上小学一年级、小娃还在学龄前），这套系统最初源于老师反馈大娃分不清方位、找不到参照物，加上写字爱倒笔、前后鼻音和凑十法几个卡点。低龄孩子字认不全，买册子干刷往往两头烦躁，便和 AI 一起磨出了这套适合平板横屏、边玩边学的小工具。</p>
              <p><strong>想做的事：</strong>「不着急，慢慢来，把世界真的弄懂。」这里不放红叉和错题排名，只把每天 15 分钟家庭陪学的阻力降下来，帮孩子在互动里真理解，守住独立思考和追问到底的钻研劲。系统永久免费并开源，也欢迎更多父母一起慢慢打磨共建。</p>
            </div>
            <div class="${rowCls}" style="margin-top:10px;">
              <a class="${btnPrimaryCls}" href="https://devinchen.cc/" target="_blank" rel="noopener">访问德文陈主页（devinchen.cc）↗</a>
              ${repo}
            </div>
          </div>
        </div>
      </div>
      ${donateSection}
      <div class="about-section disclaimer-box">
        <h3>免责声明</h3>
        <ol>
          <li><strong>辅助陪学定位：</strong>慢慢学院仅作为家庭日常启蒙与陪学辅助工具，不替代学校系统教学、专业教育评估、心理咨询或医疗诊断。</li>
          <li><strong>家长监护与护眼提醒：</strong>未成年人请在家长知情与陪同下使用。请结合孩子实际年龄与用眼情况合理控制单次时长，并注意配合纸笔练习与户外活动。</li>
          <li><strong>内容与 AI 建议参考边界：</strong>站内课程、语音素材、练习统计及 AI 辅导建议仅供家长参考，不构成任何学习效果或考试成绩承诺；如发现错漏，欢迎在「留言反馈」中告知修正。</li>
          <li><strong>免费服务与数据留存说明：</strong>平台按家庭严格隔离存储数据，但受网络环境、浏览器及第三方云服务运行条件限制，不承诺服务永不中断。重要观察记录与分析内容建议家长定期导出留存。</li>
        </ol>
      </div>`;
  }

  function levelRulesHtml(rules = {}) {
    const tiers = Array.isArray(rules.tiers) ? rules.tiers : [];
    const caps = rules.stage_daily_caps || {
      sprout_1_3: 6, preschool_3_6: 15, primary_low_6_8: 30, primary_high_9_12: 30, teen_12_15: 30,
    };
    const maxWrong = Number(rules.max_wrong_penalty_per_item_day ?? 2);
    const maxLv = Number(rules.max_level ?? (tiers.length || 20));

    const tierRowsHtml = tiers.length
      ? tiers.map((t, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td><strong>Lv.${Number(t.level)}</strong></td>
            <td>${esc(levelPhase(t.phase || ''))}</td>
            <td>${esc(t.icon || '⭐')} ${esc(levelTitle(t.level, t.title || ''))}</td>
            <td>${Number(t.min_stars || 0)} ⭐</td>
            <td>${Number(t.step_stars || 0) > 0 ? `+${Number(t.step_stars)} ⭐` : esc(pick('起步', 'Start'))}</td>
          </tr>`).join('')
      : `<tr><td colspan="6" style="text-align:center;color:var(--muted);">${esc(pick('暂无等级配置，请刷新后重试。', 'No level tiers available. Please refresh.'))}</td></tr>`;

    if (isEn()) {
      return `
        <div class="rules-modal-section">
          <h3>1. Earning Stars &amp; Anti-Spam Rules</h3>
          <div class="rules-grid">
            <div class="rules-card">
              <strong>First correct try +1 ⭐</strong>
              <p>Each card or item awards at most 1 star per day (reviewing it tomorrow earns +1 ⭐ again). Replays always keep full audio.</p>
            </div>
            <div class="rules-card">
              <strong>Wrong taps only deduct today’s same-stage stars</strong>
              <p>Each wrong tap deducts 1 ⭐ (capped at ${maxWrong} ⭐ per item per day). Once today’s stars in that stage hit 0, deductions stop — previous days and other stages are protected.</p>
            </div>
            <div class="rules-card">
              <strong>Daily caps freeze both gains and deductions</strong>
              <p>Daily gain caps: S1 = ${Number(caps.sprout_1_3 ?? 6)} ⭐ (no deductions), S2 = ${Number(caps.preschool_3_6 ?? 15)} ⭐, S3–S5 = ${Number(caps.primary_low_6_8 ?? 30)} ⭐ per stage. Caps count gross stars earned today.</p>
            </div>
            <div class="rules-card">
              <strong>Stars carry across stages</strong>
              <p>Remaining stars across all stages add up to your child’s level. Hanzi tracing never deducts stars, and mini-game summary rows never double-count.</p>
            </div>
          </div>
        </div>
        <div class="rules-modal-section">
          <h3>2. Play Screen Top-Left Indicators</h3>
          <ul class="rules-list">
            <li><strong>Level ring + L1–L${maxLv} + ⭐:</strong> A full ring means leveling up; the star number is the total across all stages (+1 gold float, -1 red float).</li>
            <li><strong>👀 Eye-break timer:</strong> Uses real wall-clock time, separate from estimated study minutes.</li>
            <li><strong>Island map ★ X/Y:</strong> Tracks node mastery stars inside that island (0–3 ⭐ per node), separate from personal level.</li>
          </ul>
        </div>
        <div class="rules-modal-section">
          <h3>3. Lv.1–Lv.${maxLv} Level Ladder</h3>
          <p class="rules-hint">Four phases: Sprout Launch / Island Voyage / Wisdom Odyssey / Starfield Dreams. Stars keep accumulating past Lv.${maxLv}.</p>
          <div class="rules-table-wrap">
            <table class="rules-tier-table">
              <thead>
                <tr><th>#</th><th>Level</th><th>Phase</th><th>Title</th><th>Total ⭐</th><th>Step</th></tr>
              </thead>
              <tbody>${tierRowsHtml}</tbody>
            </table>
          </div>
        </div>`;
    }

    return `
      <div class="rules-modal-section">
        <h3>一、获星与防乱点规则</h3>
        <div class="rules-grid">
          <div class="rules-card">
            <strong>首次答对 +1 ⭐</strong>
            <p>同一张卡片或同一道题，当天最多计 1 颗星（隔天温故可再 +1 ⭐）。重复点击依旧正常发声互动。</p>
          </div>
          <div class="rules-card">
            <strong>选错只扣当天、本阶段的星星</strong>
            <p>选错一次扣 1 ⭐，同一题每天最多扣 ${maxWrong} ⭐。当天在这道题所属阶段的星星扣完就停，以前攒的星星和其他阶段的星星都保留。</p>
          </div>
          <div class="rules-card">
            <strong>达到每日上限后，加星和扣星一起停止</strong>
            <p>S1 每天 ${Number(caps.sprout_1_3 ?? 6)} ⭐（不扣星），S2 每天 ${Number(caps.preschool_3_6 ?? 15)} ⭐，S3–S5 每阶段每天 ${Number(caps.primary_low_6_8 ?? 30)} ⭐。按当天获得的总数计算，扣星不会增加额度。</p>
          </div>
          <div class="rules-card">
            <strong>切换阶段保留累计星星</strong>
            <p>各阶段剩余的星星合起来决定当前等级。汉字描红过程不扣星，小游戏总结不重复计星。</p>
          </div>
        </div>
      </div>
      <div class="rules-modal-section">
        <h3>二、孩子端左上角显示说明</h3>
        <ul class="rules-list">
          <li><strong>升级进度环 + L1–L${maxLv} + ⭐：</strong>圆环转满一圈即升一级，右侧为跨阶段有效累计总星；加星金色上浮 +1，扣星红色下浮 -1。</li>
          <li><strong>👀 护眼倒计时：</strong>按真实挂钟计时，与陪学时长互相独立；今日学习时长收纳在勋章弹窗与本后台中，按相邻真实时间差估算，杜绝狂点虚高。</li>
          <li><strong>地图岛屿 ★ X/Y：</strong>仍表示该岛当前阶段各关卡的掌握星级（每关 0–3 ⭐），与个人等级互不冲突。</li>
        </ul>
      </div>
      <div class="rules-modal-section">
        <h3>三、Lv.1–Lv.${maxLv} 成长阶梯表</h3>
        <p class="rules-hint">分为「萌芽启程 / 群岛航行 / 智慧远航 / 星海筑梦」4 个阶段，Lv.${maxLv} 为满级殿堂，满级后星星仍将继续永久累计。</p>
        <div class="rules-table-wrap">
          <table class="rules-tier-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>等级</th>
                <th>成长阶段</th>
                <th>称号</th>
                <th>累计门槛</th>
                <th>本级所需</th>
              </tr>
            </thead>
            <tbody>${tierRowsHtml}</tbody>
          </table>
        </div>
      </div>`;
  }

  window.MMA_I18N = {
    getLang,
    isEn,
    pick,
    register,
    setPageMeta,
    applyDom,
    setLang,
    toggleLang,
    switcherHtml,
    stageName,
    stageAge,
    stageTitle,
    stageSummary,
    islandTitle,
    nodeTitle,
    moduleLabel,
    translateModuleLabelByZh,
    styleName,
    styleDesc,
    companionName,
    companionDesc,
    levelTitle,
    levelPhase,
    integrationLabel,
    eventTypeLabel,
    feedbackCategory,
    feedbackStatus,
    formatWeekday,
    formatRelativeDay,
    formatDurationMs,
    formatNumber,
    translateError,
    translateInsight,
    translateParentCheatsheet,
    translateInfantGuide,
    aboutHtml,
    levelRulesHtml,
  };
})();
