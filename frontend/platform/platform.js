/* platform.js — 平台管理后台逻辑（仅 fe_platform_sid 可访问，支持中英文切换） */
const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));
const I18N = window.MMA_I18N;
const L = (zh, en) => (I18N ? I18N.pick(zh, en) : zh);
const mHelp = (key) => (window.MetricHelp ? window.MetricHelp.btn(key) : '');

if (I18N) {
  I18N.setPageMeta({ titleEn: 'Platform Admin · Manman Academy' });
  I18N.register({
    'pl.badge': '🛡️ Platform Admin',
    'pl.authDesc': 'Review family progress, maintain shared courses, reply to feedback, and manage site settings.',
    'pl.setupUser': 'First admin username (3–32 chars)',
    'pl.setupUserPh': 'e.g. admin',
    'pl.setupDisplay': 'Display name (optional)',
    'pl.setupDisplayPh': 'Platform Admin',
    'pl.setupPw': 'Admin password (min 6 chars)',
    'pl.setupSubmit': 'Initialize & Sign In',
    'pl.loginUser': 'Admin username',
    'pl.loginPw': 'Password',
    'pl.loginSubmit': 'Sign In',
    'pl.toFamily': 'Parents: Family Admin →',
    'pl.home': 'Home',
    'pl.play': 'Play Home',
    'pl.brand': 'Platform Admin',
    'pl.navAria': 'Platform navigation',
    'pl.tabFamilies': 'Families',
    'pl.tabCms': 'Curriculum',
    'pl.tabFeedback': 'Feedback',
    'pl.tabSettings': 'Settings',
    'pl.logout': 'Sign Out',
    'pl.statsBtn': 'Overview',
    'pl.refresh': '↻ Refresh',
    'pl.registry': 'Families',
    'pl.searchPh': 'Name, ID, email, phone',
    'pl.searchAria': 'Search families',
    'pl.statusAll': 'All statuses',
    'pl.statusActive': 'Active',
    'pl.statusDisabled': 'Disabled',
    'pl.searchBtn': 'Search',
    'pl.thIndex': '#',
    'pl.thFamily': 'Family',
    'pl.thRoles': 'Roles',
    'pl.thAttempts': 'Attempts',
    'pl.thFeedback': 'Notes',
    'pl.thLastLogin': 'Last Login',
    'pl.thStatus': 'Status',
    'pl.prev': 'Prev',
    'pl.next': 'Next',
    'pl.packBtn': 'Pack',
    'pl.courseIslands': 'Islands & Lessons',
    'pl.courseStages': 'Age Stages',
    'pl.courseItems': 'Items',
    'pl.itemSearchPh': 'Search title or key',
    'pl.itemSearchAria': 'Search items',
    'pl.itemFilterAria': 'Filter module',
    'pl.fbFilterAria': 'Feedback status',
    'pl.fbOpen': 'Open',
    'pl.fbReplied': 'Replied',
    'pl.fbResolved': 'Resolved',
    'pl.fbInbox': 'Family Messages',
    'pl.fbOutbox': 'Email Outbox',
    'pl.cfgSite': 'Site & Integrations',
    'pl.cfgLogs': 'Audit Logs',
    'pl.close': 'Close',
    'pl.cancel': 'Cancel',
    'pl.fStageId': 'Stage ID',
    'pl.fStageIdPh': 'e.g. teen_12_15',
    'pl.fStageCode': 'Code',
    'pl.fStageCodePh': 'e.g. S5',
    'pl.fStageName': 'Stage name',
    'pl.fStageNamePh': 'e.g. Teen Discovery',
    'pl.fAgeLabel': 'Age range',
    'pl.fAgeLabelPh': 'e.g. 12–15 yrs',
    'pl.fUiMode': 'UI mode',
    'pl.modeIslands': 'Island Quests',
    'pl.modeToybox': 'Toybox',
    'pl.fWorkMin': 'Eye limit (m)',
    'pl.fBreakMin': 'Break (m)',
    'pl.fIcon': 'Icon',
    'pl.fColor': 'Color',
    'pl.fSort': 'Sort',
    'pl.fStageSummary': 'Summary',
    'pl.fStageSummaryPh': 'Brief goal of this stage',
    'pl.fStageEnabled': 'Enable this stage',
    'pl.fIslandId': 'Island ID',
    'pl.fIslandIdPh': 'e.g. science',
    'pl.fTitle': 'Title',
    'pl.fIslandTitlePh': 'Science Island',
    'pl.fIslandEnabled': 'Enable island',
    'pl.fStages': 'Stages:',
    'pl.fNodeId': 'Lesson ID',
    'pl.fAutoId': 'Auto-generated if blank',
    'pl.fNodeIsland': 'Parent island',
    'pl.fNodeTitle': 'Lesson title',
    'pl.fModule': 'Module',
    'pl.fNodeKeys': 'Item keys (comma-separated)',
    'pl.fApplyStages': 'Applies to stages:',
    'pl.fItemKey': 'Item key',
    'pl.fItemEnabled': 'Enable item',
    'pl.fRegEnabled': 'Allow new family self-registration',
    'pl.fRegNotice': 'Registration notice',
    'pl.fSpTitle': 'Site title',
    'pl.fSpTagline': 'Tagline',
    'pl.fSpOsNote': 'Open-source note',
    'pl.fSpRepo': 'Repository URL',
    'pl.fDnEnabled': 'Show voluntary donation section',
    'pl.fDnHeadline': 'Heading',
    'pl.fDnUrl': 'Support link URL',
    'pl.fSmtpEnabled': 'Enable reply email notifications',
    'pl.fSmtpHost': 'SMTP host',
    'pl.fSmtpPort': 'Port',
    'pl.fSmtpTls': 'Use STARTTLS',
    'pl.fSmtpUser': 'Username',
    'pl.fSmtpPw': 'Password (blank keeps current)',
    'pl.fSmtpFromEmail': 'From email',
    'pl.fSmtpFromName': 'From name',
    'pl.agentDesc': 'Reads/writes shared CMS and replies to feedback. Share only with trusted tools.',
    'pl.agentNewTok': 'New Platform Token (shown once):',
    'pl.agentCurTok': 'Current Token: ',
    'pl.agentRegen': 'Generate / Reset Token',
    'pl.agentClear': 'Clear Token',
    'pl.packExport': 'Export Curriculum Pack JSON',
    'pl.packNote': 'Includes islands, lessons, and items. Stages are managed separately. Import updates matching IDs/keys.',
    'pl.packFile': 'Choose JSON file',
    'pl.packPaste': 'Or paste JSON',
  });
}

