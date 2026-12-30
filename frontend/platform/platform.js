/* platform.js — 平台管理后台逻辑（仅 fe_platform_sid 可访问） */
const $ = (s, r = document) => r.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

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
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

const state = {
  stages: [],
  islands: [],
  items: [],
  ageStages: [],
  stageFilter: '',
  itemModuleFilter: '',
  cmsEditorTab: 'stage',
  families: [],
  expandedFamilies: new Set(),
  familyLearnersCache: new Map(),
};

const STAGE_LABEL_MAP = {
  sprout_1_3: 'S1 萌芽感官',
  preschool_3_6: 'S2 启蒙乐园',
  primary_low_6_8: 'S3 筑基冒险',
  primary_high_9_12: 'S4 进阶探险',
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
  if (!arr.length) return '未分配';
  const codeMap = Object.fromEntries(state.stages.map((s) => [s.id, s.code]));
  return arr.map((s) => codeMap[s] || s).join('/');
}

function switchCmsEditor(tab) {
  state.cmsEditorTab = tab;
  document.querySelectorAll('[data-cms-ed]').forEach((b) => {
    const active = b.dataset.cmsEd === tab;
    b.classList.toggle('primary', active);
    b.classList.toggle('ghost', !active);
  });
  $('#stageForm')?.classList.toggle('hidden', tab !== 'stage');
  $('#islandForm')?.classList.toggle('hidden', tab !== 'theme');
  $('#cmsContentPane')?.classList.toggle('hidden', tab !== 'content');
}

function renderStageCheckboxes() {
  const islBox = $('#islStagesBox');
  const ndBox = $('#ndStagesBox');
  const mk = (attr) => state.stages.map((s) => `<label class="inline-check"><input type="checkbox" ${attr}="${esc(s.id)}"> ${esc(s.code)}</label>`).join('');
  if (islBox) islBox.innerHTML = mk('data-isl-stage');
  if (ndBox) ndBox.innerHTML = mk('data-nd-stage');
}

function fillStageForm(st) {
  $('#stId').value = st ? st.id : '';
  $('#stCode').value = st ? st.code : '';
  $('#stName').value = st ? st.name : '';
  $('#stAgeLabel').value = st ? (st.age_label || '') : '';
  $('#stUiMode').value = st ? (st.ui_mode || 'islands') : 'islands';
  $('#stWorkMin').value = st ? (st.default_work_min || 20) : 20;
  $('#stBreakMin').value = st ? (st.default_break_min || 5) : 5;
  $('#stIcon').value = st ? (st.icon || '🧭') : '🧭';
  $('#stColor').value = st ? (st.color || '#0ea5e9') : '#0ea5e9';
  $('#stSort').value = st ? (st.sort_order ?? 60) : (state.stages.length + 1) * 10;
  $('#stSummary').value = st ? (st.summary || '') : '';
  $('#stEnabled').checked = st ? Boolean(st.enabled) : true;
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

function switchTab(tab) {
  document.querySelectorAll('.tab-btn[data-tab]').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('hidden', p.id !== `tab-${tab}`));
  if (tab === 'families') loadFamilies();
  if (tab === 'cms') loadCms();
  if (tab === 'feedback') loadFeedbackAndOutbox();
  if (tab === 'settings') loadSettingsAndLogs();
}

async function loadOverview() {
  const ov = await api('/api/platform/overview');
  const c = ov.counts;
  $('#kpiStrip').innerHTML = `
    <div class="kpi-card"><small>总家庭 / 启用</small><b>${c.families} / ${c.active_families}</b></div>
    <div class="kpi-card"><small>活跃孩子角色</small><b>${c.learners}</b></div>
    <div class="kpi-card"><small>累计练习</small><b>${c.attempts}</b></div>
    <div class="kpi-card"><small>岛屿 / 关卡 / 条目</small><b>${c.islands}/${c.nodes}/${c.custom_items}</b></div>
    <div class="kpi-card"><small>待回复留言</small><b>${c.open_feedback}</b></div>
    <div class="kpi-card"><small>邮件(发/跳/败)</small><b>${c.outbox_sent}/${c.outbox_skipped}/${c.outbox_failed}</b></div>
  `;
  const fbBadge = $('#fbBadge');
  fbBadge.textContent = String(c.open_feedback || 0);
  fbBadge.classList.toggle('hidden', !c.open_feedback);
}

