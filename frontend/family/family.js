/* family.js — 家庭管理后台逻辑（严格按家庭会话隔离） */
const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

function islandSvg(id, fallbackIcon = '🏝️') {
  if (id === 'english') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="53" cy="11" r="3.4" fill="#fde047" stroke="#fff" stroke-width="1.8"/><g transform="rotate(-10 20 26)"><rect x="6" y="10" width="28" height="28" rx="8" fill="#fb7185" stroke="#fff" stroke-width="3.2"/><text x="20" y="31.5" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">A</text></g><g transform="rotate(8 44 25)"><rect x="30" y="12" width="27" height="27" rx="8" fill="#f59e0b" stroke="#fff" stroke-width="3.2"/><text x="43.5" y="32" text-anchor="middle" font-size="18.5" font-weight="900" fill="#fff">B</text></g><g transform="rotate(-4 33 44)"><rect x="19" y="30" width="28" height="28" rx="8" fill="#0ea5e9" stroke="#fff" stroke-width="3.2"/><text x="33" y="51" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">C</text></g></svg>`;
  }
  if (id === 'chinese') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="10" width="44" height="46" rx="10" fill="#f59e0b" stroke="#fff" stroke-width="3.2"/><rect x="15" y="15" width="32" height="36" rx="6" fill="#fffbeb"/><rect x="14" y="10" width="7" height="46" rx="3.5" fill="#fb7185"/><text x="32.5" y="42" text-anchor="middle" font-size="25" font-weight="900" fill="#b45309">文</text><g transform="rotate(-35 50 48)"><rect x="44" y="36" width="9" height="22" rx="4" fill="#0ea5e9" stroke="#fff" stroke-width="2.2"/><polygon points="44,58 53,58 48.5,64" fill="#fde68a"/></g></svg>`;
  }
  if (id === 'math') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="6" width="24.5" height="24.5" rx="7.5" fill="#fb7185" stroke="#fff" stroke-width="3"/><text x="18.25" y="25" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">1</text><rect x="33.5" y="6" width="24.5" height="24.5" rx="7.5" fill="#f59e0b" stroke="#fff" stroke-width="3"/><text x="45.75" y="25.5" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">+</text><rect x="6" y="33.5" width="24.5" height="24.5" rx="7.5" fill="#0ea5e9" stroke="#fff" stroke-width="3"/><text x="18.25" y="52.5" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">2</text><rect x="33.5" y="33.5" width="24.5" height="24.5" rx="7.5" fill="#10b981" stroke="#fff" stroke-width="3"/><text x="45.75" y="52.8" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">=</text></svg>`;
  }
  if (id === 'ai') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><line x1="32" y1="11" x2="32" y2="20" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="9" r="5" fill="#fde047" stroke="#fff" stroke-width="2.4"/><rect x="6" y="29" width="8" height="16" rx="4" fill="#fb7185" stroke="#fff" stroke-width="2.4"/><rect x="50" y="29" width="8" height="16" rx="4" fill="#fb7185" stroke="#fff" stroke-width="2.4"/><rect x="11" y="18" width="42" height="36" rx="13" fill="#06b6d4" stroke="#fff" stroke-width="3.2"/><rect x="17" y="25" width="30" height="20" rx="8" fill="#0f172a"/><circle cx="25.5" cy="34" r="3.6" fill="#fde047"/><circle cx="38.5" cy="34" r="3.6" fill="#fde047"/><path d="M26 40.5 Q32 44.5 38 40.5" fill="none" stroke="#67e8f9" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  }
  if (id === 'games') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 22 H46 C54 22 59 29 58 41 C57.2 49.5 51.5 53 46.5 49 L41.5 44 H22.5 L17.5 49 C12.5 53 6.8 49.5 6 41 C5 29 10 22 18 22 Z" fill="#10b981" stroke="#fff" stroke-width="3.2" stroke-linejoin="round"/><rect x="15" y="31" width="12" height="4.8" rx="2.4" fill="#fde047"/><rect x="18.6" y="27.4" width="4.8" height="12" rx="2.4" fill="#fde047"/><circle cx="42" cy="31" r="3.6" fill="#fb7185"/><circle cx="48" cy="36.5" r="3.6" fill="#38bdf8"/></svg>`;
  }
  if (id === 's2_life') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="42" cy="20" r="11" fill="#fbbf24" stroke="#fff" stroke-width="3"/><path d="M14 48 C14 28 30 18 46 22 C44 38 34 50 14 48 Z" fill="#22c55e" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M16 46 Q28 36 38 28" fill="none" stroke="#dcfce7" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="20" r="4" fill="#fb7185" stroke="#fff" stroke-width="2"/></svg>`;
  }
  return `<span style="font-size:28px;">${esc(fallbackIcon)}</span>`;
}

function showToast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2400);
}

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

const state = {
  family: null,
  overview: null,
  learners: [],
  islands: [],
  ageStages: [],
  visualStyles: [],
  companions: [],
  themeChildId: '',
  themeChildData: null,
  activeTab: 'family',
};

const HIDE_KPI_TABS = new Set(['feedback', 'donate']);

