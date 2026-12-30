/* landing.js — 慢慢学院介绍页与注册/登录直达孩子主页（支持中英文切换） */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const I18N = window.MMA_I18N;
  const L = (zh, en) => (I18N ? I18N.pick(zh, en) : zh);

  if (I18N) {
    I18N.setPageMeta({
      titleEn: 'Manman Academy · Slow down and truly understand the world (with Chinese learning)',
      descEn: 'Free, ad-free family co-learning web app that supports learning Chinese (Mandarin Hanzi stroke order & Pinyin listening) alongside Math, English listening, and AI literacy.',
    });
    I18N.register({
      'nav.homeAria': 'Manman Academy Home',
      'nav.brandSub': 'Kids Co-learning',
      'nav.aria': 'Page navigation',
      'nav.philosophy': 'Philosophy',
      'nav.stages': 'Stages',
      'nav.privacy': 'Free & Privacy',
      'nav.login': 'Sign In',
      'nav.register': 'Sign Up',
      'nav.family': 'Family Admin',
      'nav.enterPlay': 'Open Play Home →',
      'hero.eyebrow': 'Free · Ad-free · Supports Learning Chinese (Mandarin)',
      'hero.title': 'Manman Academy',
      'hero.sub': 'Slow down, take your time, and truly understand the world.',
      'hero.desc': 'We care less about test scores and more about what kids <strong>truly learn and understand</strong>. Built for families worldwide — including full support for <strong>learning Chinese (Mandarin)</strong> with animated Hanzi stroke-order writing and Pinyin ear training alongside Math, English listening, and AI literacy.',
      'hero.ctaReg': 'Create Free Family Account',
      'hero.ctaLogin': 'Family Sign In',
      'hero.note': 'Sign in to jump straight into your child’s play home. Add to Home Screen on iPad for a full-screen, distraction-free view.',
      'preview.aria': 'Learning app preview',
      'preview.label': 'Child View · Immersive Co-learning',
      'preview.chip1': '⭐ Cross-stage Stars · 20-Level Badges',
      'preview.chip2': '⏱ 10–20 min Eye-Care Rhythm',
      'preview.stat1': 'Age Stages Live',
      'preview.stat2Val': '52 Hanzi',
      'preview.stat2': 'Chinese stroke order & Pinyin',
      'preview.stat3Val': '311 Clips',
      'preview.stat3': 'Offline-ready voice coaching',
      'phil.kicker': 'Philosophy',
      'phil.title': 'Not a drill machine — a calm space to explore together',
      'phil.sub': 'Leave anxiety at the door. Give curiosity and ownership back to your child.',
      'phil.c1Title': 'True understanding, no score grinding',
      'phil.c1Body': 'Each item awards at most 1 star per day. S1 cards can be replayed freely. Wrong taps only deduct today’s same-stage stars, and daily caps freeze both gains and deductions.',
      'phil.c2Title': 'Hands-on Chinese, Math & Logic',
      'phil.c2Body': 'Trace Mandarin Hanzi stroke-by-stroke with live animations, compare front/back nasal Pinyin sounds, visualize Make-10/Break-10 with ten-frames, and explore everyday life scenarios.',
      'phil.c3Title': 'Eye care & printable paper sheets',
      'phil.c3Body': 'Gentle eye-break timers remind kids to rest. Parents can open printable A4 Chinese Hanzi tracing worksheets right from Family Admin to pair screen play with pen and paper.',
      'stages.kicker': 'Age-Based Path',
      'stages.title': 'Grow at your child’s pace — from sensory play to deep inquiry',
      'stages.sub': 'Each child has their own stage, enabled islands, and pacing — never rushed, never behind.',
      'st1.tag': 'S1 · Ages 1.5–3',
      'st1.title': 'Sprout Sensory',
      'st1.mode': 'Sound Toybox Mode',
      'st1.l1': '4 themes, 32 oversized sensory cards',
      'st1.l2': 'Sounds, colors, shapes & sizes',
      'st1.l3': 'Emotions, habits & bilingual Chinese-English rhymes',
      'st2.tag': 'S2 · Ages 3–6',
      'st2.title': 'Wonder Preschool',
      'st2.mode': '3 Islands · 11 Lessons',
      'st2.l1': 'Life & Habits: seasons, safety & daily routines',
      'st2.l2': 'Number sense: counting, comparing & patterns',
      'st2.l3': 'Listening & speaking in everyday Mandarin',
      'st3.tag': 'S3 · Ages 6–8',
      'st3.title': 'Foundation Quest',
      'st3.mode': '5 Islands · 56 Lessons',
      'st3.l1': 'Chinese learning: 52 Hanzi stroke-order animations & Pinyin',
      'st3.l2': '16 Mandarin front/back nasal listening pairs (an/ang, en/eng, in/ing)',
      'st3.l3': 'Make-10, Break-10 ten-frames, clocks, coins & AI basics',
      'st4.tag': 'S4+ · Ages 9+',
      'st4.title': 'Explorer Camp',
      'st4.mode': 'Co-creating',
      'st4.l1': 'Reading comprehension & structured reasoning',
      'st4.l2': 'Mini projects & practical AI literacy',
      'st4.l3': 'Parents welcome to suggest & co-create lessons',
      'priv.kicker': 'Free & Private',
      'priv.title': 'Forever free —<br>why create an account?',
      'priv.desc': 'No paid courses, pop-up ads, or streak guilt. We only ask parents to create a family account for one reason: <strong>keeping each child’s practice history, Chinese/Math progress, visual preferences, and stage settings strictly isolated inside your family</strong> so you can pick up on any device.',
      'priv.s1Title': '30-second family setup',
      'priv.s1Body': 'Enter a family name, email, password, and your child’s current stage.',
      'priv.s2Title': 'Straight to Play Home',
      'priv.s2Body': 'After sign-in, kids land directly in their age-matched world — no dashboard maze.',
      'priv.s3Title': 'Parent tools behind a lock',
      'priv.s3Body': 'Tap Settings → Parent Gate to review stats, print Hanzi sheets, or adjust islands.',
      'auth.kicker': 'Get Started',
      'auth.title': 'Create Your Family Space',
      'auth.desc': 'Sign-up takes you straight to Play Home. You can add more children anytime inside Family Admin with completely separate progress.',
      'auth.t1': 'Passwords protected with strong PBKDF2 hashing',
      'auth.t2': 'Strict per-family data isolation',
      'auth.t3': 'Export AI coaching prompts or send feedback anytime',
      'auth.signedBadge': '✓ Family Account Signed In',
      'auth.signedDesc': 'Jump straight back into Play Home, or open Family Admin to adjust stages and review progress.',
      'auth.openFamily': 'Open Family Admin',
      'auth.logout': 'Sign Out',
      'auth.tabReg': 'Create New Family',
      'auth.tabLogin': 'Family Sign In',
      'auth.famName': 'Family Name (unique)',
      'auth.famNamePh': 'e.g., Sunny Home, Lin Family',
      'auth.email': 'Parent Email (login & reply alerts)',
      'auth.pw': 'Password (min 6 chars)',
      'auth.pwPh': 'At least 6 characters',
      'auth.child': 'First Child Nickname',
      'auth.childPh': 'e.g., Mia (optional)',
      'auth.phone': 'Phone (optional)',
      'auth.phonePh': 'Optional contact number',
      'auth.stageLabel': 'Child’s Current Stage',
      'auth.stageAria': 'Child current stage',
      'auth.s1Name': 'S1 Sprout Sensory',
      'auth.s1Sub': '1.5–3 yrs · Toybox',
      'auth.s2Name': 'S2 Wonder Preschool',
      'auth.s2Sub': '3–6 yrs · Numbers & Life',
      'auth.s3Name': 'S3 Foundation Quest',
      'auth.s3Sub': '6–8 yrs · Chinese & Math',
      'auth.regSubmit': 'Sign Up & Start Playing →',
      'auth.loginId': 'Email or Family Name',
      'auth.loginIdPh': 'Enter registered email or family name',
      'auth.loginPw': 'Password',
      'auth.loginPwPh': 'Enter password',
      'auth.loginSubmit': 'Sign In & Start Playing →',
      'auth.loginHint': 'Sign-in opens Play Home directly. Family Admin is under top-right Settings → Parent Guide or at <code>/family</code>.',
      'footer.author': 'Devin Chen ↗',
      'footer.platform': 'Platform Admin',
    });
  }

  let cachedProfile = null;
  let cachedSession = null;
  let lastNameCheck = null;

  async function api(url, body) {
    const opts = body === undefined ? {} : {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    };
    const res = await fetch(url, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = I18N ? I18N.translateError(data.error || `HTTP ${res.status}`) : (data.error || `HTTP ${res.status}`);
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  function showAuthError(msg) {
    const el = $('#authError');
    if (!el) return;
    el.textContent = I18N ? I18N.translateError(msg) : msg;
    el.classList.remove('hidden');
  }

  function clearAuthError() {
    const el = $('#authError');
    if (!el) return;
    el.textContent = '';
    el.classList.add('hidden');
  }

  function switchAuthMode(mode) {
    const isReg = mode === 'register';
    document.querySelectorAll('.auth-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.authMode === mode);
    });
    $('#registerForm')?.classList.toggle('hidden', !isReg);
    $('#loginForm')?.classList.toggle('hidden', isReg);
    clearAuthError();
  }

  function scrollToAuth(mode) {
    switchAuthMode(mode);
    const section = $('#auth');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => {
      const target = mode === 'register' ? $('#regName') : $('#loginId');
      target?.focus({ preventScroll: true });
    }, 320);
  }

  function renderNameCheck() {
    const hint = $('#regNameCheck');
    if (!hint) return;
    if (!lastNameCheck) {
      hint.textContent = '';
      hint.className = 'field-hint';
      return;
    }
    hint.textContent = lastNameCheck.available
      ? L('✓ 该家庭名称可以使用', '✓ Family name is available')
      : `✕ ${I18N ? I18N.translateError(lastNameCheck.reason || '已被占用') : (lastNameCheck.reason || '已被占用')}`;
    hint.className = `field-hint ${lastNameCheck.available ? 'ok' : 'bad'}`;
  }

  function bindNameCheck() {
    const input = $('#regName');
    const hint = $('#regNameCheck');
    if (!input || !hint) return;
    let timer = null;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const val = input.value.trim();
      if (!val) {
        lastNameCheck = null;
        renderNameCheck();
        return;
      }
      timer = setTimeout(async () => {
        try {
          lastNameCheck = await api(`/api/family/auth/check-name?name=${encodeURIComponent(val)}`);
          renderNameCheck();
        } catch (_) {
          // 忽略输入期间的瞬时检查失败
        }
      }, 280);
    });
  }

  function renderSiteProfile() {
    const en = I18N && I18N.isEn();
    const p = cachedProfile || {};
    if (en) {
      $('#brandTitle').textContent = 'Manman Academy';
      $('#footerTitle').textContent = 'Manman Academy';
      $('#footerTagline').textContent = 'Slow down, take your time, and truly understand the world.';
      $('#footerNote').textContent = 'Forever free, ad-free, and strictly isolated per family. Includes Chinese (Hanzi & Pinyin) learning support.';
      return;
    }
    $('#brandTitle').textContent = String(p.site_title || '慢慢学院');
    $('#footerTitle').textContent = String(p.site_title || '慢慢学院');
    $('#footerTagline').textContent = String(p.tagline || '不着急，慢慢来，把世界真的弄懂。');
    $('#footerNote').textContent = String(p.open_source_note || '永久免费、无广告，家庭数据严格隔离。');
  }

  function renderSessionState() {
    const me = cachedSession;
    if (!me) return;
    if (me.authenticated && me.family) {
      $('#headerGuestActions')?.classList.add('hidden');
      $('#headerAuthedActions')?.classList.remove('hidden');
      $('#guestAuthPanel')?.classList.add('hidden');
      $('#authedPanel')?.classList.remove('hidden');
      $('#authedFamilyName').textContent = L(`欢迎回来，${me.family.name}`, `Welcome back, ${me.family.name}`);
      return;
    }
    if (!me.registration_enabled) {
      const notice = $('#regClosedNotice');
      if (notice) {
        notice.textContent = I18N
          ? I18N.translateError(me.registration_notice || '当前平台暂停开放新家庭注册')
          : (me.registration_notice || '当前平台暂停开放新家庭注册');
        notice.classList.remove('hidden');
      }
      const submit = $('#regSubmitBtn');
      if (submit) submit.disabled = true;
    }
  }

  async function loadPublicSettings() {
    try {
      const res = await api('/api/edu/settings/public');
      cachedProfile = res?.settings?.site_profile || null;
      renderSiteProfile();
    } catch (_) {
      renderSiteProfile();
    }
  }

  async function checkSession() {
    try {
      cachedSession = await api('/api/family/auth/me');
      renderSessionState();
    } catch (_) {
      // 保持默认游客展示
    }
  }

  function bindEvents() {
    document.querySelectorAll('[data-go-auth]').forEach((btn) => {
      btn.addEventListener('click', () => scrollToAuth(btn.dataset.goAuth));
    });
    document.querySelectorAll('.auth-tab').forEach((btn) => {
      btn.addEventListener('click', () => switchAuthMode(btn.dataset.authMode));
    });

    bindNameCheck();

    const regForm = $('#registerForm');
    regForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAuthError();
      const btn = $('#regSubmitBtn');
      const stageRadio = document.querySelector('input[name="regAgeStage"]:checked');
      if (btn) btn.disabled = true;
      try {
        await api('/api/family/auth/register', {
          name: $('#regName').value.trim(),
          email: $('#regEmail').value.trim(),
          password: $('#regPw').value,
          phone: $('#regPhone').value.trim(),
          child_name: $('#regChild').value.trim(),
          age_stage: stageRadio ? stageRadio.value : 'primary_low_6_8',
        });
        window.location.href = '/';
      } catch (err) {
        showAuthError(err.message);
        if (btn) btn.disabled = false;
      }
    });

    const loginForm = $('#loginForm');
    loginForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAuthError();
      const btn = $('#loginSubmitBtn');
      if (btn) btn.disabled = true;
      try {
        await api('/api/family/auth/login', {
          identifier: $('#loginId').value.trim(),
          password: $('#loginPw').value,
        });
        window.location.href = '/';
      } catch (err) {
        showAuthError(err.message);
        if (btn) btn.disabled = false;
      }
    });

    $('#landingLogoutBtn')?.addEventListener('click', async () => {
      try {
        await api('/api/family/auth/logout', {});
      } finally {
        window.location.href = '/';
      }
    });

    window.addEventListener('mma:langchange', () => {
      renderSiteProfile();
      renderSessionState();
      renderNameCheck();
    });
  }

  // 支持 URL hash 直接定位到登录/注册Tab，例如 /about#login
  if (window.location.hash === '#login') {
    switchAuthMode('login');
  } else if (window.location.hash === '#register') {
    switchAuthMode('register');
  }

  renderSiteProfile();
  bindEvents();
  loadPublicSettings();
  checkSession();
})();
