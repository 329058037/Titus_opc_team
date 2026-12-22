/* ============================================================
 * 跨境指挥作战室 · 数据源 (Phase 0)
 * ------------------------------------------------------------
 * 所有可变数据集中在这里，便于后续迭代 / 接飞书 API / 接 AI。
 * Phase 1 会把 promptLibrary 接到大模型，contentAssets 支持写入。
 * ============================================================ */

// ============================================================
// 配置层（Phase 4 · 通用/定制分层）
// 定制内容全部来自 profile.json → profile.js 的 window.PROFILE
// 通用引擎（下方 ROLES/PROMPTS/JOURNEY/算法）不随站点变化
// 若配置缺失，用内置默认值兜底，保证页面不白屏
// ============================================================
const PROFILE = (typeof window !== 'undefined' && window.PROFILE) ? window.PROFILE : null;

// 占位符替换：{{region}} {{currency}} {{group}} 等
function applyTokens(s) {
  if (!PROFILE) return s;
  const map = {
    region: PROFILE.site?.region || '',
    currency: PROFILE.site?.currency || '',
    platform: PROFILE.site?.platform || '',
    group: PROFILE.intel?.primaryGroup || ''
  };
  return String(s).replace(/\{\{(\w+)\}\}/g, (m, k) => map[k] !== undefined ? map[k] : m);
}

const SITE = {
  name: PROFILE?.site?.name || "跨境指挥作战室",
  tagline: PROFILE?.site?.tagline || "从纸面蓝图 → 动态中枢 → 可视化驾驶舱",
  version: PROFILE?.site?.version || "Phase 4 · 全链路向导",
  updated: PROFILE?.site?.updated || "2026-12-22",
  handbook: PROFILE?.site?.handbook || "跨境电商AI通关攻略.html"
};

// 飞书体系入口（从配置读取）
const FEISHU = {
  wikiSpace: PROFILE?.feishu?.wikiSpace || "",
  base: PROFILE?.feishu?.base || "",
  docs: (PROFILE?.feishu?.docs || []).map(d => ({ ...d, desc: applyTokens(d.desc) }))
};

// 多维表格 6 张表（从配置读取）
const TABLES = (PROFILE?.feishu?.tables || []).map(t => ({ ...t }));

// 6 个 AI 岗位
const ROLES = [
  { id: "intel", icon: "🛰", name: "情报官", duty: "市场机会扫描", out: "机会表格", prompt: "#08 #12", color: "blue" },
  { id: "select", icon: "🔍", name: "选品官", duty: "利润筛选与定价", out: "可上品清单", prompt: "#09 #10 #11", color: "green" },
  { id: "content", icon: "✍️", name: "内容官", duty: "Listing 与短视频", out: "标题/脚本/主图", prompt: "#02-06 #13 #14", color: "purple" },
  { id: "translate", icon: "🌏", name: "翻译官", duty: "本地化去机翻腔", out: "本地文案+对照", prompt: "#01 #15", color: "cyan" },
  { id: "service", icon: "💬", name: "客服官", duty: "售前售后模板", out: "多语客服模板", prompt: "#15", color: "amber" },
  { id: "data", icon: "📊", name: "数据官", duty: "复盘分析", out: "环比+优化建议", prompt: "#16", color: "rose" }
];