function islandSvg(id, fallbackIcon = '🏝️') {
  if (id === 'english') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-10 20 26)"><rect x="6" y="10" width="28" height="28" rx="8" fill="#fb7185" stroke="#fff" stroke-width="3"/><text x="20" y="31" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">A</text></g><g transform="rotate(8 44 25)"><rect x="30" y="12" width="27" height="27" rx="8" fill="#f59e0b" stroke="#fff" stroke-width="3"/><text x="43.5" y="32" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">B</text></g><rect x="19" y="30" width="28" height="28" rx="8" fill="#0ea5e9" stroke="#fff" stroke-width="3"/><text x="33" y="51" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">C</text></svg>`;
  }
  if (id === 'chinese') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="10" width="44" height="46" rx="10" fill="#f59e0b" stroke="#fff" stroke-width="3"/><rect x="15" y="15" width="32" height="36" rx="6" fill="#fffbeb"/><text x="32" y="42" text-anchor="middle" font-size="24" font-weight="900" fill="#b45309">文</text></svg>`;
  }
  if (id === 'math') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="6" width="24.5" height="24.5" rx="7" fill="#fb7185"/><text x="18" y="25" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">1</text><rect x="33.5" y="6" width="24.5" height="24.5" rx="7" fill="#f59e0b"/><text x="45.5" y="25" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">+</text><rect x="6" y="33.5" width="24.5" height="24.5" rx="7" fill="#0ea5e9"/><text x="18" y="52" text-anchor="middle" font-size="17" font-weight="900" fill="#fff">2</text><rect x="33.5" y="33.5" width="24.5" height="24.5" rx="7" fill="#10b981"/><text x="45.5" y="52" text-anchor="middle" font-size="19" font-weight="900" fill="#fff">=</text></svg>`;
  }
  if (id === 'ai') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><line x1="32" y1="11" x2="32" y2="20" stroke="#06b6d4" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="9" r="5" fill="#fde047"/><rect x="11" y="18" width="42" height="36" rx="13" fill="#06b6d4"/><rect x="17" y="25" width="30" height="20" rx="8" fill="#0f172a"/><circle cx="25.5" cy="34" r="3.5" fill="#fde047"/><circle cx="38.5" cy="34" r="3.5" fill="#fde047"/></svg>`;
  }
  if (id === 'games') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 22 H46 C54 22 59 29 58 41 C57.2 49.5 51.5 53 46.5 49 L41.5 44 H22.5 L17.5 49 C12.5 53 6.8 49.5 6 41 C5 29 10 22 18 22 Z" fill="#10b981"/><rect x="15" y="31" width="12" height="4.8" rx="2.4" fill="#fde047"/><rect x="18.6" y="27.4" width="4.8" height="12" rx="2.4" fill="#fde047"/><circle cx="42" cy="31" r="3.6" fill="#fb7185"/><circle cx="48" cy="36.5" r="3.6" fill="#38bdf8"/></svg>`;
  }
  if (id === 's2_life') {
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="42" cy="20" r="11" fill="#fbbf24" stroke="#fff" stroke-width="2.5"/><path d="M14 48 C14 28 30 18 46 22 C44 38 34 50 14 48 Z" fill="#22c55e" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 46 Q28 36 38 28" fill="none" stroke="#dcfce7" stroke-width="3" stroke-linecap="round"/></svg>`;
  }
  return `<span style="font-size:22px;">${esc(fallbackIcon)}</span>`;
}

function showToast(msg) {
  const el = $('#toast');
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
    const raw = data.error || `HTTP ${res.status}`;
    throw new Error(I18N ? I18N.translateError(raw) : raw);
  }
  return data;
}

const state = {
  stages: [], islands: [], items: [], families: [], page: 0,
  course: 'islands', stageFilter: '', expanded: new Set(), openFamilies: new Set(),
  activeTab: 'families', admin: null, lastOverview: null, needsSetup: false,
};
const panel = $('#panel');
const pageSize = 20;
const empty = (text) => `<div class="empty">${esc(text)}</div>`;
const toggle = (selector, visible) => $(selector).classList.toggle('hidden', !visible);
const formatNumber = n => (I18N ? I18N.formatNumber(n) : Number(n || 0).toLocaleString('zh-CN'));

function activate(button) {
  for (const b of button.parentElement.querySelectorAll('button')) {
    b.classList.toggle('active', b === button);
    b.setAttribute('aria-pressed', String(b === button));
  }
}

function confirmAction(title, text, action) {
  const dialog = $('#confirmation');
  $('#confirmTitle').textContent = title;
  $('#confirmText').textContent = text;
  $('#accept').textContent = action;
  dialog.returnValue = '';
  return new Promise(resolve => {
    dialog.onclose = () => resolve(dialog.returnValue === 'ok');
    dialog.showModal();
  });
}

function openPanel(title, sub, view = 'dynamic', actions = '') {
  $('#panelTitle').textContent = title;
  $('#panelSub').textContent = sub;
  $('#dynamic').replaceChildren();
  for (const child of $('.drawer-body', panel).children) child.classList.toggle('hidden', child.id !== view);
  $('#panelFoot').innerHTML = `<button class="btn" id="cancelPanel">${actions ? L('取消', 'Cancel') : L('关闭', 'Close')}</button>${actions}`;
  $('#cancelPanel').onclick = dismissPanel;
  toggle('#panelError', false);
  panel.showModal();
  $('.drawer-body', panel).scrollTop = 0;
}

let dirty = false;
let saving = false;
function closePanel() {
  window.MetricHelp?.close();
  dirty = false;
  panel.close();
  $('#platNewTokenVal').textContent = '';
  toggle('#platNewTokenBox', false);
  $('#smtpPw').value = '';
  $('#dynamic').replaceChildren();
}
async function dismissPanel() {
  if (saving) return;
  if (!dirty || await confirmAction(L('放弃修改？', 'Discard changes?'), L('尚未保存的内容将丢失。', 'Unsaved edits will be lost.'), L('放弃修改', 'Discard'))) closePanel();
}
function panelError(error) {
  $('#panelError').textContent = error.message;
  toggle('#panelError', true);
}

async function save(write, message, refresh) {
  if (saving) return;
  saving = true;
  toggle('#panelError', false);
  const buttons = [...panel.querySelectorAll('button:not(:disabled)')];
  buttons.forEach(btn => { btn.disabled = true; });
  try {
    await write();
    closePanel();
    showToast(message);
    await reload(refresh);
  } catch (err) {
    panelError(err);
  } finally {
    saving = false;
    buttons.forEach(btn => { btn.disabled = false; });
  }
}
async function reload(load) {
  toggle('#loadError', false);
  try {
    await Promise.all([load(), loadOverview()]);
  } catch (err) {
    $('#loadError').textContent = L(`数据刷新失败，请重新打开当前栏目。 ${err.message}`, `Failed to refresh data. Re-open this tab. ${err.message}`);
    toggle('#loadError', true);
  }
}
const submitButton = (id, label) => `<button class="btn primary" form="${id}" type="submit">${label}</button>`;
const panelAction = (label, danger = false) => `<button class="btn ${danger ? 'danger-outline' : 'primary-soft'}" id="panelAction">${label}</button>`;

const STAGE_LABEL_MAP = {
  sprout_1_3: 'S1 萌芽感官',
  preschool_3_6: 'S2 启蒙乐园',
  primary_low_6_8: 'S3 筑基冒险',
  primary_high_9_12: 'S4 进阶探险',
  teen_12_15: 'S5 少年拓展',
};
const STYLE_LABEL_MAP = {
  storybook: '暖色绘本风',
  candy: '明快糖果风',
};
const COMPANION_LABEL_MAP = {
  mengke: '星愿小萌灵',
  truck: '工程小卡车精灵',
};

