#!/usr/bin/env bash
# ============================================================
# 把本地仓库推送到 GitHub 并开启 Pages（档位一）
# ------------------------------------------------------------
# 前置：本机已安装 gh 且已登录（gh auth login）
# 用法：bash scripts/push_to_github.sh <仓库名> [用户名]
#   例：bash scripts/push_to_github.sh crossborder-command-center
# ============================================================
set -e

REPO_NAME="${1:-crossborder-command-center}"
OWNER="${2:-}"

cd "$(dirname "$0")/.."

# 1. 检查 gh 登录
if ! gh auth status >/dev/null 2>&1; then
  echo "✗ 尚未登录 GitHub。请先执行：gh auth login"
  echo "  按提示选 GitHub.com → HTTPS → 浏览器登录（或粘贴 token）。"
  exit 1
fi

# 2. 取当前用户名
if [ -z "$OWNER" ]; then
  OWNER=$(gh api user --jq .login)
fi

echo "▶ 仓库: $OWNER/$REPO_NAME"

# 3. 创建远端仓库（若不存在）
if gh repo view "$OWNER/$REPO_NAME" >/dev/null 2>&1; then
  echo "  仓库已存在，跳过创建"
else
  gh repo create "$OWNER/$REPO_NAME" --public --source=. --remote=origin --push
  echo "✓ 仓库已创建并推送"
fi

# 4. 若已存在则确保 remote 正确并推送
if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin "https://github.com/$OWNER/$REPO_NAME.git"
fi
git push -u origin main 2>/dev/null || git push -u origin master

# 5. 开启 GitHub Pages
gh api -X POST "repos/$OWNER/$REPO_NAME/pages" \
  -f 'source[branch]=main' -f 'source[path]=/' >/dev/null 2>&1 || \
gh api -X POST "repos/$OWNER/$REPO_NAME/pages" \
  -f 'source[branch]=master' -f 'source[path]=/' >/dev/null 2>&1 || true

echo ""
echo "✅ 完成！稍等 1-2 分钟后访问："
echo "   https://$OWNER.github.io/$REPO_NAME/"
echo ""
echo "⚠ 注意：API Key 只存在你自己的浏览器，不会随仓库公开；"
echo "   但每次换设备需重新填入（这是档位一的已知限制）。"
