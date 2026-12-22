#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
把 profile.json（唯一配置源）编译成 profile.js（window.PROFILE），
让本地双击 index.html 也能加载配置，无需后端、无需 fetch。

用法：python3 scripts/gen_profile.py
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

with open(os.path.join(ROOT, "profile.json"), encoding="utf-8") as f:
    cfg = json.load(f)

out = os.path.join(ROOT, "profile.js")
with open(out, "w", encoding="utf-8") as f:
    f.write("/* 自动生成，请勿手动编辑。改 profile.json 后运行 python3 scripts/gen_profile.py */\n")
    f.write("window.PROFILE = ")
    json.dump(cfg, f, ensure_ascii=False, indent=2)
    f.write(";\n")

print(f"✓ 已生成 {out}")
print(f"  站点: {cfg['site']['platform']} · {cfg['site']['region']}")
print(f"  费率: 佣金{cfg['decision']['pricing']['commission']}% / 汇率1:{cfg['decision']['pricing']['fx']}")