function fmtTime(raw) {
  const s = String(raw || '').trim();
  return s ? s.replace('T', ' ').slice(0, 16) : '—';
}

function fmtStageBadges(stages) {
  const arr = Array.isArray(stages) ? stages : [];
  if (!arr.length) return L('未分配', 'Unassigned');
  const codeMap = Object.fromEntries(state.stages.map((s) => [s.id, s.code]));
  return arr.map((s) => codeMap[s] || s).join('/');
}

function switchTab(tab) {
  state.activeTab = tab;
  window.MetricHelp?.close();
  activate($(`[data-tab="${tab}"]`));
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('hidden', p.id !== 'tab-' + tab));
  return reload({ families: loadFamilies, cms: loadCms, feedback: loadFeedback, settings: loadSettings }[tab]);
}

const icons = [
  'M3 10 12 3l9 7v10H3Z M9 20v-7h6v7',
  'M16 20v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q6 3 0 6 M18 13q4 1 4 7',
  'M4 20V4 M4 20h17 M9 15v-4 M14 15V6 M19 15V9',
  'M3 5q0-2 2-2h14q2 0 2 2v10q0 2-2 2H9l-6 4Z M8 8h8 M8 12h5',
];

function renderOverview(c) {
  if (!c) return;
  const metrics = [
    [L('注册家庭', 'Families'), c.families, L(`${c.active_families} 户启用中`, `${c.active_families} active`), ''],
    [L('在用角色', 'Active Roles'), c.learners, L('含孩子和监护人', 'Children & guardians'), 'active_roles'],
    [L('累计练习', 'Total Practice'), c.attempts, L(`${formatNumber(c.events)} 条过程记录`, `${formatNumber(c.events)} events`), 'attempts_total'],
    [L('待回复留言', 'Open Messages'), c.open_feedback, L('查看留言 →', 'View inbox →'), ''],
  ];
  $('#kpiStrip').innerHTML = metrics.map(([name, count, hint, helpKey], i) => {
    const tag = i === 3 ? 'button' : 'div';
    return `<${tag} class="fam-card metric">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[i]}"/></svg>
      <span>${name}${helpKey ? mHelp(helpKey) : ''}</span><strong>${formatNumber(count)}</strong><small>${hint}</small>
    </${tag}>`;
  }).join('');
  $('button.metric').onclick = () => {
    if (panel.open) closePanel();
    $('#fbFilter').value = 'open';
    $('[data-mail="inbox"]').click();
    switchTab('feedback');
  };
  $('#fbBadge').textContent = c.open_feedback;
  toggle('#fbBadge', c.open_feedback > 0);
  $('#mailStats').textContent = L(
    `累计发送 ${c.outbox_sent} · 跳过 ${c.outbox_skipped} · 失败 ${c.outbox_failed}　下方显示最近 60 条`,
    `Sent ${c.outbox_sent} · Skipped ${c.outbox_skipped} · Failed ${c.outbox_failed} · Latest 60 shown below`,
  );
}

let overviewRequest = 0;
async function loadOverview() {
  const request = ++overviewRequest;
  const {counts: c} = await api('/api/platform/overview');
  if (request !== overviewRequest) return;
  state.lastOverview = c;
  renderOverview(c);
}

let familyRequest = 0;
async function loadFamilies() {
  const request = ++familyRequest;
  const params = new URLSearchParams({search: $('#famSearch').value.trim(), status: $('#famStatusFilter').value});
  const res = await api('/api/platform/families?' + params);
  if (request !== familyRequest) return;
  state.families = res.families || [];
  renderFamilies();
}

const integrationLabels = {
  enabled: ['已开启', '已启用家庭 Agent API 并生成令牌'],
  pending_token: ['待生成令牌', '开关已打开，生成家庭令牌后即可接入'],
  disabled: ['已关闭', '家庭已关闭 Agent API'],
  configured: ['已配置', '已填写服务地址和模型名，未测试连接'],
  incomplete: ['待补全', '请补全服务地址和模型名'],
  unconfigured: ['未配置', '尚未配置'],
};

function integrationBadge(status) {
  const pair = (I18N && I18N.integrationLabel(status)) || integrationLabels[status] || ['—', L('暂无状态', 'No status')];
  const [text, hint] = pair;
  const tone = ['enabled', 'configured'].includes(status) ? 'ready'
    : ['pending_token', 'incomplete'].includes(status) ? 'pending' : '';
  return `<span class="integration ${tone}" title="${esc(hint)}">${esc(text)}</span>`;
}

function renderFamilies() {
  const total = state.families.length;
  state.page = Math.max(0, Math.min(state.page, Math.ceil(total / pageSize) - 1));
  const start = state.page * pageSize;
  const rows = state.families.slice(start, start + pageSize);
  $('#familyCount').textContent = total;
  $('#familiesBody').innerHTML = rows.map((f, i) => `
    <tr data-family="${start + i}">
      <td><button class="family-toggle" type="button" aria-expanded="false" aria-controls="family-detail-${start+i}" aria-label="${esc(L('展开', 'Expand '))}${esc(f.name)}">
        <span aria-hidden="true">▶</span></button><span class="family-index">${start + i + 1}</span></td>
      <td><div class="identity"><span class="initial tint-${i%4}">${esc(Array.from(f.name)[0])}</span><b>${esc(f.name)}</b></div>
        <div class="integration-compact">
          <span>Agent API ${integrationBadge(f.agent_api_status)}</span>
          <span>LLM ${integrationBadge(f.llm_status)}</span>
        </div>
      </td>
      <td>${f.learners_count}</td><td>${formatNumber(f.attempts_count)}</td>
      <td class="optional">${f.feedback_count}</td><td class="optional">${esc(fmtTime(f.last_login_at))}</td>
      <td class="integration-column">${integrationBadge(f.agent_api_status)}</td>
      <td class="integration-column">${integrationBadge(f.llm_status)}</td>
      <td>${f.status === 'active' ? `<span class="tag on">${L('启用中', 'Active')}</span>` : `<span class="tag">${L('已停用', 'Disabled')}</span>`}</td>
    </tr>
    <tr id="family-detail-${start+i}" class="family-detail" hidden><td colspan="9"></td></tr>
    `).join('') || `<tr><td colspan="9" class="empty">${L('没有匹配的家庭', 'No matching families')}</td></tr>`;
  for (const rowEl of document.querySelectorAll('#familiesBody [data-family]')) {
    if (state.openFamilies.has(state.families[rowEl.dataset.family].id)) toggleFamily(rowEl, false);
  }
  $('#range').textContent = total
    ? L(`第 ${start+1}–${start+rows.length} 户，共 ${total} 户`, `Showing ${start+1}–${start+rows.length} of ${total}`)
    : L('共 0 户', '0 families');
  $('#prev').disabled = start === 0;
  $('#next').disabled = start + rows.length >= total;
  $('.data-scroll').scrollTop = 0;
}

