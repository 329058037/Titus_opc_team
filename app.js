/* ============================================================
 * 跨境指挥作战室 · Phase 0 交互逻辑
 * 纯原生 JS，无依赖。看板勾选状态存 localStorage。
 * ============================================================ */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ---------- 初始化链接 ----------
function initLinks() {
  const base = $('#feishuBaseBtn');
  if (base) base.href = FEISHU.base;
  const wiki = $('#heroWikiBtn');
  if (wiki) wiki.href = FEISHU.docs[0].url;
  const hb = $('#handbookBtn');
  if (hb) hb.href = SITE.handbook;
  const up = $('#footUpdated');
  if (up) up.textContent = `更新于 ${SITE.updated}`;
}

// ---------- 总览 ----------
function renderOverview() {
  // KPI
  const totalRecords = TABLES.reduce((s, t) => s + t.count, 0);
  const kpis = [
    { v: "17", l: "手册章节", s: "纸面蓝图", c: "var(--blue)" },
    { v: "4", l: "Wiki 文档", s: "打法沉淀", c: "var(--purple)" },
    { v: totalRecords, l: "表格记录", s: "动态数据·6 张表", c: "var(--green)" },
    { v: "6", l: "AI 岗位", s: "虚拟团队", c: "var(--amber)" }
  ];
  $('#kpiGrid').innerHTML = kpis.map(k => `
    <div class="kpi" style="--kc:${k.c}">
      <div class="kpi-val" style="color:${k.c}">${k.v}</div>
      <div class="kpi-label">${k.l}</div>
      <div class="kpi-sub">${k.s}</div>
    </div>`).join('');

  // 飞书体系摘要
  $('#feishuSummary').innerHTML = FEISHU.docs.map(d => `
    <a class="doc-row" href="${d.url}" target="_blank">
      <span class="doc-icon">📄</span>
      <div><div class="doc-title">${d.title}</div><div class="doc-desc">${d.desc}</div></div>
    </a>`).join('');

  // 今日三件事
  const pri = BOARD.filter(b => b.status !== "完成").slice(0, 3);
  $('#priorityList').innerHTML = pri.map((p, i) => `
    <div class="pri-row">
      <div class="pri-num">${i + 1}</div>
      <div><div class="pri-text">${p.task}</div><div class="pri-tag">${p.slot} · ${p.role}</div></div>
    </div>`).join('');
}

// ---------- 6 岗位 ----------
function renderRoles() {
  $('#roleGrid').innerHTML = ROLES.map(r => `
    <a class="role-card" href="${FEISHU.docs[1].url}" target="_blank" style="--rc:var(--${r.color})">
      <div class="role-icon">${r.icon}</div>
      <div class="role-name">${r.name}</div>
      <div class="role-duty">${r.duty}</div>
      <div class="role-meta"><span>产出 <b>${r.out}</b></span><span>${r.prompt}</span></div>
    </a>`).join('');
}

// ---------- 数据表 ----------
function renderTables() {
  $('#tableGrid').innerHTML = TABLES.map(t => `
    <a class="table-card" href="${FEISHU.base}" target="_blank">
      <div class="table-name"><span style="color:var(--green)">▦</span> ${t.name}</div>
      <div class="table-count">${t.count}<small>条记录</small></div>
      <div class="table-desc">${t.desc}</div>
      <div class="table-phase">PHASE ${t.phase} 启用</div>
    </a>`).join('');
}

// ============================================================
// 飞书实时数据（Phase 2）
// 读取 data/feishu-sync.js 挂到 window.FEISHU_SYNC 的同步数据
// ============================================================
let currentSyncTable = null;

function escHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderSyncStatus() {
  const wrap = $('#syncStatusBar');
  if (!wrap) return;
  const d = window.FEISHU_SYNC;
  if (!d) {
    wrap.innerHTML = '<div class="sync-offline">⚠ 未检测到同步数据。请在项目目录运行 <code>python3 scripts/sync_feishu.py</code> 生成数据文件。</div>';
    return;
  }
  const errs = Object.values(d.tables || {}).filter(t => t.error).length;
  wrap.innerHTML = `
    <div class="sync-stat"><span class="sync-stat-val">${escHtml(d.syncedAt)}</span><span class="sync-stat-lbl">同步时间</span></div>
    <div class="sync-stat"><span class="sync-stat-val">${d.totalRecords}</span><span class="sync-stat-lbl">总记录数</span></div>
    <div class="sync-stat"><span class="sync-stat-val">${Object.keys(d.tables || {}).length}</span><span class="sync-stat-lbl">数据表</span></div>
    <div class="sync-stat sync-stat-wide"><span class="sync-stat-val">${escHtml(d.source)}</span><span class="sync-stat-lbl">${errs ? `⚠ ${errs} 张表异常` : '✓ 全部同步正常'}</span></div>`;
}

function renderSyncTabs() {
  const wrap = $('#syncTabs');
  if (!wrap || !window.FEISHU_SYNC) return;
  const keys = Object.keys(window.FEISHU_SYNC.tables || {});
  if (!currentSyncTable || !keys.includes(currentSyncTable)) currentSyncTable = keys[0];
  wrap.innerHTML = keys.map(k => {
    const t = window.FEISHU_SYNC.tables[k];
    return `<button class="sync-tab ${k === currentSyncTable ? 'active' : ''}" data-key="${k}">${escHtml(t.name)}<span>${t.rows.length}</span></button>`;
  }).join('');
  $$('.sync-tab').forEach(b => b.addEventListener('click', () => {
    currentSyncTable = b.dataset.key;
    renderSyncTabs();
    renderSyncTable();
  }));
}

