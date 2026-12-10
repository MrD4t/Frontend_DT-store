#!/usr/bin/env bash
# ==============================================================================
# Script: Gửi Review chi tiết, tự động Merge PR vào deploy & kích hoạt build /docs
# ==============================================================================
set -euo pipefail

: "${GH_TOKEN:?Thiếu biến môi trường GH_TOKEN}"
: "${PR_NUMBER:?Thiếu biến môi trường PR_NUMBER}"
: "${VERIFY_OUTCOME:?Thiếu biến môi trường VERIFY_OUTCOME}"
CONFLICT_FIXED="${CONFLICT_FIXED:-false}"
CONFLICT_FILES="${CONFLICT_FILES:-}"

CHANGED_FILES=$(git diff --name-only origin/deploy...HEAD | wc -l | tr -d ' ')

if [ "$CONFLICT_FIXED" = "true" ]; then
  CONFLICT_MSG="- **Xử lý conflict:** Đã tự động xử lý xung đột tại: \`${CONFLICT_FILES}\`"
else
  CONFLICT_MSG="- **Xử lý conflict:** Không phát hiện xung đột với nhánh \`deploy\` (giữ nguyên nhánh nguồn)"
fi

if [ "$VERIFY_OUTCOME" = "success" ]; then
  BODY="$(printf '### Kết quả tự động Review (GitHub Actions Bot)\n\n- **Số file thay đổi:** %s file\n%s\n- **Kiểm tra TypeScript (`npx tsc -b`):** Đạt\n- **Build `/docs`:** Sẽ được thực hiện riêng trên nhánh `deploy` sau khi merge\n\nTất cả kiểm tra đều thành công. Bot đang tiến hành tự động merge vào nhánh `deploy`.' "$CHANGED_FILES" "$CONFLICT_MSG")"
  gh pr review "$PR_NUMBER" --approve --body "$BODY" || gh pr review "$PR_NUMBER" --comment --body "$BODY"
else
  BODY="$(printf '### Kết quả tự động Review (GitHub Actions Bot)\n\n- **Số file thay đổi:** %s file\n%s\n- **Kiểm tra TypeScript (`npx tsc -b`):** Thất bại\n\nVui lòng kiểm tra log lỗi trong tab Actions trước khi merge vào nhánh `deploy`.' "$CHANGED_FILES" "$CONFLICT_MSG")"
  gh pr review "$PR_NUMBER" --request-changes --body "$BODY" || gh pr review "$PR_NUMBER" --comment --body "$BODY"
  exit 1
fi

# Tự động merge PR vào nhánh deploy
gh pr merge "$PR_NUMBER" --merge || gh pr merge "$PR_NUMBER" --merge --auto

# Kích hoạt workflow build /docs và deploy GitHub Pages trên nhánh deploy
gh workflow run build-docs.yml --ref deploy
