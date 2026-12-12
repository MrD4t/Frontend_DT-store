#!/usr/bin/env node
/**
 * Script Tự động Review Code Pull Request Chi Tiết cho dự án Frontend_DT-store
 *
 * Tính năng chính:
 * 1. Kiểm định kỹ thuật: TypeScript (tsc -b), Vite Production Build (đo dung lượng bundle JS/CSS),
 *    và kiểm tra toàn vẹn 13 bảng public/database.json + đối khớp ảnh public/images (phân biệt hoa/thường).
 * 2. Phân tích kiến trúc & viết nhận xét chi tiết cho TỪNG TỆP thay đổi:
 *    - Tự động nhận diện component/hàm/type được thêm hoặc sửa, selector CSS & breakpoint @media,
 *      hoặc chênh lệch số lượng bản ghi từng bảng trong database.json.
 * 3. Quét sâu từng dòng diff (Code Quality, A11y, Security, Convention).
 * 4. Chỉ viết/cập nhật 1 comment báo cáo review chi tiết duy nhất trong Pull Request (không spam khi push thêm commit).
 */

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const COMMENT_MARKER = '<!-- dt-store-pr-code-review -->';
const isDryRun = process.argv.includes('--dry-run');

const PR_NUMBER = process.env.PR_NUMBER || '';
const BASE_REF = process.env.BASE_REF || 'deploy';
const HEAD_REF = process.env.HEAD_REF || 'HEAD';
const GH_TOKEN = process.env.GH_TOKEN || '';
const REPO = process.env.GITHUB_REPOSITORY || '';

function runCmd(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    encoding: 'utf8',
    shell: process.platform === 'win32',
    ...opts,
  });
  return {
    ok: res.status === 0,
    status: res.status ?? 1,
    stdout: (res.stdout || '').trim(),
    stderr: (res.stderr || '').trim(),
    output: `${res.stdout || ''}\n${res.stderr || ''}`.trim(),
  };
}

function git(args) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024 }).trim();
  } catch {
    return '';
  }
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

// 1. Xác định phạm vi so sánh Git
const baseTarget = git(['rev-parse', '--verify', `origin/${BASE_REF}`])
  ? `origin/${BASE_REF}`
  : git(['rev-parse', '--verify', BASE_REF])
  ? BASE_REF
  : 'HEAD~1';
const diffRange = `${baseTarget}...HEAD`;

const shortStat = git(['diff', '--shortstat', diffRange]) || 'Không có thay đổi dòng mã';
const commitLines = git(['log', '--no-merges', '--pretty=format:- `%h` %s (%an)', `${baseTarget}..HEAD`])
  .split(/\r?\n/)
  .filter(Boolean);

// Thống kê +/- từng tệp
const numstatMap = new Map();
for (const line of git(['diff', '--numstat', diffRange]).split(/\r?\n/).filter(Boolean)) {
  const [add, del, rawPath] = line.split('\t');
  if (!rawPath) continue;
  const cleanPath = rawPath.includes(' => ')
    ? rawPath.replace(/\{[^}]* => ([^}]*)\}/, '$1').replace(/.* => /, '')
    : rawPath;
  numstatMap.set(cleanPath, {
    added: add === '-' ? 0 : Number(add),
    deleted: del === '-' ? 0 : Number(del),
    isBinary: add === '-',
  });
}

const changedFiles = git(['diff', '--name-status', diffRange])
  .split(/\r?\n/)
  .filter(Boolean)
  .map((line) => {
    const parts = line.split('\t');
    const status = parts[0];
    const file = status.startsWith('R') ? parts[2] : parts[1];
    const oldFile = status.startsWith('R') ? parts[1] : null;
    const stat = numstatMap.get(file) || { added: 0, deleted: 0, isBinary: false };
    return { status, file, oldFile, ...stat };
  });

