/* family.js — 家庭管理后台（信息分级、二级抽屉/弹窗交互、成长统计与趋势可视化） */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));
const mHelp = (key) => (window.MetricHelp ? window.MetricHelp.btn(key) : '');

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

const EVENT_TYPE_META = {
  enter_island: { label: '进入岛屿', tone: 'info' },
  open_node: { label: '打开关卡', tone: 'info' },
  step_action: { label: '关卡互动', tone: 'muted' },
  mistake: { label: '练习卡点', tone: 'warn' },
  direction_mistake: { label: '方向易错', tone: 'warn' },
  eye_rest_start: { label: '开始护眼休息', tone: 'ok' },
  eye_rest_complete: { label: '完成护眼', tone: 'ok' },
  eye_rest_parent_unlock: { label: '家长解锁护眼', tone: 'muted' },
  audio_replay: { label: '重听语音', tone: 'muted' },
  game_memory_mismatch: { label: '翻牌重试', tone: 'warn' },
  island_open: { label: '进入岛屿', tone: 'info' },
  ui_action: { label: '界面操作', tone: 'muted' },
};

const MODULE_LABELS = {
  hanzi: '语文 · 写字',
  pinyin: '语文 · 拼音',
  math: '数学岛',
  break10: '数学 · 破十法',
  direction: '数学 · 方向与位置',
  english: '英语岛',
  rongbao: '萌芽启蒙',
  game: '游戏岛',
  ai: 'AI 岛',
  custom: '主题互动',
};

const VISUAL_STYLE_FALLBACK = [
  { id: 'storybook', name: '暖色绘本风', desc: '奶油纸感 · 低饱和护眼', badge: '📖' },
  { id: 'candy', name: '明快糖果风', desc: '亮彩彩虹 · 3D 按压按钮', badge: '🍬' },
];
const COMPANION_FALLBACK = [
  { id: 'mengke', name: '星愿小萌灵', desc: '魔法星星 · 柔和鼓励', avatar: '/art/mascot-mengke.jpg' },
  { id: 'truck', name: '工程小卡车精灵', desc: '搬运积木 · 闯关队长', avatar: '/art/mascot-truck.svg' },
];
const STAGE_LABEL_FALLBACK = {
  sprout_1_3: { code: 'S1', name: '萌芽感官', default_work_min: 10 },
  preschool_3_6: { code: 'S2', name: '启蒙乐园', default_work_min: 15 },
  primary_low_6_8: { code: 'S3', name: '筑基冒险', default_work_min: 20 },
  primary_high_9_12: { code: 'S4', name: '进阶探险', default_work_min: 25 },
};
const DEFAULT_REPO_URL = 'https://github.com/chendlcom/manman-academy';

const state = {
  family: null,
  overview: null,
  learners: [],
  guardianModeEnabled: false,
  islands: [],
  ageStages: [],
  visualStyles: [],
  companions: [],
  levelRules: null,
  activeTab: 'family',
  showArchived: false,

  // Tab 2: 阶段与主题
  themeChildId: '',
  themeChildData: null,
  themeInitialPrefs: {},
  themeDirty: false,

  // Tab 3: 过程与 AI 辅导
  aiLearnerId: '',
  aiDays: 14,
  aiMetric: 'attempts', // attempts | minutes | independence
  aiSubTab: 'overview', // overview | coaching | records
  aiRecordMode: 'attempts', // attempts | events
  aiModuleFilter: '',
  aiEventFilter: '',
  aiAttemptsLimit: 20,
  aiEventsLimit: 20,
  aiAnalytics: null,
  aiReports: [],
  aiEvents: [],
  aiIntegrations: null,
  aiGuidePrompt: '',
  aiReqId: 0,
  aiNewTokenPlain: '',

  // Tab 4: 留言反馈
  fbThreads: [],
  fbFilter: 'all',
  activeFbId: null,
};

function showToast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2600);
}

async function copyText(text, label = '已复制到剪贴板') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(label);
  } catch {
    showToast('复制失败，请手动全选复制');
  }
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

/* ========= 工具函数 ========= */
function getVisualStyles() {
  return state.visualStyles.length ? state.visualStyles : VISUAL_STYLE_FALLBACK;
}
function getCompanions() {
  return state.companions.length ? state.companions : COMPANION_FALLBACK;
}
function getStyleMeta(id) {
  const list = getVisualStyles();
  return list.find((s) => s.id === id) || list[0];
}
function getCompanionMeta(id) {
  const list = getCompanions();
  return list.find((c) => c.id === id) || list[0];
}
function getStageMeta(stageId) {
  return state.ageStages.find((s) => s.id === stageId)
    || STAGE_LABEL_FALLBACK[stageId]
    || STAGE_LABEL_FALLBACK.primary_low_6_8;
}
function getStageOptionsHtml(selectedId) {
  const list = state.ageStages.length
    ? state.ageStages
    : Object.entries(STAGE_LABEL_FALLBACK).map(([id, v]) => ({ id, ...v, age_label: '' }));
  return list.map((s) => (
    `<option value="${esc(s.id)}" ${s.id === selectedId ? 'selected' : ''}>${esc(s.code)} ${esc(s.name)}${s.age_label ? `（${esc(s.age_label)}）` : ''}</option>`
  )).join('');
}

function isGuardianLearner(l) {
  return Boolean(l && (l.role === 'guardian' || l.id === 'guardian'));
}

function getChildLearners(includeArchived = false) {
  return [...state.learners].filter((l) => !isGuardianLearner(l) && (includeArchived || !l.archived));
}

function getSortedActiveLearners() {
  return getChildLearners(false);
}

function getDefaultChildId() {
  return getChildLearners(false)[0]?.id || '';
}

function avatarToneClass(learner, idx = 0) {
  if (learner?.role === 'guardian') return 'avatar-tone-guardian';
  return `avatar-tone-${idx % 4}`;
}