function renderSyncTable() {
  const wrap = $('#syncTable');
  if (!wrap || !window.FEISHU_SYNC) return;
  const t = window.FEISHU_SYNC.tables[currentSyncTable];
  if (!t) return;
  if (!t.rows.length) {
    wrap.innerHTML = `<div class="sync-empty">${t.error ? '⚠ ' + escHtml(t.error) : '这张表暂无数据'}</div>`;
    return;
  }
  const head = t.fields.map(f => `<th>${escHtml(f)}</th>`).join('');
  const body = t.rows.map(r => `<tr>${t.fields.map(f => {
    const s = String(r[f] ?? '');
    return `<td title="${escHtml(s)}">${s.length > 60 ? escHtml(s.slice(0, 60)) + '…' : escHtml(s)}</td>`;
  }).join('')}</tr>`).join('');
  wrap.innerHTML = `<div class="sync-table-head">${escHtml(t.name)} · ${t.rows.length} 条</div><div class="sync-scroll"><table class="sync-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function initSync() {
  renderSyncStatus();
  renderSyncTabs();
  renderSyncTable();
}

// ============================================================
// 决策辅助（Phase 3）
// ① 选品评分卡  ② 定价计算器  ③ 达人 ROI 测算 + SVG 图表
// ============================================================

// ---------- ① 评分卡 ----------
const SCORE_CFG = (typeof DECISION_CFG !== 'undefined') ? DECISION_CFG : {
  weights: { margin: 25, price: 12, weight: 13, returns: 15, compliance: 20, emotion: 15 },
  emotionBase: { "陪伴型": 9, "悦己型": 8, "仪式感": 7, "社交货币": 8, "灵学寄托": 6 }
};

// 分档打分：v 越大越好，按阈值给分（好→满分，差→低分）
function bandScore(v, good, mid, low) {
  if (v >= good) return 1;
  if (v >= mid) return 0.75;
  if (v >= low) return 0.45;
  return 0.2;
}

function scoreSelection(rows) {
  const W = SCORE_CFG.weights;
  return rows.map(r => {
    const m = Number(r['预估毛利率(%)']) || 0;       // 越高越好
    const cost = Number(r['进货价(元)']) || 0;        // 越低越好
    const wt = Number(r['重量(g)']) || 0;             // 越低越好
    const ret = r['退货风险'] || '';
    const comp = r['合规状态'] || '';
    const emo = r['情绪类型'] || '';

    const sMargin = bandScore(m, 55, 48, 40) * W.margin;
    const sPrice = (cost <= 10 ? 1 : cost <= 20 ? 0.7 : cost <= 30 ? 0.4 : 0.15) * W.price;
    const sWeight = (wt <= 100 ? 1 : wt <= 200 ? 0.8 : wt <= 300 ? 0.5 : 0.25) * W.weight;
    const sReturn = (ret.includes('低') ? 1 : ret.includes('中') ? 0.55 : 0.25) * W.returns;
    const sComp = comp.includes('安全') ? W.compliance : (comp.includes('需核实') ? W.compliance * 0.5 : W.compliance * 0.2);
    const emoBase = SCORE_CFG.emotionBase[emo] ?? 6;
    const sEmo = (emoBase / 10) * W.emotion;

    const total = Math.round(sMargin + sPrice + sWeight + sReturn + sComp + sEmo);
    const verdict = total >= 75 ? { label: '可上', cls: 'go' } : total >= 60 ? { label: '观察', cls: 'watch' } : { label: '淘汰', cls: 'stop' };
    return {
      name: r['品名'], market: r['目标市场'], emotion: emo, cost, margin: m, weight: wt,
      decision: r['决策'] || '', comp, dims: [
        { k: '毛利', v: sMargin, max: W.margin }, { k: '进价', v: sPrice, max: W.price },
        { k: '轻量', v: sWeight, max: W.weight }, { k: '退货', v: sReturn, max: W.returns },
        { k: '合规', v: sComp, max: W.compliance }, { k: '情绪', v: sEmo, max: W.emotion }
      ],
      total, verdict
    };
  }).sort((a, b) => b.total - a.total);
}

function renderScoreCard() {
  const wrap = $('#scoreList');
  if (!wrap) return;
  const sync = window.FEISHU_SYNC;
  const rows = sync?.tables?.selection?.rows;
  if (!rows || !rows.length) {
    wrap.innerHTML = '<div class="sync-empty">未读到选品数据。请先运行 <code>python3 scripts/sync_feishu.py</code> 同步飞书表格。</div>';
    if ($('#scoreMeta')) $('#scoreMeta').textContent = '无数据';
    return;
  }
  const scored = scoreSelection(rows);
  if ($('#scoreMeta')) $('#scoreMeta').textContent = `飞书选品库 ${scored.length} 款 · 6 维加权 · 自动排序`;

  // 权重说明条
  const W = SCORE_CFG.weights;
  if ($('#scoreWeights')) {
    $('#scoreWeights').innerHTML = [
      `毛利 ${W.margin}`, `进价 ${W.price}`, `轻量 ${W.weight}`,
      `退货 ${W.returns}`, `合规 ${W.compliance}`, `情绪 ${W.emotion}`
    ].map((t, i) => `<span class="w-chip w${i}">${t}</span>`).join('<span class="w-plus">+</span>');
  }

  wrap.innerHTML = scored.map((s, i) => {
    const dims = s.dims.map(d => `
      <div class="dim">
        <span class="dim-k">${d.k}</span>
        <span class="dim-bar"><i style="width:${Math.round(d.v / d.max * 100)}%"></i></span>
        <span class="dim-v">${d.v.toFixed(0)}</span>
      </div>`).join('');
    const rankCls = i === 0 ? 'top' : '';
    return `<div class="score-card ${rankCls}">
      <div class="score-rank">${i === 0 ? '★' : String(i + 1).padStart(2, '0')}</div>
      <div class="score-main">
        <div class="score-title">${escHtml(s.name)}<span class="score-verdict ${s.verdict.cls}">${s.verdict.label}</span>
          ${i === 0 ? '<span class="score-top-tag">综合第一</span>' : ''}</div>
        <div class="score-sub">${escHtml(s.emotion)} · ${escHtml(s.market)} · 进价 ¥${s.cost} / 毛利 ${s.margin}% / ${s.weight}g / 合规:${escHtml(s.comp)} · 飞书决策:${escHtml(s.decision)}</div>
        <div class="score-dims">${dims}</div>
      </div>
      <div class="score-total"><b class="${s.verdict.cls}">${s.total}</b><small>/100</small></div>
    </div>`;
  }).join('');
}

// ---------- ⭐ 首批上架作战卡（决策结论固化） ----------
function renderLaunchCard() {
  const box = $('#launchBody');
  if (!box) return;
  const sync = window.FEISHU_SYNC;
  const rows = sync?.tables?.selection?.rows;
  if (!rows || !rows.length) {
    box.innerHTML = '<div class="sync-empty">未读到选品数据，请先同步飞书表格。</div>';
    return;
  }
  const pr = DECISION_CFG.pricing || {};
  const rate = (100 - (pr.commission ?? 5) - (pr.payment ?? 1) - (pr.targetMargin ?? 40)) / 100;
  const ship = pr.shipping ?? 2.5, fx = pr.fx ?? 3600;
  const scored = scoreSelection(rows);
  const go = scored.filter(s => s.verdict.cls === 'go');       // 可上
  const top = scored[0];

  // 每款的建议售价（用该品真实进价，走保本反转定价公式）
  const priced = go.map(s => {
    const p = rate > 0 ? (s.cost + ship) / rate : 0;
    const vnd = Math.round(p * fx / 1000) * 1000;
    return { ...s, vnd };
  });

  const hero = top ? `
    <div class="launch-hero">
      <div class="launch-hero-tag">综合第一 · 建议首批主推</div>
      <div class="launch-hero-name">${escHtml(top.name)}</div>
      <div class="launch-hero-grid">
        <div><span>综合评分</span><b>${top.total}</b><small>/100</small></div>
        <div><span>建议售价</span><b>${escHtml(PROFILE?.site?.currencySymbol || '¤')}${(priced[0]?.vnd || 0).toLocaleString('en-US')}</b></div>
        <div><span>单件进价</span><b>¥${top.cost}</b></div>
        <div><span>情绪类型</span><b>${escHtml(top.emotion)}</b></div>
      </div>
    </div>` : '';

  const tableRows = priced.map((p, i) => {
    const raw = rows.find(r => r['品名'] === p.name) || {};
    return `<tr>
      <td class="lc-rank">${i === 0 ? '★' : String(i + 1).padStart(2, '0')}</td>
      <td><b>${escHtml(p.name)}</b><br><small>${escHtml(p.emotion)} · ${escHtml(p.market)}</small></td>
      <td class="lc-score">${p.total}</td>
      <td class="lc-price">${escHtml(PROFILE?.site?.currencySymbol || '¤')}${p.vnd.toLocaleString('en-US')}</td>
      <td><small>${escHtml(raw['1688关键词'] || '—')}</small></td>
      <td>${String(raw['合规状态'] || '').includes('安全') ? '<span class="lc-ok">合规</span>' : '<span class="lc-warn">需核实IP</span>'}</td>
    </tr>`;
  }).join('');

  const table = priced.length ? `
    <div class="launch-table-wrap">
      <table class="launch-table">
        <thead><tr><th>#</th><th>品名 / 情绪 / 目标市场</th><th>评分</th><th>建议售价</th><th>1688 搜索关键词</th><th>合规</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>` : '';

  const steps = `
    <div class="launch-steps">
      <div class="launch-steps-title">照着做 · 4 步上架</div>
      <ol>
        <li><b>先验店</b>：确认越南店保证金到账、权限恢复，领取 90 天免佣（入驻 30 天内）——店没恢复，后面都白搭。</li>
        <li><b>找货源</b>：拿上方关键词去 1688 搜，用提示词 #10「三问厂家」筛供应商（回头率≥30% / 好评≥99% / 48h 发货），先 5 件测款。</li>
        <li><b>做素材上架</b>：用提示词 #3 标题、#4 五点、#5 主图，翻译官本地化后按上表售价上架 ${Math.max(priced.length, 3)} 款。</li>
        <li><b>达人打底</b>：用提示词 #1 本地语言建联，寄样 5 人换挂车视频；按 ROI 测算，总 GMV ¥${DECISION_CFG.roi?.gmv ?? 600} 时净利为正，值得寄。</li>
      </ol>
      <div class="launch-foot">售价为保本反转定价参考（目标毛利 ${pr.targetMargin ?? 40}%），佣金/汇率以卖家后台为准。价格可回上方定价器现场调。</div>
    </div>`;

  box.innerHTML = hero + table + steps;
  if ($('#launchMeta')) $('#launchMeta').textContent = `飞书选品库 ${scored.length} 款 · 自动算出 ${priced.length} 款可上架 · 实时定价`;
}