// Phân nhóm kiến trúc các tệp thay đổi
function classifyArea(filePath) {
  if (filePath.startsWith('src/pages/admin/')) return 'Trang Quản trị (Admin)';
  if (filePath.startsWith('src/pages/')) return 'Trang Khách hàng (Storefront)';
  if (filePath.startsWith('src/components/')) return 'Component Giao diện (UI)';
  if (filePath.startsWith('src/context/') || filePath.startsWith('src/utils/') || filePath.startsWith('src/types/'))
    return 'State, Logic & Kiểu dữ liệu';
  if (filePath.endsWith('.css')) return 'Hệ thống Giao diện & Responsive CSS';
  if (filePath === 'public/database.json') return 'Cơ sở dữ liệu JSON (13 bảng)';
  if (filePath.startsWith('public/images/')) return 'Tài nguyên Hình ảnh';
  if (filePath.startsWith('.github/')) return 'CI/CD & GitHub Actions';
  return 'Cấu hình & Tài liệu dự án';
}

const areaSummaryMap = new Map();
for (const f of changedFiles) {
  const area = classifyArea(f.file);
  const cur = areaSummaryMap.get(area) || { count: 0, added: 0, deleted: 0 };
  cur.count += 1;
  cur.added += f.added;
  cur.deleted += f.deleted;
  areaSummaryMap.set(area, cur);
}

// 2. Kiểm tra TypeScript (tsc -b)
console.log('1/4 Đang kiểm tra TypeScript (tsc -b)...');
const tscBin = path.resolve('node_modules/.bin', process.platform === 'win32' ? 'tsc.cmd' : 'tsc');
const tsResult = fs.existsSync(tscBin)
  ? runCmd(tscBin, ['-b', '--pretty', 'false'])
  : runCmd('npx', ['tsc', '-b', '--pretty', 'false']);

// 3. Kiểm tra Build Vite ra thư mục tạm & đo kích thước gói JS/CSS
console.log('2/4 Đang kiểm tra đóng gói Vite & đo dung lượng bundle...');
const tmpOutDir = path.join(os.tmpdir(), `dt-pr-review-build-${Date.now()}`);
const viteBin = path.resolve('node_modules/.bin', process.platform === 'win32' ? 'vite.cmd' : 'vite');
const buildResult = fs.existsSync(viteBin)
  ? runCmd(viteBin, ['build', '--outDir', tmpOutDir])
  : runCmd('npx', ['vite', 'build', '--outDir', tmpOutDir]);

let bundleMetrics = 'Không đo được';
try {
  const assetsDir = path.join(tmpOutDir, 'assets');
  if (buildResult.ok && fs.existsSync(assetsDir)) {
    let jsBytes = 0;
    let cssBytes = 0;
    for (const f of fs.readdirSync(assetsDir)) {
      const sz = fs.statSync(path.join(assetsDir, f)).size;
      if (f.endsWith('.js')) jsBytes += sz;
      else if (f.endsWith('.css')) cssBytes += sz;
    }
    bundleMetrics = `JS: ${formatKb(jsBytes)} • CSS: ${formatKb(cssBytes)}`;
  }
  fs.rmSync(tmpOutDir, { recursive: true, force: true });
} catch {
  // Bỏ qua lỗi dọn thư mục tạm
}

// 4. Kiểm tra toàn vẹn Database JSON 13 bảng & Hình ảnh + So sánh biến động bản ghi
console.log('3/4 Đang kiểm tra toàn vẹn public/database.json & public/images...');
const dbErrors = [];
const dbWarnings = [];
const dbTableDiffNotes = [];