function syncKpiVisibility() {
  const kpi = $('#kpiStrip');
  if (kpi) kpi.classList.toggle('hidden', HIDE_KPI_TABS.has(state.activeTab));
}

const VISUAL_STYLE_FALLBACK = [
  { id: 'storybook', name: '暖色绘本风', desc: '奶油纸感 · 低饱和护眼', badge: '📖' },
  { id: 'candy', name: '明快糖果风', desc: '亮彩彩虹 · 3D 按压按钮', badge: '🍬' },
];
const COMPANION_FALLBACK = [
  { id: 'mengke', name: '星愿小萌灵', desc: '魔法星星 · 柔和鼓励', avatar: '/art/mascot-mengke.jpg' },
  { id: 'truck', name: '工程小卡车精灵', desc: '搬运积木 · 闯关队长', avatar: '/art/mascot-truck.svg' },
];

function getVisualStyles() {
  return state.visualStyles.length ? state.visualStyles : VISUAL_STYLE_FALLBACK;
}
function getCompanions() {
  return state.companions.length ? state.companions : COMPANION_FALLBACK;
}
function getStyleMeta(styleId) {
  const list = getVisualStyles();
  return list.find((s) => s.id === styleId) || list[0];
}
function getCompanionMeta(compId) {
  const list = getCompanions();
  return list.find((c) => c.id === compId) || list[0];
}

function renderStyleCards(container, activeId, onPick) {
  if (!container) return;
  container.innerHTML = getVisualStyles().map((s) => `
    <button class="pref-card ${s.id === activeId ? 'active' : ''}" data-style-id="${esc(s.id)}" type="button" aria-pressed="${s.id === activeId ? 'true' : 'false'}">
      <span class="pref-card-badge" aria-hidden="true">${esc(s.badge || '🎨')}</span>
      <span class="pref-card-meta">
        <strong>${esc(s.name)}</strong>
        <small>${esc(s.desc || '')}</small>
      </span>
    </button>
  `).join('');
  container.querySelectorAll('[data-style-id]').forEach((btn) => {
    btn.onclick = () => onPick(btn.dataset.styleId);
  });
}

function renderCompanionCards(container, activeId, onPick) {
  if (!container) return;
  container.innerHTML = getCompanions().map((c) => `
    <button class="pref-card ${c.id === activeId ? 'active' : ''}" data-companion-id="${esc(c.id)}" type="button" aria-pressed="${c.id === activeId ? 'true' : 'false'}">
      <img class="pref-card-avatar" src="${esc(c.avatar || '/art/mascot-truck.svg')}" alt="${esc(c.name)}">
      <span class="pref-card-meta">
        <strong>${esc(c.name)}</strong>
        <small>${esc(c.desc || '')}</small>
      </span>
    </button>
  `).join('');
  container.querySelectorAll('[data-companion-id]').forEach((btn) => {
    btn.onclick = () => onPick(btn.dataset.companionId);
  });
}

function syncLearnerFormPrefPickers() {
  const styleInput = $('#lrVisualStyle');
  const compInput = $('#lrCompanion');
  const curStyle = styleInput?.value || 'storybook';
  const curComp = compInput?.value || 'truck';
  renderStyleCards($('#lrStylePicker'), curStyle, (sid) => {
    if (styleInput) styleInput.value = sid;
    syncLearnerFormPrefPickers();
  });
  renderCompanionCards($('#lrCompanionPicker'), curComp, (cid) => {
    if (compInput) compInput.value = cid;
    syncLearnerFormPrefPickers();
  });
}

const STAGE_LABEL_FALLBACK = {
  sprout_1_3: { code: 'S1', name: '萌芽感官', default_work_min: 10 },
  preschool_3_6: { code: 'S2', name: '启蒙乐园', default_work_min: 15 },
  primary_low_6_8: { code: 'S3', name: '筑基冒险', default_work_min: 20 },
  primary_high_9_12: { code: 'S4', name: '进阶探险', default_work_min: 25 },
};

function getStageMeta(stageId) {
  return state.ageStages.find((s) => s.id === stageId) || STAGE_LABEL_FALLBACK[stageId] || STAGE_LABEL_FALLBACK.primary_low_6_8;
}

function recommendStageFromBirth(raw) {
  const m = String(raw || '').match(/(20\d{2})\D+(\d{1,2})/);
  if (!m) return null;
  const by = Number(m[1]);
  const bm = Number(m[2]);
  if (bm < 1 || bm > 12) return null;
  const now = new Date();
  const months = (now.getFullYear() - by) * 12 + (now.getMonth() + 1 - bm);
  if (months < 36) return 'sprout_1_3';
  if (months < 72) return 'preschool_3_6';
  if (months < 108) return 'primary_low_6_8';
  return 'primary_high_9_12';
}

function syncStageHint(autoSelect = false) {
  const hint = $('#lrStageHint');
  if (!hint) return;
  const rec = recommendStageFromBirth($('#lrBirth')?.value || '');
  if (!rec) {
    hint.textContent = '填写出生年月（如 2020-07 / 2023年2月）可自动推荐';
    return;
  }
  const st = getStageMeta(rec);
  hint.textContent = `按国际标准推荐：${st.code} ${st.name}（护眼默认 ${st.default_work_min}分）`;
  if (autoSelect && !$('#lrId').value.trim()) {
    $('#lrStage').value = rec;
  }
}

