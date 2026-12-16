#!/usr/bin/env bash
# ==============================================================================
# Script: Xác minh tệp GitHub Pages trong /docs, commit và push lên nhánh deploy
# ==============================================================================
set -euo pipefail

# Kiểm tra các tệp thiết yếu trong /docs trước khi commit và deploy
for required in docs/index.html docs/404.html docs/.nojekyll docs/CNAME docs/database.json docs/images/logo.png; do
  if [ ! -f "$required" ]; then
    echo "Lỗi: Thiếu tệp bắt buộc trong /docs: ${required}"
    exit 1
  fi
done

IMG_COUNT=$(find docs/images -type f | wc -l | tr -d ' ')
echo "Xác minh /docs thành công: đủ index.html, 404.html, .nojekyll, CNAME, database.json và ${IMG_COUNT} ảnh."

if [ "${BRANCH_NAME:-deploy}" != "deploy" ]; then
  echo "Đang build từ nhánh ${BRANCH_NAME}, bỏ qua commit /docs (chỉ đóng gói và deploy GitHub Pages)."
  exit 0
fi

git add -A -f docs

if ! git diff --cached --quiet -- docs; then
  git config user.name "github-actions[bot]"
  git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
  git commit -m "chore: tự động build thư mục /docs [skip ci]"
  git push origin HEAD:deploy
  echo "Đã commit và push thư mục /docs lên nhánh deploy."
else
  echo "Không có thay đổi trong thư mục /docs, bỏ qua commit."
fi