// 手册 17 章导航（本地 HTML 锚点）
const CHAPTERS = [
  { id: "tiktok", title: "当前主线 · TikTok Shop 东南亚店", tag: "主线", summary: "从解封恢复到能出单，越南站 VN 当前主战场" },
  { id: "intel", title: "情报站 · 官方群与最新链路", tag: "情报", summary: "飞书官方群实读，2026/12/22 课程与政策" },
  { id: "today", title: "今天开搭 · 一天搭完架子", tag: "执行", summary: "6 块全部动了 + 明天能提报" },
  { id: "openstore", title: "从零开店 · 第一步", tag: "基础", summary: "个体户执照、收款账户、14 天窗口期" },
  { id: "commander", title: "指挥官体系 · 先搭架子", tag: "战略", summary: "下指令、审方案、做决策" },
  { id: "selection", title: "选品与市场决策 · 情绪价值赛道", tag: "选品", summary: "治愈系毛绒包挂 + 香薰夜灯 + 星座水晶" },
  { id: "execution", title: "双轨并行 · 30 天逐日执行表", tag: "执行", summary: "A 轨跑量验证 + B 轨利润沉淀" },
  { id: "strategy", title: "先看清全局 · 小白的窗口期", tag: "战略", summary: "AI 补位外语/美工/运营/客服四关" },
  { id: "path", title: "路径选择 · 阿里三张牌", tag: "基础", summary: "锁定 1 个模式 + 1 个主营类目" },
  { id: "roadmap", title: "30 天作战地图 · 从 0 到首单", tag: "执行", summary: "分阶段推进，每阶段可验证" },
  { id: "action", title: "保姆级分步实操 · 照着点", tag: "基础", summary: "官方入驻页进入，防钓鱼" },
  { id: "ai", title: "AI 工具矩阵 · 一人顶团队", tag: "工具", summary: "采集刊登 ERP + 6 岗位工具" },
  { id: "prompt", title: "可直接复制的 AI 提示词模板", tag: "工具", summary: "16 组提示词，复制即用" },
  { id: "cost", title: "算清这笔账 · 成本与利润", tag: "财务", summary: "Temu 真实成本 + 保证金/寄样/头程" },
  { id: "compliance", title: "合规红线 · 踩了就下架", tag: "合规", summary: "CE/RoHS/FCC/EN71/CPC + IP 侵权" },
  { id: "checklist", title: "每日 SOP + 可勾选清单", tag: "执行", summary: "看昨日数据 + 回复高意向询盘" },
  { id: "resources", title: "官方入口与信息来源", tag: "资源", summary: "卖家中心/招商页/规则中心" }
];

// 今日作战看板（对应飞书表）
const BOARD = [
  { date: "2026-12-22", slot: "早·下指令", task: "核实 TikTok 越南店保证金到账与权限恢复", role: "指挥官", status: "待办", note: "资产→保证金;48h未恢复再申诉" },
  { date: "2026-12-22", slot: "早·下指令", task: "领取 90 天免佣（入驻 30 天内）", role: "指挥官", status: "待办", note: "新商权益" },
  { date: "2026-12-22", slot: "全天", task: "敲定首批 3 款毛绒包挂 + 1688 询价", role: "选品官", status: "待办", note: "用提示词 #10 三问厂家" },
  { date: "2026-12-22", slot: "全天", task: "搭建飞书作战室 + 可视化驾驶舱", role: "指挥官", status: "完成", note: "4篇Wiki + 6张表 + Phase0驾驶舱" },
  { date: "2026-12-22", slot: "晚·复盘", task: "晚间 20 分钟复盘直播（照实记录）", role: "数据官", status: "待办", note: "用提示词 #7 流程" }
];

// 五期路线图
const PHASES = [
  { id: 0, name: "驾驶舱骨架", goal: "看得见", desc: "手册17章＋飞书6表可视化总览，本地可开", status: "done" },
  { id: 1, name: "AI 指挥助手", goal: "用得上", desc: "对话式调用16组提示词，生成即存素材库", status: "done" },
  { id: 2, name: "数据自动化", goal: "少手工", desc: "飞书6表一键同步进驾驶舱（42条已接入），单向自动", status: "done" },
  { id: 3, name: "决策辅助", goal: "看得准", desc: "选品评分卡、定价计算器、达人ROI图表", status: "done" },
  { id: 4, name: "向导式全链路", goal: "全闭环", desc: "SOP转一步步向导，小白照点完成闭环", status: "current" }
];