// ---------- ② 定价计算器 ----------
function num(id) { const el = $(id); return el ? (parseFloat(el.value) || 0) : 0; }

function calcPricing() {
  const cost = num('#pCost'), ship = num('#pShip');
  const comm = num('#pComm'), pay = num('#pPay'), margin = num('#pMargin'), fx = num('#pFx');
  const box = $('#pricingResult');
  if (!box) return;
  const rate = (100 - comm - pay - margin) / 100;
  if (rate <= 0) {
    box.innerHTML = '<div class="calc-warn">佣金 + 手续费 + 目标毛利 ≥ 100%，无法定价。请调低目标或费率。</div>';
    return;
  }
  const price = (cost + ship) / rate;               // 保本反转定价：保证目标毛利率
  const fee = price * (comm + pay) / 100;
  const profit = price - cost - ship - fee;
  const vnd = Math.round(price * fx / 1000) * 1000; // VND 取整到千位
  const vndStr = vnd.toLocaleString('en-US');
  const costPct = Math.round(cost / price * 100);
  box.innerHTML = `
    <div class="calc-hero">
      <div class="calc-hero-item"><span>建议售价</span><b>¥${price.toFixed(2)}</b></div>
      <div class="calc-hero-item vnd"><span>${PROFILE?.site?.currencyLabel || '本币参考'}</span><b>${PROFILE?.site?.currencySymbol || '¤'}${vndStr}</b></div>
    </div>
    <div class="calc-breakdown">
      <div><span>进货 + 头程</span><span>¥${(cost + ship).toFixed(2)}</span></div>
      <div><span>平台佣金 + 支付费</span><span>¥${fee.toFixed(2)}</span></div>
      <div class="hl"><span>单件净利</span><span>¥${profit.toFixed(2)}</span></div>
      <div><span>成本占售价</span><span>${costPct}%</span></div>
      <div><span>目标毛利率</span><span>${margin}%</span></div>
    </div>`;
}

