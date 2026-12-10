#!/usr/bin/env bash
# ==============================================================================
# Script: Gửi Review chi tiết, tự động Merge PR vào deploy & kích hoạt build /docs
# ==============================================================================
set -euo pipefail

: "${GH_TOKEN:?Thiếu biến môi trường GH_TOKEN}"
: "${PR_NUMBER:?Thiếu biến môi trường PR_NUMBER}"
: "${VERIFY_OUTCOME:?Thiếu biến môi trường VERIFY_OUTCOME}"
HEAD_REF="${HEAD_REF:-new++}"
CONFLICT_FIXED="${CONFLICT_FIXED:-false}"
CONFLICT_FILES="${CONFLICT_FILES:-}"

# Thống kê số lượng file, dòng thêm/xóa và danh sách commit trong PR
CHANGED_FILES=$(git diff --name-only origin/deploy...HEAD | wc -l | tr -d ' ')
DIFF_SHORTSTAT=$(git diff --shortstat origin/deploy...HEAD | sed 's/^ *//')
[ -z "$DIFF_SHORTSTAT" ] && DIFF_SHORTSTAT="Không có thay đổi mã nguồn"

COMMIT_COUNT=$(git rev-list --count origin/deploy..HEAD)
COMMIT_LIST=$(git log --no-merges --pretty=format:'- `%h` %s' origin/deploy..HEAD | head -n 10)
if [ -z "$COMMIT_LIST" ]; then
  COMMIT_LIST="- *(Không có commit mới ngoài merge commit)*"
elif [ "$COMMIT_COUNT" -gt 10 ]; then
  COMMIT_LIST="${COMMIT_LIST}"$'\n'"- *(và $((COMMIT_COUNT - 10)) commit khác)*"
fi

# Danh sách tệp thay đổi kèm trạng thái (Thêm / Sửa / Xóa / Đổi tên)
FILE_LIST=$(git diff --name-status origin/deploy...HEAD | head -n 20 | awk '
  {
    status = $1
    file = $2
    if (status == "A") label = "[Thêm mới]"
    else if (status == "M") label = "[Chỉnh sửa]"
    else if (status == "D") label = "[Đã xóa]"
    else if (status ~ /^R/) { label = "[Đổi tên]"; file = $2 " -> " $3 }
    else label = "[" status "]"
    printf "- %s `%s`\n", label, file
  }
')
if [ -z "$FILE_LIST" ]; then
  FILE_LIST="- *(Không có tệp thay đổi)*"
elif [ "$CHANGED_FILES" -gt 20 ]; then
  FILE_LIST="${FILE_LIST}"$'\n'"- *(và $((CHANGED_FILES - 20)) tệp khác)*"
fi

if [ "$CONFLICT_FIXED" = "true" ]; then
  CONFLICT_MSG="- **Xử lý xung đột (Conflict):** Đã tự động xử lý xung đột tại: \`${CONFLICT_FILES}\`"
else
  CONFLICT_MSG="- **Xử lý xung đột (Conflict):** Không có xung đột với nhánh \`deploy\` (giữ nguyên nhánh \`${HEAD_REF}\`)"
fi

if [ "$VERIFY_OUTCOME" = "success" ]; then
  TS_STATUS="Đạt"
  SUMMARY_NOTE="Tất cả bước kiểm tra đều **ĐẠT**. Bot đang tiến hành **tự động merge** PR #${PR_NUMBER} vào nhánh \`deploy\` và kích hoạt build \`/docs\` cho GitHub Pages."
else
  TS_STATUS="Thất bại"
  SUMMARY_NOTE="Kiểm tra TypeScript **THẤT BẠI**. Bot dừng merge — vui lòng xem log lỗi trong tab **Actions** và sửa trước khi merge vào \`deploy\`."
fi

BODY="$(printf '### Báo cáo Tự động Review & Merge (GitHub Actions Bot)\n\n#### 1. Thông tin Pull Request\n- **Pull Request:** #%s (`%s` -> `deploy`)\n- **Số commit:** %s commit\n- **Thống kê thay đổi:** %s file (`%s`)\n\n#### 2. Kết quả kiểm tra tự động\n%s\n- **Kiểm tra TypeScript (`npx tsc -b`):** %s\n- **Build & Deploy GitHub Pages:** Sẽ build `/docs` riêng tại nhánh `deploy` sau khi merge\n\n#### 3. Các commit trong PR\n%s\n\n#### 4. Danh sách tệp thay đổi\n%s\n\n---\n%s' \
  "$PR_NUMBER" "$HEAD_REF" "$COMMIT_COUNT" "$CHANGED_FILES" "$DIFF_SHORTSTAT" \
  "$CONFLICT_MSG" "$TS_STATUS" "$COMMIT_LIST" "$FILE_LIST" "$SUMMARY_NOTE")"

if [ "$VERIFY_OUTCOME" = "success" ]; then
  gh pr review "$PR_NUMBER" --approve --body "$BODY" || gh pr review "$PR_NUMBER" --comment --body "$BODY"
else
  gh pr review "$PR_NUMBER" --request-changes --body "$BODY" || gh pr review "$PR_NUMBER" --comment --body "$BODY"
  exit 1
fi

# Tự động merge PR vào nhánh deploy
MERGE_MODE="merge trực tiếp"
if ! gh pr merge "$PR_NUMBER" --merge; then
  gh pr merge "$PR_NUMBER" --merge --auto
  MERGE_MODE="bật chế độ auto-merge"
fi

# Kích hoạt workflow build /docs và deploy GitHub Pages trên nhánh deploy
WORKFLOW_TRIGGER_MSG="Đã kích hoạt workflow \`Build /docs và Deploy GitHub Pages\` trên nhánh \`deploy\`."
if ! gh workflow run build-docs.yml --ref deploy; then
  WORKFLOW_TRIGGER_MSG="Workflow \`Build /docs và Deploy GitHub Pages\` sẽ tự chạy theo sự kiện push trên nhánh \`deploy\`."
fi

# Đăng comment xác nhận sau khi merge thành công
MERGE_COMMENT="$(printf '### Xác nhận Tự động Merge thành công\n\n- **Pull Request:** #%s (`%s` -> `deploy`)\n- **Trạng thái merge:** Đã %s (%s commit, %s file thay đổi)\n- **Bước tiếp theo:** %s' \
  "$PR_NUMBER" "$HEAD_REF" "$MERGE_MODE" "$COMMIT_COUNT" "$CHANGED_FILES" "$WORKFLOW_TRIGGER_MSG")"

gh pr comment "$PR_NUMBER" --body "$MERGE_COMMENT" || true