function getLearnerColumns() {
  return [
    [L('累计练习', 'Total'), 'attempts_total'],
    [L('近 7 天练习', '7d'), 'attempts_7d'],
    [L('正确率', 'Accuracy'), 'accuracy_total'],
    [L('独立完成率', 'Indep.'), 'independence_total'],
    [L('最近活跃', 'Last Active'), 'last_active'],
  ];
}

function learnerRow(lr) {
  const stage = state.stages.find(s => s.id === lr.age_stage);
  const stName = stage ? (I18N ? I18N.stageName(stage.id, stage.name) : stage.name) : '';
  const label = stage ? `${stage.code} ${stName}` : (I18N ? I18N.stageName(lr.age_stage, STAGE_LABEL_MAP[lr.age_stage] || lr.age_stage) : (STAGE_LABEL_MAP[lr.age_stage] || lr.age_stage));
  const role = lr.role === 'guardian' ? L('监护人', 'Guardian') : label;
  const progress = lr.role !== 'guardian' && lr.level != null && lr.total_stars != null
    ? `<span class="level-pill">Lv.${formatNumber(lr.level)} · ⭐ ${formatNumber(lr.total_stars)}</span>`
    : '—';
  const percent = v => v == null ? '—' : v + '%';
  const stats = [
    formatNumber(lr.attempts_count), formatNumber(lr.recent_7d_attempts),
    percent(lr.accuracy_rate), percent(lr.independence_rate), fmtTime(lr.last_active_at),
  ];
  const cols = getLearnerColumns();
  const styleLabel = I18N ? I18N.styleName(lr.visual_style, STYLE_LABEL_MAP[lr.visual_style] || lr.visual_style) : (STYLE_LABEL_MAP[lr.visual_style] || lr.visual_style);
  const compLabel = I18N ? I18N.companionName(lr.companion, COMPANION_LABEL_MAP[lr.companion] || lr.companion) : (COMPANION_LABEL_MAP[lr.companion] || lr.companion);
  const preferences = [lr.grade, styleLabel, compLabel].filter(Boolean).join(' · ');
  const archSuffix = lr.archived ? L('（已归档）', ' (Archived)') : '';
  return `<details class="role-row">
    <summary>
      <span class="role-name"><b>${esc(lr.name)}${archSuffix}</b>${role && role !== lr.name ? `<span class="tag">${esc(role)}</span>` : ''}</span>
      <span class="role-progress"><small>${L('等级与星星', 'Level & Stars')}${mHelp('level_stars')}</small>${progress}</span>
      ${stats.map((value,i) => `<span><small>${cols[i][0]}${mHelp(cols[i][1])}</small>${esc(value)}</span>`).join('')}
    </summary>
    <div class="role-extra">${L(
      `累计活跃 ${lr.active_days} 天 · 答对 ${lr.correct_count} 次 · 独立完成 ${lr.independent_count} 次 · 过程事件 ${lr.events_count} 条`,
      `Active ${lr.active_days} days · Correct ${lr.correct_count} · Independent ${lr.independent_count} · Events ${lr.events_count}`,
    )}
      <span>${esc(preferences)}</span>
    </div>
  </details>`;
}

async function loadFamilyDetail(f, target) {
  target.innerHTML = `
    <div class="family-info">
      <b>${L('孩子与角色', 'Children & Roles')}</b>
      <span>${f.is_claimed ? L('已认领', 'Claimed') : L('未认领', 'Unclaimed')} · ${L(`${formatNumber(f.events_count)} 条过程记录`, `${formatNumber(f.events_count)} events`)}</span>
    </div>
    <div class="role-list" aria-live="polite">${L('正在读取学习统计…', 'Loading learning stats…')}</div>
    <details class="contact"><summary>${L('家庭资料与联系方式', 'Family Profile & Contact')}</summary>
      <div class="family-meta">
        <span>${L('家庭 ID', 'Family ID')}　${esc(f.id)}</span><span>${L('家长称呼', 'Guardian')}　${esc(f.guardian_name)}</span>
        <span>${L('邮箱', 'Email')}　${esc(f.email || '—')}</span><span>${L('手机', 'Phone')}　${esc(f.phone || '—')}</span>
        <span>${L('注册时间', 'Created')}　${esc(fmtTime(f.created_at))}</span><span>${L('最近登录', 'Last Login')}　${esc(fmtTime(f.last_login_at))}</span>
        <button class="btn sm ${f.status === 'active' ? 'danger-outline' : 'primary-soft'}" type="button">
          ${f.status === 'active' ? L('停用家庭', 'Disable Family') : L('启用家庭', 'Enable Family')}
        </button>
      </div>
    </details>`;
  const button = $('.family-meta button', target);
  button.onclick = async () => {
    const enabled = f.status === 'active';
    const action = button.textContent.trim();
    if (!await confirmAction(
      L(`${action}「${f.name}」？`, `${action} “${f.name}”?`),
      enabled ? L('所有家庭登录会话将立即失效，练习记录会保留。', 'All sessions will be revoked. Learning history is preserved.') : L('家庭成员可以重新登录。', 'Members will be able to sign in again.'),
      action,
    )) return;
    button.disabled = true;
    try {
      await api('/api/platform/families/status', {family_id:f.id, status:enabled ? 'disabled' : 'active'});
      showToast(L('家庭状态已更新', 'Family status updated'));
      await reload(loadFamilies);
    } catch (err) {
      showToast(err.message);
      button.disabled = false;
    }
  };

  const list = $('.role-list', target);
  try {
    const {learners} = await api('/api/platform/families/learners?family_id=' + encodeURIComponent(f.id));
    const cols = getLearnerColumns();
    const heading = `<div class="role-columns"><span>${L('姓名与阶段', 'Name & Stage')}</span><span>${L('等级与星星', 'Level & Stars')}${mHelp('level_stars')}</span>
      ${cols.map(([label, key]) => `<span>${label}${mHelp(key)}</span>`).join('')}</div>`;
    list.innerHTML = learners.length ? heading + learners.map(learnerRow).join('') : empty(L('暂无角色档案', 'No profiles yet'));
  } catch (err) {
    list.innerHTML = `${L('读取失败，', 'Load failed: ')}${esc(err.message)} <button class="text-link">${L('重试', 'Retry')}</button>`;
    $('button', list).onclick = () => loadFamilyDetail(f, target);
  }
}

function toggleFamily(rowEl, reveal = true) {
  const f = state.families[rowEl.dataset.family];
  const detail = rowEl.nextElementSibling;
  const button = $('.family-toggle', rowEl);
  const opening = detail.hidden;
  detail.hidden = !opening;
  button.setAttribute('aria-expanded', String(opening));
  button.setAttribute('aria-label', (opening ? L('收起', 'Collapse ') : L('展开', 'Expand ')) + f.name);
  rowEl.classList.toggle('is-open', opening);
  if (!opening) {
    state.openFamilies.delete(f.id);
    detail.querySelectorAll('details[open]').forEach(d => { d.open = false; });
    return;
  }
  state.openFamilies.add(f.id);
  const target = detail.cells[0];
  if (!target.firstElementChild) loadFamilyDetail(f, target);
  if (reveal) {
    const scroll = $('.data-scroll');
    const top = $('thead', scroll).getBoundingClientRect().bottom;
    const bottom = scroll.getBoundingClientRect().bottom;
    const y = rowEl.getBoundingClientRect().top;
    if (y < top || bottom - y < 240) scroll.scrollTop += y - top;
  }
}

