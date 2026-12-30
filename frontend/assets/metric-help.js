/* Shared bilingual metric definition help button & popover across /family, /platform, and /play */
(() => {
  'use strict';

  const DEFS = {
    attempts_7d: {
      zh: {
        title: '近 7 天练习',
        meaning: '含今天在内的最近 7 个自然日提交的练习总条数（包含答对与答错尝试）。',
        formula: '按北京时间自然日统计近 7 天 attempts 记录条数；家庭后台、平台后台与学习主页口径一致。',
      },
      en: {
        title: '7-Day Practice',
        meaning: 'Total practice attempts submitted in the last 7 calendar days (including today, both right and wrong).',
        formula: 'Counts attempts rows over the last 7 Asia/Shanghai calendar days. Consistent across Family, Platform, and Play.',
      },
    },
    attempts_period: {
      zh: {
        title: '周期练习次数',
        meaning: '所选统计周期（近 7 / 14 / 30 个自然日）内提交的全部练习总条数。',
        formula: '汇总周期内所有练习记录（含答对与答错）；副指标「正确率 = 周期答对条数 ÷ 周期总条数」，右上徽标对比上一等长周期。',
      },
      en: {
        title: 'Period Attempts',
        meaning: 'Total practice attempts submitted during the selected window (7 / 14 / 30 calendar days).',
        formula: 'Counts all attempts (right and wrong). Accuracy = correct ÷ total. Badge compares against the previous equal-length period.',
      },
    },
    attempts_total: {
      zh: {
        title: '累计练习',
        meaning: '历史累计提交的全部练习记录总条数。',
        formula: '统计所有历史练习尝试条数（含答对与答错，不受每日获星上限影响）。',
      },
      en: {
        title: 'Total Practice',
        meaning: 'All-time practice attempts recorded.',
        formula: 'Counts every historical attempt (right and wrong), unaffected by daily star caps.',
      },
    },
    minutes_7d: {
      zh: {
        title: '预估陪学',
        meaning: '近 7 个自然日内孩子实际投入练习的估算活跃时长（单位：分钟），与护眼挂钟计时相互独立。',
        formula: '按提交时间戳排序，相邻 ≤ 90 秒累加真实间隔；同秒连点仅计 0.5 秒；首条或间隔 > 90 秒按新段起算（S1 计 5 秒，其余取单题耗时 4–45 秒，默认 12 秒），保留 1 位小数。',
        note: '防狂点与挂机虚高，不计页面发呆或超过 90 秒的线下讲解时间。',
      },
      en: {
        title: 'Est. Study Time',
        meaning: 'Estimated active learning minutes over the last 7 calendar days, independent of the eye-break wall-clock timer.',
        formula: 'Sorted by timestamp: gaps ≤ 90s add exact elapsed seconds; same-second taps add 0.5s; first or >90s gaps start a new segment (S1: 5s; others: 4–45s from response time, default 12s). Rounded to 1 decimal.',
        note: 'Prevents inflated counts from rapid tapping or idle tabs. Offline explanations over 90s are not counted.',
      },
    },
    minutes_period: {
      zh: {
        title: '陪学时长与节奏',
        meaning: '所选周期（近 7 / 14 / 30 天）估算的活跃练习总时长，及今日达标进度、活跃天数与连胜天数。',
        formula: '时长按相邻真实时间戳差值估算（≤ 90 秒计真实间隔、同秒连点计 0.5 秒、新段单题封顶 45 秒）；连胜天数从今天或昨天起往前数连续有练习的自然日（最多回溯 60 天）。',
        note: '按模块单独估算时因跨模块边界不同，各模块相加可能与总时长有轻微尾差。',
      },
      en: {
        title: 'Study Time & Rhythm',
        meaning: 'Estimated active minutes for the selected window (7 / 14 / 30 days), plus today’s goal progress, active days, and streak.',
        formula: 'Estimated from gaps between consecutive timestamps (≤90s real gap, same-second 0.5s, new segment capped at 45s). Streak counts consecutive active days backwards from today or yesterday (up to 60 days).',
        note: 'Per-module estimates may differ slightly when summed due to cross-module session boundaries.',
      },
    },
    independence_7d: {
      zh: {
        title: '独立完成率（近 7 天）',
        meaning: '近 7 个自然日内，孩子不靠系统内置提示、一次答对完成的练习占比。',
        formula: '独立 (independent) 记录数 ÷ 近 7 天总练习数 × 100%（保留 1 位小数）。写字零错且未回看描红、数学未点提示且答对、方向/自定义/小游戏零错完成记「独立」；点提示或试错记「提示 / 引导」。',
        note: '仅识别屏幕内交互，无法判断屏幕外家长口头提醒；S1 声音玩具箱无对错概念，默认记独立。',
      },
      en: {
        title: 'Independence Rate (7d)',
        meaning: 'Share of attempts in the last 7 calendar days completed without built-in hints or retries.',
        formula: 'independent attempts ÷ total 7d attempts × 100% (1 decimal). Hanzi with 0 mistakes and no trace replay, Math solved without hint, and Direction/Custom/Games solved with 0 mistakes count as independent.',
        note: 'Tracks on-screen interactions only; cannot detect verbal parent hints. S1 Toybox has no right/wrong so defaults to independent.',
      },
    },
    independence_period: {
      zh: {
        title: '独立完成率',
        meaning: '所选周期（近 7 / 14 / 30 天）内，孩子不靠系统内置提示、一次完成的练习占比。',
        formula: '独立记录数 ÷ 周期总练习数 × 100%（保留 1 位小数）；下方彩条按「独立 / 提示 / 引导」拆分次数，右上徽标为较上期的百分点变化（pp）。',
        note: '依据题内点提示与试错行为判定，不区分屏幕外家长陪伴；S1 声音玩具箱无对错，默认记独立。',
      },
      en: {
        title: 'Independence Rate',
        meaning: 'Share of attempts during the selected window completed without built-in hints or retries.',
        formula: 'independent ÷ total × 100% (1 decimal). The bar splits Independent / Hinted / Guided counts; the badge shows percentage-point (pp) change vs the previous period.',
        note: 'Reflects on-screen hints and retries only. S1 Toybox defaults to independent.',
      },
    },
    independence_total: {
      zh: {
        title: '独立完成率（累计）',
        meaning: '该角色历史全部练习中，未借助系统内置提示一次完成的占比。',
        formula: '累计独立 (independent) 条数 ÷ 累计总练习条数 × 100%（取整；无记录显示「—」）。',
        note: '仅识别屏幕内点提示与试错，不感知屏幕外口头辅导；S1 玩具箱默认记独立。',
      },
      en: {
        title: 'Independence (All-Time)',
        meaning: 'Share of all historical attempts completed without built-in hints.',
        formula: 'Total independent ÷ total attempts × 100% (rounded integer; “—” when empty).',
        note: 'Tracks on-screen interactions only. S1 Toybox defaults to independent.',
      },
    },
    accuracy_total: {
      zh: {
        title: '正确率（累计）',
        meaning: '该角色历史全部练习记录中答对的比例。',
        formula: '累计答对条数 ÷ 累计总练习条数 × 100%（取整；无记录显示「—」）。S1 声音玩具箱无对错概念，默认计对。',
      },
      en: {
        title: 'Accuracy (All-Time)',
        meaning: 'Share of all historical practice attempts answered correctly.',
        formula: 'Correct attempts ÷ total attempts × 100% (rounded integer; “—” when empty). S1 Toybox defaults to correct.',
      },
    },
    last_active: {
      zh: {
        title: '最近活跃',
        meaning: '孩子最近一次产生练习记录或互动事件的时间。',
        formula: '取练习记录与过程事件（如切主题、护眼等）两者中最新的时间戳。',
      },
      en: {
        title: 'Last Active',
        meaning: 'Most recent timestamp of any practice attempt or activity event.',
        formula: 'Latest timestamp between attempts and activity events (theme switches, eye breaks, etc.).',
      },
    },
    active_days_period: {
      zh: {
        title: '活跃天数',
        meaning: '所选周期（近 7 / 14 / 30 天）内至少有 1 条练习记录的自然天数。',
        formula: '按北京时间日期对周期内练习记录去重计数。',
      },
      en: {
        title: 'Active Days',
        meaning: 'Number of calendar days with at least one practice attempt in the selected period.',
        formula: 'Distinct Asia/Shanghai dates across attempts in the period.',
      },
    },
    explore_eye: {
      zh: {
        title: '探索与护眼',
        meaning: '周期内涉猎的学习模块数，以及薄弱卡点、彩蛋挑战和护眼休息完成次数。',
        formula: '模块数 = 周期内有记录的不同模块个数；卡点 = 出现过答错、非独立或重试的知识点（最多列 10 项）；护眼完成 = 完整走完护眼休息倒计时的次数。',
      },
      en: {
        title: 'Exploration & Eye Care',
        meaning: 'Distinct modules explored in the period, plus tricky items, bonus challenges, and completed eye breaks.',
        formula: 'Modules = unique modules practiced; Tricky = items with mistakes, hints, or retries (top 10 shown); Eye breaks = completed break timers.',
      },
    },
    challenge_7d: {
      zh: {
        title: '彩蛋挑战数',
        meaning: '近 7 个自然日内尝试的进阶彩蛋题次数。',
        formula: '统计近 7 天标记为彩蛋挑战的练习记录条数（拓展思考用，答错不扣星）。',
      },
      en: {
        title: 'Bonus Challenges',
        meaning: 'Number of bonus challenge items attempted in the last 7 calendar days.',
        formula: 'Counts attempts flagged as challenges over the last 7 days (never deducts stars).',
      },
    },
    level_stars: {
      zh: {
        title: '等级与星星',
        meaning: '孩子跨阶段永久累计的成长等级（Lv.1–Lv.20）与当前有效星星余额。',
        formula: '按日分阶段防刷结算（每日获星上限：S1=6、S2=15、S3+=30），答错仅扣当日同阶段星星，达上限后加星与扣星同时停止以保护历史积累；监护人不计等级显示「—」。',
      },
      en: {
        title: 'Level & Stars',
        meaning: 'Cross-stage cumulative level (Lv.1–Lv.20) and current star balance.',
        formula: 'Daily per-stage caps: S1=6, S2=15, S3+=30. Wrong taps only deduct today’s same-stage stars; hitting the cap freezes both gains and deductions. Guardians show “—”.',
      },
    },
    active_roles: {
      zh: {
        title: '在用角色',
        meaning: '当前未归档的全部档案人数。',
        formula: '统计未归档角色总数，包含孩子与监护人（展开家庭行可区分具体角色）。',
      },
      en: {
        title: 'Active Roles',
        meaning: 'Total number of non-archived profiles.',
        formula: 'Counts all active children and guardian profiles (expand a family row to inspect roles).',
      },
    },
    agent_api_status: {
      zh: {
        title: 'Agent API 状态',
        meaning: '家庭是否已开启外部 AI 助手接入能力。',
        formula: '开关开启且已生成令牌显示「已开启」；开关开启但未生成令牌显示「待生成令牌」；关闭开关显示「已关闭」；没有接入记录显示「未配置」。',
      },
      en: {
        title: 'Agent API Status',
        meaning: 'Whether external AI assistant API access is enabled for this family.',
        formula: 'Enabled with token = Enabled; enabled without token = Needs token; switched off = Disabled; no record = Not set.',
      },
    },
    llm_status: {
      zh: {
        title: 'LLM 配置状态',
        meaning: '家庭自定义大模型接口的填写完整度（不发起真实连通性测试）。',
        formula: '服务地址与模型名均已填写显示「已配置」；仅填一项显示「待补全」；均未填显示「未配置」。',
      },
      en: {
        title: 'LLM Config Status',
        meaning: 'Completeness of the family’s custom LLM settings (connectivity is not tested).',
        formula: 'Both Base URL and Model filled = Configured; one filled = Incomplete; neither filled = Not set.',
      },
    },
  };

  function getLang() {
    return window.MMA_I18N && window.MMA_I18N.isEn() ? 'en' : 'zh';
  }

  function getDef(key) {
    const entry = DEFS[key];
    if (!entry) return null;
    const lang = getLang();
    return entry[lang] || entry.zh;
  }

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  let popover = null;
  let activeBtn = null;
  let pinned = false;
  let hideTimer = null;

  function ensurePopover(container) {
    if (!popover) {
      popover = document.createElement('div');
      popover.className = 'metric-help-popover hidden';
      popover.setAttribute('role', 'dialog');
      popover.setAttribute('aria-modal', 'false');
    }
    const targetParent = container || document.body;
    if (popover.parentElement !== targetParent) {
      targetParent.appendChild(popover);
    }
    return popover;
  }

  function clearHideTimer() {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
  }

  function close(restoreFocus = false) {
    clearHideTimer();
    const prev = activeBtn;
    if (activeBtn) {
      activeBtn.setAttribute('aria-expanded', 'false');
      activeBtn = null;
    }
    pinned = false;
    if (popover) {
      popover.classList.add('hidden');
    }
    if (restoreFocus && prev && prev.isConnected) {
      prev.focus();
    }
  }

  function positionPopover(trigger) {
    if (!popover || !trigger || !trigger.isConnected) return false;
    const rect = trigger.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    if (rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) {
      return false;
    }
    const pad = 10;
    const gap = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const popRect = popover.getBoundingClientRect();
    const pw = popRect.width;
    const ph = popRect.height;

    let left = rect.left + rect.width / 2 - pw / 2;
    if (left + pw > vw - pad) left = vw - pw - pad;
    if (left < pad) left = pad;

    const spaceBelow = vh - rect.bottom - gap - pad;
    const spaceAbove = rect.top - gap - pad;
    let top;
    if (ph <= spaceBelow || spaceBelow >= spaceAbove) {
      top = rect.bottom + gap;
    } else {
      top = rect.top - ph - gap;
    }
    if (top + ph > vh - pad) top = vh - ph - pad;
    if (top < pad) top = pad;

    popover.style.left = `${Math.round(left)}px`;
    popover.style.top = `${Math.round(top)}px`;
    return true;
  }

  function open(trigger, isPinned = false) {
    if (!trigger) return;
    const key = trigger.getAttribute('data-metric-help') || '';
    const def = getDef(key);
    if (!def) return;
    clearHideTimer();

    if (activeBtn && activeBtn !== trigger) {
      activeBtn.setAttribute('aria-expanded', 'false');
    }
    activeBtn = trigger;
    pinned = Boolean(isPinned);
    trigger.setAttribute('aria-expanded', 'true');

    const en = getLang() === 'en';
    const meaningTag = en ? 'Meaning' : '含义';
    const formulaTag = en ? 'Formula' : '算法';
    const closeLabel = en ? 'Close' : '关闭说明';
    const ariaLabel = en ? `${def.title} info` : `${def.title}说明`;

    const dialogParent = trigger.closest('dialog[open]') || document.body;
    const el = ensurePopover(dialogParent);
    el.setAttribute('aria-label', ariaLabel);
    el.innerHTML = `
      <div class="mhp-head">
        <span class="mhp-ico" aria-hidden="true">!</span>
        <strong>${esc(def.title)}</strong>
        <button class="mhp-close" type="button" aria-label="${esc(closeLabel)}">×</button>
      </div>
      <div class="mhp-sec">
        <span class="mhp-tag">${esc(meaningTag)}</span>
        <p>${esc(def.meaning)}</p>
      </div>
      <div class="mhp-sec">
        <span class="mhp-tag">${esc(formulaTag)}</span>
        <p>${esc(def.formula)}</p>
      </div>
      ${def.note ? `<div class="mhp-note">${esc(def.note)}</div>` : ''}
    `;
    el.classList.remove('hidden');
    if (!positionPopover(trigger)) {
      close(false);
    }
  }

  function scheduleHide() {
    clearHideTimer();
    hideTimer = setTimeout(() => {
      if (!pinned) close(false);
    }, 140);
  }

  function btn(key, extraClass = '') {
    const def = getDef(key);
    if (!def) return '';
    const cls = extraClass ? ` ${esc(extraClass)}` : '';
    const ariaLabel = getLang() === 'en' ? `${def.title} info` : `${def.title}说明`;
    return `<button class="metric-help-btn${cls}" type="button" data-metric-help="${esc(key)}" aria-label="${esc(ariaLabel)}" aria-haspopup="dialog" aria-expanded="false">!</button>`;
  }

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const trigger = target.closest('.metric-help-btn');
    if (trigger) {
      e.preventDefault();
      e.stopPropagation();
      if (activeBtn === trigger && pinned) {
        close(false);
      } else {
        open(trigger, true);
      }
      return;
    }

    if (target.closest('.mhp-close')) {
      e.preventDefault();
      e.stopPropagation();
      close(true);
      return;
    }

    if (popover && !popover.classList.contains('hidden') && !popover.contains(target)) {
      close(false);
    }
  });

  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const target = e.target;
    if (!(target instanceof Element)) return;
    if (popover && popover.contains(target)) {
      clearHideTimer();
      return;
    }
    const trigger = target.closest('.metric-help-btn');
    if (trigger && !pinned) {
      open(trigger, false);
    }
  });

  document.addEventListener('pointerout', (e) => {
    if (e.pointerType === 'touch') return;
    if (pinned || !activeBtn) return;
    const target = e.target;
    const related = e.relatedTarget;
    if (!(target instanceof Element)) return;
    if (target.closest('.metric-help-btn') || (popover && popover.contains(target))) {
      if (related instanceof Element && (related.closest('.metric-help-btn') === activeBtn || (popover && popover.contains(related)))) {
        return;
      }
      scheduleHide();
    }
  });

  document.addEventListener('focusin', (e) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    const trigger = target.closest('.metric-help-btn');
    if (trigger && !pinned) {
      open(trigger, false);
    }
  });

  document.addEventListener('focusout', (e) => {
    if (pinned || !activeBtn) return;
    const target = e.target;
    const related = e.relatedTarget;
    if (!(target instanceof Element)) return;
    if (target.closest('.metric-help-btn') || (popover && popover.contains(target))) {
      if (related instanceof Element && (related.closest('.metric-help-btn') === activeBtn || (popover && popover.contains(related)))) {
        return;
      }
      scheduleHide();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && popover && !popover.classList.contains('hidden')) {
      e.preventDefault();
      e.stopPropagation();
      close(pinned);
    }
  }, true);

  document.addEventListener('scroll', () => {
    if (!activeBtn || !popover || popover.classList.contains('hidden')) return;
    if (!positionPopover(activeBtn)) close(false);
  }, true);

  window.addEventListener('resize', () => {
    if (!activeBtn || !popover || popover.classList.contains('hidden')) return;
    if (!positionPopover(activeBtn)) close(false);
  });

  window.MetricHelp = { DEFS, btn, open, close };
})();