function renderFamilyDetailHtml(fam, learners) {
  const meta = `
    <div class="fam-meta-bar">
      <span>家长称呼：<b>${esc(fam?.guardian_name || '爸爸妈妈')}</b></span>
      <span>注册时间：<b>${esc(fmtTime(fam?.created_at))}</b></span>
      <span>最近登录：<b>${esc(fmtTime(fam?.last_login_at))}</b></span>
      <span>过程事件总数：<b>${Number(fam?.events_count ?? 0)}</b></span>
    </div>`;
  if (!learners.length) {
    return `<div class="fam-detail-panel">${meta}<div class="fam-empty-note">该家庭暂无孩子或角色档案。</div></div>`;
  }
  const rowsHtml = learners.map((lr, i) => {
    const roleLabel = lr.role === 'guardian' ? '监护人（测试）' : '孩子';
    const stageLabel = lr.role === 'guardian' ? '—' : (STAGE_LABEL_MAP[lr.age_stage] || lr.age_stage || '—');
    const styleLabel = STYLE_LABEL_MAP[lr.visual_style] || lr.visual_style || '—';
    const compLabel = COMPANION_LABEL_MAP[lr.companion] || lr.companion || '—';
    const accText = lr.accuracy_rate === null || lr.accuracy_rate === undefined ? '—' : `${lr.accuracy_rate}%`;
    const indText = lr.independence_rate === null || lr.independence_rate === undefined ? '—' : `${lr.independence_rate}%`;
    const gradeText = lr.grade ? ` · ${esc(lr.grade)}` : '';
    const archTag = lr.archived ? ' <span class="arch-tag">已归档</span>' : '';
    return `
      <tr class="${lr.archived ? 'is-archived' : ''}">
        <td>${i + 1}</td>
        <td><strong>${esc(lr.name)}</strong>${archTag}<div class="sub-muted">${esc(roleLabel)}${gradeText}</div></td>
        <td>${esc(stageLabel)}</td>
        <td><div>${esc(styleLabel)}</div><div class="sub-muted">${esc(compLabel)}</div></td>
        <td><b>${Number(lr.attempts_count ?? 0)}</b><div class="sub-muted">对 ${Number(lr.correct_count ?? 0)}</div></td>
        <td>${esc(accText)}</td>
        <td>${esc(indText)}</td>
        <td>${Number(lr.recent_7d_attempts ?? 0)} / ${Number(lr.active_days ?? 0)}天</td>
        <td>${Number(lr.events_count ?? 0)}</td>
        <td>${esc(fmtTime(lr.last_active_at))}</td>
      </tr>`;
  }).join('');

  return `
    <div class="fam-detail-panel">
      ${meta}
      <div class="sub-table-wrap">
        <table class="child-sub-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>孩子 / 角色</th>
              <th>成长阶段</th>
              <th>画风与伙伴</th>
              <th>累计练习</th>
              <th>正确率</th>
              <th>独立率</th>
              <th>近7天 / 活跃天</th>
              <th>过程事件</th>
              <th>最近活跃</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </div>`;
}

