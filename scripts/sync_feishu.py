#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
============================================================
跨境指挥作战室 · Phase 2 数据同步脚本
------------------------------------------------------------
作用：把飞书多维表格「指挥中枢」6 张表 → 拉取为本地数据文件，
      供可视化驾驶舱直接读取，实现"飞书 → 驾驶舱"单向自动同步。

用法（在本项目根目录执行）：
    python3 scripts/sync_feishu.py

依赖：已安装并授权的 lark-cli（lark-cli auth status 中 user 为 ready）。
安全：脚本内不含任何 API Key / 密码；飞书身份完全交给本机 lark-cli。
输出：
    data/feishu-sync.json   结构化数据（供其它工具/后续接后端用）
    data/feishu-sync.js     同一份数据挂到 window.FEISHU_SYNC，
                            用 <script> 加载，解决本地 file:// 双击无法 fetch 的问题
============================================================
"""

import json
import subprocess
import sys
from datetime import datetime, timedelta, timezone

# 飞书「指挥中枢」Base（表 token 是公开标识，不是密钥；权限由本机授权控制）
BASE_TOKEN = "IwngbijN0a96jvsTLlfc0bgInod"

# 6 张表的 key → (中文名, table_id)
TABLE_MAP = {
    "prompts":     ("提示词库",     "tblLvx8u0qPfOP0b"),
    "selection":   ("选品数据库",   "tblmuT4h9fcDMxbf"),
    "assets":      ("内容素材库",   "tblHF0x13wwvKUpH"),
    "board":       ("每日作战看板", "tblwb0nD48ThUiIX"),
    "intel":       ("情报课表",     "tbl7nLQlYFPljKsy"),
    "sop":         ("SOP 任务清单", "tbl1bjk5DTtksXzA"),
}

BASE_DIR = None  # 运行时填入项目根目录


def load_profile():
    """从 profile.json 读取飞书 token 与表映射（配置驱动，换库不改代码）。"""
    cfg_path = __import__("os").path.join(BASE_DIR, "profile.json")
    if not __import__("os").path.exists(cfg_path):
        return None
    with open(cfg_path, encoding="utf-8") as f:
        cfg = json.load(f)
    fs = cfg.get("feishu", {})
    base_token = fs.get("baseToken")
    tables = {t["key"]: (t["name"], t["token"]) for t in fs.get("tables", []) if t.get("token")}
    return base_token, tables


def clean(val):
    """把飞书返回值整理成前端好用的标量：多选数组→'、'拼接；None→''。"""
    if val is None:
        return ""
    if isinstance(val, list):
        return "、".join("" if v is None else str(v) for v in val)
    return val


def fetch_table(table_id):
    """调用 lark-cli 拉一张表，返回 (fields, rows, error)。"""
    cmd = [
        "lark-cli", "base", "+record-list",
        "--as", "user",
        "--base-token", BASE_TOKEN,
        "--table-id", table_id,
        "--format", "json",
    ]
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
    except FileNotFoundError:
        return [], [], "未找到 lark-cli，请先安装并授权"
    except subprocess.TimeoutExpired:
        return [], [], "拉取超时（60s）"

    if p.returncode != 0:
        return [], [], (p.stderr or p.stdout or f"退出码 {p.returncode}").strip()[:300]

    try:
        payload = json.loads(p.stdout)
    except json.JSONDecodeError:
        return [], [], "返回不是合法 JSON"

    if not payload.get("ok"):
        return [], [], f"接口返回失败：{str(payload)[:200]}"

    data = payload.get("data", {}) or {}
    fields = data.get("fields", []) or []
    raw_rows = data.get("data", []) or []
    rows = []
    for raw in raw_rows:
        if isinstance(raw, list) and len(raw) == len(fields):
            rows.append({f: clean(v) for f, v in zip(fields, raw)})
        elif isinstance(raw, dict):
            rows.append({k: clean(v) for k, v in raw.items()})
    return fields, rows, None


def main():
    global BASE_DIR
    # 脚本位于 <项目根>/scripts/ 下
    here = __import__("os").path.dirname(__import__("os").path.abspath(__file__))
    BASE_DIR = __import__("os").path.dirname(here)
    data_dir = __import__("os").path.join(BASE_DIR, "data")
    __import__("os").makedirs(data_dir, exist_ok=True)

    # 优先从 profile.json 读取配置；缺失则回退到脚本内置值
    profile = load_profile()
    global BASE_TOKEN
    table_map = TABLE_MAP
    if profile:
        cfg_token, cfg_tables = profile
        if cfg_token:
            BASE_TOKEN = cfg_token
        if cfg_tables:
            table_map = cfg_tables
        print(f"  配置源: profile.json（{len(table_map)} 张表）")
    else:
        print("  配置源: 脚本内置默认（未找到 profile.json）")

    print(f"▶ 开始同步飞书「指挥中枢」→ 驾驶舱  ({BASE_TOKEN})")
    tables = {}
    has_error = False
    for key, (name, tid) in table_map.items():
        fields, rows, err = fetch_table(tid)
        if err:
            has_error = True
            print(f"  ✗ {name:<10} 失败：{err}")
            tables[key] = {"name": name, "tableId": tid, "fields": [], "rows": [], "error": err}
        else:
            print(f"  ✓ {name:<10} {len(rows):>3} 条 · {len(fields)} 字段")
            tables[key] = {"name": name, "tableId": tid, "fields": fields, "rows": rows}

    now = datetime.now(timezone(timedelta(hours=8)))
    synced_at = now.strftime("%Y-%m-%d %H:%M:%S")
    total = sum(len(t["rows"]) for t in tables.values())

    result = {
        "syncedAt": synced_at,
        "source": "飞书多维表格「指挥中枢」",
        "baseToken": BASE_TOKEN,
        "totalRecords": total,
        "tables": tables,
    }

    json_path = __import__("os").path.join(data_dir, "feishu-sync.json")
    js_path = __import__("os").path.join(data_dir, "feishu-sync.js")

    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    # JS 版本用 script 标签加载，本地 file:// 双击也能读
    with open(js_path, "w", encoding="utf-8") as f:
        f.write("/* 自动生成，请勿手动编辑。运行 python3 scripts/sync_feishu.py 刷新。 */\n")
        f.write("window.FEISHU_SYNC = ")
        json.dump(result, f, ensure_ascii=False, indent=2)
        f.write(";\n")

    print(f"\n✅ 同步完成：共 {total} 条记录，同步时间 {synced_at}")
    print(f"   → {json_path}")
    print(f"   → {js_path}")
    if has_error:
        print("\n⚠ 部分表拉取失败，以上文件仍已写入（失败表为空），可稍后重试。")
        sys.exit(2)


if __name__ == "__main__":
    main()