// 16 组完整提示词模板（来自手册，供 AI 助手调用）
const PROMPTS = [
 {
  "no": 1,
  "title": "本地语言达人建联私信（AI 翻译＋本土化）",
  "role": "翻译官",
  "template": "我是 TikTok Shop 泰国站新店，主营原创治愈系毛绒包挂（情绪陪伴类小物），想邀请你体验并合作。\n产品卖点：可爱原创设计、轻巧好挂、适合作为自我关爱小礼物；供货价与佣金可谈，可免费寄样 1–2 件。\n请把上面这段写成 3 条不同语气的 Thai（泰语）私信：①礼貌正式 ②亲切口语 ③简短直接。\n要求：使用泰国本地电商常用表达，自然不生硬，不要机翻腔；末尾附一句中文对照，方便我核对意思。",
  "vars": [],
  "timing": "达人分销建联时"
 },
 {
  "no": 2,
  "title": "挂车短视频结构（首帧钩子＋场景种草＋引导下单）",
  "role": "内容官",
  "template": "首帧钩子(0-3s)：一个疲惫的人低头刷手机，包上挂着毛绒小搭子；字幕\"成年人的崩溃，只需要一个不会说话的朋友\"\n场景种草(3-12s)：手捏玩偶→挂回包上→出门→路人微笑；字幕\"把它挂在包上，像带了个小搭子\"\n卖点锚定(12-18s)：特写材质与挂扣；字幕\"原创设计、轻巧不掉、可机洗/擦拭\"\n引导下单(18-20s)：弹小黄车；字幕\"给自己一点小确幸 🧸 现在下单\"\n要求：把字幕分别输出泰语版和英语版，保留情绪语气，不要直译腔。",
  "vars": [],
  "timing": "上架做挂车视频时"
 },
 {
  "no": 3,
  "title": "英文标题（SEO＋情绪）",
  "role": "内容官",
  "template": "Cute Plush Bag Charm, [Animal/Fruit] Keychain Pendant, Soft Emotional Companion Doll for Backpack Handbag, Kawaii Gift for Her",
  "vars": [],
  "timing": "写Listing标题时"
 },
 {
  "no": 4,
  "title": "五点描述（把功能翻成情绪）",
  "role": "内容官",
  "template": "✦ YOUR LITTLE COMPANION: A soft, smiling friend that goes everywhere with you — a tiny comfort on stressful days, no words needed.\n✦ CARRY YOUR MOOD: Clip it to your bag, keys or desk; turns an ordinary backpack into a conversation starter.\n✦ GIFT THAT SAYS \"I GET YOU\": Perfect for birthdays, self-care treats, or cheering up a friend who needs a hug.\n✦ SOFT & LIGHT: High-density plush, ~40g, cozy to touch, sturdy clasp that stays put.\n✦ ORIGINAL DESIGN: Thoughtful details and gentle colors — not a mass-market copy. Spot-clean friendly.",
  "vars": [],
  "timing": "写Listing五点时"
 },
 {
  "no": 5,
  "title": "主图/场景图生成",
  "role": "内容官",
  "template": "Product photography of a cute original [animal/fruit] plush bag charm clipped to a canvas tote bag, soft pastel macaron colors, warm natural daylight, cozy cafe desk background, shallow depth of field, lifestyle emotional warmth, realistic photo, no text, no watermark. 另外生成3张：①纯白底主图 ②挂在背包上的街拍 ③作为礼物捧在手心的特写。",
  "vars": [],
  "timing": "做主图/场景图时"
 },
 {
  "no": 6,
  "title": "15 秒带货短视频（情绪钩子）",
  "role": "内容官",
  "template": "0-3s｜镜头：一个人低头刷手机、表情疲惫，背包上挂着这个小玩偶\n     字幕：\"成年人的崩溃，有时候只需要一个不会说话的朋友\"\n3-8s｜特写：手轻轻捏一下玩偶、挂回包上，跟着人出门\n     字幕：\"把它挂在包上，像带了个小搭子\"\n8-13s｜街拍：路人微笑、朋友指着问\"哪买的\"\n     字幕：\"它替我说了那句不好意思开口的话\"\n13-15s｜定格＋行动：\"给自己一点小确幸 🧸\"",
  "vars": [],
  "timing": "做15秒带货视频时"
 },
 {
  "no": 7,
  "title": "晚间 20 分钟复盘直播流程",
  "role": "通用",
  "template": "【开场 2分】今天日期 + 一句话状态（不装，真实）\n【进度 8分】对照今日清单逐条说：哪几条打勾、哪几条没做完、为什么（照实）\n【真实数据 5分】今天花了多少钱、联系几家货源、提报几款、有无核价/咨询\n【踩坑+决策 3分】今天学到的一个坑 + 明天要改的一件事\n【收尾 2分】立明天第一个 flag，邀请观众一起打卡\n铁律：不谈\"月入十万\"，只谈今天真实发生的数字。",
  "vars": [
   "开场 2分",
   "进度 8分",
   "真实数据 5分",
   "踩坑+决策 3分",
   "收尾 2分"
  ],
  "timing": "晚间复盘直播时"
 },
 {
  "no": 8,
  "title": "情报官（市场机会扫描）",
  "role": "情报官",
  "template": "你是我的跨境市场情报官。我准备用 Temu 全托管（A轨，先跑出单）+ Shopee 东南亚（B轨，做利润）双轨起步，货源走 1688 跨境专供一件代发。\n请针对品类【家居收纳】做一次机会扫描，目标市场【美国 / 东南亚二选一】，输出：\n1) 近90天需求趋势与季节性判断，并说明判断依据；\n2) 5个\"竞争小、需求稳\"的细分机会，每个给出：建议零售价区间、1688参考进货价、重量区间、预估毛利、退货风险；\n3) 从竞品差评里提炼3个高频痛点，以及我能做的差异化点；\n4) 上架前必须确认的合规项（目标市场）。\n用表格输出，最后给出你推荐的Top 2并说明理由。数据不确定的地方标注\"需核实\"，不要编造。",
  "vars": [
   "家居收纳",
   "美国 / 东南亚二选一"
  ],
  "timing": "市场机会扫描时"
 },
 {
  "no": 9,
  "title": "选品官（利润筛选与双轨定价）",
  "role": "选品官",
  "template": "你是我的跨境选品官。以下是我从情报官拿到的候选品清单【粘贴清单】，货源走 1688 一件代发。\n请按我的硬标准筛出5个可上品：单件进货价≤30元、重量≤500g、预估退货率≤5%、毛利率≥40%（售价减进货、物流、平台佣金后）。\n对每个入选品输出：品名、1688进货价、Temu建议供货价、Shopee建议售价、单件预估净利、物流方式建议。\n最后明确告诉我：哪几个先上A轨（Temu跑量验证），哪几个同步上B轨（Shopee做利润）。数据缺失处标注\"待核实\"，不要编造。",
  "vars": [
   "粘贴清单"
  ],
  "timing": "候选品利润筛选时"
 },
 {
  "no": 10,
  "title": "三问厂家筛供货商",
  "role": "选品官",
  "template": "你好，我做跨境电商（Temu/Shopee），想找这款【品名】长期合作，先问三个问题：\n1) 支持一件代发吗？能否贴我自己的包装/吊牌（中性包装）？\n2) 5件/10件能起订测款吗？测款后返单的阶梯价是多少？\n3) 这个款有没有侵权风险（图案/IP）？能不能提供原创款或来图定制？\n另外请发：实拍视频、重量尺寸、材质、能否48小时发货、是否支持7天无理由。\n我先小批量测款，跑得好长期返单。",
  "vars": [
   "品名"
  ],
  "timing": "1688验厂询价时"
 },
 {
  "no": 11,
  "title": "情绪价值选品决策",
  "role": "选品官",
  "template": "我要做一个跨境情绪价值品类，平台【Temu全托管 A轨 / Shopee东南亚 B轨】，目标市场【菲律宾/泰国/美国】。\n请按以下框架推荐5个候选品，并给出最终Top1：\n1) 情绪价值类型：属于陪伴型/悦己型/仪式感/社交货币 哪一类？能否被人格化、被晒出来？\n2) 内容引爆力：能否用15秒短视频直观展示\"前后的情绪变化\"？\n3) 目标人群：这个市场的性别比例、主力年龄、消费能力、愿为哪类情绪买单？\n4) 硬指标：进货价≤30元、重量≤500g、退货率≤5%、毛利率≥40%。\n5) 合规红线：是否涉IP侵权、清真认证、功效承诺、欧盟EPR/欧代？\n最后给出Top1及理由，并写一句\"情绪价值主张\"（不是功能，是买家买后获得的那个感觉）。\n数据不确定处标注\"需核实\"，不要编造。",
  "vars": [
   "Temu全托管 A轨 / Shopee东南亚 B轨",
   "菲律宾/泰国/美国"
  ],
  "timing": "情绪价值选品决策时"
 },
 {
  "no": 12,
  "title": "蓝海选品分析",
  "role": "情报官",
  "template": "你是资深跨境电商选品分析师。目标市场：【美国】，\n平台：【速卖通】，预算：【单品进货价≤30元】，\n品类方向：【手机配件】。\n请输出：1) 该品类当前需求趋势与季节性；\n2) 3个竞争小、需求稳的细分机会；\n3) 每个机会的预计售价区间、毛利空间、\n   物流重量区间、退货风险；\n4) 常见差评痛点与可做差异化的点；\n5) 需要哪些合规认证。用表格呈现。",
  "vars": [
   "美国",
   "速卖通",
   "单品进货价≤30元",
   "手机配件"
  ],
  "timing": "蓝海品类分析时"
 },
 {
  "no": 13,
  "title": "多语言 Listing",
  "role": "内容官",
  "template": "为以下产品写速卖通英文 Listing。\n产品：【便携折叠防晒帽，UPF50+，透气网眼，\n可调节搭扣，可定制logo】\n卖点：【轻、可折叠、防紫外线、多场景】\n目标买家：【欧美户外/音乐节人群】\n要求：1) 1个突出核心关键词的标题(≤128字符)；\n2) 5条五点描述，每条以大写短语开头；\n3) 埋入长尾词 bucket hat、custom trucker hat；\n4) 语气专业但口语化，避免夸大宣传；\n5) 附德语、法语、西语本地化版本(非直译)。",
  "vars": [
   "便携折叠防晒帽，UPF50+，透气网眼，\n可调节搭扣，可定制logo",
   "轻、可折叠、防紫外线、多场景",
   "欧美户外/音乐节人群"
  ],
  "timing": "速卖通多语Listing时"
 },
 {
  "no": 14,
  "title": "商品场景图",
  "role": "内容官",
  "template": "Product photography of 【a foldable UPF50+\nsun hat】, placed in 【a sunny outdoor music\nfestival setting】, natural daylight, clean\nminimalist background, high detail fabric\ntexture, commercial e-commerce main image,\ncentered composition, 4:3 aspect ratio,\nno text, no watermark, photorealistic.",
  "vars": [
   "a foldable UPF50+\nsun hat",
   "a sunny outdoor music\nfestival setting"
  ],
  "timing": "商品场景图生成时"
 },
 {
  "no": 15,
  "title": "多语客服模板",
  "role": "客服官",
  "template": "为跨境店铺写多语言客服回复模板，\n languages：【英语、西班牙语、法语】，\n场景：1) 物流到哪了；2) 如何退货；\n3) 尺寸/规格咨询；4) 催发货；\n5) 差评安抚。要求语气礼貌、简洁，\n每条附中文对照，方便我审核后录入 AI 客服知识库。",
  "vars": [
   "英语、西班牙语、法语"
  ],
  "timing": "搭建AI客服知识库时"
 },
 {
  "no": 16,
  "title": "周报分析",
  "role": "数据官",
  "template": "以下是我本周店铺数据【粘贴数据】。\n请：1) 计算点击率、转化率、退款率环比变化；\n2) 找出表现最好和最差的3个SKU并分析原因；\n3) 指出点击高转化低的商品可能卡在哪；\n4) 给出下周3条可执行优化建议；\n5) 用简洁表格+要点呈现，别写空话。",
  "vars": [
   "粘贴数据"
  ],
  "timing": "周报复盘时"
 }
];