function renderStageCheckboxes() {
  const islBox = $('#islStagesBox');
  const ndBox = $('#ndStagesBox');
  const mk = (attr) => state.stages.map((s) => `<label class="inline-check"><input type="checkbox" ${attr}="${esc(s.id)}"> ${esc(s.code)}</label>`).join('');
  if (islBox) islBox.innerHTML = mk('data-isl-stage');
  if (ndBox) ndBox.innerHTML = mk('data-nd-stage');
}

function readStageChecks(attr) {
  return Array.from(document.querySelectorAll(`[${attr}]`))
    .filter((el) => el.checked)
    .map((el) => el.getAttribute(attr));
}

function setStageChecks(attr, stages) {
  const set = new Set(Array.isArray(stages) ? stages : []);
  document.querySelectorAll(`[${attr}]`).forEach((el) => {
    el.checked = set.has(el.getAttribute(attr));
  });
}

function getCourseName(kind) {
  const zh = { stage: '阶段', island: '主题', node: '关卡', item: '条目' };
  const en = { stage: 'Stage', island: 'Island', node: 'Lesson', item: 'Item' };
  return L(zh[kind], en[kind]);
}
const newTypes = {islands:'island', stages:'stage', items:'item'};
const options = entries => entries.map(([v, label]) => `<option value="${esc(v)}">${esc(label)}</option>`).join('');
const row = (title, sub, attrs, suffix) => `
  <button class="entry" ${attrs}><span><b>${esc(title)}</b><small>${esc(sub)}</small></span><span class="suffix">${esc(suffix ?? L('编辑 ›', 'Edit ›'))}</span></button>`;

function renderCourseCounts() {
  $('#courseCounts').textContent = L(
    `${state.stages.length} 个阶段 · ${state.islands.length} 个主题 · ${state.nodes.length} 个关卡 · ${state.items.length} 个条目`,
    `${state.stages.length} stages · ${state.islands.length} islands · ${state.nodes.length} lessons · ${state.items.length} items`,
  );
}

async function loadCms() {
  const res = await api('/api/platform/cms');
  $('#newCourse').disabled = false;
  state.stages = res.stages || res.age_stages || [];
  state.islands = res.islands || [];
  state.items = res.items || [];
  state.nodes = state.islands.flatMap(i => i.nodes);
  if (!state.stages.some(s => s.id === state.stageFilter)) state.stageFilter = '';
  const filter = $('#cmsItemFilter');
  const modules = [...new Set(state.items.map(it => it.module))].sort();
  const selected = filter.value;
  filter.innerHTML = options([['', L('全部模块', 'All modules')], ...modules.map(m => [m, m])]);
  filter.value = modules.includes(selected) ? selected : '';
  renderCourseCounts();
  renderCourses();
}

function renderCourses() {
  const {course, stageFilter, stages, islands, items} = state;
  $('#newCourse').textContent = L('＋ 新增', '＋ New ') + getCourseName(newTypes[course]);
  toggle('#cmsStageBar', course === 'islands');
  toggle('#itemTools', course === 'items');
  const list = $('#courses');
  if (course === 'items') {
    const q = $('#itemSearch').value.trim().toLowerCase();
    const mod = $('#cmsItemFilter').value;
    const result = items.filter(it => (!mod || mod === it.module) && (it.title+' '+it.item_key).toLowerCase().includes(q));
    $('#itemsCount').textContent = L(`${result.length} 项`, `${result.length} items`);
    list.innerHTML = result.map(it => row(it.title, it.module + ' · ' + it.item_key + (it.enabled ? '' : L(' · 已停用', ' · Disabled')), `data-edit="item" data-id="${esc(it.item_key)}"`)).join('') || empty(L('暂无匹配条目', 'No matching items'));
    return;
  }
  if (course === 'stages') {
    list.innerHTML = stages.map(s => {
      const sName = I18N ? I18N.stageName(s.id, s.name) : s.name;
      const sAge = I18N ? I18N.stageAge(s.id, s.age_label) : s.age_label;
      return row(`${s.icon}　${s.code} ${sName}`, [sAge, s.ui_mode === 'toybox' ? L('玩具箱', 'Toybox') : L('主题岛', 'Islands'), s.enabled ? L('启用中', 'Active') : L('已停用', 'Disabled')].filter(Boolean).join(' · '), `data-edit="stage" data-id="${esc(s.id)}"`);
    }).join('') || empty(L('暂无阶段', 'No stages'));
    return;
  }
  const matches = obj => !stageFilter || obj.age_stages?.includes(stageFilter);
  $('#cmsStageBar').innerHTML = [{id:'', name:L('全部阶段', 'All stages'), code:'', enabled:true}, ...stages].map(s => {
    const label = s.id && I18N ? I18N.stageName(s.id, s.name) : s.name;
    return `<button data-stage="${esc(s.id)}" class="btn sm ${stageFilter === s.id ? 'primary-soft' : 'ghost'}" aria-pressed="${s.id===stageFilter}">${esc(s.code)} ${esc(label)}${s.enabled ? '' : L('（停用）', ' (Off)')}</button>`;
  }).join('');
  list.innerHTML = islands.filter(matches).map(isl => {
    const nodes = isl.nodes.filter(matches);
    const islLabel = I18N ? I18N.islandTitle(isl.id, isl.title) : isl.title;
    return `<article class="topic">
      <div class="topic-head">
        <button class="topic-toggle" data-expand="${esc(isl.id)}" aria-expanded="${state.expanded.has(isl.id)}">
          <span class="art">${islandSvg(isl.id,isl.icon)}</span>
          <span><b>${esc(islLabel)}</b><small>${esc(fmtStageBadges(isl.age_stages))} · ${L(`${nodes.length} 个关卡`, `${nodes.length} lessons`)}${isl.enabled ? '' : L(' · 已停用', ' · Disabled')}</small></span>
        </button>
        <button class="text-link" data-edit="island" data-id="${esc(isl.id)}">${L('编辑主题', 'Edit')}</button>
      </div>
      <div class="nodes ${state.expanded.has(isl.id) ? '' : 'hidden'}">
        ${nodes.map(nd => row(I18N ? I18N.nodeTitle(nd.id, nd.title) : nd.title, fmtStageBadges(nd.age_stages) + ' · ' + nd.module + (nd.enabled ? '' : L(' · 已停用', ' · Disabled')), `data-edit="node" data-id="${esc(nd.id)}"`)).join('')}
        <button class="btn sm" data-add-node="${esc(isl.id)}">${L('＋ 新增关卡', '＋ Add Lesson')}</button>
      </div>
    </article>`;
  }).join('') || empty(L('该阶段还没有主题。可新增主题，或在全部阶段中编辑已有主题的归属。', 'No islands assigned to this stage yet.'));
}

