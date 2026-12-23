#!/usr/bin/env bash
# ============================================================
# 把本地仓库推送到 GitHub 并开启 Pages（档位一）
# ------------------------------------------------------------
# 支持两种授权方式：
#   方式 A（推荐·免交互）：export GITHUB_TOKEN=你的token
#                          bash scripts/push_to_github.sh <仓库名> [用户名]
#   方式 B（本机已 gh 登录）：bash scripts/push_to_github.sh <仓库名> [用户名]
#
# 安全：token 只经环境变量/内存传递，不写入 .git/config、不落盘、不进 git 提交。
# ============================================================
set -e

REPO_NAME="${1:-crossborder-command-center}"
OWNER="${2:-}"
USE_TOKEN=0

cd "$(dirname "$0")/.."
BRANCH=$(git branch --show-current)

if [ -n "${GITHUB_TOKEN:-}" ]; then
  USE_TOKEN=1
  echo "▶ 授权方式：Personal Access Token（仅内存使用）"
elif gh auth status >/dev/null 2>&1; then
  echo "▶ 授权方式：gh 已登录"
else
  echo "✗ 未提供授权。二选一："
  echo "   A) export GITHUB_TOKEN=<你的token> 再运行本脚本"
  echo "   B) 先执行 gh auth login"
  exit 1
fi

api() {
  # $1=method $2=path [$3..]=curl 参数
  local method="$1"; shift
  local path="$1"; shift
  if [ "$USE_TOKEN" = 1 ]; then
    curl -sS -X "$method" "https://api.github.com$path" \
      -H "Authorization: Bearer $GITHUB_TOKEN" \
      -H "Accept: application/vnd.github+json" \
      -H "X-GitHub-Api-Version: 2022-11-28" "$@"
  else
    gh api -X "$method" "$path" "$@"
  fi
}

# 1. 取用户名
if [ -z "$OWNER" ]; then
  if [ "$USE_TOKEN" = 1 ]; then
    OWNER=$(api GET /user | python3 -c 'import sys,json;print(json.load(sys.stdin)["login"])')
  else
    OWNER=$(gh api user --jq .login)
  fi
fi

echo "▶ 目标仓库: $OWNER/$REPO_NAME  (分支: $BRANCH)"

# 2. 创建公开仓库（若不存在）
CREATE_OUT=$(api POST /user/repos -f "{\"name\":\"$REPO_NAME\",\"private\":false}" 2>/dev/null || true)
if echo "$CREATE_OUT" | grep -q '"full_name"'; then
  echo "✓ 仓库已创建"
elif echo "$CREATE_OUT" | grep -q 'already exists'; then
  echo "  仓库已存在，跳过创建"
elif [ -z "$CREATE_OUT" ]; then
  echo "  仓库可能已存在或创建接口无返回，继续尝试推送"
else
  echo "ℹ 创建仓库返回: $(echo "$CREATE_OUT" | head -c 200)"
fi

# 3. 设置 remote（不含 token）
if ! git remote get-url origin >/dev/null 2>&1; then
  git remote add origin "https://github.com/$OWNER/$REPO_NAME.git"
fi

# 4. 推送（token 通过临时 header 传入，不落 .git/config）
if [ "$USE_TOKEN" = 1 ]; then
  git -c "http.extraheader=AUTHORIZATION: bearer $GITHUB_TOKEN" push -u origin "$BRANCH"
else
  git push -u origin "$BRANCH"
fi
echo "✓ 代码已推送"

# 5. 开启 GitHub Pages
PAGES_OUT=$(api POST "/repos/$OWNER/$REPO_NAME/pages" \
  -f "{\"source\":{\"branch\":\"$BRANCH\",\"path\":\"/\"}}" 2>/dev/null || true)
if echo "$PAGES_OUT" | grep -q '"url"'; then
  echo "✓ GitHub Pages 已开启"
else
  echo "ℹ Pages 状态: $(echo "$PAGES_OUT" | head -c 200)（若已开启可忽略）"
fi

echo ""
echo "✅ 完成！稍等 1-2 分钟后访问："
echo "   https://$OWNER.github.io/$REPO_NAME/"
echo ""
echo "⚠ 注意：API Key 只存在你自己的浏览器，不会随仓库公开；"
echo "   但每次换设备需重新填入（这是档位一的已知限制）。"
