#!/usr/bin/env bash
# 【自研脚本·2026-12-31】打包 dist/ → dist.zip（哪吒 v2 模板要求：zip 内顶层 dist/ 目录含 index.html）
# 用法：bash build.sh   产物=同目录 dist.zip（发布资产名固定 dist.zip）
set -euo pipefail
cd "$(dirname "$0")"
rm -f dist.zip
zip -qr dist.zip dist -x '*/.DS_Store' -x '*/node_modules/*'
ls -la dist.zip
echo "BUILD-DONE（发布资产名固定 dist.zip）"