async function toggleFamilyDetail(fid, forceOpen = false) {
  const detailRow = document.querySelector(`[data-detail-for="${CSS.escape(fid)}"]`);
  const detailCell = detailRow?.querySelector('td');
  const mainRow = document.querySelector(`[data-fam-row="${CSS.escape(fid)}"]`);
  const expandBtn = document.querySelector(`[data-expand-fam="${CSS.escape(fid)}"]`);
  const actionBtn = document.querySelector(`[data-expand-label="${CSS.escape(fid)}"]`);
  if (!detailRow || !detailCell) return;

  const willOpen = forceOpen ? true : !state.expandedFamilies.has(fid);
  if (!willOpen) {
    state.expandedFamilies.delete(fid);
    detailRow.classList.add('hidden');
    mainRow?.classList.remove('is-expanded');
    if (expandBtn) {
      expandBtn.textContent = '▸';
      expandBtn.setAttribute('aria-expanded', 'false');
    }
    if (actionBtn) actionBtn.textContent = '展开';
    return;
  }

  state.expandedFamilies.add(fid);
  detailRow.classList.remove('hidden');
  mainRow?.classList.add('is-expanded');
  if (expandBtn) {
    expandBtn.textContent = '▾';
    expandBtn.setAttribute('aria-expanded', 'true');
  }
  if (actionBtn) actionBtn.textContent = '收起';

  const fam = state.families.find((x) => x.id === fid);
  if (state.familyLearnersCache.has(fid)) {
    detailCell.innerHTML = renderFamilyDetailHtml(fam, state.familyLearnersCache.get(fid));
    return;
  }
  detailCell.innerHTML = '<div class="fam-detail-panel"><div class="fam-empty-note">正在加载孩子与学习统计…</div></div>';
  try {
    const res = await api(`/api/platform/families/learners?family_id=${encodeURIComponent(fid)}`);
    const learners = res.learners || [];
    state.familyLearnersCache.set(fid, learners);
    if (state.expandedFamilies.has(fid)) {
      detailCell.innerHTML = renderFamilyDetailHtml(fam, learners);
    }
  } catch (err) {
    detailCell.innerHTML = `<div class="fam-detail-panel"><div class="fam-empty-note" style="color:var(--danger);">加载失败：${esc(err.message)}</div></div>`;
  }
}

async function loadFamilies() {
  const q = encodeURIComponent($('#famSearch').value.trim());
  const st = encodeURIComponent($('#famStatusFilter').value);
  const res = await api(`/api/platform/families?search=${q}&status=${st}`);
  const rows = res.families || [];
  state.families = rows;
  state.familyLearnersCache.clear();
  $('#familiesBody').innerHTML = rows.length
    ? rows.map((f, idx) => {
        const fid = String(f.id);
        const isOpen = state.expandedFamilies.has(fid);
        return `
        <tr class="fam-row ${isOpen ? 'is-expanded' : ''}" data-fam-row="${esc(fid)}">
          <td style="white-space:nowrap;">
            <button class="expand-btn" data-expand-fam="${esc(fid)}" type="button" aria-expanded="${isOpen ? 'true' : 'false'}" aria-label="展开家庭孩子统计">${isOpen ? '▾' : '▸'}</button>
            <span>${idx + 1}</span>
          </td>
          <td><b>${esc(f.name)}</b><div class="sub-muted">${esc(f.guardian_name || '爸爸妈妈')}</div></td>
          <td><code style="font-size:11.5px;">${esc(fid)}</code></td>
          <td style="word-break:break-all;">${esc(f.email || '—')}</td>
          <td style="white-space:nowrap;">${esc(f.phone || '—')}</td>
          <td>${f.is_claimed ? '已认领' : '未认领'}</td>
          <td>${f.learners_count} / ${f.attempts_count} / ${f.feedback_count}</td>
          <td><span class="status-pill ${esc(f.status)}">${f.status === 'active' ? '启用' : '停用'}</span></td>
          <td style="white-space:nowrap;">
            <div class="row-actions">
              <button class="btn sm ghost" data-expand-label="${esc(fid)}" type="button">${isOpen ? '收起' : '展开'}</button>
              <button class="btn sm ${f.status === 'active' ? 'ghost' : 'primary'}" data-toggle-fam="${esc(fid)}" data-next-st="${f.status === 'active' ? 'disabled' : 'active'}" type="button">
                ${f.status === 'active' ? '停用' : '启用'}
              </button>
            </div>
          </td>
        </tr>
        <tr class="fam-detail-row ${isOpen ? '' : 'hidden'}" data-detail-for="${esc(fid)}">
          <td colspan="9"></td>
        </tr>`;
      }).join('')
    : '<tr><td colspan="9" style="text-align:center;color:var(--muted);">暂无匹配的家庭</td></tr>';

  document.querySelectorAll('[data-fam-row]').forEach((tr) => {
    tr.onclick = (e) => {
      if (e.target.closest('button, a, code, input, select')) return;
      toggleFamilyDetail(tr.dataset.famRow);
    };
  });
  document.querySelectorAll('[data-expand-fam]').forEach((btn) => {
    btn.onclick = () => toggleFamilyDetail(btn.dataset.expandFam);
  });
  document.querySelectorAll('[data-expand-label]').forEach((btn) => {
    btn.onclick = () => toggleFamilyDetail(btn.dataset.expandLabel);
  });
  document.querySelectorAll('[data-toggle-fam]').forEach((btn) => {
    btn.onclick = async () => {
      const fid = btn.dataset.toggleFam;
      const next = btn.dataset.nextSt;
      if (next === 'disabled' && !confirm(`停用后家庭「${fid}」的登录会话将被立即注销，确定继续吗？`)) return;
      try {
        await api('/api/platform/families/status', { family_id: fid, status: next });
        showToast(next === 'disabled' ? '已停用并注销该家庭会话' : '已重新启用该家庭');
        await loadFamilies();
        await loadOverview();
      } catch (err) { showToast(err.message); }
    };
  });

  for (const f of rows) {
    if (state.expandedFamilies.has(String(f.id))) {
      toggleFamilyDetail(String(f.id), true);
    }
  }
}