const fields = {
  island: {id:'islId',title:'islTitle',icon:'islIcon',color:'islColor',sort_order:'islSort',enabled:'islEnabled'},
  node: {id:'ndId',island_id:'ndIsland',title:'ndTitle',module:'ndModule'},
  item: {item_key:'itKey',module:'itModule',title:'itTitle',sort_order:'itSort',enabled:'itEnabled'},
  stage: {id:'stId',code:'stCode',name:'stName',age_label:'stAgeLabel',ui_mode:'stUiMode',default_work_min:'stWorkMin',
    default_break_min:'stBreakMin',icon:'stIcon',color:'stColor',sort_order:'stSort',summary:'stSummary',enabled:'stEnabled'},
  registration: {enabled:'regEnabled',notice:'regNotice'},
  site_profile: {site_title:'spTitle',tagline:'spTagline',open_source_note:'spOsNote',repo_url:'spRepo'},
  donation: {enabled:'dnEnabled',headline:'dnHeadline',donate_url:'dnUrl'},
  smtp: {enabled:'smtpEnabled',host:'smtpHost',port:'smtpPort',use_tls:'smtpTls',username:'smtpUser',from_email:'smtpFromEmail',from_name:'smtpFromName'},
};

function fillFields(kind, data) {
  for (const [key,id] of Object.entries(fields[kind])) {
    const el = $('#' + id);
    if (el.type === 'checkbox') el.checked = Boolean(data[key]);
    else el.value = data[key] ?? '';
  }
}
function readFields(kind) {
  return Object.fromEntries(Object.entries(fields[kind]).map(([key,id]) => {
    const el = $('#' + id);
    return [key, el.type === 'checkbox' ? el.checked : el.type === 'number' ? Number(el.value) : el.value.trim()];
  }));
}

function editCourse(kind, id, parentId) {
  const key = kind === 'item' ? 'item_key' : 'id';
  const records = state[kind + 's'];
  const record = records.find(x => x[key] === id);
  const name = getCourseName(kind);
  const form = $('#' + kind + 'Form');
  form.reset();
  if (kind === 'stage' && !record) $('#stSort').value = (state.stages.length + 1) * 10;
  if (kind === 'node') {
    $('#ndIsland').innerHTML = options(state.islands.map(i => [i.id, (I18N ? I18N.islandTitle(i.id, i.title) : i.title) + ' · ' + i.id]));
    $('#ndIsland').value = record?.island_id || parentId;
    $('#ndKeys').value = (record?.item_keys || []).join(', ');
  }
  if (kind === 'node' || kind === 'island') {
    renderStageCheckboxes();
    const parent = state.islands.find(i => i.id === parentId);
    const preset = state.stageFilter ? [state.stageFilter] : parent?.age_stages || [];
    setStageChecks(kind === 'node' ? 'data-nd-stage' : 'data-isl-stage', record?.age_stages || preset);
  }
  if (record) {
    fillFields(kind, record);
    if (kind === 'item') $('#itPayload').value = JSON.stringify(record.payload, null, 2);
  }
  $('#' + fields[kind][key]).readOnly = Boolean(record);
  const actions = (record ? panelAction(L('删除' + name, 'Delete ' + name), true) : '') + submitButton(form.id, L('保存' + name, 'Save ' + name));
  openPanel((record ? L('编辑', 'Edit ') : L('新增', 'New ')) + name, record?.title || record?.name || L('公共课程', 'Curriculum'), form.id, actions);
  const url = '/api/platform/cms/' + kind;
  if (record) $('#panelAction').onclick = async () => {
    const detail = kind === 'island' ? L(`同时删除主题下的 ${record.nodes.length} 个关卡。`, `Also deletes ${record.nodes.length} lesson(s) inside.`) : L('删除后无法直接恢复。', 'This cannot be undone.');
    if (await confirmAction(L(`删除${name}「${record.name || record.title}」？`, `Delete ${name} “${record.name || record.title}”?`), detail, L('确认删除', 'Delete'))) {
      save(() => api(url + '/delete', {[key]:id}), L(name + '已删除', name + ' deleted'), loadCms);
    }
  };
  form.onsubmit = e => {
    e.preventDefault();
    save(() => {
      const payload = readFields(kind);
      if (!record && records.some(x => x[key] === payload[key])) throw new Error(L('标识已存在，请从列表编辑原内容。', 'ID/key already exists. Edit the existing item instead.'));
      if (kind === 'stage' && record) {
        payload.default_daily_goal_min = record.default_daily_goal_min;
        payload.standard_ref = record.standard_ref;
      }
      if (kind === 'island') payload.age_stages = readStageChecks('data-isl-stage');
      if (kind === 'node') {
        payload.age_stages = readStageChecks('data-nd-stage');
        payload.item_keys = $('#ndKeys').value.split(/[,，]/).map(x => x.trim()).filter(Boolean);
      }
      if (kind === 'item') {
        try { payload.payload = JSON.parse($('#itPayload').value); }
        catch { throw new Error(L('请检查条目 JSON 的引号、括号和逗号。', 'Invalid JSON format. Check quotes, brackets, and commas.')); }
        if (!payload.payload || typeof payload.payload !== 'object') throw new Error(L('请输入有效的 JSON 对象。', 'Please provide a valid JSON object.'));
      }
      return api(url, payload);
    }, L(name + '已保存', name + ' saved'), loadCms);
  };
}

function bindCourses() {
  $('#newCourse').onclick = () => editCourse(newTypes[state.course]);
  for (const b of document.querySelectorAll('[data-course]')) b.onclick = () => {
    activate(b);
    state.course = b.dataset.course;
    renderCourses();
  };
  $('#cmsStageBar').onclick = e => {
    const b = e.target.closest('[data-stage]');
    if (!b) return;
    state.stageFilter = b.dataset.stage;
    renderCourses();
  };
  $('#courses').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    const {edit,id,expand,addNode} = b.dataset;
    if (edit) editCourse(edit, id);
    if (addNode) editCourse('node', null, addNode);
    if (expand) {
      if (state.expanded.has(expand)) state.expanded.delete(expand);
      else state.expanded.add(expand);
      b.setAttribute('aria-expanded', state.expanded.has(expand));
      $('.nodes', b.closest('.topic')).classList.toggle('hidden', !state.expanded.has(expand));
    }
  };
  $('#itemSearch').oninput = $('#cmsItemFilter').onchange = renderCourses;
  $('#packBtn').onclick = () => {
    $('#packForm').reset();
    openPanel(L('课程包', 'Curriculum Pack'), L('导入与导出', 'Import & Export'), 'packForm', submitButton('packForm', L('导入课程包', 'Import Pack')));
  };
  $('#exportPackBtn').onclick = async () => {
    try {
      const pack = await api('/api/platform/cms/export');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(pack, null, 2)], {type:'application/json'}));
      a.download = 'curriculum-pack.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } catch (err) { panelError(err); }
  };
  $('#packFile').onchange = async e => {
    const file = e.target.files[0];
    if (file) $('#packText').value = await file.text();
  };
  $('#packForm').onsubmit = async e => {
    e.preventDefault();
    let pack;
    try { pack = JSON.parse($('#packText').value); } catch { return panelError(new Error(L('课程包 JSON 格式有误。', 'Invalid curriculum pack JSON.'))); }
    if (!Array.isArray(pack?.islands)) return panelError(new Error(L('课程包缺少 islands 数组。', 'Pack is missing the islands array.')));
    if (await confirmAction(L('确认导入课程包？', 'Import curriculum pack?'), L(`即将导入 ${pack.islands.length} 个主题，相同标识的内容会被更新。`, `Will import ${pack.islands.length} islands and update matching IDs.`), L('确认导入', 'Import'))) {
      save(() => api('/api/platform/cms/import', pack), L('课程包已导入', 'Pack imported'), loadCms);
    }
  };
}