try {
  const dbRaw = fs.readFileSync(path.resolve('public/database.json'), 'utf8');
  const db = JSON.parse(dbRaw);
  const requiredTables = [
    'danh_muc',
    'san_pham',
    'san_pham_danh_muc',
    'anh_san_pham',
    'banner',
    'khuyen_mai',
    'san_pham_khuyen_mai',
    'khach_hang',
    'danh_gia_san_pham',
    'xac_thuc_otp',
    'quan_tri_vien',
    'don_hang',
    'chi_tiet_don_hang',
  ];
  for (const tbl of requiredTables) {
    if (!Array.isArray(db[tbl])) {
      dbErrors.push(`Thiếu hoặc sai định dạng mảng cho bảng \`${tbl}\`.`);
    }
  }

  // Nếu database.json có thay đổi, thống kê biến động số bản ghi từng bảng so với nhánh đích
  if (dbErrors.length === 0 && changedFiles.some((f) => f.file === 'public/database.json')) {
    const baseDbRaw = git(['show', `${baseTarget}:public/database.json`]);
    if (baseDbRaw) {
      try {
        const baseDb = JSON.parse(baseDbRaw);
        for (const tbl of requiredTables) {
          const oldLen = Array.isArray(baseDb[tbl]) ? baseDb[tbl].length : 0;
          const newLen = db[tbl].length;
          if (oldLen !== newLen) {
            const delta = newLen - oldLen;
            dbTableDiffNotes.push(`\`${tbl}\`: ${oldLen} -> **${newLen}** (${delta > 0 ? `+${delta}` : delta})`);
          }
        }
      } catch {
        // Bỏ qua nếu nhánh gốc chưa có database.json hợp lệ
      }
    }
  }

  if (dbErrors.length === 0) {
    const catIds = new Set(db.danh_muc.map((c) => c.ma_danh_muc));
    const prodIds = new Set();
    const skus = new Set();
    for (const p of db.san_pham) {
      if (prodIds.has(p.ma_san_pham)) dbErrors.push(`Trùng \`ma_san_pham\`: ${p.ma_san_pham}`);
      prodIds.add(p.ma_san_pham);
      if (skus.has(p.sku)) dbErrors.push(`Trùng \`sku\`: ${p.sku}`);
      skus.add(p.sku);
      if (!catIds.has(p.ma_danh_muc)) {
        dbErrors.push(`Sản phẩm #${p.ma_san_pham} tham chiếu \`ma_danh_muc\` không tồn tại: ${p.ma_danh_muc}`);
      }
      if (typeof p.gia_ban !== 'number' || p.gia_ban < 0) {
        dbErrors.push(`Sản phẩm #${p.ma_san_pham} có \`gia_ban\` không hợp lệ: ${p.gia_ban}`);
      }
    }

    const custIds = new Set(db.khach_hang.map((k) => k.ma_khach_hang));
    const orderIds = new Set();
    const orderCodes = new Set();
    for (const o of db.don_hang) {
      if (orderIds.has(o.ma_don_hang)) dbErrors.push(`Trùng \`ma_don_hang\`: ${o.ma_don_hang}`);
      orderIds.add(o.ma_don_hang);
      if (orderCodes.has(o.ma_tra_cuu)) dbErrors.push(`Trùng \`ma_tra_cuu\`: ${o.ma_tra_cuu}`);
      orderCodes.add(o.ma_tra_cuu);
      if (o.ma_khach_hang !== null && !custIds.has(o.ma_khach_hang)) {
        dbErrors.push(`Đơn hàng #${o.ma_don_hang} tham chiếu \`ma_khach_hang\` không tồn tại: ${o.ma_khach_hang}`);
      }
    }

    for (const ct of db.chi_tiet_don_hang) {
      if (!orderIds.has(ct.ma_don_hang)) {
        dbErrors.push(`Chi tiết đơn hàng tham chiếu \`ma_don_hang\` không tồn tại: ${ct.ma_don_hang}`);
      }
      if (!prodIds.has(ct.ma_san_pham)) {
        dbErrors.push(`Chi tiết đơn hàng #${ct.ma_don_hang} tham chiếu \`ma_san_pham\` không tồn tại: ${ct.ma_san_pham}`);
      }
    }

    const actualImages = new Set();
    function walkImg(dir, prefix) {
      if (!fs.existsSync(dir)) return;
      for (const entry of fs.readdirSync(dir)) {
        const full = path.join(dir, entry);
        const rel = `${prefix}/${entry}`;
        if (fs.statSync(full).isDirectory()) walkImg(full, rel);
        else actualImages.add(rel);
      }
    }
    walkImg(path.resolve('public/images'), '/images');

    const imgUrls = [
      ...db.anh_san_pham.map((a) => ({ src: `anh_san_pham#${a.ma_anh}`, url: a.duong_dan_anh })),
      ...db.banner.flatMap((b) => [
        { src: `banner#${b.ma_banner}`, url: b.duong_dan_anh },
        ...(b.duong_dan_anh_mobile ? [{ src: `banner#${b.ma_banner}(mobile)`, url: b.duong_dan_anh_mobile }] : []),
      ]),
    ];

    for (const item of imgUrls) {
      if (item.url && !/^(https?:|data:)/i.test(item.url) && !actualImages.has(item.url)) {
        dbErrors.push(`Ảnh không tồn tại hoặc sai chữ hoa/thường (${item.src}): \`${item.url}\``);
      }
    }

    const productsWithoutImg = db.san_pham.filter(
      (p) => p.hien_thi === 1 && !db.anh_san_pham.some((a) => a.ma_san_pham === p.ma_san_pham)
    );
    if (productsWithoutImg.length > 0) {
      dbWarnings.push(
        `Có ${productsWithoutImg.length} sản phẩm đang hiển thị nhưng chưa có ảnh trong \`anh_san_pham\`.`
      );
    }
  }
} catch (err) {
  dbErrors.push(`Lỗi đọc/parse \`public/database.json\`: ${err.message}`);
}