async function loadCms() {
  const res = await api('/api/platform/cms');
  state.stages = res.stages || res.age_stages || [];
  state.ageStages = state.stages;
  state.islands = res.islands || [];
  state.items = res.items || [];
  if (state.stageFilter && !state.stages.some((s) => s.id === state.stageFilter)) {
    state.stageFilter = '';
  }
  renderStageCheckboxes();
  renderCmsView();
}

function renderCmsView() {
  const bar = $('#cmsStageBar');
  if (bar) {
    const countFor = (sid) => state.islands.filter((i) => Array.isArray(i.age_stages) && i.age_stages.includes(sid)).length;
    bar.innerHTML = [
      `<button class="btn sm ${state.stageFilter === '' ? 'primary' : 'ghost'}" data-filter-stage="" type="button">全部阶段 (${state.islands.length})</button>`,
      ...state.stages.map((s) => `
        <button class="btn sm ${state.stageFilter === s.id ? 'primary' : 'ghost'}" data-filter-stage="${esc(s.id)}" type="button" style="${s.enabled ? '' : 'opacity:.55;'}">
          ${esc(s.icon || '')} ${esc(s.code)} ${esc(s.name)} (${countFor(s.id)})
        </button>`),
    ].join('');
    bar.querySelectorAll('[data-filter-stage]').forEach((btn) => {
      btn.onclick = () => {
        state.stageFilter = btn.dataset.filterStage || '';
        const stObj = state.stages.find((s) => s.id === state.stageFilter);
        if (stObj) fillStageForm(stObj);
        renderCmsView();
      };
    });
  }

  const filterStage = state.stageFilter;
  const activeStageObj = state.stages.find((s) => s.id === filterStage);
  if ($('#cmsFilterLabel')) {
    $('#cmsFilterLabel').textContent = activeStageObj ? `（${activeStageObj.code} ${activeStageObj.name} · ${activeStageObj.age_label || ''}）` : '（全部阶段）';
  }

  const visibleIslands = filterStage
    ? state.islands.filter((isl) => Array.isArray(isl.age_stages) && isl.age_stages.includes(filterStage))
    : state.islands;

  $('#cmsIslandsList').innerHTML = visibleIslands.length ? visibleIslands.map((isl) => {
    const visNodes = filterStage
      ? (isl.nodes || []).filter((nd) => Array.isArray(nd.age_stages) && nd.age_stages.includes(filterStage))
      : (isl.nodes || []);
    return `
    <div class="cms-island-card">
      <div class="cms-island-head">
        <div class="isl-title-row">
          ${islandSvg(isl.id, isl.icon)}
          <strong>${esc(isl.title)}</strong>
          <small style="color:var(--muted);">(${esc(isl.id)} · ${isl.enabled ? '启用' : '停用'} · ${esc(fmtStageBadges(isl.age_stages))})</small>
        </div>
        <button class="btn sm ghost" data-edit-isl="${esc(isl.id)}" type="button">编辑主题</button>
      </div>
      <div class="node-chips">
        ${visNodes.map((nd) => `<button class="node-chip" data-edit-nd="${esc(nd.id)}" data-nd-isl="${esc(isl.id)}" type="button">${esc(nd.icon)} ${esc(nd.title)} <small style="opacity:.65;">[${esc(fmtStageBadges(nd.age_stages))}]</small></button>`).join('')}
      </div>
    </div>`;
  }).join('') : '<div style="color:var(--muted);font-size:13px;padding:12px 0;">该阶段暂未配置主题，可在右侧「主题维护」新建或勾选归属阶段。</div>';

  const filteredItems = state.itemModuleFilter
    ? state.items.filter((it) => it.module === state.itemModuleFilter)
    : state.items;
  $('#itemsCount').textContent = state.itemModuleFilter ? `${filteredItems.length}/${state.items.length}` : String(state.items.length);
  $('#cmsItemsList').innerHTML = filteredItems.map((it) => `<button class="node-chip" data-edit-it="${esc(it.item_key)}" type="button">${esc(it.module)}: ${esc(it.title)}</button>`).join('');

  document.querySelectorAll('[data-edit-isl]').forEach((b) => {
    b.onclick = () => {
      const isl = state.islands.find((x) => x.id === b.dataset.editIsl);
      if (!isl) return;
      switchCmsEditor('theme');
      $('#islId').value = isl.id;
      $('#islTitle').value = isl.title;
      $('#islIcon').value = isl.icon;
      $('#islColor').value = isl.color;
      $('#islSort').value = isl.sort_order;
      $('#islEnabled').checked = isl.enabled;
      setStageChecks('data-isl-stage', isl.age_stages || []);
    };
  });
  document.querySelectorAll('[data-edit-nd]').forEach((b) => {
    b.onclick = () => {
      const isl = state.islands.find((x) => x.id === b.dataset.ndIsl);
      const nd = isl?.nodes.find((x) => x.id === b.dataset.editNd);
      if (!nd) return;
      switchCmsEditor('content');
      $('#ndId').value = nd.id;
      $('#ndIsland').value = nd.island_id;
      $('#ndTitle').value = nd.title;
      $('#ndModule').value = nd.module;
      $('#ndKeys').value = (nd.item_keys || []).join(',');
      setStageChecks('data-nd-stage', nd.age_stages || []);
    };
  });
  document.querySelectorAll('[data-edit-it]').forEach((b) => {
    b.onclick = () => {
      const it = state.items.find((x) => x.item_key === b.dataset.editIt);
      if (!it) return;
      switchCmsEditor('content');
      $('#itKey').value = it.item_key;
      $('#itModule').value = it.module;
      $('#itTitle').value = it.title;
      $('#itPayload').value = JSON.stringify(it.payload || {}, null, 2);
    };
  });
  switchCmsEditor(state.cmsEditorTab || 'stage');
}

