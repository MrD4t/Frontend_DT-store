#!/usr/bin/env bash
# ==============================================================================
# Script: Kiểm tra và xử lý xung đột (conflict) giữa nhánh PR và nhánh deploy
# - Nếu KHÔNG có conflict: không push merge commit ngược lại nhánh PR (giữ nhánh new++ sạch)
# - Chỉ khi THỰC SỰ có conflict mới tự động xử lý và push lên nhánh PR để có thể merge
# ==============================================================================
set -euo pipefail

HEAD_REF="${HEAD_REF:?Thiếu biến môi trường HEAD_REF}"

git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

git fetch origin deploy

CONFLICT_FIXED="false"
CONFLICT_FILES=""

if ! git merge --no-edit origin/deploy; then
  CONFLICT_FILES=$(git diff --name-only --diff-filter=U | tr '\n' ', ' | sed 's/, $//')
  echo "Phát hiện xung đột ở: ${CONFLICT_FILES}"

  while IFS= read -r file; do
    [ -z "$file" ] && continue
    if [[ "$file" == docs/* || "$file" == "tsconfig.tsbuildinfo" ]]; then
      # Thư mục /docs sẽ được build lại hoàn toàn trên nhánh deploy
      git checkout --theirs -- "$file" 2>/dev/null || git rm -f -- "$file" 2>/dev/null || true
      git add -A -- "$file" 2>/dev/null || true
    else
      # Ưu tiên giữ thay đổi mới từ nhánh PR
      git checkout --ours -- "$file" 2>/dev/null || git rm -f -- "$file" 2>/dev/null || true
      git add -A -- "$file" 2>/dev/null || true
    fi
  done < <(git diff --name-only --diff-filter=U)

  git commit -m "chore: tự động đồng bộ deploy và xử lý xung đột [skip ci]"
  git push origin "HEAD:${HEAD_REF}"
  CONFLICT_FIXED="true"
else
  # Không có xung đột -> hoàn tác merge thử tại local, không đẩy merge commit thừa lên nhánh new++
  git reset --hard "origin/${HEAD_REF}"
  echo "Không có xung đột với nhánh deploy. Giữ nguyên lịch sử nhánh ${HEAD_REF}."
fi

echo "conflict_fixed=${CONFLICT_FIXED}" >> "$GITHUB_OUTPUT"
echo "conflict_files=${CONFLICT_FILES}" >> "$GITHUB_OUTPUT"