function getStatusText(s) {
  const zh = {open:'待回复', replied:'已回复', resolved:'已解决', sent:'已发送', skipped:'已跳过', failed:'失败', pending:'待发送', queued:'已入队'};
  const en = {open:'Open', replied:'Replied', resolved:'Resolved', sent:'Sent', skipped:'Skipped', failed:'Failed', pending:'Pending', queued:'Queued'};
  return (I18N && I18N.isEn() ? en[s] : zh[s]) || s;
}

let inboxRequest = 0;
async function loadFeedback() {
  const request = ++inboxRequest;
  const [feedback, mail] = await Promise.all([
    api('/api/platform/feedback?status=' + encodeURIComponent($('#fbFilter').value)),
    api('/api/platform/outbox?limit=60'),
  ]);
  if (request !== inboxRequest) return;
  $('#fbList').innerHTML = feedback.threads.map((t,i) => row(t.title,
    [t.family_name, I18N ? I18N.feedbackCategory(t.category) : t.category, fmtTime(t.updated_at)].join(' · '), `data-thread="${i}"`, getStatusText(t.status) + ' ›'
  )).join('') || empty(L('暂无符合条件的留言', 'No matching messages'));
  $('#fbList').onclick = e => {
    const b = e.target.closest('[data-thread]');
    if (b) openThread(feedback.threads[b.dataset.thread]);
  };
  $('#mailList').innerHTML = mail.outbox.map(o => `
    <details class="mail">
      <summary>${esc(getStatusText(o.status))}　${esc(o.subject)}<small>${esc(o.family_name || o.family_id)} · ${esc(fmtTime(o.created_at))}</small></summary>
      <p>${esc(o.to_email)}　${esc(o.error_message || '')}</p>
    </details>`).join('') || empty(L('还没有邮件通知记录', 'No email notifications yet'));
}

function openThread(t) {
  const actions = (t.status === 'resolved' ? '' : panelAction(L('标为已解决', 'Mark Resolved'))) + submitButton('reply', L('发送回复', 'Send Reply'));
  openPanel(t.title, [t.family_name,t.family_email,I18N ? I18N.feedbackCategory(t.category) : t.category].filter(Boolean).join(' · '), 'dynamic', actions);
  $('#dynamic').innerHTML = t.messages.map(m => `
    <div class="message ${m.sender_role === 'platform' ? 'ours' : ''}">
      <small>${esc(m.sender_name)} · ${esc(fmtTime(m.created_at))}</small>${esc(m.content)}
    </div>`).join('') + `
    <form class="auth-form" id="reply">
      <label>${L('回复家长', 'Reply to family')}<textarea id="replyText" rows="4" maxlength="2000" required></textarea></label>
      <small>${L('邮件通知状态可到发件箱查看。', 'Check the Email Outbox tab for delivery status.')}</small>
    </form>`;
  $('#reply').onsubmit = e => {
    e.preventDefault();
    const content = $('#replyText').value.trim();
    if (!content) return panelError(new Error(L('请先填写回复内容。', 'Please enter a reply.')));
    save(() => api('/api/platform/feedback/reply', {thread_id:t.id, content}), L('已回复家长', 'Reply sent'), loadFeedback);
  };
  if ($('#panelAction')) $('#panelAction').onclick = async () => {
    if (await confirmAction(L('标为已解决？', 'Mark as resolved?'), dirty ? L('当前草稿不会发送。', 'Unsaved draft will not be sent.') : t.title, L('确认解决', 'Resolve'))) {
      save(() => api('/api/platform/feedback/status', {thread_id:t.id, status:'resolved'}), L('已标为解决', 'Marked resolved'), loadFeedback);
    }
  };
}

function renderAgent({config,guide}) {
  $('#platTokenPreview').textContent = config.has_token ? config.token_preview : L('未生成', 'Not generated');
  $('#platAgentGuide').textContent = guide?.prompt || '';
  $('#platNewTokenVal').textContent = config.new_token || '';
  toggle('#platNewTokenBox', Boolean(config.new_token));
}

async function changeToken(clear) {
  const action = clear ? L('清空', 'Clear') : L('生成或重置', 'Generate / Reset');
  if (!await confirmAction(L(`${action}平台 Token？`, `${action} platform token?`), L('旧 Token 将立即失效。使用它的工具需重新配置。', 'The previous token will stop working immediately.'), action)) return;
  if (saving) return;
  saving = true;
  try {
    toggle('#panelError', false);
    const res = await api('/api/platform/agent-api', clear ? {clear_token:true} : {regenerate_token:true});
    renderAgent(res);
    $('#agentStatus').textContent = (res.config.has_token ? L('已生成', 'Generated') : L('未生成', 'Not generated')) + ' ›';
  } catch (err) { panelError(err); }
  finally { saving = false; }
}

async function loadSettings() {
  const [{settings:s}, agent] = await Promise.all([api('/api/platform/settings'), api('/api/platform/agent-api')]);
  const groups = {
    registration:[L('家庭注册', 'Registration'), L('自助注册开关与提示语', 'Self-registration switch & notice'), s.registration.enabled ? L('开放中', 'Open') : L('已关闭', 'Closed')],
    site_profile:[L('站点信息', 'Site Profile'), L('站点标题、副标题与开源说明', 'Title, tagline & open-source note'), s.site_profile.site_title],
    donation:[L('自愿捐赠', 'Voluntary Support'), L('捐赠展示、标题与链接', 'Donation toggle, title & link'), s.donation.enabled ? L('已启用', 'Enabled') : L('已关闭', 'Disabled')],
    smtp:[L('邮件通知', 'Email (SMTP)'), L('家长留言回复通知与 SMTP 配置', 'Reply alerts & SMTP server settings'), s.smtp.enabled ? L('已启用', 'Enabled') : L('已关闭', 'Disabled')],
    agent:[L('平台 Agent API', 'Platform Agent API'), L('访问令牌与接入说明', 'Access token & integration guide'), agent.config.has_token ? L('已生成', 'Generated') : L('未生成', 'Not generated')],
  };
  $('#configList').innerHTML = Object.entries(groups).map(([kind,[name,desc,status]]) =>
    row(name, desc, `data-group="${kind}"`, status + ' ›')).join('');
  $('[data-group="agent"] .suffix').id = 'agentStatus';
  $('#configList').onclick = e => {
    const kind = e.target.closest('button')?.dataset.group;
    if (!kind) return;
    const [title, sub] = groups[kind];
    if (kind === 'agent') return openPanel(title,sub,'agent');
    const form = $('#' + kind + 'Form');
    fillFields(kind, s[kind]);
    $('#smtpPw').placeholder = s.smtp.has_password ? L('已设置，留空保留原密码', 'Saved — leave blank to keep') : L('输入 SMTP 密码或授权码', 'Enter SMTP password');
    openPanel(title, sub, form.id, submitButton(form.id, L('保存设置', 'Save')));
    form.onsubmit = e => {
      e.preventDefault();
      const data = readFields(kind);
      if (kind === 'smtp' && $('#smtpPw').value) data.password = $('#smtpPw').value;
      save(() => api('/api/platform/settings', {[kind]:data}), L(title + '已保存', title + ' saved'), loadSettings);
    };
  };
  renderAgent(agent);
  if (!$('#opsLogsList').classList.contains('hidden')) await loadLogs();
}