// ---------- ③ 达人 ROI ----------
function calcRoi() {
  const samples = num('#rSamples'), sampleCost = num('#rSampleCost');
  const comm = num('#rComm'), gmv = num('#rGmv');
  const box = $('#roiResult');
  if (!box) return;

  // 用定价器结果反推毛利率；没算过则用目标毛利率兜底
  const pCost = num('#pCost'), pShip = num('#pShip');
  const pComm = num('#pComm'), pPay = num('#pPay'), pMargin = num('#pMargin');
  const pRate = (100 - pComm - pPay - pMargin) / 100;
  const pPrice = pRate > 0 ? (pCost + pShip) / pRate : (pCost + pShip) / 0.5;
  let goodsCostRate;
  if (pPrice > 0) goodsCostRate = (pCost + pShip) / pPrice; else goodsCostRate = 0.6;

  const sampleTotal = samples * sampleCost;
  const commission = gmv * comm / 100;
  const goodsCost = gmv * goodsCostRate;
  const net = gmv - goodsCost - commission - sampleTotal;
  const invest = sampleTotal + commission;
  const roi = invest > 0 ? net / invest : 0;

  box.innerHTML = `
    <div class="calc-hero">
      <div class="calc-hero-item"><span>预计净利</span><b class="${net >= 0 ? 'pos' : 'neg'}">¥${net.toFixed(0)}</b></div>
      <div class="calc-hero-item"><span>ROI</span><b class="${roi >= 0 ? 'pos' : 'neg'}">${(roi * 100).toFixed(0)}%</b></div>
    </div>
    <div class="calc-breakdown">
      <div><span>寄样总投入</span><span>¥${sampleTotal.toFixed(0)}</span></div>
      <div><span>达人佣金</span><span>¥${commission.toFixed(0)}</span></div>
      <div><span>货成本(估)</span><span>¥${goodsCost.toFixed(0)}</span></div>
      <div class="hl"><span>${net >= 0 ? '值得寄样' : '暂不建议寄样'}</span><span>${net >= 0 ? '✓' : '✕'}</span></div>
    </div>`;

  renderRoiChart({ sampleTotal, goodsCostRate, comm });
}