function switchAuthTab(mode) {
  document.querySelectorAll('.auth-tab').forEach((b) => b.classList.toggle('active', b.dataset.authMode === mode));
  $('#loginForm').classList.toggle('hidden', mode !== 'login');
  $('#registerForm').classList.toggle('hidden', mode !== 'register');
  $('#claimForm').classList.toggle('hidden', mode !== 'claim');
  $('#authError').classList.add('hidden');
}

function showAuthError(msg) {
  const el = $('#authError');
  el.textContent = msg;
  el.classList.remove('hidden');
}

async function bindNameCheck(inputEl, msgEl) {
  let timer = null;
  inputEl.addEventListener('input', () => {
    clearTimeout(timer);
    const val = inputEl.value.trim();
    if (!val) { msgEl.textContent = ''; msgEl.className = 'name-check-msg'; return; }
    timer = setTimeout(async () => {
      try {
        const res = await api(`/api/family/auth/check-name?name=${encodeURIComponent(val)}`);
        msgEl.textContent = res.available ? '✓ 该家庭名称可用' : `✕ ${res.reason || '已被占用'}`;
        msgEl.className = `name-check-msg ${res.available ? 'ok' : 'bad'}`;
      } catch (_) {}
    }, 280);
  });
}

function switchTab(tab) {
  state.activeTab = tab;
  document.querySelectorAll('.tab-btn[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('hidden', p.id !== `tab-${tab}`));
  syncKpiVisibility();
  if (tab === 'ai') loadAiTab();
  if (tab === 'feedback') loadFeedbackTab();
}

function renderOverview() {
  const ov = state.overview;
  if (!ov) return;
  const f = ov.family;
  const c = ov.counts;
  $('#brandTitle').textContent = `${f.name} · 家庭后台`;
  $('#brandSub').textContent = `${f.guardian_name || '家长'} · 数据隔离保护中`;
  $('#kpiStrip').innerHTML = `
    <div class="kpi-card"><small>孩子/角色</small><b>${c.learners}</b></div>
    <div class="kpi-card"><small>启用岛屿</small><b>${c.enabled_islands}/${c.total_islands}</b></div>
    <div class="kpi-card"><small>累计练习</small><b>${c.attempts}</b></div>
    <div class="kpi-card"><small>过程事件</small><b>${c.events}</b></div>
    <div class="kpi-card"><small>AI 辅导建议</small><b>${c.coaching_reports}</b></div>
    <div class="kpi-card"><small>待处理留言</small><b>${c.open_feedback}</b></div>
  `;
  const fbBadge = $('#fbBadge');
  fbBadge.textContent = String(c.open_feedback || 0);
  fbBadge.classList.toggle('hidden', !c.open_feedback);

  $('#fpName').value = f.name || '';
  $('#fpGuardian').value = f.guardian_name || '';
  $('#fpEmail').value = f.email || '';
  $('#fpPhone').value = f.phone || '';
  $('#fpNotes').value = f.notes || '';
  $('#fpCurPw').value = '';
  $('#fpNewPw').value = '';

  renderLearners();
  renderIslands();
  renderDonate(ov.public_settings || {});
  syncKpiVisibility();
}

function renderLearners() {
  const box = $('#learnerList');
  if (!state.learners.length) {
    box.innerHTML = '<div style="color:var(--muted);font-size:13px;">还没有角色，请点击右上角新增。</div>';
    return;
  }
  box.innerHTML = state.learners.map((l) => {
    const st = getStageMeta(l.age_stage || (l.experience_mode === 'toybox' ? 'sprout_1_3' : 'primary_low_6_8'));
    const restMin = Number(l.eye_rest_work_min || 0) > 0 ? Number(l.eye_rest_work_min) : st.default_work_min;
    const roleTag = l.role === 'guardian' ? '监护人（免锁测试）' : `${st.code} ${st.name} · 护眼 ${restMin}分`;
    const styleMeta = getStyleMeta(l.visual_style || 'storybook');
    const compMeta = getCompanionMeta(l.companion || (l.age_stage === 'sprout_1_3' ? 'mengke' : 'truck'));
    return `
    <div style="display:flex;justify-content:space-between;align-items:center;border:1px solid var(--border);border-radius:10px;padding:8px 12px;${l.archived ? 'opacity:.55;' : ''}">
      <div style="min-width:0;">
        <strong>${esc(l.name)}</strong>
        <small style="color:var(--muted);margin-left:6px;">${esc(roleTag)}${l.grade ? ` · ${esc(l.grade)}` : ''}${l.archived ? '（已归档）' : ''}</small>
        <div class="learner-pref-chips">
          <span class="learner-pref-chip">${esc(styleMeta.badge || '🎨')} ${esc(styleMeta.name)}</span>
          <span class="learner-pref-chip"><img src="${esc(compMeta.avatar || '/art/mascot-truck.svg')}" alt="">${esc(compMeta.name)}</span>
        </div>
        <div style="font-size:12px;color:var(--muted);margin-top:3px;">练习 ${l.attempts_count || 0} 次 · 事件 ${l.events_count || 0} 条</div>
      </div>
      <button class="btn sm ghost" data-edit-lr="${esc(l.id)}" type="button">编辑</button>
    </div>`;
  }).join('');
  box.querySelectorAll('[data-edit-lr]').forEach((btn) => {
    btn.onclick = () => fillLearnerForm(state.learners.find((x) => x.id === btn.dataset.editLr));
  });

  const sel = $('#aiLearnerSelect');
  const cur = sel.value;
  sel.innerHTML = state.learners.map((l) => `<option value="${esc(l.id)}">${esc(l.name)}</option>`).join('');
  if (cur && state.learners.some((l) => l.id === cur)) sel.value = cur;
}

function fillLearnerForm(l) {
  $('#lrId').value = l ? l.id : '';
  $('#lrName').value = l ? l.name : '';
  $('#lrRole').value = l ? l.role : 'child';
  const stageVal = l ? (l.age_stage || (l.experience_mode === 'toybox' ? 'sprout_1_3' : 'primary_low_6_8')) : 'primary_low_6_8';
  $('#lrStage').value = stageVal;
  $('#lrRestMin').value = l ? (l.eye_rest_work_min || 0) : 0;
  $('#lrGoal').value = l ? (l.daily_goal_min || 15) : 15;
  $('#lrGrade').value = l ? (l.grade || l.stage_note || '') : '';
  $('#lrBirth').value = l ? (l.birth_ym || '') : '';
  if ($('#lrVisualStyle')) $('#lrVisualStyle').value = l ? (l.visual_style || 'storybook') : 'storybook';
  if ($('#lrCompanion')) $('#lrCompanion').value = l ? (l.companion || (stageVal === 'sprout_1_3' ? 'mengke' : 'truck')) : (stageVal === 'sprout_1_3' ? 'mengke' : 'truck');
  syncLearnerFormPrefPickers();
  $('#lrInterests').value = l ? (l.interests || '') : '';
  $('#lrFocus').value = l ? (l.focus_notes || '') : '';
  $('#lrArchived').checked = Boolean(l && l.archived);
  $('#lrDeleteBtn').classList.toggle('hidden', !l);
  syncStageHint(false);
}

function syncStageSelectOptions() {
  const optsHtml = (state.ageStages || []).map((s) => (
    `<option value="${esc(s.id)}">${esc(s.code)} ${esc(s.name)}（${esc(s.age_label || '')}）</option>`
  )).join('');
  if (optsHtml) {
    const lrSel = $('#lrStage');
    if (lrSel) {
      const cur = lrSel.value;
      lrSel.innerHTML = optsHtml;
      if (cur && state.ageStages.some((s) => s.id === cur)) lrSel.value = cur;
    }
    const thSel = $('#themeChildStageSelect');
    if (thSel) {
      const cur2 = thSel.value;
      thSel.innerHTML = optsHtml;
      if (cur2 && state.ageStages.some((s) => s.id === cur2)) thSel.value = cur2;
    }
  }
}

async function applyChildAppearance(learnerId, patch) {
  const lr = state.learners.find((x) => x.id === learnerId);
  const childName = lr?.name || '孩子';
  try {
    const res = await api('/api/family/learner-appearance', { learner_id: learnerId, ...patch });
    if (Array.isArray(res.learners)) state.learners = res.learners;
    if (state.themeChildData && state.themeChildData.learner?.id === learnerId && res.learner) {
      state.themeChildData.learner = res.learner;
    }
    renderLearners();
    if ($('#lrId')?.value.trim() === learnerId && res.learner) {
      if ($('#lrVisualStyle')) $('#lrVisualStyle').value = res.learner.visual_style || 'storybook';
      if ($('#lrCompanion')) $('#lrCompanion').value = res.learner.companion || 'truck';
      syncLearnerFormPrefPickers();
    }
    renderThemeAppearance(res.learner || state.learners.find((x) => x.id === learnerId));
    if (patch.visual_style) {
      const sm = getStyleMeta(patch.visual_style);
      showToast(`已将「${childName}」默认画风切换为「${sm.name}」，孩子进入主页即生效`);
    } else if (patch.companion) {
      const cm = getCompanionMeta(patch.companion);
      showToast(`已将「${childName}」默认伙伴切换为「${cm.name}」，孩子进入主页即生效`);
    }
  } catch (err) {
    showToast(`切换失败：${err.message}`);
  }
}

function renderThemeAppearance(learner) {
  if (!learner) return;
  const lid = learner.id;
  const curStyle = learner.visual_style || 'storybook';
  const curComp = learner.companion || (learner.age_stage === 'sprout_1_3' ? 'mengke' : 'truck');
  renderStyleCards($('#themeStylePicker'), curStyle, (sid) => {
    if (sid !== curStyle) applyChildAppearance(lid, { visual_style: sid });
  });
  renderCompanionCards($('#themeCompanionPicker'), curComp, (cid) => {
    if (cid !== curComp) applyChildAppearance(lid, { companion: cid });
  });
}

async function loadChildThemes(learnerId) {
  const children = state.learners.filter((l) => l.role !== 'guardian' && !l.archived);
  const tabs = $('#themeChildTabs');
  const grid = $('#islandToggleGrid');
  if (!children.length) {
    if (tabs) tabs.innerHTML = '<div style="color:var(--muted);font-size:13px;">请先在「家庭与孩子」添加孩子档案。</div>';
    if (grid) grid.innerHTML = '';
    return;
  }
  const chosenId = (learnerId && children.some((c) => c.id === learnerId))
    ? learnerId
    : (state.themeChildId && children.some((c) => c.id === state.themeChildId) ? state.themeChildId : children[0].id);
  state.themeChildId = chosenId;

  if (tabs) {
    tabs.innerHTML = children.map((c) => {
      const st = getStageMeta(c.age_stage);
      return `<button class="btn sm ${c.id === chosenId ? 'primary' : 'ghost'}" data-theme-child="${esc(c.id)}" type="button">${esc(c.name)} <small style="opacity:.8;">(${esc(st.code)})</small></button>`;
    }).join('');
    tabs.querySelectorAll('[data-theme-child]').forEach((btn) => {
      btn.onclick = () => loadChildThemes(btn.dataset.themeChild);
    });
  }

  try {
    const res = await api(`/api/family/learner-themes?learner=${encodeURIComponent(chosenId)}`);
    state.themeChildData = res;
    syncStageSelectOptions();
    const st = res.stage || getStageMeta(res.learner?.age_stage);
    if ($('#themeChildStageSelect')) $('#themeChildStageSelect').value = st.id;
    if ($('#themeChildStageMeta')) {
      $('#themeChildStageMeta').textContent = `${st.icon || ''} ${st.age_label || ''} · 默认护眼 ${st.default_work_min || 20}/${st.default_break_min || 5} 分钟 · ${st.summary || ''}`;
    }
    renderThemeAppearance(res.learner || state.learners.find((x) => x.id === chosenId));
    const themes = res.themes || [];
    grid.innerHTML = themes.length ? themes.map((t) => `
      <label class="island-toggle-card ${t.enabled ? 'is-on' : 'is-off'}">
        <div class="isl-mini-info">
          <div class="isl-svg-box">${islandSvg(t.id, t.icon)}</div>
          <div>
            <strong>${esc(t.title)}</strong>
            <small>${esc(t.subtitle || '')}${t.node_count ? ` · ${t.node_count} 个关卡` : ''}</small>
          </div>
        </div>
        <input class="switch-input" type="checkbox" data-theme-toggle="${esc(t.id)}" ${t.enabled ? 'checked' : ''}>
      </label>
    `).join('') : '<div style="color:var(--muted);font-size:13px;">平台暂未给该阶段发布主题，请联系平台管理员在「阶段与主题」中维护。</div>';
    grid.querySelectorAll('[data-theme-toggle]').forEach((inp) => {
      inp.onchange = () => {
        const card = inp.closest('.island-toggle-card');
        if (card) {
          card.classList.toggle('is-on', inp.checked);
          card.classList.toggle('is-off', !inp.checked);
        }
      };
    });
  } catch (err) {
    showToast(`加载主题失败：${err.message}`);
  }
}

function renderIslands() {
  syncStageSelectOptions();
  loadChildThemes(state.themeChildId);
}

const DEFAULT_REPO_URL = 'https://github.com/chendlcom/manman-academy';

function renderDonate(pubSettings) {
  const sp = pubSettings.site_profile || {};
  const dn = pubSettings.donation || {};
  const repoUrl = String(sp.repo_url || '').trim() || DEFAULT_REPO_URL;
  const qr = dn.qr_image_data ? `<img class="donate-qr-img" src="${esc(dn.qr_image_data)}" alt="赞赏二维码">` : '';
  const link = dn.donate_url ? `<a class="btn primary sm" href="${esc(dn.donate_url)}" target="_blank" rel="noopener">前往支持链接 ↗</a>` : '';
  const repo = `<a class="btn ghost sm" href="${esc(repoUrl)}" target="_blank" rel="noopener">慢慢学院开源仓库（GitHub）↗</a>`;
  $('#donateCard').innerHTML = `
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
            <p><strong>想做的事：</strong>「不着急，慢慢来——把世界真的弄懂。」这里不放红叉和错题排名，只把每天 15 分钟家庭陪学的阻力降下来，帮孩子在互动里真理解，守住独立思考和追问到底的钻研劲。系统永久免费并开源，也欢迎更多父母一起慢慢打磨共建。</p>
          </div>
          <div class="row-actions" style="margin-top:10px;">
            <a class="btn primary sm" href="https://devinchen.cc/" target="_blank" rel="noopener">访问德文陈主页（devinchen.cc）↗</a>
            ${repo}
          </div>
        </div>
      </div>
    </div>

    <div class="about-section">
      <h3>${esc(dn.headline || '免费使用与自愿支持')}</h3>
      <p style="color:#374151;line-height:1.65;margin:6px 0 8px;">${esc(dn.description || '本系统永久免费，所有家庭数据严格隔离。')}</p>
      <p style="color:var(--muted);font-size:13px;line-height:1.6;margin:0 0 10px;">${esc(sp.open_source_note || '')}</p>
      <p style="margin:0 0 10px;font-size:13px;color:#374151;">开源仓库：<a href="${esc(repoUrl)}" target="_blank" rel="noopener" style="color:var(--primary-dark);text-decoration:underline;word-break:break-all;">${esc(repoUrl)}</a></p>
      ${dn.enabled !== false ? `${qr}${link ? `<div class="row-actions" style="margin-top:10px;">${link}</div>` : ''}` : '<p style="color:var(--muted);">当前已关闭捐赠展示。</p>'}
      <p style="margin:12px 0 0;font-size:12.5px;color:#b45309;">${esc(dn.thank_you_note || '无论是否捐赠，所有功能永久免费。')}</p>
    </div>

    <div class="about-section disclaimer-box">
      <h3>免责声明</h3>
      <ol>
        <li><strong>辅助陪学定位：</strong>慢慢学院仅作为家庭日常启蒙与陪学辅助工具，不替代学校系统教学、专业教育评估、心理咨询或医疗诊断。</li>
        <li><strong>家长监护与护眼提醒：</strong>未成年人请在家长知情与陪同下使用。请结合孩子实际年龄与用眼情况合理控制单次时长，并注意配合纸笔练习与户外活动。</li>
        <li><strong>内容与 AI 建议参考边界：</strong>站内课程、语音素材、练习统计及 AI 辅导建议仅供家长参考，不构成任何学习效果或考试成绩承诺；如发现错漏，欢迎在「留言反馈」中告知修正。</li>
        <li><strong>免费服务与数据留存说明：</strong>平台按家庭严格隔离存储数据，但受网络环境、浏览器及第三方云服务运行条件限制，不承诺服务永不中断。重要观察记录与分析内容建议家长定期导出留存。</li>
      </ol>
    </div>
  `;
}

async function loadAiTab() {
  const lid = $('#aiLearnerSelect').value || (state.learners[0]?.id || '');
  try {
    const [repsRes, evtsRes, intRes] = await Promise.all([
      api(`/api/family/coaching-reports${lid ? `?learner=${encodeURIComponent(lid)}` : ''}`),
      api(`/api/family/events${lid ? `?learner=${encodeURIComponent(lid)}&limit=40` : '?limit=40'}`),
      api('/api/family/integrations'),
    ]);
    const reps = repsRes.reports || [];
    $('#coachingList').innerHTML = reps.length
      ? reps.map((r) => `<div style="border:1px solid var(--border);border-radius:10px;padding:10px 12px;"><strong>${esc(r.title)}</strong> <small style="color:var(--muted);">(${esc(r.model_used)} · ${esc((r.created_at || '').slice(0, 16))})</small><div style="margin-top:6px;white-space:pre-wrap;font-size:13px;line-height:1.6;">${esc(r.summary_md)}</div></div>`).join('')
      : '<div style="color:var(--muted);font-size:13px;">暂无辅导报告，可导出分析 Prompt 或接入本家 Agent API 自动回写。</div>';

    const evts = evtsRes.events || [];
    $('#eventsList').innerHTML = evts.length
      ? evts.map((e) => `<div style="font-size:12px;border-bottom:1px dashed var(--border);padding:4px 0;"><b>${esc(e.event_type)}</b> · ${esc(e.island_id || '')}/${esc(e.node_id || '')} <span style="color:var(--muted);">${esc((e.created_at || '').slice(5, 16))}</span></div>`).join('')
      : '<div style="color:var(--muted);font-size:13px;">暂无过程事件。</div>';

    const cfg = intRes.config || {};
    $('#intEnabled').checked = cfg.enabled !== false;
    $('#intTokenPreview').textContent = cfg.has_token ? cfg.token_preview : '未生成';
    $('#intLlmUrl').value = cfg.llm_base_url || '';
    $('#intLlmModel').value = cfg.llm_model || '';
    $('#intLlmKey').value = '';
    $('#intLlmKeyHint').textContent = cfg.has_llm_key ? `已保存密钥：${cfg.llm_api_key_masked}` : '当前未保存密钥';
    $('#agentGuidePrompt').textContent = intRes.guide?.prompt || '';
  } catch (err) {
    showToast(`加载失败：${err.message}`);
  }
}

async function loadFeedbackTab() {
  try {
    const res = await api('/api/family/feedback');
    const threads = res.threads || [];
    const statusMap = { open: '待回复', replied: '已回复', resolved: '已解决' };
    $('#fbList').innerHTML = threads.length
      ? threads.map((t) => `
          <div style="border:1px solid var(--border);border-radius:12px;padding:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
              <strong>[${esc(t.category)}] ${esc(t.title)}</strong>
              <span style="font-size:12px;padding:2px 8px;border-radius:999px;background:#fef3c7;color:#b45309;">${statusMap[t.status] || t.status}</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${(t.messages || []).map((m) => `
                <div style="padding:7px 10px;border-radius:8px;background:${m.sender_role === 'platform' ? '#eff6ff' : '#f9fafb'};font-size:13px;">
                  <small style="color:var(--muted);">${m.sender_role === 'platform' ? '🛠️ 平台' : '👨‍👩‍👧 家长'} · ${esc(m.sender_name)} · ${esc((m.created_at || '').slice(5, 16))}</small>
                  <div style="margin-top:2px;">${esc(m.content)}</div>
                </div>`).join('')}
            </div>
          </div>`).join('')
      : '<div style="color:var(--muted);font-size:13px;">还没有留言记录。</div>';
  } catch (err) {
    showToast(`加载留言失败：${err.message}`);
  }
}

async function enterApp() {
  $('#authScreen').classList.add('hidden');
  $('#appShell').classList.remove('hidden');
  const ov = await api('/api/family/overview');
  state.overview = ov;
  state.family = ov.family;
  state.learners = ov.learners || [];
  state.islands = ov.islands || [];
  state.ageStages = ov.age_stages || [];
  state.visualStyles = ov.visual_styles || [];
  state.companions = ov.companions || [];
  renderOverview();
  syncLearnerFormPrefPickers();
}

async function boot() {
  try {
    const me = await api('/api/family/auth/me');
    if (me.authenticated) {
      await enterApp();
      return;
    }
    $('#tabClaim').classList.toggle('hidden', !me.can_claim_default);
    if (!me.registration_enabled) {
      const notice = $('#regClosedNotice');
      notice.textContent = me.registration_notice || '当前平台暂停新家庭注册';
      notice.classList.remove('hidden');
    }
    $('#authScreen').classList.remove('hidden');
    $('#appShell').classList.add('hidden');
  } catch (err) {
    showAuthError(`无法连接服务：${err.message}`);
  }
}

function bindEvents() {
  document.querySelectorAll('.auth-tab').forEach((b) => {
    b.onclick = () => switchAuthTab(b.dataset.authMode);
  });
  document.querySelectorAll('.tab-btn[data-tab]').forEach((b) => {
    b.onclick = () => switchTab(b.dataset.tab);
  });
  bindNameCheck($('#regName'), $('#regNameCheck'));
  bindNameCheck($('#claimName'), $('#claimNameCheck'));

  const stayOnFamily = new URLSearchParams(window.location.search).get('stay') === '1';

  $('#loginForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/family/auth/login', { identifier: $('#loginId').value.trim(), password: $('#loginPw').value });
      if (!stayOnFamily) {
        window.location.href = '/';
        return;
      }
      await enterApp();
      showToast('欢迎回来！');
    } catch (err) { showAuthError(err.message); }
  };

  $('#registerForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/family/auth/register', {
        name: $('#regName').value.trim(),
        email: $('#regEmail').value.trim(),
        password: $('#regPw').value,
        phone: $('#regPhone').value.trim(),
        child_name: $('#regChild').value.trim(),
        age_stage: $('#regStage')?.value || 'primary_low_6_8',
      });
      if (!stayOnFamily) {
        window.location.href = '/';
        return;
      }
      await enterApp();
      showToast('注册成功，欢迎加入慢慢学院！');
    } catch (err) { showAuthError(err.message); }
  };

  $('#claimForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/family/auth/claim', {
        name: $('#claimName').value.trim(),
        email: $('#claimEmail').value.trim(),
        password: $('#claimPw').value,
        phone: $('#claimPhone').value.trim(),
      });
      if (!stayOnFamily) {
        window.location.href = '/';
        return;
      }
      await enterApp();
      showToast('已认领现有家庭并开启密码保护！');
    } catch (err) { showAuthError(err.message); }
  };

  $('#logoutBtn').onclick = async () => {
    await api('/api/family/auth/logout', {});
    window.location.href = '/';
  };

  $('#familyProfileForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      const body = {
        name: $('#fpName').value.trim(),
        guardian_name: $('#fpGuardian').value.trim(),
        email: $('#fpEmail').value.trim(),
        phone: $('#fpPhone').value.trim(),
        notes: $('#fpNotes').value.trim(),
      };
      if ($('#fpNewPw').value) {
        body.current_password = $('#fpCurPw').value;
        body.new_password = $('#fpNewPw').value;
      }
      await api('/api/family/profile', body);
      await enterApp();
      showToast('家庭资料已保存');
    } catch (err) { showToast(`保存失败：${err.message}`); }
  };

  $('#newLearnerBtn').onclick = () => fillLearnerForm(null);
  $('#lrBirth').addEventListener('input', () => syncStageHint(true));
  $('#learnerForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/family/learners', {
        id: $('#lrId').value.trim(),
        name: $('#lrName').value.trim(),
        role: $('#lrRole').value,
        age_stage: $('#lrStage').value,
        eye_rest_work_min: Number($('#lrRestMin').value || 0),
        daily_goal_min: Number($('#lrGoal').value || 15),
        grade: $('#lrGrade').value.trim(),
        birth_ym: $('#lrBirth').value.trim(),
        visual_style: $('#lrVisualStyle')?.value || 'storybook',
        companion: $('#lrCompanion')?.value || 'truck',
        interests: $('#lrInterests').value.trim(),
        focus_notes: $('#lrFocus').value.trim(),
        archived: $('#lrArchived').checked,
      });
      fillLearnerForm(null);
      await enterApp();
      showToast('角色档案已保存');
    } catch (err) { showToast(`保存失败：${err.message}`); }
  };

  $('#lrDeleteBtn').onclick = async () => {
    const id = $('#lrId').value.trim();
    if (!id || !confirm('确认删除该角色及其全部学习记录吗？此操作不可恢复。')) return;
    try {
      await api('/api/family/learners/delete', { id });
      fillLearnerForm(null);
      await enterApp();
      showToast('角色已删除');
    } catch (err) { showToast(`删除失败：${err.message}`); }
  };

  if ($('#themeChildStageSelect')) {
    $('#themeChildStageSelect').onchange = async () => {
      const cid = state.themeChildId;
      const lr = state.learners.find((x) => x.id === cid);
      if (!lr) return;
      try {
        await api('/api/family/learners', {
          id: lr.id,
          name: lr.name,
          role: lr.role,
          age_stage: $('#themeChildStageSelect').value,
          grade: lr.grade || '',
          birth_ym: lr.birth_ym || '',
          interests: lr.interests || '',
          focus_notes: lr.focus_notes || '',
          daily_goal_min: lr.daily_goal_min || 15,
          eye_rest_work_min: lr.eye_rest_work_min || 0,
          archived: Boolean(lr.archived),
        });
        await enterApp();
        await loadChildThemes(cid);
        showToast(`已切换「${lr.name}」的阶段并刷新可选主题`);
      } catch (err) { showToast(`切换失败：${err.message}`); }
    };
  }

  $('#saveIslandsBtn').onclick = async () => {
    const cid = state.themeChildId;
    if (!cid) return;
    const prefs = {};
    document.querySelectorAll('[data-theme-toggle]').forEach((inp) => {
      prefs[inp.dataset.themeToggle] = inp.checked;
    });
    try {
      await api('/api/family/learner-themes', { learner_id: cid, prefs });
      await loadChildThemes(cid);
      const lr = state.learners.find((x) => x.id === cid);
      showToast(`已保存「${lr?.name || '孩子'}」的主题选择`);
    } catch (err) { showToast(`保存失败：${err.message}`); }
  };

  $('#aiLearnerSelect').onchange = loadAiTab;
  $('#exportAiBtn').onclick = async () => {
    const lid = $('#aiLearnerSelect').value;
    try {
      const res = await api(`/api/family/ai-export?learner=${encodeURIComponent(lid)}&days=7`);
      const pre = $('#aiPromptPreview');
      pre.textContent = res.prompt || '';
      pre.classList.remove('hidden');
      showToast('已生成分析提示词，可复制给任意 AI');
    } catch (err) { showToast(`导出失败：${err.message}`); }
  };
  $('#genAiBtn').onclick = async () => {
    const lid = $('#aiLearnerSelect').value;
    try {
      await api('/api/family/coaching-reports/generate', { learner_id: lid, days: 7 });
      await loadAiTab();
      showToast('AI 辅导建议已生成并归档');
    } catch (err) { showToast(`生成失败：${err.message}`); }
  };

  $('#integrationsForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api('/api/family/integrations', {
        enabled: $('#intEnabled').checked,
        llm_base_url: $('#intLlmUrl').value.trim(),
        llm_model: $('#intLlmModel').value.trim(),
        llm_api_key: $('#intLlmKey').value.trim() || undefined,
      });
      $('#intTokenPreview').textContent = res.config.has_token ? res.config.token_preview : '未生成';
      $('#intLlmKey').value = '';
      $('#intLlmKeyHint').textContent = res.config.has_llm_key ? `已保存密钥：${res.config.llm_api_key_masked}` : '当前未保存密钥';
      $('#agentGuidePrompt').textContent = res.guide?.prompt || '';
      showToast('集成配置已保存');
    } catch (err) { showToast(`保存失败：${err.message}`); }
  };
  $('#regenTokenBtn').onclick = async () => {
    try {
      const res = await api('/api/family/integrations', { regenerate_token: true });
      if (res.config.new_token) {
        $('#newTokenValue').textContent = res.config.new_token;
        $('#newTokenBox').classList.remove('hidden');
      }
      $('#intTokenPreview').textContent = res.config.token_preview || '已生成';
      $('#agentGuidePrompt').textContent = res.guide?.prompt || '';
      showToast('已生成新 Token（仅本次展示明文）');
    } catch (err) { showToast(`生成失败：${err.message}`); }
  };
  $('#clearTokenBtn').onclick = async () => {
    if (!confirm('清空后旧 Token 将立即失效，确定吗？')) return;
    try {
      await api('/api/family/integrations', { clear_token: true });
      $('#newTokenBox').classList.add('hidden');
      $('#intTokenPreview').textContent = '未生成';
      showToast('Token 已清空');
    } catch (err) { showToast(`操作失败：${err.message}`); }
  };

  $('#fbCreateForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/family/feedback', {
        category: $('#fbCat').value,
        title: $('#fbTitle').value.trim(),
        content: $('#fbContent').value.trim(),
      });
      $('#fbTitle').value = '';
      $('#fbContent').value = '';
      await loadFeedbackTab();
      showToast('留言已提交');
    } catch (err) { showToast(`提交失败：${err.message}`); }
  };
}

bindEvents();
boot();