async function loadLogs() {
  const el = $('#opsLogsList');
  el.innerHTML = empty(L('正在加载最近 50 条记录…', 'Loading latest 50 events…'));
  try {
    const {logs} = await api('/api/platform/ops-logs?limit=50');
    el.innerHTML = logs.map(l => `<div class="entry"><span><b>${esc(l.action)}</b>
      <small>${esc(l.scope || 'family')} · ${esc(l.actor)} → ${esc(l.target_type)} · ${esc(l.target_id)}</small></span>
      <small>${esc(fmtTime(l.created_at))}</small></div>`).join('') || empty(L('暂无日志', 'No logs yet'));
  } catch (err) { el.textContent = err.message; }
}

function renderAdminSub() {
  if (!state.admin) return;
  const name = state.admin.display_name || state.admin.username;
  $('#adminSub').textContent = L(`管理员：${name}`, `Admin: ${name}`);
}

function renderAuthTitle() {
  $('#authTitle').textContent = state.needsSetup
    ? L('初始化首个平台管理员', 'Set Up First Admin')
    : L('平台管理员登录', 'Platform Admin Sign In');
}

async function enterApp(admin) {
  state.admin = admin;
  $('#authScreen').classList.add('hidden');
  $('#appShell').classList.remove('hidden');
  renderAdminSub();
  await switchTab('families');
}

async function boot() {
  try {
    const me = await api('/api/platform/auth/me');
    if (me.authenticated) {
      await enterApp(me.admin);
      return;
    }
    state.needsSetup = Boolean(me.needs_setup);
    $('#authScreen').classList.remove('hidden');
    $('#appShell').classList.add('hidden');
    renderAuthTitle();
    if (me.needs_setup) {
      $('#setupForm').classList.remove('hidden');
      $('#loginForm').classList.add('hidden');
    } else {
      $('#setupForm').classList.add('hidden');
      $('#loginForm').classList.remove('hidden');
    }
  } catch (err) {
    $('#authError').textContent = err.message;
    $('#authError').classList.remove('hidden');
  }
}

function bindEvents() {
  document.querySelectorAll('.tab-btn[data-tab]').forEach((b) => { b.onclick = () => switchTab(b.dataset.tab); });
  $('#setupForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api('/api/platform/auth/setup', {
        username: $('#setupUser').value.trim(),
        display_name: $('#setupDisplay').value.trim(),
        password: $('#setupPw').value,
      });
      await enterApp(res.admin);
      showToast(L('平台管理员已初始化', 'Platform admin created'));
    } catch (err) { $('#authError').textContent = err.message; $('#authError').classList.remove('hidden'); }
  };
  $('#loginForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api('/api/platform/auth/login', {
        username: $('#loginUser').value.trim(),
        password: $('#loginPw').value,
      });
      await enterApp(res.admin);
    } catch (err) { $('#authError').textContent = err.message; $('#authError').classList.remove('hidden'); }
  };
  $('#logoutBtn').onclick = async () => {
    try { await api('/api/platform/auth/logout', {}); location.reload(); }
    catch (err) { showToast(err.message); }
  };
  panel.oninput = () => { dirty = true; };
  panel.oncancel = e => { e.preventDefault(); dismissPanel(); };
  panel.onclick = e => { if (e.target === panel && e.clientX < panel.getBoundingClientRect().left) dismissPanel(); };
  $('#closePanel').onclick = dismissPanel;
  $('#statsBtn').onclick = () => {
    openPanel(L('全站数据', 'Overview'), L('家庭概览', 'Families'));
    const copy = $('#kpiStrip').cloneNode(true);
    copy.removeAttribute('id');
    $('#dynamic').append(copy);
    const shortcut = $('button.metric', copy);
    if (shortcut) shortcut.onclick = () => $('#kpiStrip button').click();
  };
  $('#refreshBtn').onclick = () => reload(loadFamilies);
  $('#filters').onsubmit = e => {
    e.preventDefault();
    state.page = 0;
    loadFamilies().catch(err => showToast(err.message));
  };
  $('#famStatusFilter').onchange = () => $('#filters').requestSubmit();
  $('#famSearch').oninput = e => { if (!e.target.value) $('#filters').requestSubmit(); };
  $('#prev').onclick = () => { state.page--; renderFamilies(); };
  $('#next').onclick = () => { state.page++; renderFamilies(); };
  $('#familiesBody').onclick = e => {
    const tr = e.target.closest('[data-family]');
    if (tr) toggleFamily(tr);
  };
  bindCourses();
  $('#fbFilter').onchange = () => loadFeedback().catch(err => showToast(err.message));
  for (const b of document.querySelectorAll('[data-mail]')) b.onclick = () => {
    activate(b);
    const inbox = b.dataset.mail === 'inbox';
    toggle('#fbList',inbox);
    toggle('#fbFilter',inbox);
    toggle('#outbox',!inbox);
  };
  for (const b of document.querySelectorAll('[data-config]')) b.onclick = () => {
    activate(b);
    const logs = b.dataset.config === 'logs';
    toggle('#configList',!logs);
    toggle('#opsLogsList',logs);
    if (logs) loadLogs();
  };
  $('#platRegenTokBtn').onclick = () => changeToken(false);
  $('#platClearTokBtn').onclick = () => changeToken(true);

  window.addEventListener('mma:langchange', () => {
    if (!state.admin) {
      renderAuthTitle();
      return;
    }
    renderAdminSub();
    if (state.lastOverview) renderOverview(state.lastOverview);
    // Clear cached detail rows so re-expanded families render in the new language
    for (const det of document.querySelectorAll('#familiesBody tr.family-detail td')) {
      det.replaceChildren();
    }
    renderFamilies();
    if (state.stages.length || state.islands.length || state.items.length) {
      renderCourseCounts();
      renderCourses();
    }
    if (state.activeTab === 'feedback') loadFeedback().catch(() => {});
    if (state.activeTab === 'settings') loadSettings().catch(() => {});
  });
}

bindEvents();
boot();
