/* landing.js — 慢慢学院介绍页与注册/登录直达孩子主页 */
(() => {
  const $ = (s, r = document) => r.querySelector(s);

  async function api(url, body) {
    const opts = body === undefined ? {} : {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    };
    const res = await fetch(url, opts);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `HTTP ${res.status}`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  function showAuthError(msg) {
    const el = $('#authError');
    if (!el) return;
    el.textContent = msg;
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

  function bindNameCheck() {
    const input = $('#regName');
    const hint = $('#regNameCheck');
    if (!input || !hint) return;
    let timer = null;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const val = input.value.trim();
      if (!val) {
        hint.textContent = '';
        hint.className = 'field-hint';
        return;
      }
      timer = setTimeout(async () => {
        try {
          const res = await api(`/api/family/auth/check-name?name=${encodeURIComponent(val)}`);
          hint.textContent = res.available ? '✓ 该家庭名称可以使用' : `✕ ${res.reason || '已被占用'}`;
          hint.className = `field-hint ${res.available ? 'ok' : 'bad'}`;
        } catch (_) {
          // 忽略输入期间的瞬时检查失败
        }
      }, 280);
    });
  }

  async function loadPublicSettings() {
    try {
      const res = await api('/api/edu/settings/public');
      const profile = res?.settings?.site_profile;
      if (!profile) return;
      if (profile.site_title) {
        const title = String(profile.site_title);
        $('#brandTitle').textContent = title;
        $('#footerTitle').textContent = title;
      }
      if (profile.tagline) {
        $('#footerTagline').textContent = String(profile.tagline);
      }
      if (profile.open_source_note) {
        $('#footerNote').textContent = String(profile.open_source_note);
      }
    } catch (_) {
      // 使用页面内置默认文案
    }
  }

  async function checkSession() {
    try {
      const me = await api('/api/family/auth/me');
      if (me.authenticated && me.family) {
        $('#headerGuestActions')?.classList.add('hidden');
        $('#headerAuthedActions')?.classList.remove('hidden');
        $('#guestAuthPanel')?.classList.add('hidden');
        $('#authedPanel')?.classList.remove('hidden');
        $('#authedFamilyName').textContent = `欢迎回来，${me.family.name}`;
        return;
      }
      if (!me.registration_enabled) {
        const notice = $('#regClosedNotice');
        if (notice) {
          notice.textContent = me.registration_notice || '当前平台暂停开放新家庭注册';
          notice.classList.remove('hidden');
        }
        const submit = $('#regSubmitBtn');
        if (submit) submit.disabled = true;
      }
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
  }

  // 支持 URL hash 直接定位到登录/注册Tab，例如 /about#login
  if (window.location.hash === '#login') {
    switchAuthMode('login');
  } else if (window.location.hash === '#register') {
    switchAuthMode('register');
  }

  bindEvents();
  loadPublicSettings();
  checkSession();
})();