// 5. Phân tích sâu từng tệp & từng dòng diff
console.log('4/4 Đang phân tích chi tiết từng tệp và từng dòng mã nguồn...');
const codeErrors = [];
const codeWarnings = [];

function addFinding(severity, file, line, title, detail) {
  const loc = line ? `\`${file}:${line}\`` : `\`${file}\``;
  const formatted = `${loc} — **${title}:** ${detail}`;
  if (severity === 'error') codeErrors.push(formatted);
  else codeWarnings.push(formatted);
}

const docsTouched = changedFiles.filter((f) => f.file.startsWith('docs/') && f.status !== 'D');
if (BASE_REF !== 'deploy' && docsTouched.length > 0) {
  codeWarnings.push(
    `Phát hiện ${docsTouched.length} tệp trong \`docs/\` được đưa vào PR (thư mục \`/docs\` chỉ nên build tự động trên nhánh \`deploy\`).`
  );
}

for (const item of changedFiles) {
  if (item.status === 'D' || !fs.existsSync(item.file)) continue;
  const sizeKb = Math.round(fs.statSync(item.file).size / 1024);
  if (sizeKb > 600 && item.file !== 'package-lock.json' && item.file !== 'public/database.json') {
    codeWarnings.push(`\`${item.file}\` — **Dung lượng tệp lớn (${sizeKb} KB):** Cân nhắc tối ưu hoặc tách nhỏ.`);
  }
}

// Trích xuất thông tin chi tiết từng tệp từ unified diff
const perFileSymbols = new Map(); // file -> { symbols: Set, mediaQueries: Set, cssClasses: Set, notes: string[] }
function ensureFileMeta(file) {
  if (!perFileSymbols.has(file)) {
    perFileSymbols.set(file, {
      symbols: new Set(),
      mediaQueries: new Set(),
      cssClasses: new Set(),
      a11yCount: 0,
      hooksCount: 0,
    });
  }
  return perFileSymbols.get(file);
}

const unifiedDiff = git(['diff', '-U0', diffRange, '--', 'src', 'index.html', 'vite.config.ts', '.github']);
let currentFile = '';
let currentLine = 0;