async function loadFeedbackAndOutbox() {
  const st = encodeURIComponent($('#fbFilter').value);
  const [fbRes, obRes] = await Promise.all([
    api(`/api/platform/feedback?status=${st}`),
    api('/api/platform/outbox?limit=60'),
  ]);
  const threads = fbRes.threads || [];
  $('#fbList').innerHTML = threads.length
    ? threads.map((t) => `
        <div class="cms-island-card">
          <div class="cms-island-head" style="margin-bottom:8px;">
            <div>
              <strong>[${esc(t.category)}] ${esc(t.title)}</strong>
              <small style="color:var(--muted);margin-left:6px;">来自：${esc(t.family_name || t.family_id)} ${t.family_email ? `(${esc(t.family_email)})` : ''}</small>
            </div>
            <div class="row-actions">
              <span class="status-pill ${esc(t.status)}">${esc(t.status)}</span>
              <button class="btn sm ghost" data-fb-resolve="${t.id}" type="button">标为已解决</button>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:5px;margin-bottom:8px;">
            ${(t.messages || []).map((m) => `<div style="font-size:13px;padding:6px 10px;border-radius:8px;background:${m.sender_role === 'platform' ? '#eef2ff' : '#f8fafc'};"><b>${esc(m.sender_name)}:</b> ${esc(m.content)}</div>`).join('')}
          </div>
          <div class="row-actions">
            <input data-reply-input="${t.id}" type="text" placeholder="输入平台回复（有邮箱将自动入队邮件发件箱）" style="flex:1;padding:7px 10px;border:1px solid var(--border);border-radius:8px;">
            <button class="btn sm primary" data-reply-btn="${t.id}" type="button">回复</button>
          </div>
        </div>`).join('')
    : '<div style="color:var(--muted);font-size:13px;">暂无留言。</div>';

  document.querySelectorAll('[data-reply-btn]').forEach((btn) => {
    btn.onclick = async () => {
      const tid = Number(btn.dataset.replyBtn);
      const inp = document.querySelector(`[data-reply-input="${tid}"]`);
      const text = inp.value.trim();
      if (!text) return;
      try {
        await api('/api/platform/feedback/reply', { thread_id: tid, content: text });
        showToast('回复已发送，邮件通知已写入发件箱');
        await loadFeedbackAndOutbox();
        await loadOverview();
      } catch (err) { showToast(err.message); }
    };
  });
  document.querySelectorAll('[data-fb-resolve]').forEach((btn) => {
    btn.onclick = async () => {
      await api('/api/platform/feedback/status', { thread_id: Number(btn.dataset.fbResolve), status: 'resolved' });
      await loadFeedbackAndOutbox();
      await loadOverview();
    };
  });

  const outbox = obRes.outbox || [];
  $('#outboxBody').innerHTML = outbox.length
    ? outbox.map((o, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>${esc(o.family_name || o.family_id)}</td>
          <td>${esc(o.to_email)}</td>
          <td>${esc(o.subject)}</td>
          <td><span class="status-pill ${esc(o.status)}">${esc(o.status)}</span></td>
          <td>${esc(o.error_message || '—')}</td>
          <td>${esc((o.created_at || '').slice(0, 16))}</td>
        </tr>`).join('')
    : '<tr><td colspan="7" style="text-align:center;color:var(--muted);">暂无邮件通知记录</td></tr>';
}

async function loadSettingsAndLogs() {
  const [setRes, agRes, logRes] = await Promise.all([
    api('/api/platform/settings'),
    api('/api/platform/agent-api'),
    api('/api/platform/ops-logs?limit=50'),
  ]);
  const s = setRes.settings || {};
  const rg = s.registration || {};
  const sp = s.site_profile || {};
  const dn = s.donation || {};
  const sm = s.smtp || {};
  $('#regEnabled').checked = rg.enabled !== false;
  $('#regNotice').value = rg.notice || '';
  $('#spTitle').value = sp.site_title || '';
  $('#spTagline').value = sp.tagline || '';
  $('#spOsNote').value = sp.open_source_note || '';
  $('#spRepo').value = sp.repo_url || '';
  $('#dnEnabled').checked = dn.enabled !== false;
  $('#dnHeadline').value = dn.headline || '';
  $('#dnUrl').value = dn.donate_url || '';
  $('#smtpEnabled').checked = Boolean(sm.enabled);
  $('#smtpHost').value = sm.host || '';
  $('#smtpPort').value = sm.port || 587;
  $('#smtpTls').checked = sm.use_tls !== false;
  $('#smtpUser').value = sm.username || '';
  $('#smtpPw').value = '';
  $('#smtpPw').placeholder = sm.has_password ? '已保存密码（留空保持不变）' : '输入 SMTP 密码/授权码';
  $('#smtpFromEmail').value = sm.from_email || '';
  $('#smtpFromName').value = sm.from_name || '慢慢学院';

  const cfg = agRes.config || {};
  $('#platTokenPreview').textContent = cfg.has_token ? cfg.token_preview : '未生成';
  $('#platAgentGuide').textContent = agRes.guide?.prompt || '';

  const logs = logRes.logs || [];
  $('#opsLogsList').innerHTML = logs.length
    ? logs.map((l) => `<div style="border-bottom:1px dashed var(--border);padding:3px 0;"><b>[${esc(l.scope || 'family')}] ${esc(l.action)}</b> · ${esc(l.actor)} → ${esc(l.target_type)}:${esc(l.target_id)} <span style="color:var(--muted);">${esc((l.created_at || '').slice(5, 16))}</span></div>`).join('')
    : '<div style="color:var(--muted);">暂无日志。</div>';
}

async function enterApp(admin) {
  $('#authScreen').classList.add('hidden');
  $('#appShell').classList.remove('hidden');
  $('#adminSub').textContent = `管理员：${admin.display_name || admin.username} · 脱敏聚合视图`;
  await loadOverview();
  await loadFamilies();
}

async function boot() {
  try {
    const me = await api('/api/platform/auth/me');
    if (me.authenticated) {
      await enterApp(me.admin);
      return;
    }
    $('#authScreen').classList.remove('hidden');
    $('#appShell').classList.add('hidden');
    if (me.needs_setup) {
      $('#authTitle').textContent = '初始化首个平台管理员';
      $('#setupForm').classList.remove('hidden');
      $('#loginForm').classList.add('hidden');
    } else {
      $('#authTitle').textContent = '平台管理员登录';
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
      showToast('平台管理员已初始化');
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
    await api('/api/platform/auth/logout', {});
    location.reload();
  };
  $('#famFilterBtn').onclick = loadFamilies;
  $('#fbFilter').onchange = loadFeedbackAndOutbox;
  if ($('#cmsItemFilter')) {
    $('#cmsItemFilter').onchange = () => {
      state.itemModuleFilter = $('#cmsItemFilter').value || '';
      renderCmsView();
    };
  }

  document.querySelectorAll('[data-cms-ed]').forEach((btn) => {
    btn.onclick = () => switchCmsEditor(btn.dataset.cmsEd);
  });
  if ($('#newStageBtn')) {
    $('#newStageBtn').onclick = () => {
      fillStageForm(null);
      switchCmsEditor('stage');
    };
  }
  if ($('#stageForm')) {
    $('#stageForm').onsubmit = async (e) => {
      e.preventDefault();
      try {
        const res = await api('/api/platform/cms/stage', {
          id: $('#stId').value.trim(),
          code: $('#stCode').value.trim(),
          name: $('#stName').value.trim(),
          age_label: $('#stAgeLabel').value.trim(),
          ui_mode: $('#stUiMode').value,
          default_work_min: Number($('#stWorkMin').value || 20),
          default_break_min: Number($('#stBreakMin').value || 5),
          icon: $('#stIcon').value.trim(),
          color: $('#stColor').value.trim(),
          sort_order: Number($('#stSort').value || 60),
          summary: $('#stSummary').value.trim(),
          enabled: $('#stEnabled').checked,
        });
        showToast(`阶段「${res.stage.code} ${res.stage.name}」已保存`);
        await loadCms();
        await loadOverview();
      } catch (err) { showToast(err.message); }
    };
  }
  if ($('#stDelBtn')) {
    $('#stDelBtn').onclick = async () => {
      const id = $('#stId').value.trim();
      if (!id || !confirm(`确定删除阶段「${id}」吗？`)) return;
      try {
        await api('/api/platform/cms/stage/delete', { id });
        fillStageForm(null);
        showToast('阶段已删除');
        await loadCms();
        await loadOverview();
      } catch (err) { showToast(err.message); }
    };
  }

  $('#islandForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/platform/cms/island', {
        id: $('#islId').value.trim(),
        title: $('#islTitle').value.trim(),
        icon: $('#islIcon').value.trim(),
        color: $('#islColor').value.trim(),
        sort_order: Number($('#islSort').value || 60),
        enabled: $('#islEnabled').checked,
        age_stages: readStageChecks('data-isl-stage'),
      });
      showToast('岛屿已保存');
      await loadCms();
      await loadOverview();
    } catch (err) { showToast(err.message); }
  };
  $('#islDelBtn').onclick = async () => {
    const id = $('#islId').value.trim();
    if (!id || !confirm(`确定删除岛屿「${id}」及其关卡吗？`)) return;
    await api('/api/platform/cms/island/delete', { id });
    showToast('岛屿已删除');
    await loadCms();
    await loadOverview();
  };
  $('#nodeForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/platform/cms/node', {
        id: $('#ndId').value.trim(),
        island_id: $('#ndIsland').value.trim(),
        title: $('#ndTitle').value.trim(),
        module: $('#ndModule').value.trim(),
        item_keys: $('#ndKeys').value.split(',').map((s) => s.trim()).filter(Boolean),
        age_stages: readStageChecks('data-nd-stage'),
      });
      showToast('关卡已保存');
      await loadCms();
    } catch (err) { showToast(err.message); }
  };
  $('#ndDelBtn').onclick = async () => {
    const id = $('#ndId').value.trim();
    if (!id || !confirm(`确定删除关卡「${id}」吗？`)) return;
    await api('/api/platform/cms/node/delete', { id });
    showToast('关卡已删除');
    await loadCms();
  };
  $('#itemForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/platform/cms/item', {
        item_key: $('#itKey').value.trim(),
        module: $('#itModule').value.trim(),
        title: $('#itTitle').value.trim(),
        payload: JSON.parse($('#itPayload').value || '{}'),
      });
      showToast('条目已保存');
      await loadCms();
    } catch (err) { showToast(err.message); }
  };
  $('#itDelBtn').onclick = async () => {
    const key = $('#itKey').value.trim();
    if (!key || !confirm(`确定删除条目「${key}」吗？`)) return;
    await api('/api/platform/cms/item/delete', { item_key: key });
    showToast('条目已删除');
    await loadCms();
  };
  $('#exportPackBtn').onclick = async () => {
    const pack = await api('/api/platform/cms/export');
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'curriculum-pack.json';
    a.click();
  };
  $('#importPackBtn').onclick = async () => {
    const raw = prompt('粘贴 curriculum_pack JSON 内容：');
    if (!raw) return;
    try {
      await api('/api/platform/cms/import', JSON.parse(raw));
      showToast('课程包导入成功');
      await loadCms();
      await loadOverview();
    } catch (err) { showToast(`导入失败：${err.message}`); }
  };

  $('#settingsForm').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api('/api/platform/settings', {
        registration: { enabled: $('#regEnabled').checked, notice: $('#regNotice').value.trim() },
        site_profile: {
          site_title: $('#spTitle').value.trim(),
          tagline: $('#spTagline').value.trim(),
          open_source_note: $('#spOsNote').value.trim(),
          repo_url: $('#spRepo').value.trim(),
        },
        donation: {
          enabled: $('#dnEnabled').checked,
          headline: $('#dnHeadline').value.trim(),
          donate_url: $('#dnUrl').value.trim(),
        },
        smtp: {
          enabled: $('#smtpEnabled').checked,
          host: $('#smtpHost').value.trim(),
          port: Number($('#smtpPort').value || 587),
          use_tls: $('#smtpTls').checked,
          username: $('#smtpUser').value.trim(),
          password: $('#smtpPw').value || undefined,
          from_email: $('#smtpFromEmail').value.trim(),
          from_name: $('#smtpFromName').value.trim(),
        },
      });
      showToast('系统设置已保存');
      await loadSettingsAndLogs();
    } catch (err) { showToast(`保存失败：${err.message}`); }
  };

  $('#platRegenTokBtn').onclick = async () => {
    try {
      const res = await api('/api/platform/agent-api', { regenerate_token: true });
      if (res.config.new_token) {
        $('#platNewTokenVal').textContent = res.config.new_token;
        $('#platNewTokenBox').classList.remove('hidden');
      }
      $('#platTokenPreview').textContent = res.config.token_preview || '已生成';
      $('#platAgentGuide').textContent = res.guide?.prompt || '';
      showToast('已生成平台 Token（仅本次显示明文）');
    } catch (err) { showToast(err.message); }
  };
  $('#platClearTokBtn').onclick = async () => {
    if (!confirm('清空后旧平台 Token 立即失效，确定吗？')) return;
    await api('/api/platform/agent-api', { clear_token: true });
    $('#platNewTokenBox').classList.add('hidden');
    $('#platTokenPreview').textContent = '未生成';
    showToast('平台 Token 已清空');
  };
}

bindEvents();
boot();