// ============================================================
// Phase 3 决策辅助 · 参数配置
// ------------------------------------------------------------
// 评分权重合计 100；定价参数默认按 TikTok Shop 越南站自运营 POP。
// 佣金率等数字是行业常见参考值，实际以后台为准，界面会给"需核实"提示。
// ============================================================
const DECISION_CFG = PROFILE?.decision ? {
  ...PROFILE.decision,
  // 兼容 app.js 中 ROI 的 gmvPerCreator 字段名
  roi: {
    samples: PROFILE.decision.roi?.samples ?? 5,
    sampleCost: PROFILE.decision.roi?.sampleCost ?? 12,
    commission: PROFILE.decision.roi?.commission ?? 15,
    gmvPerCreator: PROFILE.decision.roi?.gmv ?? 600
  }
} : {
  // 兜底默认值（配置缺失时保证可用）
  weights: { margin: 25, price: 12, weight: 13, returns: 15, compliance: 20, emotion: 15 },
  emotionBase: { "陪伴型": 9, "悦己型": 8, "仪式感": 7, "社交货币": 8, "灵学寄托": 6 },
  pricing: { shipping: 2.5, commission: 5, payment: 1, targetMargin: 40, fx: 3600, cost: 9 },
  roi: { samples: 5, sampleCost: 12, commission: 15, gmvPerCreator: 600 }
};