for (const rawLine of unifiedDiff.split(/\r?\n/)) {
  if (rawLine.startsWith('+++ b/')) {
    currentFile = rawLine.slice(6).trim();
    ensureFileMeta(currentFile);
    continue;
  }
  if (rawLine.startsWith('@@')) {
    const m = rawLine.match(/\+(\d+)/);
    currentLine = m ? Number(m[1]) : 0;
    continue;
  }
  if (!rawLine.startsWith('+') || rawLine.startsWith('+++') || !currentFile) continue;

  const added = rawLine.slice(1);
  const meta = ensureFileMeta(currentFile);

  // Nhận diện các symbol / cấu trúc mới hoặc được cập nhật trong từng file
  if (/\.(ts|tsx|js|mjs)$/.test(currentFile)) {
    const fnMatch =
      added.match(/^\s*(?:export\s+)?(?:async\s+)?function\s+([A-Za-z0-9_]+)/) ||
      added.match(/^\s*export\s+(?:const|type|interface)\s+([A-Za-z0-9_]+)/) ||
      added.match(/^\s*const\s+([A-Z][A-Za-z0-9_]+)\s*[:=]/);
    if (fnMatch) meta.symbols.add(fnMatch[1]);
    if (/\buse(State|Effect|Memo|Callback|Ref)\b/.test(added)) meta.hooksCount += 1;
    if (/\baria-[a-z]+|\brole=/.test(added)) meta.a11yCount += 1;
  } else if (currentFile.endsWith('.css')) {
    const clsMatch = added.match(/^\s*(\.[a-zA-Z0-9_-]+)/);
    if (clsMatch) meta.cssClasses.add(clsMatch[1]);
    const mqMatch = added.match(/@media\s*\(([^)]+)\)/);
    if (mqMatch) meta.mediaQueries.add(mqMatch[1]);
  }

  // Các quy tắc kiểm tra chất lượng mã nguồn theo dòng
  if (/^(<{7}|={7}|>{7})/.test(added)) {
    addFinding('error', currentFile, currentLine, 'Dấu xung đột Git', 'Còn sót conflict marker chưa giải quyết hết.');
  }
  if (/Fronend_DT-store/i.test(added)) {
    addFinding(
      'error',
      currentFile,
      currentLine,
      'Sai tên Repository cũ',
      'Đang tham chiếu `Fronend_DT-store` (thiếu chữ `t`), cần đổi sang `Frontend_DT-store`.'
    );
  }
  if (/\bdebugger\b/.test(added)) {
    addFinding('error', currentFile, currentLine, 'Lệnh debugger', 'Xóa câu lệnh `debugger` trước khi đưa lên nhánh chính.');
  }
  if (currentFile.startsWith('src/') && /\bconsole\.log\s*\(/.test(added)) {
    addFinding(
      'warn',
      currentFile,
      currentLine,
      'Câu lệnh console.log',
      'Cân nhắc xóa `console.log` gỡ lỗi trong `src/` để giữ console trình duyệt sạch ở bản production.'
    );
  }
  if (/(@ts-ignore|@ts-nocheck)/.test(added)) {
    addFinding(
      'warn',
      currentFile,
      currentLine,
      'Bỏ qua kiểm tra kiểu TypeScript',
      'Hạn chế dùng `@ts-ignore` / `@ts-nocheck`; nên định nghĩa kiểu tường minh để đảm bảo an toàn khi refactor.'
    );
  }
  if (currentFile.startsWith('src/') && /(:\s*any\b|\bas\s+any\b|<any>)/.test(added)) {
    addFinding(
      'warn',
      currentFile,
      currentLine,
      'Sử dụng kiểu any',
      'Tránh dùng `any`; nên khai báo interface cụ thể trong `src/types/index.ts` hoặc dùng `unknown` kèm type guard.'
    );
  }
  if (currentFile.startsWith('src/') && /src\s*=\s*["']\/images\//.test(added)) {
    addFinding(
      'warn',
      currentFile,
      currentLine,
      'Đường dẫn ảnh thiếu resolveAssetUrl',
      'Dùng `src="/images/..."` trực tiếp sẽ gây lỗi 404 khi deploy dưới subpath `/Frontend_DT-store/` trên GitHub Pages. Hãy bọc bằng `resolveAssetUrl(...)`.'
    );
  }
  if (/dangerouslySetInnerHTML/.test(added)) {
    addFinding(
      'warn',
      currentFile,
      currentLine,
      'Nguy cơ bảo mật XSS',
      'Phát hiện `dangerouslySetInnerHTML` — cần đảm bảo dữ liệu đầu vào đã được làm sạch (sanitize) hoàn toàn.'
    );
  }
  if (currentFile.startsWith('src/') && /http:\/\/localhost:\d+/.test(added)) {
    addFinding(
      'warn',
      currentFile,
      currentLine,
      'Hardcode địa chỉ localhost',
      'Không nên gắn cứng URL `http://localhost:...` trong mã nguồn ứng dụng.'
    );
  }

  currentLine++;
}

// Gắn thêm lỗi biên dịch TypeScript trực tiếp vào dòng code tương ứng (nếu có)
if (!tsResult.ok) {
  for (const line of tsResult.output.split(/\r?\n/)) {
    const m = line.match(/^([^(]+)\((\d+),(\d+)\):\s*error\s+(TS\d+):\s*(.+)$/);
    if (m) {
      const relFile = m[1].replace(/\\/g, '/').replace(/^\.\//, '');
      addFinding('error', relFile, Number(m[2]), `Lỗi TypeScript ${m[4]}`, m[5]);
    }
  }
}

// 6. Xây dựng phần "Nhận xét chi tiết từng tệp thay đổi"
function buildPerFileDetailedReview() {
  if (changedFiles.length === 0) return '- *(Không phát hiện tệp thay đổi so với nhánh đích)*';

  const lines = [];
  for (const f of changedFiles.slice(0, 18)) {
    const statusLabel =
      f.status === 'A'
        ? 'Thêm mới'
        : f.status === 'M'
        ? 'Cập nhật'
        : f.status === 'D'
        ? 'Xóa'
        : f.status.startsWith('R')
        ? 'Đổi tên'
        : f.status;
    const statLabel = f.isBinary ? 'tệp nhị phân' : `+${f.added} / -${f.deleted} dòng`;
    const meta = perFileSymbols.get(f.file);
    const details = [];

    if (f.status === 'D') {
      details.push('Đã gỡ bỏ tệp khỏi dự án.');
    } else if (f.file === 'public/database.json') {
      if (dbTableDiffNotes.length > 0) {
        details.push(`Biến động số bản ghi: ${dbTableDiffNotes.join(', ')}.`);
      } else {
        details.push('Cập nhật nội dung trường dữ liệu trong JSON 13 bảng (số lượng bản ghi giữ nguyên).');
      }
      details.push(
        dbErrors.length === 0
          ? 'Đã kiểm tra khóa ngoại, SKU, mã đơn hàng và đường dẫn ảnh đều hợp lệ.'
          : `Phát hiện ${dbErrors.length} lỗi toàn vẹn dữ liệu cần kiểm tra.`
      );
    } else if (f.file.endsWith('.css') && meta) {
      const clsList = Array.from(meta.cssClasses).slice(0, 8);
      const mqList = Array.from(meta.mediaQueries);
      if (clsList.length > 0) {
        details.push(
          `Cập nhật ${meta.cssClasses.size} lớp giao diện (tiêu biểu: ${clsList.map((c) => `\`${c}\``).join(', ')}).`
        );
      }
      if (mqList.length > 0) {
        details.push(`Có xử lý responsive tại các mốc: ${mqList.map((m) => `\`@media (${m})\``).join(', ')}.`);
      }
      if (details.length === 0) details.push('Tinh chỉnh thuộc tính trình bày giao diện CSS.');
    } else if (/\.(tsx|ts|mjs|js)$/.test(f.file) && meta) {
      const syms = Array.from(meta.symbols).slice(0, 6);
      if (syms.length > 0) {
        details.push(`Thành phần/hàm tác động: ${syms.map((s) => `\`${s}\``).join(', ')}.`);
      }
      if (meta.hooksCount > 0) {
        details.push(`Cập nhật ${meta.hooksCount} vị trí quản lý state/lifecycle React Hooks.`);
      }
      if (meta.a11yCount > 0) {
        details.push(`Bổ sung ${meta.a11yCount} thuộc tính hỗ trợ tiếp cận (\`aria-*\` / \`role\`).`);
      }
      if (f.added > 250) {
        details.push('Phạm vi thay đổi khá lớn (> 250 dòng mới) — nên kiểm tra kỹ tương tác UI ở cả Desktop và Mobile.');
      }
      if (details.length === 0) details.push('Tinh chỉnh logic xử lý & cấu trúc JSX/TypeScript.');
    } else if (f.file.startsWith('.github/')) {
      details.push('Cập nhật quy trình tự động hóa GitHub Actions / kịch bản kiểm định CI.');
    } else if (f.file.startsWith('public/images/')) {
      details.push('Cập nhật tài nguyên hình ảnh tĩnh phục vụ hiển thị sản phẩm/banner.');
    } else {
      details.push('Cập nhật cấu hình hoặc tài liệu dự án.');
    }

    lines.push(`- **\`${f.file}\`** *(${statusLabel} • ${statLabel})*\n  - ${details.join(' ')}`);
  }

  if (changedFiles.length > 18) {
    lines.push(`- *(và ${changedFiles.length - 18} tệp khác — xem danh sách đầy đủ bên dưới)*`);
  }
  return lines.join('\n');
}

// 7. Tổng hợp Báo cáo Review Chi Tiết bằng tiếng Việt
const blockingCount =
  (tsResult.ok ? 0 : 1) + (buildResult.ok ? 0 : 1) + dbErrors.length + codeErrors.length;
const warningCount = dbWarnings.length + codeWarnings.length;

const badge = (ok) => (ok ? 'Đạt' : 'Lỗi');
const overallVerdict =
  blockingCount > 0
    ? '**CẦN CHỈNH SỬA (CHANGES REQUESTED)** — Phát hiện lỗi biên dịch, dữ liệu hoặc mã nguồn bắt buộc sửa trước khi merge.'
    : warningCount > 0
    ? '**ĐẠT KÈM LƯU Ý (APPROVED WITH SUGGESTIONS)** — Các cổng kiểm định bắt buộc đều vượt qua, có một số gợi ý tối ưu mã nguồn.'
    : '**ĐẠT TUYỆT ĐỐI (APPROVED)** — Kiến trúc rõ ràng, TypeScript, Vite Build, Database 13 bảng và chất lượng diff đều sạch.';

const areaBreakdownMd =
  areaSummaryMap.size > 0
    ? Array.from(areaSummaryMap.entries())
        .map(([area, info]) => `- **${area}:** ${info.count} tệp (\`+${info.added}\` / \`-${info.deleted}\` dòng)`)
        .join('\n')
    : '- *(Không có phân vùng thay đổi)*';

const commitsMd =
  commitLines.length > 0
    ? commitLines.slice(0, 12).join('\n') +
      (commitLines.length > 12 ? `\n- *(và ${commitLines.length - 12} commit khác)*` : '')
    : '- *(So sánh trực tiếp trên cây thư mục hiện tại)*';

const allErrors = [...dbErrors, ...codeErrors];
const allWarnings = [...dbWarnings, ...codeWarnings];

let findingsSection = '### 4. Phát hiện & Gợi ý theo dòng mã (Line-by-Line Findings)\n\n';
if (allErrors.length === 0 && allWarnings.length === 0 && tsResult.ok && buildResult.ok) {
  findingsSection +=
    '- Không phát hiện lỗi tiềm ẩn, conflict marker, `debugger`, `console.log` thừa, kiểu `any` hay lỗi đường dẫn ảnh GitHub Pages trên toàn bộ các dòng mã mới.\n';
} else {
  if (allErrors.length > 0) {
    findingsSection += `#### Lỗi bắt buộc khắc phục (${allErrors.length})\n${allErrors
      .slice(0, 15)
      .map((e) => `- ${e}`)
      .join('\n')}\n\n`;
  }
  if (!tsResult.ok) {
    const tsSnippet = tsResult.output.split(/\r?\n/).slice(0, 15).join('\n');
    findingsSection += `#### Log biên dịch TypeScript\n\`\`\`text\n${tsSnippet}\n\`\`\`\n\n`;
  }
  if (!buildResult.ok) {
    const buildSnippet = buildResult.output.split(/\r?\n/).slice(-15).join('\n');
    findingsSection += `#### Log đóng gói Vite\n\`\`\`text\n${buildSnippet}\n\`\`\`\n\n`;
  }
  if (allWarnings.length > 0) {
    findingsSection += `#### Gợi ý cải thiện chất lượng code (${allWarnings.length})\n${allWarnings
      .slice(0, 15)
      .map((w) => `- ${w}`)
      .join('\n')}\n`;
  }
}

const reportBody = `${COMMENT_MARKER}
## Báo cáo Review Code Chi Tiết — Pull Request

- **Luồng gộp nhánh:** \`${HEAD_REF}\` -> \`${BASE_REF}\`
- **Tổng quan thay đổi:** **${changedFiles.length} tệp** (${shortStat}) • **${commitLines.length} commit**
- **Đánh giá tổng thể:** ${overallVerdict}

---

### 1. Cổng kiểm định kỹ thuật (Quality Gates)

| Hạng mục kiểm định | Trạng thái | Thông số & Chi tiết |
|---|---|---|
| **TypeScript Strict Check** (\`tsc -b\`) | **${badge(tsResult.ok)}** | Kiểm tra an toàn kiểu tĩnh toàn bộ \`src/\` |
| **Production Bundle Dry-Run** (\`vite build\`) | **${badge(buildResult.ok)}** | ${bundleMetrics} (build ra thư mục tạm, giữ sạch \`/docs\`) |
| **Database JSON & Hình ảnh** (\`13 bảng\`) | **${badge(dbErrors.length === 0)}** | ${dbErrors.length === 0 ? 'Khóa ngoại, SKU, mã đơn & tên tệp ảnh khớp 100%' : `${dbErrors.length} lỗi toàn vẹn`} |
| **Phân tích tĩnh Git Diff** | **${codeErrors.length === 0 ? (codeWarnings.length === 0 ? 'Sạch' : `${codeWarnings.length} góp ý`) : `${codeErrors.length} lỗi`}** | Đã quét bảo mật XSS, kiểu \`any\`, a11y, base URL GitHub Pages |

---

### 2. Phân tích phạm vi ảnh hưởng theo phân hệ

${areaBreakdownMd}

<details>
<summary><strong>Danh sách Commit trong PR (${commitLines.length})</strong></summary>

${commitsMd}

</details>

---

### 3. Nhận xét chi tiết từng tệp thay đổi

${buildPerFileDetailedReview()}

---

${findingsSection}`;

if (isDryRun || !GH_TOKEN || !PR_NUMBER || !REPO) {
  console.log('\n================ BÁO CÁO REVIEW CHI TIẾT (DRY RUN) ================\n');
  console.log(reportBody);
  process.exit(blockingCount > 0 ? 1 : 0);
}

// 8. Chỉ đăng hoặc cập nhật 1 comment báo cáo review duy nhất trong Pull Request
const apiHeaders = {
  Authorization: `Bearer ${GH_TOKEN}`,
  Accept: 'application/vnd.github+json',
  'Content-Type': 'application/json',
  'X-GitHub-Api-Version': '2022-11-28',
};

async function upsertSummaryComment() {
  const listUrl = `https://api.github.com/repos/${REPO}/issues/${PR_NUMBER}/comments?per_page=100`;
  const listResp = await fetch(listUrl, { headers: apiHeaders });
  if (listResp.ok) {
    const comments = await listResp.json();
    const existing = comments.find(
      (c) => typeof c.body === 'string' && c.body.includes(COMMENT_MARKER)
    );
    if (existing) {
      await fetch(`https://api.github.com/repos/${REPO}/issues/comments/${existing.id}`, {
        method: 'PATCH',
        headers: apiHeaders,
        body: JSON.stringify({ body: reportBody }),
      });
      console.log(`Đã cập nhật comment review chi tiết (#${existing.id}) trên PR #${PR_NUMBER}.`);
      return;
    }
  }

  await fetch(`https://api.github.com/repos/${REPO}/issues/${PR_NUMBER}/comments`, {
    method: 'POST',
    headers: apiHeaders,
    body: JSON.stringify({ body: reportBody }),
  });
  console.log(`Đã đăng comment review chi tiết mới lên PR #${PR_NUMBER}.`);
}

await upsertSummaryComment();
process.exit(blockingCount > 0 ? 1 : 0);
