/* 自动生成，请勿手动编辑。改 profile.json 后运行 python3 scripts/gen_profile.py */
window.PROFILE = {
  "_readme": "★ 这是全系统唯一的可定制配置源 ★ 换站点/换平台/换费率，只改这个文件。改完运行 python3 scripts/gen_profile.py 生成 profile.js，本地双击 index.html 即生效。通用引擎（app.js/data.js）不需要改。",
  "_profiling_note": "JOURNEY 七步流程骨架属于通用引擎，保留在 data.js；其中的站点/币种/情报源占位符 {{region}} {{currency}} {{group}} 会在渲染时由本文件替换。",
  "site": {
    "name": "跨境指挥作战室",
    "tagline": "从纸面蓝图 → 动态中枢 → 可视化驾驶舱",
    "version": "Phase 4 · 全链路向导",
    "updated": "2026-12-22",
    "handbook": "跨境电商AI通关攻略.html",
    "platform": "TikTok Shop",
    "region": "越南站 VN",
    "currency": "VND",
    "currencySymbol": "₫",
    "currencyLabel": "越南盾参考"
  },
  "feishu": {
    "wikiSpace": "https://zig0q118rk9.feishu.cn/wiki/QbYKw2jVxiUWvlkTpEZcsrsYn8d",
    "base": "https://zig0q118rk9.feishu.cn/base/IwngbijN0a96jvsTLlfc0bgInod",
    "baseToken": "IwngbijN0a96jvsTLlfc0bgInod",
    "docs": [
      {
        "title": "作战总纲",
        "url": "https://zig0q118rk9.feishu.cn/wiki/QbYKw2jVxiUWvlkTpEZcsrsYn8d",
        "desc": "指挥官三层架构 · {{region}}主线 · 冷启动五步"
      },
      {
        "title": "6 个 AI 岗位说明书",
        "url": "https://zig0q118rk9.feishu.cn/wiki/UkHnwJuShiMCzhkJs1HcFw5snEK",
        "desc": "情报/选品/内容/翻译/客服/数据 · 输入→输出→决策点"
      },
      {
        "title": "SOP 手册",
        "url": "https://zig0q118rk9.feishu.cn/wiki/Kbinw9kA9iVMEgkCJD0cLUUXnz9",
        "desc": "7 条标准流程 · 恢复/选品/上架/达人/复盘"
      },
      {
        "title": "情报甄别原则",
        "url": "https://zig0q118rk9.feishu.cn/wiki/DQG4wktOtiEDxRkqyqYcGIpVnoc",
        "desc": "四原则 + 官方群实读存档 · {{group}}为源"
      }
    ],
    "tables": [
      {
        "key": "prompts",
        "name": "提示词库",
        "count": 16,
        "phase": 1,
        "desc": "岗位/场景/调用时机",
        "token": "tblLvx8u0qPfOP0b"
      },
      {
        "key": "selection",
        "name": "选品数据库",
        "count": 5,
        "phase": 2,
        "desc": "进价/毛利/合规/决策",
        "token": "tblmuT4h9fcDMxbf"
      },
      {
        "key": "assets",
        "name": "内容素材库",
        "count": 5,
        "phase": 1,
        "desc": "标题/脚本/主图/私信",
        "token": "tblHF0x13wwvKUpH"
      },
      {
        "key": "board",
        "name": "每日作战看板",
        "count": 5,
        "phase": 2,
        "desc": "早晚指令 · 状态/真实数据",
        "token": "tblwb0nD48ThUiIX"
      },
      {
        "key": "intel",
        "name": "情报课表",
        "count": 4,
        "phase": 2,
        "desc": "官方课程与政策",
        "token": "tbl7nLQlYFPljKsy"
      },
      {
        "key": "sop",
        "name": "SOP 任务清单",
        "count": 7,
        "phase": 3,
        "desc": "7 条流程打勾状态",
        "token": "tbl1bjk5DTtksXzA"
      }
    ]
  },
  "decision": {
    "weights": {
      "margin": 25,
      "price": 12,
      "weight": 13,
      "returns": 15,
      "compliance": 20,
      "emotion": 15
    },
    "emotionBase": {
      "陪伴型": 9,
      "悦己型": 8,
      "仪式感": 7,
      "社交货币": 8,
      "灵学寄托": 6
    },
    "pricing": {
      "shipping": 2.5,
      "commission": 5,
      "payment": 1,
      "targetMargin": 40,
      "fx": 3600,
      "cost": 9
    },
    "roi": {
      "samples": 5,
      "sampleCost": 12,
      "commission": 15,
      "gmv": 600
    }
  },
  "intel": {
    "primaryGroup": "TikTok Shop东南亚跨境圈④",
    "excludedGroup": "⑤高阶群（已解散）"
  }
};