// SVG 盈亏平衡图：不同 GMV 下的净利曲线
function renderRoiChart(p) {
  const host = $('#roiChart');
  if (!host) return;
  const W = 460, H = 170, padL = 40, padR = 16, padT = 16, padB = 28;
  const gmvs = [0, 200, 400, 600, 800, 1000, 1200];
  // 每档净利：gmv - 货成本 - 佣金 - 寄样；佣金按comm%、货成本按goodsCostRate
  const nets = gmvs.map(g => g - g * p.goodsCostRate - g * p.comm / 100 - p.sampleTotal);
  const min = Math.min(...nets, 0), max = Math.max(...nets, 0);
  const range = (max - min) || 1;
  const x = i => padL + i * (W - padL - padR) / (gmvs.length - 1);
  const y = v => padT + (max - v) / range * (H - padT - padB);

  // 找盈亏平衡（net 由负转正的区间）
  let beX = null, beY = y(0);
  for (let i = 0; i < nets.length - 1; i++) {
    if (nets[i] <= 0 && nets[i + 1] > 0) {
      const t = (0 - nets[i]) / (nets[i + 1] - nets[i]);
      beX = x(i) + t * (x(i + 1) - x(i));
      break;
    }
  }

  const grid = [0, 0.5, 1].map(f => {
    const v = max - f * range, gy = y(v);
    return `<line x1="${padL}" y1="${gy}" x2="${W - padR}" y2="${gy}" stroke="var(--line)" stroke-width="1"/>
            <text x="${padL - 6}" y="${gy + 3}" text-anchor="end" fill="var(--muted)" font-size="9">${Math.round(v)}</text>`;
  }).join('');

  const pts = nets.map((n, i) => `${x(i)},${y(n)}`).join(' ');
  const zeroY = y(0);
  const bars = nets.map((n, i) => {
    const top = y(Math.max(n, 0)), h = Math.abs(y(n) - zeroY) || 1;
    return `<rect x="${x(i) - 3}" y="${n >= 0 ? top : zeroY}" width="6" height="${h}" fill="${n >= 0 ? 'var(--green)' : 'var(--red)'}" opacity="0.35"/>`;
  }).join('');
  const dots = nets.map((n, i) => `<circle cx="${x(i)}" cy="${y(n)}" r="2.5" fill="${n >= 0 ? 'var(--green)' : 'var(--red)'}"/>`).join('');
  const labels = gmvs.map((g, i) => `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" fill="var(--muted)" font-size="9">${g}</text>`).join('');
  const beMark = beX !== null ? `<line x1="${beX}" y1="${padT}" x2="${beX}" y2="${H - padB}" stroke="var(--amber)" stroke-width="1" stroke-dasharray="3 3"/>
    <circle cx="${beX}" cy="${zeroY}" r="4" fill="var(--amber)"/>
    <text x="${beX + 5}" y="${padT + 10}" fill="var(--amber)" font-size="10">盈亏平衡≈¥${Math.round((0 + p.sampleTotal) / (1 - p.goodsCostRate - p.comm / 100))}</text>` : '';

  host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
    ${grid}
    <line x1="${padL}" y1="${zeroY}" x2="${W - padR}" y2="${zeroY}" stroke="var(--muted)" stroke-width="1" stroke-dasharray="2 3"/>
    ${bars}
    <polyline points="${pts}" fill="none" stroke="var(--blue)" stroke-width="2"/>
    ${dots}${labels}${beMark}
  </svg>`;
}

function initDecision() {
  // 用配置层的定制参数填充默认值（换 profile 即换默认值，不改代码）
  const pr = DECISION_CFG.pricing || {};
  const roi = DECISION_CFG.roi || {};
  const setVal = (id, v) => { if (v !== undefined && $(id)) $(id).value = v; };
  setVal('#pCost', pr.cost ?? 9);
  setVal('#pShip', pr.shipping);
  setVal('#pComm', pr.commission);
  setVal('#pPay', pr.payment);
  setVal('#pMargin', pr.targetMargin);
  setVal('#pFx', pr.fx);
  setVal('#rSamples', roi.samples);
  setVal('#rSampleCost', roi.sampleCost);
  setVal('#rComm', roi.commission);
  setVal('#rGmv', roi.gmvPerCreator);

  renderScoreCard();
  renderLaunchCard();
  calcPricing();
  calcRoi();
  ['#pCost', '#pShip', '#pComm', '#pPay', '#pMargin', '#pFx'].forEach(id => {
    $(id)?.addEventListener('input', () => { calcPricing(); calcRoi(); });
  });
  ['#rSamples', '#rSampleCost', '#rComm', '#rGmv'].forEach(id => {
    $(id)?.addEventListener('input', calcRoi);
  });
}

// ============================================================
// 全链路向导（Phase 4）
// 7 阶段逐步引导，勾选状态存 localStorage
// ============================================================
const JOURNEY_KEY = 'cc_journey_v0';
let journeyStep = 0;

function loadJourneyState() {
  try { return JSON.parse(localStorage.getItem(JOURNEY_KEY)) || {}; }
  catch { return {}; }
}
function saveJourneyState(s) { localStorage.setItem(JOURNEY_KEY, JSON.stringify(s)); }
function stepDone(i, state) {
  const st = state['s' + i] || {};
  const total = JOURNEY[i].tasks.length;
  const done = JOURNEY[i].tasks.filter((_, j) => st['t' + j]).length;
  return { done, total, complete: done === total };
}

function renderJourneySteps() {
  const wrap = $('#journeySteps');
  if (!wrap) return;
  const state = loadJourneyState();
  wrap.innerHTML = JOURNEY.map((s, i) => {
    const { done, total, complete } = stepDone(i, state);
    const active = i === journeyStep ? 'active' : '';
    const doneCls = complete ? 'complete' : '';
    return `<button class="jstep ${active} ${doneCls}" data-i="${i}">
      <span class="js-num">${complete ? '✓' : String(i + 1).padStart(2, '0')}</span>
      <span class="js-body"><b>${escHtml(s.title.replace(/^第 \d+ 步 · /, ''))}</b><small>${done}/${total} 项 · ${escHtml(s.sop)}</small></span>
      <span class="js-icon">${s.icon}</span>
    </button>`;
  }).join('');
  $$('.jstep').forEach(el => el.addEventListener('click', () => {
    journeyStep = +el.dataset.i;
    renderJourneySteps();
    renderJourneyDetail();
  }));
}

function renderJourneyProgress() {
  const state = loadJourneyState();
  let doneAll = 0, totalAll = 0, stepsComplete = 0;
  JOURNEY.forEach((_, i) => {
    const d = stepDone(i, state);
    doneAll += d.done; totalAll += d.total;
    if (d.complete) stepsComplete++;
  });
  const pct = totalAll ? Math.round(doneAll / totalAll * 100) : 0;
  if ($('#jpPct')) $('#jpPct').textContent = pct + '%';
  if ($('#jpFill')) $('#jpFill').style.width = pct + '%';
  if ($('#jpSub')) $('#jpSub').textContent = `已完成 ${doneAll} / ${totalAll} 项动作 · ${stepsComplete} / ${JOURNEY.length} 阶段通关`;
}

function renderJourneyDetail() {
  const wrap = $('#journeyDetail');
  if (!wrap) return;
  const s = JOURNEY[journeyStep];
  const state = loadJourneyState();
  const st = state['s' + journeyStep] || {};
  const { done, total, complete } = stepDone(journeyStep, state);

  const tasksHtml = s.tasks.map((task, j) => {
    const checked = st['t' + j] ? true : false;
    return `<label class="jtask ${checked ? 'done' : ''}">
      <input type="checkbox" data-j="${j}" ${checked ? 'checked' : ''}>
      <span class="jt-box">${checked ? '✓' : ''}</span>
      <span class="jt-main"><b>${escHtml(task.t)}</b><small>${escHtml(task.hint)}</small></span>
    </label>`;
  }).join('');

  const linksHtml = s.links.map(l => {
    if (l.view) return `<button class="jlink" data-goto-journey="${l.view}">↗ ${escHtml(l.label)}</button>`;
    if (l.href) return `<a class="jlink" href="${l.href}" target="_blank">↗ ${escHtml(l.label)}</a>`;
    if (l.prompt) return `<button class="jlink" data-prompt="${l.prompt}">✦ ${escHtml(l.label)}</button>`;
    return '';
  }).join('');

  wrap.innerHTML = `
    <div class="jd-head">
      <div class="jd-icon">${s.icon}</div>
      <div><div class="jd-title">${escHtml(s.title)} <span class="jd-sop">${escHtml(s.sop)}</span>${complete ? '<span class="jd-done">✓ 本阶段完成</span>' : ''}</div>
        <div class="jd-goal">🎯 ${escHtml(s.goal)}</div></div>
    </div>
    <p class="jd-desc">${escHtml(s.desc)}</p>
    <div class="jd-section-title">要做的事 <span>${done}/${total}</span></div>
    <div class="jtasks">${tasksHtml}</div>
    <div class="jd-section-title">快捷入口</div>
    <div class="jlinks">${linksHtml}</div>`;

  // 勾选
  $$('.jtask input', wrap).forEach(cb => cb.addEventListener('change', () => {
    const st2 = loadJourneyState();
    const key = 's' + journeyStep;
    if (!st2[key]) st2[key] = {};
    st2[key]['t' + cb.dataset.j] = cb.checked;
    saveJourneyState(st2);
    renderJourneySteps();
    renderJourneyProgress();
    renderJourneyDetail();
  }));
  // 跳转视图
  $$('[data-goto-journey]', wrap).forEach(el => el.addEventListener('click', () => switchView(el.dataset.gotoJourney)));
  // 跳转提示词场景
  $$('[data-prompt]', wrap).forEach(el => el.addEventListener('click', () => {
    switchView('assistant');
    setTimeout(() => selectScene(+el.dataset.prompt), 50);
  }));
}

function initJourney() {
  const saved = loadJourneyState();
  if (typeof saved.step === 'number') journeyStep = Math.min(saved.step, JOURNEY.length - 1);
  renderJourneySteps();
  renderJourneyProgress();
  renderJourneyDetail();

  $('#journeyPrev')?.addEventListener('click', () => {
    if (journeyStep > 0) { journeyStep--; goJourneyStep(); }
  });
  $('#journeyNext')?.addEventListener('click', () => {
    if (journeyStep < JOURNEY.length - 1) { journeyStep++; goJourneyStep(); }
    else flashJourneyDone();
  });
}
function goJourneyStep() {
  const s = loadJourneyState(); s.step = journeyStep; saveJourneyState(s);
  renderJourneySteps(); renderJourneyProgress(); renderJourneyDetail();
}
function flashJourneyDone() {
  const sub = $('#jpSub'); if (!sub) return;
  const old = sub.textContent;
  sub.textContent = '🎉 7 步全走完，全链路闭环达成！可回到总览看全局。';
  setTimeout(() => sub.textContent = old, 2500);
}

// ---------- 看板 ----------
const STORE_KEY = 'cc_board_v0';
function loadBoardState() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
  catch { return {}; }
}
function saveBoardState(s) { localStorage.setItem(STORE_KEY, JSON.stringify(s)); }
function renderBoard() {
  const state = loadBoardState();
  $('#boardDate').textContent = `📅 ${BOARD[0].date} · 共 ${BOARD.length} 项任务`;
  $('#boardList').innerHTML = BOARD.map((b, i) => {
    const done = state[i] ? true : (b.status === "完成");
    return `<div class="board-row ${done ? 'done' : ''}" data-i="${i}">
      <div class="board-check ${done ? 'done' : ''}">${done ? '✓' : ''}</div>
      <div class="board-main">
        <div class="board-task">${b.task}</div>
        <div class="board-note">${b.note}</div>
      </div>
      <span class="board-slot">${b.slot}</span>
      <span class="board-role">${b.role}</span>
    </div>`;
  }).join('');
  $$('.board-row').forEach(row => {
    const i = +row.dataset.i;
    $('.board-check', row).addEventListener('click', () => {
      const s = loadBoardState();
      const nowDone = !row.classList.contains('done');
      s[i] = nowDone;
      saveBoardState(s);
      renderBoard();
    });
  });
}
$('#resetBoard')?.addEventListener('click', () => { localStorage.removeItem(STORE_KEY); renderBoard(); });

// ---------- 章节 ----------
function renderChapters() {
  $('#chapterGrid').innerHTML = CHAPTERS.map((c, i) => `
    <a class="chapter-card" href="${SITE.handbook}#${c.id}" target="_blank">
      <div class="chapter-idx">${String(i + 1).padStart(2, '0')}</div>
      <div><div class="chapter-title">${c.title}<span class="chapter-tag">${c.tag}</span></div>
      <div class="chapter-summary">${c.summary}</div></div>
    </a>`).join('');
}

// ---------- 路线图 ----------
function renderRoadmap() {
  $('#phaseList').innerHTML = PHASES.map(p => `
    <div class="phase-row ${p.status === 'current' ? 'current' : ''}">
      <div class="phase-num">${p.id}</div>
      <div class="phase-body">
        <div class="phase-name">Phase ${p.id} · ${p.name}
          ${p.status === 'done' ? '<span class="phase-status done">✓ 完成</span>' : ''}
          ${p.status === 'current' ? '<span class="phase-status">← 当前</span>' : ''}
          ${p.status === 'next' ? '<span class="phase-status">下一步</span>' : ''}</div>
        <div class="phase-desc">${p.desc}</div>
      </div>
      <span class="phase-goal">${p.goal}</span>
    </div>`).join('');
}

// ---------- 导航切换 ----------
const TITLES = {
  overview: "总览仪表盘", assistant: "AI 指挥助手", roles: "6 个 AI 岗位", tables: "飞书数据表",
  sync: "飞书数据快照", decision: "决策辅助", journey: "全链路向导", board: "今日作战看板", chapters: "手册 17 章", roadmap: "迭代路线图"
};
function switchView(target) {
  $$('.view').forEach(v => v.classList.remove('active'));
  $(`#view-${target}`)?.classList.add('active');
  $$('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.target === target));
  $('#pageTitle').textContent = TITLES[target] || target;
  $('#crumbCurrent').textContent = TITLES[target] || target;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function initNav() {
  $$('.nav-item').forEach(n => n.addEventListener('click', () => switchView(n.dataset.target)));
  $$('[data-goto]').forEach(el => el.addEventListener('click', () => switchView(el.dataset.goto)));
}

// ============================================================
// AI 指挥助手（Phase 1）
// 纯前端直连 OpenAI 兼容接口，Key 存 localStorage
// ============================================================
const AI_CFG_KEY = 'cc_ai_config_v0';
const AI_ASSET_KEY = 'cc_ai_assets_v0';
const PROVIDERS = {
  bailian: { name: "阿里云百炼", model: "qwen-plus", url: "https://dashscope.aliyuncs.com/compatible-mode/v1" },
  deepseek: { name: "DeepSeek", model: "deepseek-flash", url: "https://api.deepseek.com" }
};

function getAIConfig() {
  try { return JSON.parse(localStorage.getItem(AI_CFG_KEY)) || null; } catch { return null; }
}
function getAssets() {
  try { return JSON.parse(localStorage.getItem(AI_ASSET_KEY)) || []; } catch { return []; }
}
function saveAssets(a) { localStorage.setItem(AI_ASSET_KEY, JSON.stringify(a)); }

// 默认 DeepSeek：实测 deepseek-flash 有效且成本极低
let currentProvider = "deepseek";
let currentPrompt = null;

function renderConfig() {
  const cfg = getAIConfig();
  const dot = $('#configDot'), status = $('#configStatus');
  if (cfg && cfg.key) {
    dot?.classList.add('ready');
    status?.classList.add('ready');
    if (status) status.textContent = `已配置 · ${PROVIDERS[cfg.provider]?.name || cfg.provider}`;
    if ($('#cfgKey')) $('#cfgKey').value = cfg.key;
    if ($('#cfgModel')) $('#cfgModel').value = cfg.model || PROVIDERS[cfg.provider].model;
    if ($('#cfgUrl')) $('#cfgUrl').value = cfg.url || PROVIDERS[cfg.provider].url;
    currentProvider = cfg.provider || "bailian";
    $$('.prov-btn').forEach(b => b.classList.toggle('active', b.dataset.provider === currentProvider));
  } else {
    dot?.classList.remove('ready');
    status?.classList.remove('ready');
    if (status) status.textContent = "未配置 Key（点右侧展开设置）";
  }
}

function renderScenes() {
  if (!$('#sceneList')) return;
  $('#sceneList').innerHTML = PROMPTS.map(p => `
    <div class="scene-item" data-no="${p.no}">
      <span class="scene-num">${String(p.no).padStart(2,'0')}</span>
      <div class="scene-info">
        <div class="scene-title">${p.title}</div>
        <div class="scene-role">${p.role} · ${p.timing}</div>
      </div>
    </div>`).join('');
  $$('.scene-item').forEach(el => el.addEventListener('click', () => selectScene(+el.dataset.no)));
}

function selectScene(no) {
  currentPrompt = PROMPTS.find(p => p.no === no);
  if (!currentPrompt) return;
  $$('.scene-item').forEach(el => el.classList.toggle('active', +el.dataset.no === no));
  if ($('#promptTitle')) $('#promptTitle').textContent = `#${String(no).padStart(2,'0')} ${currentPrompt.title}`;
  if ($('#promptMeta')) $('#promptMeta').textContent = `${currentPrompt.role} · ${currentPrompt.timing}`;
  if ($('#promptEditor')) $('#promptEditor').value = currentPrompt.template;
  if ($('#resultBox')) $('#resultBox').innerHTML = '<span class="result-empty">结果会显示在这里…</span>';
}

function renderAssets() {
  if (!$('#assetList')) return;
  const assets = getAssets();
  if ($('#assetCount')) $('#assetCount').textContent = `${assets.length} 条`;
  if (!assets.length) {
    $('#assetList').innerHTML = '<div class="asset-empty">生成结果后点"存入素材库"，会保存在这里。</div>';
    return;
  }
  $('#assetList').innerHTML = assets.map((a, i) => `
    <div class="asset-item">
      <div class="asset-item-main">
        <div class="asset-item-title">${a.title}</div>
        <div class="asset-item-preview">${(a.content||'').slice(0,120).replace(/</g,'&lt;')}</div>
      </div>
      <button class="asset-item-del" data-i="${i}">删除</button>
    </div>`).join('');
  $$('.asset-item-del').forEach(b => b.addEventListener('click', () => {
    const a = getAssets(); a.splice(+b.dataset.i, 1); saveAssets(a); renderAssets();
  }));
}

async function runPrompt() {
  const box = $('#resultBox'), btn = $('#runBtn');
  const cfg = getAIConfig();
  const prompt = $('#promptEditor')?.value.trim();
  if (!prompt) { box.innerHTML = '<span class="result-error">提示词为空，请先选场景或写内容。</span>'; return; }
  if (!cfg || !cfg.key) {
    box.innerHTML = '<span class="result-error">还没配置 API Key。点上方"模型配置 → 展开设置"，填好 Key 再生成。</span>';
    $('#configBar')?.classList.add('open');
    return;
  }
  btn.disabled = true; btn.textContent = '⏳ 生成中…';
  box.innerHTML = '<span class="result-loading">正在调用 AI，请稍候…</span>';
  try {
    const resp = await fetch(`${cfg.url.replace(/\/$/,'')}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${cfg.key}` },
      body: JSON.stringify({
        model: cfg.model,
        messages: [{ role: 'user', content: prompt }],
        stream: false
      })
    });
    const data = await resp.json();
    if (!resp.ok) {
      const msg = data?.error?.message || `HTTP ${resp.status}`;
      box.innerHTML = `<span class="result-error">调用失败：${msg}<br><br>常见原因：Key 无效 / 余额不足 / 模型名不对。检查配置后再试。</span>`;
    } else {
      const text = data?.choices?.[0]?.message?.content || '(空结果)';
      box.textContent = text;
      box.dataset.lastResult = text;
      const usage = data?.usage;
      if (usage && $('#tokenHint')) $('#tokenHint').textContent = `本次消耗 ${usage.total_tokens || '?'} tokens`;
    }
  } catch (e) {
    box.innerHTML = `<span class="result-error">网络错误：${e.message}<br><br>如果是本地文件双击打开仍失败，试试用本地服务器方式打开（见 README）。</span>`;
  } finally {
    btn.disabled = false; btn.textContent = '⚡ 生成结果';
  }
}