// ============================================================
// Phase 4 全链路向导 · 7 步（对应飞书 SOP 1-7）
// ------------------------------------------------------------
// steps[i].tasks 每项 { t:任务, hint:怎么做 }
// steps[i].links 每项 { label, view:跳转视图 / prompt:调用提示词 / href:外链 }
// 勾选状态存 localStorage，不写回飞书。
// ============================================================
const JOURNEY = [
  {
    id: 'restore', icon: '🔧', sop: 'SOP-1', title: '第 1 步 · 店铺恢复激活',
    goal: '让越南站从"停用"恢复到"能上品"',
    desc: '保证金已缴，这一步是把权限完全恢复、把新商权益领到手。当前最高优先级。',
    tasks: [
      { t: '核实保证金到账（资产 → 保证金）', hint: '后台资产页确认金额与到账时间' },
      { t: '等待 48 小时权限自动恢复', hint: '缴清后通常 48h 内恢复运营' },
      { t: '48h 未恢复 → 提交申诉', hint: '附缴费凭证，走违规通知里的申诉入口' },
      { t: '补齐激活配置（收款/物流/退货地址）', hint: '后台开店任务清单逐项打勾' },
      { t: '领取 90 天免佣（入驻 30 天内）', hint: '新商权益，过期作废，优先领' }
    ],
    links: [
      { label: '看手册·当前主线', view: 'chapters' },
      { label: '打开卖家后台', href: 'https://seller.tiktokshopglobalselling.com/homepage?shop_region=VN' }
    ]
  },
  {
    id: 'select', icon: '🔍', sop: 'SOP-2', title: '第 2 步 · 选品与验厂',
    goal: '锁定 3 款能上、合规、有情绪价值的品',
    desc: '用评分卡定方向，用三问话术筛供应商。避开 Labubu / Jellycat / 动漫 IP 侵权。',
    tasks: [
      { t: '看评分卡，锁定 Top 候选品', hint: '去决策辅助看 6 维打分，>75 可上' },
      { t: '1688 搜关键词，筛供应商', hint: '回头率≥30% / 好评≥99% / 48h发货' },
      { t: '旺旺三问厂家', hint: '代发+中性包装 / 测款阶梯价 / 侵权风险' },
      { t: '索取实拍视频、重量尺寸、材质', hint: '确认与 Listing 描述一致' },
      { t: '确认一件代发，不囤货', hint: '前期零库存跑通链路' }
    ],
    links: [
      { label: '看评分卡', view: 'decision' },
      { label: '提示词#10 三问厂家', prompt: 10 },
      { label: '提示词#11 情绪选品', prompt: 11 }
    ]
  },
  {
    id: 'listing', icon: '📝', sop: 'SOP-3', title: '第 3 步 · 上架商品',
    goal: '把选好的品变成能卖的 Listing',
    desc: '内容官出标题五点、生成主图，翻译官本地化，再用定价器算出越南盾价格后上架 3-5 款。',
    tasks: [
      { t: '内容官出英文标题 + 五点描述', hint: '把功能翻成情绪，去提示词 #03 #04' },
      { t: '生成主图 / 场景图', hint: '提示词 #05，白底主图+场景图' },
      { t: '翻译官本地化为越南语/泰语', hint: '去机翻腔，用本地电商表达' },
      { t: '用定价器算出售价（含 VND）', hint: '去决策辅助填进货价与费率' },
      { t: '上架 3-5 款，填满关键属性', hint: '越南站按 VND 满减门槛定价' }
    ],
    links: [
      { label: '提示词#03 标题', prompt: 3 },
      { label: '提示词#05 主图', prompt: 5 },
      { label: '定价计算器', view: 'decision' }
    ]
  },
  {
    id: 'creator', icon: '🤝', sop: 'SOP-4', title: '第 4 步 · 达人分销',
    goal: '用寄样换挂车视频，跑出第一批内容',
    desc: '建达人名单 → 本地语言建联 → 寄样换视频 → 筛素材 → Spark Ads 放大。寄样前先用 ROI 测算。',
    tasks: [
      { t: '建 20 个达人名单（粉丝1k-10w）', hint: '优先垂类、互动率高的中小达人' },
      { t: '本地语言建联私信', hint: '提示词 #01，礼貌/口语/简短各一版' },
      { t: '用 ROI 测算决定是否寄样', hint: '去决策辅助填寄样成本与预估GMV' },
      { t: '免费寄样换挂车视频', hint: '1-2 件/人，明确挂车要求' },
      { t: '筛优质素材投 Spark Ads', hint: '只投跑出自然播放的素材' }
    ],
    links: [
      { label: '提示词#01 建联', prompt: 1 },
      { label: '提示词#02 挂车脚本', prompt: 2 },
      { label: '达人ROI测算', view: 'decision' }
    ]
  },
  {
    id: 'daily', icon: '📅', sop: 'SOP-5', title: '第 5 步 · 早晚复盘',
    goal: '形成每天"下指令—照实记录"的节奏',
    desc: '早 20 分钟下指令，晚 20 分钟照实复盘直播，把真实数字记进每日看板。只谈数字，不画饼。',
    tasks: [
      { t: '早上 20 分钟：对照清单下指令', hint: '把今天要做的派给对应 AI 岗位' },
      { t: '晚上 20 分钟：按 #7 流程复盘', hint: '开场→进度→真实数据→踩坑→立flag' },
      { t: '记录真实数字到每日看板', hint: '花钱/联系货源/提报款数/咨询数' },
      { t: '勾选今日看板完成项', hint: '去今日作战看板打勾' }
    ],
    links: [
      { label: '提示词#07 复盘流程', prompt: 7 },
      { label: '今日作战看板', view: 'board' }
    ]
  },
  {
    id: 'weekly', icon: '📊', sop: 'SOP-6', title: '第 6 步 · 周报复盘',
    goal: '用数据决定砍款还是加预算',
    desc: '数据官用 #16 算环比、做 SKU 归因、给优化建议，最后落到"砍款/加预算"的决策。',
    tasks: [
      { t: '导出本周店铺数据', hint: '订单/点击/转化/退款，手动或ERP导出' },
      { t: '数据官用 #16 算环比', hint: '点击率/转化率/退款率变化' },
      { t: '找出最好与最差 3 个 SKU', hint: '归因到素材/价格/品本身' },
      { t: '给出 3 条可执行优化建议', hint: '拒绝空话，落到动作' },
      { t: '决策：砍款 / 加预算', hint: '把决策写进飞书情报课表或看板' }
    ],
    links: [
      { label: '提示词#16 周报分析', prompt: 16 },
      { label: '每日作战看板', view: 'board' }
    ]
  },
  {
    id: 'intel', icon: '🛰', sop: 'SOP-7', title: '第 7 步 · 情报甄别',
    goal: '让信息源可控，不被过时/无出处的消息带偏',
    desc: '只扫官方④群，课程与政策写进情报课表，过时或无出处的一律不采信。⑤群已解散不参考。',
    tasks: [
      { t: '只扫 TikTok Shop 东南亚跨境圈④群', hint: '⑤群已解散，存档不参考' },
      { t: '课程政策写入情报课表', hint: '去飞书实时数据看情报课表' },
      { t: '标注出处与日期', hint: '无出处不采信' },
      { t: '过时信息剔除', hint: '政策类以最新为准' }
    ],
    links: [
      { label: '飞书·情报课表', view: 'sync' },
      { label: '提示词#08 情报扫描', prompt: 8 }
    ]
  }
];