function shanghaiTodayStr() {
  const dt = new Date(Date.now() + 8 * 3600 * 1000);
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

function formatRelativeDay(iso) {
  if (!iso) return '暂无';
  const day = String(iso).slice(0, 10);
  const today = shanghaiTodayStr();
  if (day === today) return '今天';
  const yDt = new Date(Date.now() + 8 * 3600 * 1000 - 86400 * 1000);
  const yesterday = `${yDt.getUTCFullYear()}-${String(yDt.getUTCMonth() + 1).padStart(2, '0')}-${String(yDt.getUTCDate()).padStart(2, '0')}`;
  if (day === yesterday) return '昨天';
  return day.slice(5);
}

function formatShortTime(iso) {
  if (!iso) return '';
  return String(iso).slice(5, 16).replace('T', ' ');
}

function formatDurationMs(ms) {
  const n = Number(ms || 0);
  if (!n) return '—';
  if (n < 1000) return `${n}ms`;
  const sec = Math.round(n / 100) / 10;
  return sec >= 60 ? `${Math.round(sec / 6) / 10}分` : `${sec}秒`;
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

function renderSafeMarkdown(md) {
  const escaped = esc(String(md || ''));
  const lines = escaped.split(/\r?\n/);
  const out = [];
  let inList = false;
  let listTag = 'ul';

  const closeList = () => {
    if (inList) { out.push(`</${listTag}>`); inList = false; }
  };
  const inlineFmt = (s) => s
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { closeList(); continue; }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      closeList();
      const lv = h[1].length;
      out.push(`<h${lv}>${inlineFmt(h[2])}</h${lv}>`);
      continue;
    }
    const ul = line.match(/^[-*•]\s+(.*)$/);
    if (ul) {
      if (!inList || listTag !== 'ul') { closeList(); listTag = 'ul'; out.push('<ul>'); inList = true; }
      out.push(`<li>${inlineFmt(ul[1])}</li>`);
      continue;
    }
    const ol = line.match(/^\d+[.)、]\s+(.*)$/);
    if (ol) {
      if (!inList || listTag !== 'ol') { closeList(); listTag = 'ol'; out.push('<ol>'); inList = true; }
      out.push(`<li>${inlineFmt(ol[1])}</li>`);
      continue;
    }
    closeList();
    out.push(`<p>${inlineFmt(line)}</p>`);
  }
  closeList();
  return `<div class="md-article">${out.join('')}</div>`;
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
  $$('[data-style-id]', container).forEach((btn) => {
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
  $$('[data-companion-id]', container).forEach((btn) => {
    btn.onclick = () => onPick(btn.dataset.companionId);
  });
}

/* ========= 通用抽屉 & 模态窗控制器 ========= */
function syncBodyScroll() {
  const drawerOpen = !$('#drawerPanel').classList.contains('hidden');
  const modalOpen = !$('#modalDialog').classList.contains('hidden');
  document.body.classList.toggle('no-scroll', drawerOpen || modalOpen);
}

function openDrawer({ title, subtitle = '', bodyHtml = '', footerHtml = '', size = 'md', onMount }) {
  hideTooltip();
  $('#drawerTitle').textContent = title || '';
  const sub = $('#drawerSub');
  sub.textContent = subtitle || '';
  sub.classList.toggle('hidden', !subtitle);
  const panel = $('#drawerPanel');
  panel.classList.toggle('lg', size === 'lg');
  $('#drawerBody').innerHTML = bodyHtml;
  const foot = $('#drawerFoot');
  foot.innerHTML = footerHtml || '';
  foot.classList.toggle('hidden', !footerHtml);
  $('#drawerBackdrop').classList.remove('hidden');
  panel.classList.remove('hidden');
  syncBodyScroll();
  if (typeof onMount === 'function') onMount($('#drawerBody'), foot);
}

function closeDrawer() {
  $('#drawerBackdrop').classList.add('hidden');
  $('#drawerPanel').classList.add('hidden');
  $('#drawerBody').innerHTML = '';
  $('#drawerFoot').innerHTML = '';
  state.activeFbId = null;
  syncBodyScroll();
}

function openModal({ title, subtitle = '', bodyHtml = '', footerHtml = '', size = 'md', onMount }) {
  hideTooltip();
  $('#modalTitle').textContent = title || '';
  const sub = $('#modalSub');
  sub.textContent = subtitle || '';
  sub.classList.toggle('hidden', !subtitle);
  const dlg = $('#modalDialog');
  dlg.classList.toggle('sm', size === 'sm');
  dlg.classList.toggle('lg', size === 'lg');
  $('#modalBody').innerHTML = bodyHtml;
  const foot = $('#modalFoot');
  foot.innerHTML = footerHtml || '';
  foot.classList.toggle('hidden', !footerHtml);
  $('#modalBackdrop').classList.remove('hidden');
  dlg.classList.remove('hidden');
  syncBodyScroll();
  if (typeof onMount === 'function') onMount($('#modalBody'), foot);
}

function closeModal() {
  $('#modalBackdrop').classList.add('hidden');
  $('#modalDialog').classList.add('hidden');
  $('#modalBody').innerHTML = '';
  $('#modalFoot').innerHTML = '';
  syncBodyScroll();
}

/* ========= Tooltip ========= */
let _tooltipPinned = false;
function hideTooltip() {
  _tooltipPinned = false;
  const tip = $('#trendTooltip');
  if (tip) tip.classList.add('hidden');
  $$('.trend-hit-col.active').forEach((el) => el.classList.remove('active'));
}

function positionTooltip(clientX, clientY) {
  const tip = $('#trendTooltip');
  if (!tip) return;
  const pad = 14;
  const rect = tip.getBoundingClientRect();
  let left = clientX + pad;
  let top = clientY - rect.height - 10;
  if (left + rect.width > window.innerWidth - 10) left = clientX - rect.width - pad;
  if (left < 10) left = 10;
  if (top < 10) top = clientY + pad;
  if (top + rect.height > window.innerHeight - 10) top = window.innerHeight - rect.height - 10;
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}

function showDayTooltip(dayObj, clientX, clientY) {
  const tip = $('#trendTooltip');
  if (!tip || !dayObj) return;
  const modsHtml = (dayObj.modules || []).length
    ? `<div class="trend-tooltip-mods">${dayObj.modules.map((m) => `<span>${esc(m.label)} ${m.count}</span>`).join('')}</div>`
    : '';
  tip.innerHTML = `
    <strong>${esc(dayObj.date)} · ${esc(dayObj.weekday || '')}</strong>
    <div class="trend-tooltip-row"><span>练习次数</span><b>${dayObj.attempts} 次</b></div>
    <div class="trend-tooltip-row"><span>预估时长</span><b>${dayObj.minutes} 分钟</b></div>
    <div class="trend-tooltip-row"><span>独立完成率</span><b>${dayObj.independence_rate !== null ? `${dayObj.independence_rate}%` : '—'}</b></div>
    <div class="trend-tooltip-row"><span>正确率</span><b>${dayObj.accuracy_rate !== null ? `${dayObj.accuracy_rate}%` : '—'}</b></div>
    ${modsHtml}
  `;
  tip.classList.remove('hidden');
  positionTooltip(clientX, clientY);
}

/* ========= 认证门禁 ========= */
function switchAuthTab(mode) {
  $$('.auth-tab').forEach((b) => b.classList.toggle('active', b.dataset.authMode === mode));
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

function bindNameCheck(inputEl, msgEl) {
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

/* ========= Tab 切换 ========= */
function switchTab(tab, opts = {}) {
  hideTooltip();
  window.MetricHelp?.close();
  state.activeTab = tab;
  $$('.fam-nav .tab-btn[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  $$('.tab-pane').forEach((p) => p.classList.toggle('hidden', p.id !== `tab-${tab}`));

  if (tab === 'islands') {
    const cid = opts.learnerId || state.themeChildId || getDefaultChildId();
    loadChildThemes(cid);
  }
  if (tab === 'ai') {
    if (opts.learnerId) state.aiLearnerId = opts.learnerId;
    if (!state.aiLearnerId || !state.learners.some((l) => l.id === state.aiLearnerId && !l.archived)) {
      state.aiLearnerId = getDefaultChildId();
    }
    loadAiTab();
  }
  if (tab === 'feedback') {
    loadFeedbackTab();
  }
}

/* ========= 数据加载 ========= */
async function enterApp(preserveTab = false) {
  $('#authScreen').classList.add('hidden');
  $('#appShell').classList.remove('hidden');
  const ov = await api('/api/family/overview');
  state.overview = ov;
  state.family = ov.family;
  state.learners = ov.learners || [];
  state.guardianModeEnabled = typeof ov.guardian_mode_enabled === 'boolean'
    ? ov.guardian_mode_enabled
    : state.learners.some((l) => !l.archived && isGuardianLearner(l));
  state.islands = ov.islands || [];
  state.ageStages = ov.age_stages || [];
  state.visualStyles = ov.visual_styles || [];
  state.companions = ov.companions || [];
  state.levelRules = ov.level_rules || null;

  renderBrandAndBadge();
  renderFamilySummary();
  renderLearnersGrid();
  renderDonate(ov.public_settings || {});

  if (!preserveTab) {
    switchTab(state.activeTab);
  }
}

function renderBrandAndBadge() {
  const f = state.family;
  const c = state.overview?.counts || {};
  if (f) {
    $('#brandTitle').textContent = `${f.name} · 家庭后台`;
    $('#brandSub').textContent = `${f.guardian_name || '家长'} · 数据隔离保护中`;
  }
  const fbBadge = $('#fbBadge');
  const openCnt = Number(c.open_feedback || 0);
  fbBadge.textContent = String(openCnt);
  fbBadge.classList.toggle('hidden', openCnt === 0);
}

/* ========= Tab 1: 家庭与孩子 ========= */
function renderFamilySummary() {
  const f = state.family;
  const box = $('#familySummaryCard');
  if (!f || !box) return;
  const metaItems = [];
  if (f.email) metaItems.push(`<span>📧 ${esc(f.email)}</span>`);
  if (f.phone) metaItems.push(`<span>📱 ${esc(f.phone)}</span>`);
  metaItems.push(`<span>🔒 家庭数据严格隔离</span>`);
  const memoHtml = f.notes
    ? `<div class="fam-summary-memo">教育备忘：${esc(f.notes)}</div>`
    : `<div class="fam-summary-memo">还没有填写家庭教育小备忘，可在右侧「编辑家庭资料」中补充。</div>`;

  box.innerHTML = `
    <div class="fam-summary-left">
      <div class="fam-home-badge" aria-hidden="true">🏡</div>
      <div class="fam-summary-info">
        <div class="fam-summary-title">
          <strong>${esc(f.name || '我的家庭')}</strong>
          <span>${esc(f.guardian_name || '家长')}</span>
        </div>
        <div class="fam-summary-meta">${metaItems.join('')}</div>
        ${memoHtml}
      </div>
    </div>
    <div class="fam-summary-actions">
      <button class="guardian-mode-btn ${state.guardianModeEnabled ? 'is-on' : ''}" id="toggleGuardianModeBtn" type="button" aria-pressed="${state.guardianModeEnabled ? 'true' : 'false'}" title="${state.guardianModeEnabled ? '点击关闭监护人模式；开启后可在学习主页以孩子视角免锁试玩' : '点击开启监护人模式，可在学习主页免锁模拟孩子视角试玩且不记录学习数据'}">
        <span class="gm-dot" aria-hidden="true"></span>
        <span>${state.guardianModeEnabled ? '已开启监护人模式' : '开启监护人模式'}</span>
        <span class="gm-track" aria-hidden="true"></span>
      </button>
      <button class="btn sm" id="editFamilyBtn" type="button">编辑家庭资料</button>
      <button class="btn ghost sm" id="changePwBtn" type="button">修改密码</button>
    </div>
  `;
  const gmBtn = $('#toggleGuardianModeBtn');
  gmBtn.onclick = async () => {
    const next = !state.guardianModeEnabled;
    gmBtn.disabled = true;
    try {
      const res = await api('/api/family/guardian-mode', { enabled: next });
      state.guardianModeEnabled = Boolean(res.guardian_mode_enabled);
      if (Array.isArray(res.learners)) state.learners = res.learners;
      renderFamilySummary();
      renderLearnersGrid();
      showToast(state.guardianModeEnabled
        ? '已开启监护人模式，可在学习主页以各孩子视角免锁试玩'
        : '已关闭监护人模式，学习主页将不再显示模拟入口');
    } catch (err) {
      gmBtn.disabled = false;
      showToast(`切换失败：${err.message}`);
    }
  };
  $('#editFamilyBtn').onclick = openFamilyProfileDrawer;
  $('#changePwBtn').onclick = openPasswordModal;
}

function renderLearnersGrid() {
  const grid = $('#learnerGrid');
  if (!grid) return;
  const allChildren = getChildLearners(true);
  const archivedCount = allChildren.filter((l) => l.archived).length;
  const toggleBtn = $('#toggleArchivedBtn');
  if (toggleBtn) {
    toggleBtn.classList.toggle('hidden', archivedCount === 0);
    toggleBtn.textContent = state.showArchived ? `隐藏已归档 (${archivedCount})` : `显示已归档 (${archivedCount})`;
    toggleBtn.onclick = () => {
      state.showArchived = !state.showArchived;
      renderLearnersGrid();
    };
  }

  const ordered = allChildren
    .filter((l) => state.showArchived || !l.archived)
    .sort((a, b) => (a.archived ? 1 : 0) - (b.archived ? 1 : 0));

  const activeTotal = allChildren.filter((l) => !l.archived).length;
  const chip = $('#learnerCountChip');
  if (chip) chip.textContent = String(activeTotal);

  if (!ordered.length) {
    grid.innerHTML = `
      <div class="fam-card empty-state" style="grid-column:1 / -1;">
        <div class="empty-state-icon">🌱</div>
        <strong>还没有孩子档案</strong>
        <p>点击右上角「+ 新增孩子」添加第一个孩子，即可开启分龄主题与成长趋势追踪。</p>
        <button class="btn primary sm" id="emptyAddLearnerBtn" type="button">+ 新增孩子</button>
      </div>
    `;
    const btn = $('#emptyAddLearnerBtn');
    if (btn) btn.onclick = () => openLearnerDrawer(null);
    return;
  }

  grid.innerHTML = ordered.map((l, idx) => {
    const st = getStageMeta(l.age_stage || (l.experience_mode === 'toybox' ? 'sprout_1_3' : 'primary_low_6_8'));
    const restMin = Number(l.eye_rest_work_min || 0) > 0 ? Number(l.eye_rest_work_min) : st.default_work_min;
    const styleMeta = getStyleMeta(l.visual_style || 'storybook');
    const compMeta = getCompanionMeta(l.companion || (l.age_stage === 'sprout_1_3' ? 'mengke' : 'truck'));
    const avatarChar = String(l.avatar_text || l.name || '宝').slice(0, 1);
    const metaParts = [];
    if (l.grade) metaParts.push(esc(l.grade));
    if (l.birth_ym) metaParts.push(esc(l.birth_ym));
    if (!metaParts.length) metaParts.push('点击编辑可补充年级与生日');

    const r7Att = Number(l.recent_7d_attempts ?? 0);
    const r7Min = Number(l.recent_7d_minutes ?? 0);
    const r7Ind = l.recent_7d_independence_rate !== null && l.recent_7d_independence_rate !== undefined
      ? `${l.recent_7d_independence_rate}%`
      : '—';
    const lastActive = formatRelativeDay(l.last_active_at || '');
    const noteLine = l.interests
      ? `兴趣：${l.interests}`
      : (l.focus_notes ? `关注：${l.focus_notes}` : '');

    return `
      <article class="learner-card ${l.archived ? 'is-archived' : ''}">
        <div class="learner-card-top">
          <div class="avatar-circle ${avatarToneClass(l, idx)}">${esc(avatarChar)}</div>
          <div class="learner-card-id">
            <div class="learner-card-name-row">
              <strong>${esc(l.name)}</strong>
              <span class="stage-pill">${esc(st.code)} ${esc(st.name)}</span>
              <span class="level-pill" title="${l.is_max_level ? `累计 ${Number(l.total_stars || 0)} ⭐ · ${esc(l.level_title || '银河筑梦师')}（已达满级殿堂）` : `累计 ${Number(l.total_stars || 0)} ⭐ · ${esc(l.level_title || '小芽芽')}（距下一级还差 ${Number(l.stars_to_next ?? 10)} ⭐）`}">${esc(l.level_icon || '🌱')} Lv.${Number(l.level || 1)} · ⭐ ${Number(l.total_stars || 0)}</span>
              ${l.archived ? '<span class="stage-pill archived">已归档</span>' : ''}
            </div>
            <div class="learner-card-meta">${metaParts.join(' · ')}</div>
          </div>
        </div>

        <div class="micro-stats">
          <div class="micro-stat"><b>${r7Att}</b><small>近7天练习${mHelp('attempts_7d')}</small></div>
          <div class="micro-stat"><b>${r7Min}<span style="font-size:11px;font-weight:600;color:var(--muted);">分</span></b><small>预估陪学${mHelp('minutes_7d')}</small></div>
          <div class="micro-stat"><b>${r7Ind}</b><small>独立完成率${mHelp('independence_7d')}</small></div>
          <div class="micro-stat"><b>${esc(lastActive)}</b><small>最近活跃${mHelp('last_active')}</small></div>
        </div>

        <div class="learner-pref-chips">
          <span class="learner-pref-chip">👀 护眼 ${restMin}分 · 目标 ${Number(l.daily_goal_min || 15)}分/天</span>
          <span class="learner-pref-chip">${esc(styleMeta.badge || '🎨')} ${esc(styleMeta.name)}</span>
          <span class="learner-pref-chip"><img src="${esc(compMeta.avatar || '/art/mascot-truck.svg')}" alt="">${esc(compMeta.name)}</span>
        </div>

        ${noteLine ? `<div class="learner-note-line" title="${esc(noteLine)}">${esc(noteLine)}</div>` : ''}

        <div class="learner-card-foot">
          <div class="learner-card-foot-left">
            <button class="btn primary-soft sm" data-go-ai="${esc(l.id)}" type="button">成长数据</button>
            <button class="btn ghost sm" data-go-theme="${esc(l.id)}" type="button">阶段与主题</button>
          </div>
          <button class="btn ghost sm" data-edit-lr="${esc(l.id)}" type="button">编辑档案</button>
        </div>
      </article>
    `;
  }).join('');

  $$('[data-go-ai]', grid).forEach((b) => {
    b.onclick = () => switchTab('ai', { learnerId: b.dataset.goAi });
  });
  $$('[data-go-theme]', grid).forEach((b) => {
    b.onclick = () => switchTab('islands', { learnerId: b.dataset.goTheme });
  });
  $$('[data-edit-lr]', grid).forEach((b) => {
    b.onclick = () => openLearnerDrawer(state.learners.find((x) => x.id === b.dataset.editLr) || null);
  });
}

function openFamilyProfileDrawer() {
  const f = state.family || {};
  openDrawer({
    title: '编辑家庭资料',
    subtitle: '修改后的信息仅本家与平台联系通知可见',
    bodyHtml: `
      <form id="drawerFamilyForm" class="fam-form">
        <label>家庭名称
          <input id="dfName" type="text" required maxlength="60" value="${esc(f.name || '')}">
        </label>
        <label>家长称呼
          <input id="dfGuardian" type="text" maxlength="40" value="${esc(f.guardian_name || '')}" placeholder="例如：爸爸妈妈">
        </label>
        <div class="form-grid-2">
          <label>联系邮箱
            <input id="dfEmail" type="email" maxlength="120" value="${esc(f.email || '')}">
          </label>
          <label>手机号（选填）
            <input id="dfPhone" type="tel" maxlength="24" value="${esc(f.phone || '')}">
          </label>
        </div>
        <label>家庭教育小备忘（仅本家可见）
          <textarea id="dfNotes" rows="3" maxlength="300" placeholder="例如：不施压、看兴趣、每天 15 分钟陪学">${esc(f.notes || '')}</textarea>
        </label>
      </form>
    `,
    footerHtml: `
      <button class="btn ghost" type="button" id="dfCancelBtn">取消</button>
      <button class="btn primary" type="button" id="dfSaveBtn">保存资料</button>
    `,
    onMount(body, foot) {
      $('#dfCancelBtn', foot).onclick = closeDrawer;
      const submit = async () => {
        const name = $('#dfName', body).value.trim();
        if (!name) { showToast('家庭名称不能为空'); return; }
        try {
          await api('/api/family/profile', {
            name,
            guardian_name: $('#dfGuardian', body).value.trim(),
            email: $('#dfEmail', body).value.trim(),
            phone: $('#dfPhone', body).value.trim(),
            notes: $('#dfNotes', body).value.trim(),
          });
          closeDrawer();
          await enterApp(true);
          showToast('家庭资料已保存');
        } catch (err) {
          showToast(`保存失败：${err.message}`);
        }
      };
      $('#dfSaveBtn', foot).onclick = submit;
      $('#drawerFamilyForm', body).onsubmit = (e) => { e.preventDefault(); submit(); };
    },
  });
}

function openPasswordModal() {
  openModal({
    title: '修改登录密码',
    subtitle: '密码至少 6 位，修改后请妥善记住新密码',
    size: 'sm',
    bodyHtml: `
      <form id="pwModalForm" class="fam-form">
        <label>当前密码
          <input id="mpCurPw" type="password" required autocomplete="current-password" placeholder="输入当前登录密码">
        </label>
        <label>新密码（至少 6 位）
          <input id="mpNewPw" type="password" required minlength="6" maxlength="128" autocomplete="new-password" placeholder="设置新密码">
        </label>
        <label>确认新密码
          <input id="mpNewPw2" type="password" required minlength="6" maxlength="128" autocomplete="new-password" placeholder="再次输入新密码">
        </label>
      </form>
    `,
    footerHtml: `
      <button class="btn ghost" type="button" id="mpCancelBtn">取消</button>
      <button class="btn primary" type="button" id="mpSaveBtn">确认修改</button>
    `,
    onMount(body, foot) {
      $('#mpCancelBtn', foot).onclick = closeModal;
      const submit = async () => {
        const cur = $('#mpCurPw', body).value;
        const p1 = $('#mpNewPw', body).value;
        const p2 = $('#mpNewPw2', body).value;
        if (!cur) { showToast('请输入当前密码'); return; }
        if (p1.length < 6) { showToast('新密码至少 6 位'); return; }
        if (p1 !== p2) { showToast('两次输入的新密码不一致'); return; }
        try {
          await api('/api/family/profile', { current_password: cur, new_password: p1 });
          closeModal();
          showToast('登录密码已更新');
        } catch (err) {
          showToast(`修改失败：${err.message}`);
        }
      };
      $('#mpSaveBtn', foot).onclick = submit;
      $('#pwModalForm', body).onsubmit = (e) => { e.preventDefault(); submit(); };
    },
  });
}

function openLearnerDrawer(learner) {
  const isEdit = Boolean(learner);
  const stageVal = learner
    ? (learner.age_stage || (learner.experience_mode === 'toybox' ? 'sprout_1_3' : 'primary_low_6_8'))
    : 'primary_low_6_8';
  let pickedStyle = learner ? (learner.visual_style || 'storybook') : 'storybook';
  let pickedComp = learner
    ? (learner.companion || (stageVal === 'sprout_1_3' ? 'mengke' : 'truck'))
    : (stageVal === 'sprout_1_3' ? 'mengke' : 'truck');

  openDrawer({
    title: isEdit ? `编辑档案 · ${learner.name}` : '新增孩子',
    subtitle: isEdit ? '调整成长阶段、护眼节奏与默认画风伙伴' : '填写昵称与阶段即可创建，后续可随时完善',
    size: 'md',
    bodyHtml: `
      <form id="drawerLearnerForm" class="fam-form">
        <div class="form-section">
          <p class="form-section-title">基础信息</p>
          <div class="form-grid-2">
            <label>昵称
              <input id="dlName" type="text" required maxlength="30" value="${esc(learner?.name || '')}" placeholder="例如：米兜">
            </label>
            <label>出生年月
              <input id="dlBirth" type="text" maxlength="12" value="${esc(learner?.birth_ym || '')}" placeholder="2020-07 或 2023年2月">
            </label>
          </div>
          <label>年级 / 阶段备注
            <input id="dlGrade" type="text" maxlength="30" value="${esc(learner?.grade || learner?.stage_note || '')}" placeholder="例如：小学一年级">
          </label>
          <div class="field-hint" id="dlStageHint">填写出生年月可自动推荐对应国际分龄阶段</div>
        </div>

        <div class="form-section">
          <p class="form-section-title">成长阶段与护眼</p>
          <label>成长阶段（国际标准分龄）
            <select id="dlStage">${getStageOptionsHtml(stageVal)}</select>
          </label>
          <div class="form-grid-2">
            <label>单次护眼（分，0=按阶段默认）
              <input id="dlRestMin" type="number" min="0" max="60" value="${Number(learner?.eye_rest_work_min || 0)}">
            </label>
            <label>每日目标（分钟）
              <input id="dlGoal" type="number" min="5" max="60" value="${Number(learner?.daily_goal_min || 15)}">
            </label>
          </div>
        </div>

        <div class="form-section">
          <p class="form-section-title">默认画风与陪伴伙伴</p>
          <div class="pref-field-group">
            <div class="pref-field-label">默认画风 <small>孩子打开学习主页默认使用</small></div>
            <div class="pref-picker-grid" id="dlStylePicker"></div>
          </div>
          <div class="pref-field-group">
            <div class="pref-field-label">默认陪伴伙伴 <small>学习主页右下角小精灵</small></div>
            <div class="pref-picker-grid" id="dlCompanionPicker"></div>
          </div>
        </div>

        <div class="form-section">
          <p class="form-section-title">家长私密备忘（仅本家可见）</p>
          <label>兴趣爱好
            <input id="dlInterests" type="text" maxlength="200" value="${esc(learner?.interests || '')}" placeholder="例如：工程车、恐龙、画画">
          </label>
          <label>观察与关注点
            <textarea id="dlFocus" rows="2" maxlength="300" placeholder="例如：最近正在练习凑十法与方位词">${esc(learner?.focus_notes || '')}</textarea>
          </label>
        </div>

        ${isEdit ? `
        <details class="danger-zone">
          <summary>归档与危险操作</summary>
          <div class="danger-zone-body">
            <label class="inline-check">
              <input id="dlArchived" type="checkbox" ${learner.archived ? 'checked' : ''}>
              归档隐藏该角色（保留历史数据，随时可恢复）
            </label>
            <div class="row-actions">
              <button class="btn danger-outline sm" id="dlDeleteBtn" type="button">永久删除该角色</button>
            </div>
          </div>
        </details>` : ''}
      </form>
    `,
    footerHtml: `
      <button class="btn ghost" type="button" id="dlCancelBtn">取消</button>
      <button class="btn primary" type="button" id="dlSaveBtn">${isEdit ? '保存修改' : '创建孩子'}</button>
    `,
    onMount(body, foot) {
      const renderPickers = () => {
        renderStyleCards($('#dlStylePicker', body), pickedStyle, (sid) => {
          pickedStyle = sid;
          renderPickers();
        });
        renderCompanionCards($('#dlCompanionPicker', body), pickedComp, (cid) => {
          pickedComp = cid;
          renderPickers();
        });
      };
      renderPickers();

      const updateHint = (autoSelect) => {
        const rec = recommendStageFromBirth($('#dlBirth', body).value);
        const hint = $('#dlStageHint', body);
        if (!rec) {
          hint.textContent = '填写出生年月（如 2020-07 / 2023年2月）可自动推荐阶段';
          return;
        }
        const st = getStageMeta(rec);
        hint.textContent = `按国际标准推荐：${st.code} ${st.name}（护眼默认 ${st.default_work_min} 分）`;
        if (autoSelect && !isEdit) $('#dlStage', body).value = rec;
      };
      updateHint(false);
      $('#dlBirth', body).addEventListener('input', () => updateHint(true));

      $('#dlCancelBtn', foot).onclick = closeDrawer;
      const save = async () => {
        const name = $('#dlName', body).value.trim();
        if (!name) { showToast('请填写昵称'); return; }
        try {
          await api('/api/family/learners', {
            id: isEdit ? learner.id : '',
            name,
            role: 'child',
            age_stage: $('#dlStage', body).value,
            eye_rest_work_min: Number($('#dlRestMin', body).value || 0),
            daily_goal_min: Number($('#dlGoal', body).value || 15),
            grade: $('#dlGrade', body).value.trim(),
            birth_ym: $('#dlBirth', body).value.trim(),
            visual_style: pickedStyle,
            companion: pickedComp,
            interests: $('#dlInterests', body).value.trim(),
            focus_notes: $('#dlFocus', body).value.trim(),
            archived: isEdit ? Boolean($('#dlArchived', body)?.checked) : false,
          });
          closeDrawer();
          await enterApp(true);
          showToast(isEdit ? '角色档案已更新' : '已新增角色');
        } catch (err) {
          showToast(`保存失败：${err.message}`);
        }
      };
      $('#dlSaveBtn', foot).onclick = save;
      $('#drawerLearnerForm', body).onsubmit = (e) => { e.preventDefault(); save(); };

      const delBtn = $('#dlDeleteBtn', body);
      if (delBtn) {
        delBtn.onclick = () => {
          openModal({
            title: '确认永久删除角色',
            subtitle: `删除「${learner.name}」将同时清空其全部练习、事件和建议记录，不可恢复。`,
            size: 'sm',
            bodyHtml: `<p style="margin:0;font-size:13.5px;color:var(--ink-soft);line-height:1.6;">如果只是暂时不用，建议改为勾选「归档隐藏该角色」保留历史成长数据。</p>`,
            footerHtml: `
              <button class="btn ghost" type="button" id="cfCancel">取消</button>
              <button class="btn danger" type="button" id="cfDelete">确认删除</button>
            `,
            onMount(mb, mf) {
              $('#cfCancel', mf).onclick = closeModal;
              $('#cfDelete', mf).onclick = async () => {
                try {
                  await api('/api/family/learners/delete', { id: learner.id });
                  closeModal();
                  closeDrawer();
                  if (state.aiLearnerId === learner.id) state.aiLearnerId = '';
                  if (state.themeChildId === learner.id) state.themeChildId = '';
                  await enterApp(true);
                  showToast(`已删除「${learner.name}」`);
                } catch (err) {
                  showToast(`删除失败：${err.message}`);
                }
              };
            },
          });
        };
      }
    },
  });
}

/* ========= Tab 2: 阶段与主题 ========= */
function computeThemeDirty() {
  let dirty = false;
  $$('[data-theme-toggle]').forEach((inp) => {
    const id = inp.dataset.themeToggle;
    if (Boolean(state.themeInitialPrefs[id]) !== Boolean(inp.checked)) dirty = true;
  });
  state.themeDirty = dirty;
  const badge = $('#themeDirtyBadge');
  if (badge) badge.classList.toggle('hidden', !dirty);
  const onCnt = $$('[data-theme-toggle]').filter((i) => i.checked).length;
  const totalCnt = $$('[data-theme-toggle]').length;
  const sum = $('#themeEnabledSummary');
  if (sum) sum.textContent = `已开启 ${onCnt} / ${totalCnt} 个主题`;
}

function renderThemeAppearanceSummary(learner) {
  const box = $('#themeAppearanceSummary');
  if (!box || !learner) return;
  const sm = getStyleMeta(learner.visual_style || 'storybook');
  const cm = getCompanionMeta(learner.companion || (learner.age_stage === 'sprout_1_3' ? 'mengke' : 'truck'));
  box.innerHTML = `
    <span class="learner-pref-chip">${esc(sm.badge || '🎨')} ${esc(sm.name)}</span>
    <span class="learner-pref-chip"><img src="${esc(cm.avatar || '/art/mascot-truck.svg')}" alt="">${esc(cm.name)}</span>
    <button class="btn ghost sm" id="openAppearanceModalBtn" type="button">更换画风 / 伙伴</button>
  `;
  $('#openAppearanceModalBtn').onclick = () => openAppearanceModal(learner);
}

function openAppearanceModal(learner) {
  const lid = learner.id;
  let curStyle = learner.visual_style || 'storybook';
  let curComp = learner.companion || (learner.age_stage === 'sprout_1_3' ? 'mengke' : 'truck');

  openModal({
    title: `更换画风与伙伴 · ${learner.name}`,
    subtitle: '点击卡片立即生效，孩子进入学习主页即可看到',
    size: 'md',
    bodyHtml: `
      <div class="fam-form">
        <div class="pref-field-group">
          <div class="pref-field-label">默认画风</div>
          <div class="pref-picker-grid" id="amStylePicker"></div>
        </div>
        <div class="pref-field-group">
          <div class="pref-field-label">陪伴伙伴</div>
          <div class="pref-picker-grid" id="amCompPicker"></div>
        </div>
      </div>
    `,
    footerHtml: `<button class="btn primary sm" type="button" id="amDoneBtn">完成</button>`,
    onMount(body, foot) {
      $('#amDoneBtn', foot).onclick = closeModal;
      const paint = () => {
        renderStyleCards($('#amStylePicker', body), curStyle, async (sid) => {
          if (sid === curStyle) return;
          try {
            const res = await api('/api/family/learner-appearance', { learner_id: lid, visual_style: sid });
            curStyle = sid;
            if (Array.isArray(res.learners)) state.learners = res.learners;
            const updated = res.learner || state.learners.find((x) => x.id === lid);
            renderLearnersGrid();
            renderThemeAppearanceSummary(updated);
            paint();
            showToast(`已切换为「${getStyleMeta(sid).name}」`);
          } catch (err) { showToast(`切换失败：${err.message}`); }
        });
        renderCompanionCards($('#amCompPicker', body), curComp, async (cid) => {
          if (cid === curComp) return;
          try {
            const res = await api('/api/family/learner-appearance', { learner_id: lid, companion: cid });
            curComp = cid;
            if (Array.isArray(res.learners)) state.learners = res.learners;
            const updated = res.learner || state.learners.find((x) => x.id === lid);
            renderLearnersGrid();
            renderThemeAppearanceSummary(updated);
            paint();
            showToast(`已切换为「${getCompanionMeta(cid).name}」`);
          } catch (err) { showToast(`切换失败：${err.message}`); }
        });
      };
      paint();
    },
  });
}

async function loadChildThemes(learnerId) {
  const children = state.learners.filter((l) => l.role !== 'guardian' && !l.archived);
  const tabs = $('#themeChildTabs');
  const grid = $('#islandToggleGrid');
  const ctxBar = $('#themeContextBar');
  if (!children.length) {
    if (tabs) tabs.innerHTML = '';
    if (ctxBar) ctxBar.classList.add('hidden');
    if (grid) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1 / -1;"><div class="empty-state-icon">🌱</div><strong>请先添加孩子档案</strong><p>前往「家庭与孩子」添加孩子后，即可为其配置分龄阶段与探索主题。</p></div>`;
    }
    return;
  }
  if (ctxBar) ctxBar.classList.remove('hidden');

  const chosenId = (learnerId && children.some((c) => c.id === learnerId))
    ? learnerId
    : (state.themeChildId && children.some((c) => c.id === state.themeChildId) ? state.themeChildId : children[0].id);
  state.themeChildId = chosenId;

  tabs.innerHTML = children.map((c, i) => {
    const st = getStageMeta(c.age_stage);
    return `
      <button class="child-pill-btn ${c.id === chosenId ? 'active' : ''}" data-theme-child="${esc(c.id)}" type="button">
        <span class="child-pill-dot ${avatarToneClass(c, i)}">${esc(String(c.name || '宝').slice(0, 1))}</span>
        <span>${esc(c.name)}</span>
        <span class="child-pill-count">${esc(st.code)}</span>
      </button>
    `;
  }).join('');
  $$('[data-theme-child]', tabs).forEach((btn) => {
    btn.onclick = () => loadChildThemes(btn.dataset.themeChild);
  });

  try {
    const res = await api(`/api/family/learner-themes?learner=${encodeURIComponent(chosenId)}`);
    state.themeChildData = res;
    const st = res.stage || getStageMeta(res.learner?.age_stage);
    const sel = $('#themeChildStageSelect');
    if (sel) sel.innerHTML = getStageOptionsHtml(st.id);
    const meta = $('#themeChildStageMeta');
    if (meta) meta.textContent = `${st.age_label || ''} · 默认护眼 ${st.default_work_min || 20}/${st.default_break_min || 5} 分钟${st.summary ? ` · ${st.summary}` : ''}`;
    renderThemeAppearanceSummary(res.learner || state.learners.find((x) => x.id === chosenId));

    const themes = res.themes || [];
    state.themeInitialPrefs = {};
    themes.forEach((t) => { state.themeInitialPrefs[t.id] = Boolean(t.enabled); });

    grid.innerHTML = themes.length ? themes.map((t) => `
      <label class="island-toggle-card ${t.enabled ? 'is-on' : 'is-off'}">
        <div class="isl-mini-info">
          <div class="isl-svg-box">${islandSvg(t.id, t.icon)}</div>
          <div>
            <strong>${esc(t.title)}</strong>
            <small>${esc([t.subtitle, t.node_count ? `${t.node_count} 个关卡` : ''].filter(Boolean).join(' · '))}</small>
          </div>
        </div>
        <span class="toggle-switch">
          <input type="checkbox" data-theme-toggle="${esc(t.id)}" ${t.enabled ? 'checked' : ''}>
          <span class="toggle-slider"></span>
        </span>
      </label>
    `).join('') : '<div class="empty-state" style="grid-column:1 / -1;"><strong>当前阶段专属主题正在筹备中</strong><p>系统不会把低阶段启蒙内容混入高阶段；如需从低阶段考察孩子，可在上方「成长阶段」切换为 S1–S3。</p></div>';

    $$('[data-theme-toggle]', grid).forEach((inp) => {
      inp.onchange = () => {
        const card = inp.closest('.island-toggle-card');
        if (card) {
          card.classList.toggle('is-on', inp.checked);
          card.classList.toggle('is-off', !inp.checked);
        }
        computeThemeDirty();
      };
    });
    computeThemeDirty();
  } catch (err) {
    showToast(`加载主题失败：${err.message}`);
  }
}

/* ========= Tab 3: 过程与 AI 辅导（统计 + 成长趋势 + 二级交互） ========= */
function syncAiHeaderState() {
  const cfg = state.aiIntegrations;
  const dot = $('#aiConfigDot');
  if (dot) {
    const ready = Boolean(cfg && (cfg.has_token || (cfg.llm_base_url && cfg.llm_model)));
    dot.classList.toggle('on', ready);
  }
  const printLink = $('#printSheetLink');
  if (printLink) {
    printLink.href = state.aiLearnerId
      ? `/api/edu/print-sheet?learner=${encodeURIComponent(state.aiLearnerId)}`
      : '/api/edu/print-sheet';
  }
  $$('.period-segmented .seg-btn').forEach((btn) => {
    btn.classList.toggle('active', Number(btn.dataset.days) === state.aiDays);
  });
}

function renderAiChildTabs() {
  const box = $('#aiChildTabs');
  if (!box) return;
  const active = getSortedActiveLearners();
  if (!active.length) { box.innerHTML = ''; return; }
  const sibMap = new Map((state.aiAnalytics?.siblings_overview || []).map((s) => [s.id, s]));

  box.innerHTML = active.map((l, idx) => {
    const isCurrent = l.id === state.aiLearnerId;
    const sib = sibMap.get(l.id);
    const cnt = sib ? sib.attempts : l.recent_7d_attempts;
    return `
      <button class="child-pill-btn ${isCurrent ? 'active' : ''}" data-ai-learner="${esc(l.id)}" type="button">
        <span class="child-pill-dot ${avatarToneClass(l, idx)}">${esc(String(l.name || '宝').slice(0, 1))}</span>
        <span>${esc(l.name)}</span>
        <span class="child-pill-count">${cnt ?? 0}</span>
      </button>
    `;
  }).join('');
  $$('[data-ai-learner]', box).forEach((btn) => {
    btn.onclick = () => {
      if (btn.dataset.aiLearner === state.aiLearnerId) return;
      state.aiLearnerId = btn.dataset.aiLearner;
      state.aiAttemptsLimit = 20;
      state.aiEventsLimit = 20;
      state.aiModuleFilter = '';
      state.aiEventFilter = '';
      loadAiTab();
    };
  });
}

function renderAiSkeleton() {
  $('#aiAnalyticsBody').innerHTML = `
    <div class="skeleton-grid">
      <div class="skeleton-box"></div>
      <div class="skeleton-box"></div>
      <div class="skeleton-box"></div>
      <div class="skeleton-box"></div>
      <div class="skeleton-box tall"></div>
    </div>
  `;
}

async function loadAiTab() {
  const active = getSortedActiveLearners();
  if (!active.length) {
    $('#aiChildTabs').innerHTML = '';
    $('#aiAnalyticsBody').innerHTML = `
      <div class="fam-card empty-state">
        <div class="empty-state-icon">📊</div>
        <strong>还没有可查看的角色</strong>
        <p>请先在「家庭与孩子」中添加孩子档案。</p>
      </div>
    `;
    return;
  }
  if (!state.aiLearnerId || !active.some((l) => l.id === state.aiLearnerId)) {
    state.aiLearnerId = active[0].id;
  }
  syncAiHeaderState();
  renderAiChildTabs();
  renderAiSkeleton();

  const reqId = ++state.aiReqId;
  const lid = state.aiLearnerId;
  const days = state.aiDays;

  try {
    const [analytics, repsRes, evtsRes, intRes] = await Promise.all([
      api(`/api/family/learner-analytics?learner=${encodeURIComponent(lid)}&days=${days}`),
      api(`/api/family/coaching-reports?learner=${encodeURIComponent(lid)}`),
      api(`/api/family/events?learner=${encodeURIComponent(lid)}&days=${days}&limit=120`),
      api('/api/family/integrations'),
    ]);
    if (reqId !== state.aiReqId) return;

    state.aiAnalytics = analytics;
    state.aiReports = repsRes.reports || [];
    state.aiEvents = evtsRes.events || [];
    state.aiIntegrations = intRes.config || {};
    state.aiGuidePrompt = intRes.guide?.prompt || '';

    syncAiHeaderState();
    renderAiChildTabs();
    renderAiAnalyticsView();
  } catch (err) {
    if (reqId !== state.aiReqId) return;
    $('#aiAnalyticsBody').innerHTML = `
      <div class="fam-card empty-state">
        <div class="empty-state-icon">⚠️</div>
        <strong>统计加载失败</strong>
        <p>${esc(err.message)}</p>
        <button class="btn primary sm" id="retryAiBtn" type="button">重试</button>
      </div>
    `;
    const rb = $('#retryAiBtn');
    if (rb) rb.onclick = loadAiTab;
  }
}

function deltaPillHtml(val, unit, prevHasData, opts = {}) {
  if (!prevHasData && (val === null || val === undefined)) {
    return `<span class="delta-pill flat">首周期记录</span>`;
  }
  if (val === null || val === undefined) {
    return `<span class="delta-pill flat">新起步</span>`;
  }
  const n = Number(val);
  if (!Number.isFinite(n)) return '';
  if (Math.abs(n) < 0.05) return `<span class="delta-pill flat">较上期持平</span>`;
  const sign = n > 0 ? '+' : '';
  const arrow = n > 0 ? '↑' : '↓';
  const cls = n > 0 ? 'up' : 'down';
  const fmt = opts.digits !== undefined ? n.toFixed(opts.digits) : (Number.isInteger(n) ? String(n) : n.toFixed(1));
  return `<span class="delta-pill ${cls}">${arrow} ${sign}${fmt}${unit}</span>`;
}

function buildTrendSvg(dailyTrend, metric, goalMin) {
  const data = dailyTrend || [];
  const W = 680;
  const H = 232;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const n = Math.max(1, data.length);
  const stepX = plotW / n;

  // X-axis label stride so labels never collide
  const stride = n <= 8 ? 1 : (n <= 15 ? 2 : 5);
  const xLabelHtml = data.map((d, i) => {
    const show = i === n - 1 || (i % stride === 0 && (n - 1 - i) >= Math.max(2, stride));
    if (!show) return '';
    const cx = padL + stepX * i + stepX / 2;
    return `<text x="${cx.toFixed(1)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="${i === n - 1 ? '#b45309' : '#78716c'}" font-weight="${i === n - 1 ? '700' : '500'}">${i === n - 1 ? '今天' : esc(d.label)}</text>`;
  }).join('');

  let innerHtml = '';
  let yTicksHtml = '';

  if (metric === 'independence') {
    // 0–100% smooth line with gaps preserved softly
    const ticks = [0, 50, 100];
    yTicksHtml = ticks.map((t) => {
      const y = padT + plotH - (t / 100) * plotH;
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e6e2da" stroke-dasharray="${t === 0 ? '' : '3 3'}"/>
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#78716c">${t}%</text>
      `;
    }).join('');

    const pts = data
      .map((d, i) => (d.independence_rate !== null ? {
        i,
        x: padL + stepX * i + stepX / 2,
        y: padT + plotH - (Math.max(0, Math.min(100, d.independence_rate)) / 100) * plotH,
        v: d.independence_rate,
      } : null))
      .filter(Boolean);

    if (pts.length === 0) {
      innerHtml = `<text x="${padL + plotW / 2}" y="${padT + plotH / 2}" text-anchor="middle" font-size="13" fill="#78716c">该周期暂无独立率数据，完成练习后自动绘制趋势</text>`;
    } else {
      if (pts.length >= 2) {
        const linePath = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
        const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
        innerHtml += `<path d="${areaPath}" fill="url(#indAreaGrad)"/>`;
        innerHtml += `<path d="${linePath}" fill="none" stroke="#059669" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
      }
      innerHtml += pts.map((p) => {
        const isLast = p.i === n - 1;
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isLast ? 5 : 4}" fill="#fff" stroke="#059669" stroke-width="2.4"/>`;
      }).join('');
    }
  } else {
    // Bar chart: attempts or minutes
    const isMin = metric === 'minutes';
    const rawVals = data.map((d) => (isMin ? Number(d.minutes || 0) : Number(d.attempts || 0)));
    const rawMax = Math.max(...rawVals, isMin ? goalMin : 5, 1);
    const niceMax = isMin ? Math.ceil(rawMax / 5) * 5 : (rawMax <= 10 ? 10 : Math.ceil(rawMax / 10) * 10);
    const ticks = [0, niceMax / 2, niceMax];

    yTicksHtml = ticks.map((t) => {
      const y = padT + plotH - (t / niceMax) * plotH;
      const lbl = isMin ? `${Math.round(t)}分` : `${Math.round(t)}`;
      return `
        <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e6e2da" stroke-dasharray="${t === 0 ? '' : '3 3'}"/>
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#78716c">${lbl}</text>
      `;
    }).join('');

    if (isMin && goalMin > 0 && goalMin <= niceMax) {
      const gy = padT + plotH - (goalMin / niceMax) * plotH;
      innerHtml += `
        <line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="#d97706" stroke-width="1.3" stroke-dasharray="5 4" opacity="0.8"/>
        <text x="${W - padR}" y="${(gy - 5).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#b45309" font-weight="700">目标 ${goalMin}分</text>
      `;
    }

    const barW = Math.max(6, Math.min(28, stepX * 0.58));
    innerHtml += data.map((d, i) => {
      const v = rawVals[i];
      const cx = padL + stepX * i + stepX / 2;
      const bx = cx - barW / 2;
      if (v <= 0) {
        return `<rect x="${bx.toFixed(1)}" y="${(padT + plotH - 2).toFixed(1)}" width="${barW.toFixed(1)}" height="2" rx="1" fill="#e6e2da"/>`;
      }
      const bh = Math.max(4, (v / niceMax) * plotH);
      const by = padT + plotH - bh;
      const fill = i === n - 1 ? '#d97706' : (isMin ? '#0ea5e9' : '#10b981');
      return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="5" fill="${fill}" opacity="${i === n - 1 ? '1' : '0.86'}"/>`;
    }).join('');
  }

  const hitsHtml = data.map((d, i) => {
    const x = padL + stepX * i;
    return `<rect class="trend-hit-col" data-day-idx="${i}" x="${x.toFixed(1)}" y="${padT}" width="${stepX.toFixed(1)}" height="${plotH}"/>`;
  }).join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="每日成长趋势图">
      <defs>
        <linearGradient id="indAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#10b981" stop-opacity="0.22"/>
          <stop offset="100%" stop-color="#10b981" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${yTicksHtml}
      ${innerHtml}
      ${xLabelHtml}
      ${hitsHtml}
    </svg>
  `;
}

function insightIcon(type) {
  if (type === 'positive') return '🌟';
  if (type === 'trend') return '📈';
  if (type === 'focus') return '🌱';
  return '⏱️';
}

function renderAiAnalyticsView() {
  const data = state.aiAnalytics;
  if (!data) return;
  const s = data.summary || {};
  const cmp = data.comparison || {};
  const indCounts = s.independence_counts || { independent: 0, hinted: 0, guided: 0 };
  const indTotal = indCounts.independent + indCounts.hinted + indCounts.guided;
  const indPct = indTotal ? (indCounts.independent / indTotal) * 100 : 0;
  const hintPct = indTotal ? (indCounts.hinted / indTotal) * 100 : 0;
  const guidePct = indTotal ? (indCounts.guided / indTotal) * 100 : 0;
  const goalPct = Math.min(100, s.today_goal_minutes ? (s.today_minutes / s.today_goal_minutes) * 100 : 0);
  const prevHasData = Number(cmp.prev_attempts || 0) > 0;
  const modCount = (data.modules || []).length;
  const weakCount = (data.weak_items || []).length;

  const attDeltaHtml = cmp.attempts_change_pct !== null
    ? deltaPillHtml(cmp.attempts_change_pct, '%', prevHasData)
    : (s.total_attempts > 0 ? '<span class="delta-pill flat">新起步</span>' : '');

  const minDeltaHtml = prevHasData ? deltaPillHtml(cmp.minutes_delta, '分', true) : '';
  const indDeltaHtml = cmp.independence_rate_delta !== null
    ? deltaPillHtml(cmp.independence_rate_delta, 'pp', true)
    : (s.independence_rate !== null ? '<span class="delta-pill flat">首周期记录</span>' : '');

  // Modules distribution card
  const modRowsHtml = (data.modules || []).length
    ? data.modules.map((m) => {
      const mTotal = m.independent + m.hinted + m.guided || 1;
      const p1 = (m.independent / mTotal) * 100;
      const p2 = (m.hinted / mTotal) * 100;
      const p3 = (m.guided / mTotal) * 100;
      const trendHtml = m.trend_delta !== null
        ? `<span class="delta-pill ${m.trend_delta >= 0 ? 'up' : 'down'}">${m.trend_delta >= 0 ? '+' : ''}${m.trend_delta}pp</span>`
        : '';
      return `
        <button class="mod-row" data-jump-mod="${esc(m.module)}" type="button" title="点击筛选该模块明细">
          <div class="mod-row-top">
            <span class="mod-row-name">${esc(m.label)}</span>
            <span class="mod-row-meta">
              <span>${m.attempts}次 · ${m.minutes}分</span>
              <span class="mod-row-rate">${m.independence_rate !== null ? `${m.independence_rate}%` : '—'}</span>
              ${trendHtml}
            </span>
          </div>
          <div class="ind-stack-bar">
            <div class="ind-seg-ind" style="width:${p1.toFixed(1)}%"></div>
            <div class="ind-seg-hint" style="width:${p2.toFixed(1)}%"></div>
            <div class="ind-seg-guide" style="width:${p3.toFixed(1)}%"></div>
          </div>
        </button>
      `;
    }).join('')
    : `<div class="empty-state" style="padding:24px 10px;"><div class="empty-state-icon">🧭</div><strong>该周期暂无模块记录</strong><p>孩子完成任一关卡后这里会展示各学科掌握比例。</p></div>`;

  const insightsHtml = (data.insights || []).length
    ? `<div class="insights-strip">${data.insights.map((ins) => `
        <div class="insight-item ${esc(ins.type)}">
          <span class="insight-icon">${insightIcon(ins.type)}</span>
          <div class="insight-body"><strong>${esc(ins.title)}</strong><span>${esc(ins.text)}</span></div>
        </div>`).join('')}</div>`
    : '';

  const prog = data.progression || null;
  const progStripHtml = prog
    ? `<section class="analytics-level-strip" aria-label="跨阶段累计星星与成长等级">
        <div class="level-strip-row-top">
          <div class="level-strip-identity">
            <span class="level-strip-badge">
              <span class="level-strip-ico">${esc(prog.icon || '🌱')}</span>
              <strong>Lv.${Number(prog.level || 1)} ${esc(prog.title || '小芽芽')}</strong>
            </span>
            <span class="level-strip-total">累计 <b>⭐ ${Number(prog.total_stars || 0)}</b></span>
          </div>
          <div class="level-strip-stages">
            ${(prog.stage_breakdown || []).map((st) => `
              <span class="stage-star-chip ${st.stars > 0 ? 'has-stars' : ''} ${st.is_current ? 'is-current' : ''}" title="${esc(st.code)} ${esc(st.name)}：累计 ${Number(st.stars || 0)} ⭐ / ${Number(st.attempts || 0)} 次练习">
                ${esc(st.code)} ⭐${Number(st.stars || 0)}
              </span>
            `).join('')}
          </div>
        </div>
        <div class="level-strip-prog">
          <div class="level-strip-track"><div class="level-strip-fill" style="width:${Math.min(100, Math.max(0, Number(prog.progress_pct || 0)))}%"></div></div>
          <small>${prog.is_max_level ? `已达满级 Lv.${Number(prog.level || 20)}（继续累计）` : `再得 ${Number(prog.stars_to_next ?? 10)} ⭐ 升至 Lv.${Number(prog.level || 1) + 1}`}${prog.today_stars > 0 ? ` · 今日 +${Number(prog.today_stars)}` : ''}${prog.today_deducted > 0 ? ` · 选错扣 ${Number(prog.today_deducted)}` : ''}</small>
          <button class="level-rules-link" id="openLevelRulesInlineBtn" type="button">规则说明</button>
        </div>
      </section>`
    : '';

  const body = $('#aiAnalyticsBody');
  body.innerHTML = `
    ${progStripHtml}
    <section class="kpi-grid-4">
      <div class="stat-card">
        <div class="stat-label-row">
          <span class="stat-label">周期练习次数${mHelp('attempts_period')}</span>
          ${attDeltaHtml}
        </div>
        <div class="stat-value-row">
          <span class="stat-value">${s.total_attempts ?? 0}<span class="stat-unit">次</span></span>
        </div>
        <div class="stat-sub">今日 ${s.today_attempts ?? 0} 次 · 正确率 ${s.accuracy_rate !== null ? `${s.accuracy_rate}%` : '—'}</div>
      </div>

      <div class="stat-card">
        <div class="stat-label-row">
          <span class="stat-label">陪学时长与节奏${mHelp('minutes_period')}</span>
          ${minDeltaHtml}
        </div>
        <div class="stat-value-row">
          <span class="stat-value">${s.estimated_minutes ?? 0}<span class="stat-unit">分</span></span>
        </div>
        <div class="goal-bar-wrap">
          <div class="goal-bar-track"><div class="goal-bar-fill" style="width:${goalPct.toFixed(0)}%"></div></div>
          <div class="stat-sub">今日 ${s.today_minutes ?? 0} / ${s.today_goal_minutes ?? 15} 分 · 活跃 ${s.active_days ?? 0} 天${s.streak_days >= 2 ? ` · 连胜 ${s.streak_days} 天` : ''}</div>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-label-row">
          <span class="stat-label">独立完成率${mHelp('independence_period')}</span>
          ${indDeltaHtml}
        </div>
        <div class="stat-value-row">
          <span class="stat-value">${s.independence_rate !== null ? `${s.independence_rate}%` : '—'}</span>
        </div>
        <div class="ind-stack-bar">
          <div class="ind-seg-ind" style="width:${indPct.toFixed(1)}%"></div>
          <div class="ind-seg-hint" style="width:${hintPct.toFixed(1)}%"></div>
          <div class="ind-seg-guide" style="width:${guidePct.toFixed(1)}%"></div>
        </div>
        <div class="ind-legend-mini">
          <span><i class="legend-dot" style="background:#10b981;"></i>独立 ${indCounts.independent}</span>
          <span><i class="legend-dot" style="background:#f59e0b;"></i>提示 ${indCounts.hinted}</span>
          <span><i class="legend-dot" style="background:#fb7185;"></i>引导 ${indCounts.guided}</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-label-row">
          <span class="stat-label">探索与护眼${mHelp('explore_eye')}</span>
          <span class="delta-pill flat">近 ${data.period_days} 天</span>
        </div>
        <div class="stat-value-row">
          <span class="stat-value">${modCount}<span class="stat-unit">模块</span></span>
        </div>
        <div class="stat-sub">卡点 ${weakCount} 项 · 挑战 ${s.challenge_count ?? 0} 次 · 护眼完成 ${s.eye_rest_completed ?? 0} 次</div>
      </div>
    </section>

    <section class="analytics-viz-grid">
      <div class="viz-card">
        <div class="viz-head">
          <div>
            <h3>每日成长趋势</h3>
            <small>${esc(data.date_range?.start || '')} 至 ${esc(data.date_range?.end || '')} · 悬停或点击查看当日详情</small>
          </div>
          <div class="period-segmented" role="group" aria-label="趋势指标">
            <button class="seg-btn ${state.aiMetric === 'attempts' ? 'active' : ''}" data-metric="attempts" type="button">练习量</button>
            <button class="seg-btn ${state.aiMetric === 'minutes' ? 'active' : ''}" data-metric="minutes" type="button">时长</button>
            <button class="seg-btn ${state.aiMetric === 'independence' ? 'active' : ''}" data-metric="independence" type="button">独立率</button>
          </div>
        </div>
        <div class="trend-svg-wrap" id="trendSvgWrap">
          ${buildTrendSvg(data.daily_trend, state.aiMetric, s.today_goal_minutes || 15)}
        </div>
        ${insightsHtml}
      </div>

      <div class="viz-card">
        <div class="viz-head">
          <div>
            <h3>各模块掌握分布</h3>
            <small>按练习次数排序 · 点击可查看该模块明细</small>
          </div>
        </div>
        <div class="mod-list">${modRowsHtml}</div>
        <div class="mod-legend-foot">
          <div class="ind-legend-mini">
            <span><i class="legend-dot" style="background:#10b981;"></i>独立</span>
            <span><i class="legend-dot" style="background:#f59e0b;"></i>提示</span>
            <span><i class="legend-dot" style="background:#fb7185;"></i>引导</span>
          </div>
          <span>右侧徽标为独立率较上期变化</span>
        </div>
      </div>
    </section>

    <section class="detail-shell">
      <div class="sub-tabs-bar">
        <div class="sub-tabs" role="tablist">
          <button class="sub-tab-btn ${state.aiSubTab === 'overview' ? 'active' : ''}" data-ai-subtab="overview" type="button">概览洞察</button>
          <button class="sub-tab-btn ${state.aiSubTab === 'coaching' ? 'active' : ''}" data-ai-subtab="coaching" type="button">AI 辅导建议 <span class="count-chip">${state.aiReports.length}</span></button>
          <button class="sub-tab-btn ${state.aiSubTab === 'records' ? 'active' : ''}" data-ai-subtab="records" type="button">练习与互动明细</button>
        </div>
        <div class="field-hint">${s.last_active_at ? `最近活跃：${esc(formatShortTime(s.last_active_at))}` : '暂无活跃记录'}</div>
      </div>
      <div class="sub-tab-body" id="aiSubTabBody"></div>
    </section>
  `;

  // Bind metric toggle
  $$('[data-metric]', body).forEach((btn) => {
    btn.onclick = () => {
      state.aiMetric = btn.dataset.metric;
      hideTooltip();
      renderAiAnalyticsView();
    };
  });

  // Bind trend hover/click tooltips
  const svgWrap = $('#trendSvgWrap', body);
  $$('[data-day-idx]', svgWrap).forEach((col) => {
    const idx = Number(col.dataset.dayIdx);
    const dayObj = data.daily_trend[idx];
    col.addEventListener('mouseenter', (e) => {
      if (_tooltipPinned) return;
      showDayTooltip(dayObj, e.clientX, e.clientY);
    });
    col.addEventListener('mousemove', (e) => {
      if (_tooltipPinned) return;
      positionTooltip(e.clientX, e.clientY);
    });
    col.addEventListener('mouseleave', () => {
      if (!_tooltipPinned) hideTooltip();
    });
    col.addEventListener('click', (e) => {
      e.stopPropagation();
      const wasActive = col.classList.contains('active');
      hideTooltip();
      if (!wasActive) {
        _tooltipPinned = true;
        col.classList.add('active');
        showDayTooltip(dayObj, e.clientX, e.clientY);
      }
    });
  });

  // Bind module quick jump to filtered records
  const inlineRulesBtn = $('#openLevelRulesInlineBtn', body);
  if (inlineRulesBtn) inlineRulesBtn.onclick = openLevelRulesModal;

  $$('[data-jump-mod]', body).forEach((btn) => {
    btn.onclick = () => {
      state.aiSubTab = 'records';
      state.aiRecordMode = 'attempts';
      state.aiModuleFilter = btn.dataset.jumpMod;
      state.aiAttemptsLimit = 20;
      renderAiAnalyticsView();
      $('#aiSubTabBody')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
  });

  // Bind sub-tabs
  $$('[data-ai-subtab]', body).forEach((btn) => {
    btn.onclick = () => {
      state.aiSubTab = btn.dataset.aiSubtab;
      renderAiAnalyticsView();
    };
  });

  renderAiSubTabBody();
}

function renderAiSubTabBody() {
  const box = $('#aiSubTabBody');
  const data = state.aiAnalytics;
  if (!box || !data) return;

  if (state.aiSubTab === 'overview') {
    const weaks = data.weak_items || [];
    const weakHtml = weaks.length
      ? `<div class="weak-list">${weaks.slice(0, 6).map((w) => `
          <div class="weak-row">
            <div class="weak-row-main">
              <strong>${esc(w.item_label)}</strong>
              <small>${esc(w.module_label)} · 停顿/提示 ${w.non_independent} 次 · 重试 ${w.mistakes} 次</small>
            </div>
            ${w.module === 'hanzi'
              ? `<a class="btn ghost sm" href="/api/edu/print-sheet?learner=${encodeURIComponent(state.aiLearnerId)}&chars=${encodeURIComponent(w.item_key)}" target="_blank" rel="noopener">打印</a>`
              : `<span class="fam-pill warn">温柔巩固</span>`}
          </div>`).join('')}</div>`
      : `<div class="empty-state" style="padding:18px 8px;"><div class="empty-state-icon">✨</div><strong>近期没有明显小卡点</strong><p>孩子节奏很舒服，保持顺其自然的探索就行。</p></div>`;

    const ints = data.interests || [];
    const intsHtml = ints.length
      ? `<div class="chip-row">${ints.map((it) => `<span class="interest-chip">${esc(it.label)} <b>${it.count}</b></span>`).join('')}</div>`
      : `<div class="field-hint">暂未记录明显的主题切换偏好。</div>`;

    const notes = data.parent_notes || [];
    const notesHtml = notes.length
      ? `<div class="note-list">${notes.slice(0, 5).map((n) => `
          <div class="note-item">
            <div class="note-item-head"><span>${esc(n.module_label)}</span><span>${esc(formatShortTime(n.created_at))}</span></div>
            <div>${esc(n.note)}</div>
          </div>`).join('')}</div>`
      : `<div class="field-hint">还没有陪学观察速记，点击右上角「+ 记一条观察」留下真实瞬间。</div>`;

    const sibs = (data.siblings_overview || []).filter((sb) => !isGuardianLearner(sb));
    const siblingsHtml = sibs.length >= 2 ? `
      <div class="inner-panel siblings-panel">
        <div class="inner-panel-head">
          <h4>多孩同期对比（近 ${data.period_days} 天）</h4>
          <span class="field-hint">点击任意一行切换查看该孩子</span>
        </div>
        <div class="fam-table-wrap">
          <table class="fam-table">
            <thead>
              <tr>
                <th>序号</th>
                <th>孩子</th>
                <th>阶段</th>
                <th>练习次数${mHelp('attempts_period')}</th>
                <th>预估时长${mHelp('minutes_period')}</th>
                <th>活跃天数${mHelp('active_days_period')}</th>
                <th>独立完成率${mHelp('independence_period')}</th>
                <th>最近活跃</th>
              </tr>
            </thead>
            <tbody>
              ${sibs.map((sb, i) => {
                const st = getStageMeta(sb.age_stage);
                const isCur = sb.id === state.aiLearnerId;
                return `
                  <tr class="clickable ${isCur ? 'current' : ''}" data-sib-id="${esc(sb.id)}">
                    <td>${i + 1}</td>
                    <td><strong>${esc(sb.name)}</strong>${isCur ? ' <span class="fam-pill warn">当前</span>' : ''}</td>
                    <td>${esc(st.code)} ${esc(st.name)}</td>
                    <td class="tabular">${sb.attempts} 次</td>
                    <td class="tabular">${sb.minutes} 分</td>
                    <td class="tabular">${sb.active_days} 天</td>
                    <td class="tabular"><b>${sb.independence_rate !== null ? `${sb.independence_rate}%` : '—'}</b></td>
                    <td class="tabular">${esc(formatRelativeDay(sb.last_active_at))}</td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>` : '';

    box.innerHTML = `
      <div class="overview-grid-2">
        <div class="inner-panel">
          <div class="inner-panel-head">
            <h4>优先关注小卡点</h4>
            ${weaks.length ? `<span class="count-chip">${weaks.length}</span>` : ''}
          </div>
          ${weakHtml}
        </div>
        <div class="inner-panel">
          <div class="inner-panel-head">
            <h4>兴趣偏好与陪学观察</h4>
            <button class="btn primary-soft sm" id="addNoteBtn" type="button">+ 记一条观察</button>
          </div>
          <div>
            <div class="field-hint" style="margin-bottom:6px;font-weight:700;">兴趣偏好</div>
            ${intsHtml}
          </div>
          <div style="margin-top:6px;">
            <div class="field-hint" style="margin-bottom:6px;font-weight:700;">最近观察速记</div>
            ${notesHtml}
          </div>
        </div>
      </div>
      ${siblingsHtml}
    `;

    const addNoteBtn = $('#addNoteBtn', box);
    if (addNoteBtn) addNoteBtn.onclick = openAddNoteModal;
    $$('[data-sib-id]', box).forEach((tr) => {
      tr.onclick = () => {
        if (tr.dataset.sibId === state.aiLearnerId) return;
        state.aiLearnerId = tr.dataset.sibId;
        loadAiTab();
      };
    });
    return;
  }

  if (state.aiSubTab === 'coaching') {
    const reps = state.aiReports || [];
    const listHtml = reps.length
      ? `<div class="coaching-list">${reps.map((r, i) => `
          <button class="coaching-card" data-rep-idx="${i}" type="button">
            <div class="coaching-card-head">
              <strong>${esc(r.title || '阶段辅导建议')}</strong>
              <span class="fam-pill info">${esc(r.period_days || 7)}天</span>
            </div>
            <div class="coaching-card-meta">
              <span>${esc(r.model_used || 'manual/ai')}</span>
              <span>·</span>
              <span>${esc(formatShortTime(r.created_at))}</span>
            </div>
            <div class="coaching-card-preview">${esc(String(r.summary_md || '').replace(/[#*`]/g, ''))}</div>
            <div class="coaching-card-foot">阅读全文 →</div>
          </button>`).join('')}</div>`
      : `<div class="empty-state">
          <div class="empty-state-icon">🤖</div>
          <strong>还没有已归档的 AI 辅导建议</strong>
          <p>可点击上方「LLM 一键生成」或「导出 Prompt」交给任意 AI 分析，也可以手动粘贴归档。</p>
          <div class="row-actions" style="justify-content:center;">
            <button class="btn ghost sm" id="emptyPromptBtn" type="button">导出 Prompt</button>
            <button class="btn primary sm" id="emptyManualRepBtn" type="button">+ 手动归档建议</button>
          </div>
        </div>`;

    box.innerHTML = `
      <div class="records-toolbar">
        <div class="field-hint">共 ${reps.length} 份已归档建议，点击卡片在右侧抽屉舒适阅读。</div>
        <div class="row-actions">
          <button class="btn ghost sm" id="manualRepBtn" type="button">+ 手动归档建议</button>
        </div>
      </div>
      ${listHtml}
    `;
    const mBtn = $('#manualRepBtn', box);
    if (mBtn) mBtn.onclick = openManualReportModal;
    const emBtn = $('#emptyManualRepBtn', box);
    if (emBtn) emBtn.onclick = openManualReportModal;
    const epBtn = $('#emptyPromptBtn', box);
    if (epBtn) epBtn.onclick = handleExportPrompt;
    $$('[data-rep-idx]', box).forEach((card) => {
      card.onclick = () => openReportDrawer(reps[Number(card.dataset.repIdx)]);
    });
    return;
  }

  // Sub-tab: records (练习记录 | 互动事件流)
  const isAtt = state.aiRecordMode === 'attempts';
  const allAttempts = data.recent_attempts || [];
  const allEvents = state.aiEvents || [];

  const modOptions = [...new Set(allAttempts.map((a) => a.module))]
    .map((m) => `<option value="${esc(m)}" ${state.aiModuleFilter === m ? 'selected' : ''}>${esc(MODULE_LABELS[m] || m)}</option>`)
    .join('');
  const evtOptions = [...new Set(allEvents.map((e) => e.event_type))]
    .map((t) => `<option value="${esc(t)}" ${state.aiEventFilter === t ? 'selected' : ''}>${esc(EVENT_TYPE_META[t]?.label || t)}</option>`)
    .join('');

  let contentHtml = '';
  if (isAtt) {
    const filtered = state.aiModuleFilter ? allAttempts.filter((a) => a.module === state.aiModuleFilter) : allAttempts;
    const shown = filtered.slice(0, state.aiAttemptsLimit);
    const remain = Math.max(0, filtered.length - shown.length);
    contentHtml = shown.length ? `
      <div class="fam-table-wrap">
        <table class="fam-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>时间</th>
              <th>模块</th>
              <th>内容项</th>
              <th>独立度</th>
              <th>结果 / 重试</th>
              <th>耗时</th>
            </tr>
          </thead>
          <tbody>
            ${shown.map((a, i) => {
              const indMap = {
                independent: { label: '独立完成', cls: 'ok' },
                hinted: { label: '提示完成', cls: 'warn' },
                guided: { label: '引导完成', cls: 'danger' },
              };
              const im = indMap[a.independence] || indMap.independent;
              const resTxt = a.is_correct
                ? (a.mistakes_count > 0 ? `通过 · 重试 ${a.mistakes_count} 次` : '一次通过')
                : `待巩固 · 重试 ${a.mistakes_count} 次`;
              return `
                <tr>
                  <td>${i + 1}</td>
                  <td class="tabular" style="white-space:nowrap;">${esc(formatShortTime(a.created_at))}</td>
                  <td><span class="fam-pill muted">${esc(a.module_label)}</span></td>
                  <td><strong>${esc(a.item_label)}</strong>${a.is_challenge ? ' <span class="fam-pill info">挑战</span>' : ''}</td>
                  <td><span class="fam-pill ${im.cls}">${im.label}</span></td>
                  <td style="white-space:nowrap;">${esc(resTxt)}</td>
                  <td class="tabular" style="white-space:nowrap;">${formatDurationMs(a.response_ms)}</td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
      ${remain > 0 ? `<div class="load-more-bar"><button class="btn ghost sm" id="loadMoreAttBtn" type="button">展开更多（剩余 ${remain} 条）</button></div>` : ''}
    ` : `<div class="empty-state" style="padding:24px 10px;"><div class="empty-state-icon">📝</div><strong>暂无符合筛选条件的练习记录</strong></div>`;
  } else {
    const filtered = state.aiEventFilter ? allEvents.filter((e) => e.event_type === state.aiEventFilter) : allEvents;
    const shown = filtered.slice(0, state.aiEventsLimit);
    const remain = Math.max(0, filtered.length - shown.length);
    contentHtml = shown.length ? `
      <div class="event-stream">
        ${shown.map((e) => {
          const em = EVENT_TYPE_META[e.event_type] || { label: e.event_type, tone: 'muted' };
          const modLabel = e.module ? (MODULE_LABELS[e.module] || e.module) : '';
          const loc = [e.island_id, e.node_id].filter(Boolean).join(' / ');
          const extraTitle = e.payload?.title || '';
          return `
            <div class="event-row">
              <div class="event-row-left">
                <span class="fam-pill ${em.tone}">${esc(em.label)}</span>
                ${modLabel ? `<span style="font-weight:700;color:var(--ink);">${esc(modLabel)}</span>` : ''}
                ${extraTitle ? `<span style="color:var(--ink-soft);">${esc(extraTitle)}</span>` : (loc ? `<span style="color:var(--muted);">${esc(loc)}</span>` : '')}
              </div>
              <span class="event-row-time">${esc(formatShortTime(e.created_at))}</span>
            </div>`;
        }).join('')}
      </div>
      ${remain > 0 ? `<div class="load-more-bar"><button class="btn ghost sm" id="loadMoreEvtBtn" type="button">展开更多（剩余 ${remain} 条）</button></div>` : ''}
    ` : `<div class="empty-state" style="padding:24px 10px;"><div class="empty-state-icon">🔎</div><strong>暂无符合筛选条件的互动事件</strong></div>`;
  }

  box.innerHTML = `
    <div class="records-toolbar">
      <div class="period-segmented" role="group" aria-label="明细视图">
        <button class="seg-btn ${isAtt ? 'active' : ''}" data-rec-mode="attempts" type="button">练习记录（${allAttempts.length}）</button>
        <button class="seg-btn ${!isAtt ? 'active' : ''}" data-rec-mode="events" type="button">互动事件流（${allEvents.length}）</button>
      </div>
      <div class="row-actions">
        ${isAtt
          ? `<select class="records-filter-select" id="recModuleFilter"><option value="">全部模块</option>${modOptions}</select>`
          : `<select class="records-filter-select" id="recEventFilter"><option value="">全部事件</option>${evtOptions}</select>`}
      </div>
    </div>
    ${contentHtml}
  `;

  $$('[data-rec-mode]', box).forEach((btn) => {
    btn.onclick = () => {
      state.aiRecordMode = btn.dataset.recMode;
      renderAiSubTabBody();
    };
  });
  const mf = $('#recModuleFilter', box);
  if (mf) mf.onchange = () => { state.aiModuleFilter = mf.value; state.aiAttemptsLimit = 20; renderAiSubTabBody(); };
  const ef = $('#recEventFilter', box);
  if (ef) ef.onchange = () => { state.aiEventFilter = ef.value; state.aiEventsLimit = 20; renderAiSubTabBody(); };
  const lmAtt = $('#loadMoreAttBtn', box);
  if (lmAtt) lmAtt.onclick = () => { state.aiAttemptsLimit += 20; renderAiSubTabBody(); };
  const lmEvt = $('#loadMoreEvtBtn', box);
  if (lmEvt) lmEvt.onclick = () => { state.aiEventsLimit += 20; renderAiSubTabBody(); };
}

function openReportDrawer(report) {
  if (!report) return;
  openDrawer({
    title: report.title || '阶段辅导建议',
    subtitle: `${report.model_used || 'manual/ai'} · 近 ${report.period_days || 7} 天 · ${formatShortTime(report.created_at)}`,
    size: 'lg',
    bodyHtml: renderSafeMarkdown(report.summary_md || ''),
    footerHtml: `
      <button class="btn ghost sm" type="button" id="repCopyBtn">复制全文</button>
      <button class="btn primary sm" type="button" id="repCloseBtn">关闭</button>
    `,
    onMount(_body, foot) {
      $('#repCopyBtn', foot).onclick = () => copyText(report.summary_md || '', '已复制报告全文');
      $('#repCloseBtn', foot).onclick = closeDrawer;
    },
  });
}

async function handleExportPrompt() {
  const lid = state.aiLearnerId || getDefaultChildId();
  if (!lid) { showToast('请先选择孩子'); return; }
  try {
    const res = await api(`/api/family/ai-export?learner=${encodeURIComponent(lid)}&days=${state.aiDays}`);
    const prompt = res.prompt || '';
    const learnerName = state.learners.find((l) => l.id === lid)?.name || '孩子';
    openModal({
      title: `分析 Prompt · ${learnerName}`,
      subtitle: `基于近 ${state.aiDays} 天真实数据生成，可直接复制到任意 AI 对话中`,
      size: 'lg',
      bodyHtml: `<pre class="code-pre" id="modalPromptPre">${esc(prompt)}</pre>`,
      footerHtml: `
        <button class="btn ghost sm" type="button" id="pmClose">关闭</button>
        <button class="btn primary sm" type="button" id="pmCopy">一键复制 Prompt</button>
      `,
      onMount(_b, foot) {
        $('#pmClose', foot).onclick = closeModal;
        $('#pmCopy', foot).onclick = () => copyText(prompt, 'Prompt 已复制，快去粘贴给 AI 吧');
      },
    });
  } catch (err) {
    showToast(`导出失败：${err.message}`);
  }
}

async function handleGenerateAi() {
  const lid = state.aiLearnerId || getDefaultChildId();
  if (!lid) { showToast('请先选择孩子'); return; }
  const btn = $('#genAiBtn');
  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = '正在生成…';
  try {
    const res = await api('/api/family/coaching-reports/generate', { learner_id: lid, days: state.aiDays });
    state.aiSubTab = 'coaching';
    await loadAiTab();
    showToast('AI 辅导建议已生成并归档');
    if (res.report) openReportDrawer(res.report);
  } catch (err) {
    showToast(err.message);
    if (String(err.message).includes('LLM Base URL') || String(err.message).includes('模型')) {
      openAiConfigDrawer();
    }
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
}

function openAddNoteModal() {
  const lid = state.aiLearnerId;
  const learnerName = state.learners.find((l) => l.id === lid)?.name || '孩子';
  const modOpts = Object.entries(MODULE_LABELS)
    .map(([k, v]) => `<option value="${esc(k)}">${esc(v)}</option>`)
    .join('');

  openModal({
    title: `记一条观察 · ${learnerName}`,
    subtitle: '记录孩子的真实反应、闪光点或需要留意的瞬间（仅本家可见）',
    size: 'sm',
    bodyHtml: `
      <form id="noteForm" class="fam-form">
        <label>关联模块（选填）
          <select id="nfModule">
            <option value="">通用陪学观察</option>
            ${modOpts}
          </select>
        </label>
        <label>观察内容
          <textarea id="nfNote" rows="4" required maxlength="1000" placeholder="例如：今天用手指比划前后鼻音，自己笑出来说记住了…"></textarea>
        </label>
      </form>
    `,
    footerHtml: `
      <button class="btn ghost" type="button" id="nfCancel">取消</button>
      <button class="btn primary" type="button" id="nfSave">保存观察</button>
    `,
    onMount(body, foot) {
      $('#nfCancel', foot).onclick = closeModal;
      const save = async () => {
        const note = $('#nfNote', body).value.trim();
        if (!note) { showToast('请填写观察内容'); return; }
        try {
          await api('/api/family/notes', {
            learner_id: lid,
            module: $('#nfModule', body).value,
            note,
          });
          closeModal();
          await loadAiTab();
          showToast('已记录陪学观察');
        } catch (err) { showToast(`保存失败：${err.message}`); }
      };
      $('#nfSave', foot).onclick = save;
      $('#noteForm', body).onsubmit = (e) => { e.preventDefault(); save(); };
    },
  });
}

function openManualReportModal() {
  const lid = state.aiLearnerId;
  const learnerName = state.learners.find((l) => l.id === lid)?.name || '孩子';
  openModal({
    title: `手动归档辅导建议 · ${learnerName}`,
    subtitle: '把外部 AI 生成的陪学建议粘贴到这里统一留存',
    size: 'md',
    bodyHtml: `
      <form id="manualRepForm" class="fam-form">
        <div class="form-grid-2">
          <label>标题
            <input id="mrTitle" type="text" maxlength="100" value="近 ${state.aiDays} 天陪学观察与建议">
          </label>
          <label>分析周期（天）
            <input id="mrDays" type="number" min="1" max="90" value="${state.aiDays}">
          </label>
        </div>
        <label>建议正文（支持基础 Markdown）
          <textarea id="mrBody" rows="8" required maxlength="8000" placeholder="粘贴 AI 给出的分析与未来一周互动建议…"></textarea>
        </label>
      </form>
    `,
    footerHtml: `
      <button class="btn ghost" type="button" id="mrCancel">取消</button>
      <button class="btn primary" type="button" id="mrSave">归档保存</button>
    `,
    onMount(body, foot) {
      $('#mrCancel', foot).onclick = closeModal;
      const save = async () => {
        const text = $('#mrBody', body).value.trim();
        if (!text) { showToast('建议正文不能为空'); return; }
        try {
          await api('/api/family/coaching-reports', {
            learner_id: lid,
            title: $('#mrTitle', body).value.trim() || '阶段辅导建议',
            period_days: Number($('#mrDays', body).value || state.aiDays),
            summary_md: text,
            model_used: 'manual/ai',
          });
          closeModal();
          state.aiSubTab = 'coaching';
          await loadAiTab();
          showToast('辅导建议已归档');
        } catch (err) { showToast(`保存失败：${err.message}`); }
      };
      $('#mrSave', foot).onclick = save;
    },
  });
}

async function openAiConfigDrawer() {
  try {
    const intRes = await api('/api/family/integrations');
    state.aiIntegrations = intRes.config || {};
    state.aiGuidePrompt = intRes.guide?.prompt || '';
    syncAiHeaderState();
  } catch (err) {
    showToast(`加载配置失败：${err.message}`);
    return;
  }

  const paint = () => {
    const cfg = state.aiIntegrations || {};
    const newTokHtml = state.aiNewTokenPlain ? `
      <div class="token-reveal-box">
        <strong>新生成的专属 Token（仅本次显示明文，请立即保存）：</strong>
        <div class="token-reveal-row">
          <code>${esc(state.aiNewTokenPlain)}</code>
          <button class="btn sm" id="copyNewTokBtn" type="button">复制</button>
        </div>
      </div>` : '';

    openDrawer({
      title: 'AI 与接入设置',
      subtitle: '配置本家专属 Agent API Token 与 OpenAI 兼容 LLM 接口',
      size: 'lg',
      bodyHtml: `
        <form id="aiCfgForm" class="fam-form">
          <div class="form-section">
            <p class="form-section-title">本家专属 Agent API（fef_*）</p>
            <p class="field-hint" style="margin:0;">家庭专属 Token 仅可读写本家数据，严禁跨家或改动公共课程。</p>
            <label class="inline-check">
              <input id="cfgEnabled" type="checkbox" ${cfg.enabled !== false ? 'checked' : ''}>
              启用本家 Agent API
            </label>
            <div class="field-hint">当前 Token 预览：<strong id="cfgTokenPreview">${esc(cfg.has_token ? cfg.token_preview : '未生成')}</strong></div>
            ${newTokHtml}
            <div class="row-actions">
              <button class="btn sm" id="cfgRegenTokBtn" type="button">生成 / 重置 Token</button>
              <button class="btn danger-outline sm" id="cfgClearTokBtn" type="button">清空 Token</button>
            </div>
          </div>

          <div class="form-section">
            <p class="form-section-title">LLM 一键生成配置（兼容 OpenAI 接口）</p>
            <label>LLM Base URL
              <input id="cfgLlmUrl" type="url" value="${esc(cfg.llm_base_url || '')}" placeholder="https://api.example.com/v1">
            </label>
            <div class="form-grid-2">
              <label>模型名称
                <input id="cfgLlmModel" type="text" value="${esc(cfg.llm_model || '')}" placeholder="例如：gpt-4o-mini / deepseek-chat">
              </label>
              <label>API Key（留空保留原值）
                <input id="cfgLlmKey" type="password" placeholder="已保存密钥会脱敏显示">
              </label>
            </div>
            <div class="field-hint">${cfg.has_llm_key ? `已保存密钥：${esc(cfg.llm_api_key_masked)}` : '当前未保存密钥'}</div>
          </div>

          <div class="form-section">
            <details class="danger-zone" style="margin-top:0;">
              <summary>一键接入提示词（给自己的 AI Agent 看）</summary>
              <div class="danger-zone-body">
                <pre class="code-pre">${esc(state.aiGuidePrompt || '')}</pre>
                <div class="row-actions">
                  <button class="btn ghost sm" id="cfgCopyGuideBtn" type="button">复制接入提示词</button>
                </div>
              </div>
            </details>
          </div>
        </form>
      `,
      footerHtml: `
        <button class="btn ghost" type="button" id="cfgCancelBtn">关闭</button>
        <button class="btn primary" type="button" id="cfgSaveBtn">保存集成配置</button>
      `,
      onMount(body, foot) {
        $('#cfgCancelBtn', foot).onclick = closeDrawer;
        const cpNew = $('#copyNewTokBtn', body);
        if (cpNew) cpNew.onclick = () => copyText(state.aiNewTokenPlain, '已复制新 Token');
        const cpGuide = $('#cfgCopyGuideBtn', body);
        if (cpGuide) cpGuide.onclick = () => copyText(state.aiGuidePrompt || '', '已复制接入提示词');

        $('#cfgRegenTokBtn', body).onclick = async () => {
          try {
            const res = await api('/api/family/integrations', { regenerate_token: true });
            state.aiIntegrations = res.config || {};
            state.aiGuidePrompt = res.guide?.prompt || state.aiGuidePrompt;
            state.aiNewTokenPlain = res.config?.new_token || '';
            syncAiHeaderState();
            paint();
            showToast('已生成新 Token（仅本次展示明文）');
          } catch (err) { showToast(`生成失败：${err.message}`); }
        };

        $('#cfgClearTokBtn', body).onclick = () => {
          openModal({
            title: '确认清空 Agent Token',
            subtitle: '清空后旧 Token 将立即失效，外部 Agent 将无法继续访问本家数据。',
            size: 'sm',
            bodyHtml: '',
            footerHtml: `
              <button class="btn ghost" type="button" id="ctCancel">取消</button>
              <button class="btn danger" type="button" id="ctConfirm">确认清空</button>
            `,
            onMount(_mb, mf) {
              $('#ctCancel', mf).onclick = closeModal;
              $('#ctConfirm', mf).onclick = async () => {
                try {
                  const res = await api('/api/family/integrations', { clear_token: true });
                  state.aiIntegrations = res.config || {};
                  state.aiNewTokenPlain = '';
                  syncAiHeaderState();
                  closeModal();
                  paint();
                  showToast('Token 已清空');
                } catch (err) { showToast(`操作失败：${err.message}`); }
              };
            },
          });
        };

        $('#cfgSaveBtn', foot).onclick = async () => {
          try {
            const res = await api('/api/family/integrations', {
              enabled: $('#cfgEnabled', body).checked,
              llm_base_url: $('#cfgLlmUrl', body).value.trim(),
              llm_model: $('#cfgLlmModel', body).value.trim(),
              llm_api_key: $('#cfgLlmKey', body).value.trim() || undefined,
            });
            state.aiIntegrations = res.config || {};
            state.aiGuidePrompt = res.guide?.prompt || state.aiGuidePrompt;
            syncAiHeaderState();
            showToast('集成配置已保存');
            paint();
          } catch (err) { showToast(`保存失败：${err.message}`); }
        };
      },
    });
  };

  paint();
}

/* ========= Tab 4: 留言反馈 ========= */
const FB_STATUS_META = {
  open: { label: '待回复', cls: 'warn' },
  replied: { label: '已回复', cls: 'info' },
  resolved: { label: '已解决', cls: 'ok' },
};

async function loadFeedbackTab() {
  try {
    const res = await api('/api/family/feedback');
    state.fbThreads = res.threads || [];
    renderFeedbackList();
  } catch (err) {
    showToast(`加载留言失败：${err.message}`);
  }
}

function renderFeedbackList() {
  const all = state.fbThreads || [];
  const counts = { all: all.length, open: 0, replied: 0, resolved: 0 };
  all.forEach((t) => { if (t.status in counts) counts[t.status] += 1; });

  const filterBar = $('#fbFilterStrip');
  if (filterBar) {
    const items = [
      ['all', `全部 (${counts.all})`],
      ['open', `待回复 (${counts.open})`],
      ['replied', `已回复 (${counts.replied})`],
      ['resolved', `已解决 (${counts.resolved})`],
    ];
    filterBar.innerHTML = items.map(([k, lbl]) => (
      `<button class="child-pill-btn ${state.fbFilter === k ? 'active' : ''}" data-fb-filter="${k}" type="button">${lbl}</button>`
    )).join('');
    $$('[data-fb-filter]', filterBar).forEach((b) => {
      b.onclick = () => { state.fbFilter = b.dataset.fbFilter; renderFeedbackList(); };
    });
  }

  const list = state.fbFilter === 'all' ? all : all.filter((t) => t.status === state.fbFilter);
  const box = $('#fbList');
  if (!box) return;
  if (!list.length) {
    box.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">💬</div>
        <strong>${all.length ? '该状态下暂无留言' : '还没有留言记录'}</strong>
        <p>遇到问题、发现内容错漏或想交流陪学经验，欢迎随时发起新留言。</p>
      </div>
    `;
    return;
  }

  box.innerHTML = list.map((t) => {
    const sm = FB_STATUS_META[t.status] || { label: t.status, cls: 'muted' };
    const msgs = t.messages || [];
    const last = msgs[msgs.length - 1];
    return `
      <button class="fb-thread-card" data-fb-id="${t.id}" type="button">
        <div class="fb-thread-head">
          <div class="fb-thread-title">
            <span class="fam-pill muted">${esc(t.category)}</span>
            <strong>${esc(t.title)}</strong>
          </div>
          <span class="fam-pill ${sm.cls}">${sm.label}</span>
        </div>
        <div class="fb-thread-preview">${last ? `${last.sender_role === 'platform' ? '平台：' : '我：'}${esc(last.content)}` : ''}</div>
        <div class="fb-thread-foot">
          <span>${msgs.length} 条对话 · ${esc(formatShortTime(t.updated_at || t.created_at))}</span>
          <span style="font-weight:700;color:var(--primary-dark);">查看对话与追问 →</span>
        </div>
      </button>
    `;
  }).join('');

  $$('[data-fb-id]', box).forEach((card) => {
    card.onclick = () => openFeedbackDrawer(Number(card.dataset.fbId));
  });
}

function openNewFeedbackModal() {
  openModal({
    title: '发起新留言',
    subtitle: '我们会认真查看每一条建议，并在本页回复',
    size: 'md',
    bodyHtml: `
      <form id="newFbForm" class="fam-form">
        <label>留言分类
          <select id="nfbCat">
            <option value="功能建议">功能建议</option>
            <option value="内容纠错">内容纠错</option>
            <option value="陪学困惑">陪学困惑</option>
            <option value="共创共建">共创共建</option>
            <option value="其他">其他</option>
          </select>
        </label>
        <label>主题
          <input id="nfbTitle" type="text" maxlength="100" placeholder="简要说明主题">
        </label>
        <label>内容
          <textarea id="nfbContent" rows="5" required maxlength="2000" placeholder="写下问题、建议或想共创的内容…"></textarea>
        </label>
      </form>
    `,
    footerHtml: `
      <button class="btn ghost" type="button" id="nfbCancel">取消</button>
      <button class="btn primary" type="button" id="nfbSubmit">提交留言</button>
    `,
    onMount(body, foot) {
      $('#nfbCancel', foot).onclick = closeModal;
      const submit = async () => {
        const content = $('#nfbContent', body).value.trim();
        if (!content) { showToast('请填写留言内容'); return; }
        try {
          await api('/api/family/feedback', {
            category: $('#nfbCat', body).value,
            title: $('#nfbTitle', body).value.trim(),
            content,
          });
          closeModal();
          await enterApp(true);
          await loadFeedbackTab();
          showToast('留言已提交');
        } catch (err) { showToast(`提交失败：${err.message}`); }
      };
      $('#nfbSubmit', foot).onclick = submit;
      $('#newFbForm', body).onsubmit = (e) => { e.preventDefault(); submit(); };
    },
  });
}

function openFeedbackDrawer(threadId) {
  const thread = state.fbThreads.find((t) => Number(t.id) === Number(threadId));
  if (!thread) return;
  state.activeFbId = threadId;
  const sm = FB_STATUS_META[thread.status] || { label: thread.status, cls: 'muted' };

  openDrawer({
    title: thread.title,
    subtitle: `${thread.category} · ${sm.label} · ${formatShortTime(thread.updated_at || thread.created_at)}`,
    size: 'md',
    bodyHtml: `
      <div class="fb-chat-list">
        ${(thread.messages || []).map((m) => `
          <div class="fb-bubble ${m.sender_role === 'platform' ? 'platform' : 'parent'}">
            <div class="fb-bubble-meta">${m.sender_role === 'platform' ? '🛠️ 平台' : '👨‍👩‍👧 家长'} · ${esc(m.sender_name)} · ${esc(formatShortTime(m.created_at))}</div>
            <div style="white-space:pre-wrap;">${esc(m.content)}</div>
          </div>`).join('')}
      </div>
    `,
    footerHtml: `
      <div class="fb-reply-box">
        <textarea id="fbReplyInput" maxlength="2000" placeholder="输入补充说明或继续追问…"></textarea>
        <div class="row-actions" style="justify-content:flex-end;">
          <button class="btn ghost sm" type="button" id="fbDrawerClose">关闭</button>
          <button class="btn primary sm" type="button" id="fbReplySendBtn">发送回复</button>
        </div>
      </div>
    `,
    onMount(_body, foot) {
      $('#fbDrawerClose', foot).onclick = closeDrawer;
      $('#fbReplySendBtn', foot).onclick = async () => {
        const content = $('#fbReplyInput', foot).value.trim();
        if (!content) { showToast('请输入回复内容'); return; }
        try {
          const res = await api('/api/family/feedback/reply', {
            thread_id: thread.id,
            content,
            sender_name: state.family?.guardian_name || '家长',
          });
          if (res.thread) {
            const idx = state.fbThreads.findIndex((x) => Number(x.id) === Number(thread.id));
            if (idx >= 0) state.fbThreads[idx] = res.thread;
          } else {
            await loadFeedbackTab();
          }
          renderFeedbackList();
          openFeedbackDrawer(thread.id);
          showToast('已发送回复');
        } catch (err) { showToast(`发送失败：${err.message}`); }
      };
    },
  });
}

/* ========= 等级与获星机制说明弹窗 ========= */
function openLevelRulesModal() {
  const rules = state.levelRules || {};
  const tiers = Array.isArray(rules.tiers) ? rules.tiers : [];
  const caps = rules.stage_daily_caps || {
    sprout_1_3: 6,
    preschool_3_6: 15,
    primary_low_6_8: 30,
    primary_high_9_12: 30,
    teen_12_15: 30,
  };
  const maxWrong = Number(rules.max_wrong_penalty_per_item_day ?? 2);
  const maxLv = Number(rules.max_level ?? (tiers.length || 20));

  const tierRowsHtml = tiers.length
    ? tiers.map((t, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>Lv.${Number(t.level)}</strong></td>
          <td>${esc(t.phase || '')}</td>
          <td>${esc(t.icon || '⭐')} ${esc(t.title || '')}</td>
          <td>${Number(t.min_stars || 0)} ⭐</td>
          <td>${Number(t.step_stars || 0) > 0 ? `+${Number(t.step_stars)} ⭐` : '起步'}</td>
        </tr>`).join('')
    : `<tr><td colspan="6" style="text-align:center;color:var(--muted);">暂无等级配置，请刷新后重试。</td></tr>`;

  openModal({
    title: '等级与获星机制说明',
    subtitle: `Lv.1–Lv.${maxLv} 成长体系 · 鼓励认真思考、反对乱点穷举`,
    size: 'lg',
    bodyHtml: `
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
      </div>
    `,
    footerHtml: `<button class="btn primary sm" type="button" id="rulesModalCloseBtn">知道了</button>`,
    onMount(_body, foot) {
      $('#rulesModalCloseBtn', foot).onclick = closeModal;
    },
  });
}

/* ========= Tab 5: 关于 ========= */
function renderDonate(pubSettings) {
  const sp = pubSettings.site_profile || {};
  const dn = pubSettings.donation || {};
  const repoUrl = String(sp.repo_url || '').trim() || DEFAULT_REPO_URL;
  const donateUrl = String(dn.donate_url || '').trim();
  const qrData = String(dn.qr_image_data || '').trim();
  const showDonate = dn.enabled !== false && Boolean(donateUrl || qrData);
  const qr = qrData ? `<img class="donate-qr-img" src="${esc(qrData)}" alt="赞赏二维码">` : '';
  const link = donateUrl ? `<a class="btn primary sm" href="${esc(donateUrl)}" target="_blank" rel="noopener">前往支持链接 ↗</a>` : '';
  const repo = `<a class="btn ghost sm" href="${esc(repoUrl)}" target="_blank" rel="noopener">慢慢学院开源仓库（GitHub）↗</a>`;
  const donateSectionHtml = showDonate ? `
    <div class="about-section donate-section">
      <h3>${esc(dn.headline || '自愿支持')}</h3>
      ${dn.description ? `<p class="donate-section-desc">${esc(dn.description)}</p>` : ''}
      ${qr}
      ${link ? `<div class="row-actions" style="margin-top:10px;">${link}</div>` : ''}
      ${dn.thank_you_note ? `<p class="donate-section-note">${esc(dn.thank_you_note)}</p>` : ''}
    </div>` : '';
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
            <p><strong>想做的事：</strong>「不着急，慢慢来，把世界真的弄懂。」这里不放红叉和错题排名，只把每天 15 分钟家庭陪学的阻力降下来，帮孩子在互动里真理解，守住独立思考和追问到底的钻研劲。系统永久免费并开源，也欢迎更多父母一起慢慢打磨共建。</p>
          </div>
          <div class="row-actions" style="margin-top:10px;">
            <a class="btn primary sm" href="https://devinchen.cc/" target="_blank" rel="noopener">访问德文陈主页（devinchen.cc）↗</a>
            ${repo}
          </div>
        </div>
      </div>
    </div>
    ${donateSectionHtml}
    <div class="about-section disclaimer-box">
      <h3>免责声明</h3>
      <ol>
        <li><strong>辅助陪学定位：</strong>慢慢学院仅作为家庭日常启蒙与陪学辅助工具，不替代学校系统教学、专业教育评估、心理咨询或医疗诊断。</li>
        <li><strong>家长监护与护眼提醒：</strong>未成年人请在家长知情与陪同下使用。请结合孩子实际年龄与用眼情况合理控制单次时长，并注意配合纸笔练习与户外活动。</li>
        <li><strong>内容与 AI 建议参考边界：</strong>站内课程、语音素材、练习统计及 AI 辅导建议仅供家长参考，不构成任何学习效果或考试成绩承诺；如发现错漏，欢迎在「留言反馈」中告知修正。</li>
        <li><strong>免费服务与数据留存说明：</strong>平台按家庭严格隔离存储数据，但受网络环境、浏览器及第三方云服务运行条件限制，不承诺服务永不中断。重要观察记录与分析内容建议家长定期导出留存。</li>
      </ol>
    </div>
    <div class="about-quiet-row">
      <span class="about-quiet-label">规则与说明：</span>
      <button class="level-rules-link" id="openLevelRulesAboutBtn" type="button">查看等级与获星机制（Lv.1–Lv.20）→</button>
    </div>
  `;
  const aboutRulesBtn = $('#openLevelRulesAboutBtn');
  if (aboutRulesBtn) aboutRulesBtn.onclick = openLevelRulesModal;
}

/* ========= 初始化与事件绑定 ========= */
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
  $$('.auth-tab').forEach((b) => { b.onclick = () => switchAuthTab(b.dataset.authMode); });
  $$('.fam-nav .tab-btn[data-tab]').forEach((b) => { b.onclick = () => switchTab(b.dataset.tab); });
  bindNameCheck($('#regName'), $('#regNameCheck'));
  bindNameCheck($('#claimName'), $('#claimNameCheck'));

  // Overlay close handlers
  $('#drawerCloseBtn').onclick = closeDrawer;
  $('#drawerBackdrop').onclick = closeDrawer;
  $('#modalCloseBtn').onclick = closeModal;
  $('#modalBackdrop').onclick = closeModal;
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('#modalDialog').classList.contains('hidden')) { closeModal(); return; }
    if (!$('#drawerPanel').classList.contains('hidden')) { closeDrawer(); return; }
    hideTooltip();
  });
  document.addEventListener('click', () => {
    if (_tooltipPinned) hideTooltip();
  });

  const stayOnFamily = new URLSearchParams(window.location.search).get('stay') === '1';

  $('#loginForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/family/auth/login', { identifier: $('#loginId').value.trim(), password: $('#loginPw').value });
      if (!stayOnFamily) { window.location.href = '/'; return; }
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
      if (!stayOnFamily) { window.location.href = '/'; return; }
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
      if (!stayOnFamily) { window.location.href = '/'; return; }
      await enterApp();
      showToast('已认领现有家庭并开启密码保护！');
    } catch (err) { showAuthError(err.message); }
  };

  $('#logoutBtn').onclick = async () => {
    await api('/api/family/auth/logout', {});
    window.location.href = '/';
  };

  // Tab 1
  $('#newLearnerBtn').onclick = () => openLearnerDrawer(null);

  // Tab 2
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
      await enterApp(true);
      await loadChildThemes(cid);
      showToast(`已切换「${lr.name}」的阶段并刷新可选主题`);
    } catch (err) { showToast(`切换失败：${err.message}`); }
  };

  $('#enableAllThemesBtn').onclick = () => {
    $$('[data-theme-toggle]').forEach((inp) => {
      inp.checked = true;
      const card = inp.closest('.island-toggle-card');
      if (card) { card.classList.add('is-on'); card.classList.remove('is-off'); }
    });
    computeThemeDirty();
  };

  $('#saveIslandsBtn').onclick = async () => {
    const cid = state.themeChildId;
    if (!cid) return;
    const prefs = {};
    $$('[data-theme-toggle]').forEach((inp) => { prefs[inp.dataset.themeToggle] = inp.checked; });
    try {
      await api('/api/family/learner-themes', { learner_id: cid, prefs });
      await loadChildThemes(cid);
      const lr = state.learners.find((x) => x.id === cid);
      showToast(`已保存「${lr?.name || '孩子'}」的主题选择`);
    } catch (err) { showToast(`保存失败：${err.message}`); }
  };

  // Tab 3
  $('#exportAiBtn').onclick = handleExportPrompt;
  $('#genAiBtn').onclick = handleGenerateAi;
  $('#openAiConfigBtn').onclick = openAiConfigDrawer;
  $$('.period-segmented .seg-btn[data-days]').forEach((btn) => {
    btn.onclick = () => {
      const days = Number(btn.dataset.days);
      if (days === state.aiDays) return;
      state.aiDays = days;
      loadAiTab();
    };
  });

  // Tab 4
  $('#openNewFbBtn').onclick = openNewFeedbackModal;
}

bindEvents();
boot();