async function copyResult() {
  const text = $('#resultBox')?.dataset.lastResult || $('#resultBox')?.textContent;
  if (!text || text.includes('结果会显示')) return;
  try { await navigator.clipboard.writeText(text); flash('已复制'); } catch { flash('复制失败，请手动选中'); }
}
function flash(msg) {
  const hint = $('#tokenHint'); if (!hint) return;
  const old = hint.textContent; hint.textContent = msg;
  setTimeout(() => hint.textContent = old, 1500);
}

function initAssistant() {
  // 配置展开/收起
  $('#configHead')?.addEventListener('click', () => $('#configBar').classList.toggle('open'));
  // 厂商切换
  $$('.prov-btn').forEach(b => b.addEventListener('click', () => {
    currentProvider = b.dataset.provider;
    $$('.prov-btn').forEach(x => x.classList.toggle('active', x === b));
    const p = PROVIDERS[currentProvider];
    if ($('#cfgModel')) $('#cfgModel').value = p.model;
    if ($('#cfgUrl')) $('#cfgUrl').value = p.url;
  }));
  // 保存配置
  $('#saveConfig')?.addEventListener('click', () => {
    const key = $('#cfgKey').value.trim();
    const model = $('#cfgModel').value.trim();
    const url = $('#cfgUrl').value.trim();
    if (!key) { flash('请先填 API Key'); return; }
    localStorage.setItem(AI_CFG_KEY, JSON.stringify({ provider: currentProvider, key, model, url }));
    renderConfig();
    $('#configBar').classList.remove('open');
    flash('配置已保存到本机');
  });
  // 清除配置
  $('#clearConfig')?.addEventListener('click', () => {
    localStorage.removeItem(AI_CFG_KEY);
    if ($('#cfgKey')) $('#cfgKey').value = '';
    renderConfig();
    flash('Key 已从本机清除');
  });
  // 场景、生成、复制、存素材
  renderScenes();
  renderAssets();
  renderConfig();
  $('#runBtn')?.addEventListener('click', runPrompt);
  $('#copyBtn')?.addEventListener('click', copyResult);
  $('#saveAssetBtn')?.addEventListener('click', () => {
    const text = $('#resultBox')?.dataset.lastResult;
    if (!text) { flash('还没有可保存的结果'); return; }
    const assets = getAssets();
    assets.unshift({ title: currentPrompt?.title || '未命名素材', content: text, at: new Date().toLocaleString() });
    saveAssets(assets); renderAssets(); flash('已存入素材库');
  });
}

// ---------- 启动 ----------
document.addEventListener('DOMContentLoaded', () => {
  initLinks();
  renderOverview();
  renderRoles();
  renderTables();
  initSync();
  initDecision();
  initJourney();
  renderBoard();
  renderChapters();
  renderRoadmap();
  initAssistant();
  initNav();
});
