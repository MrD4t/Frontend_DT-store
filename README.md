# Siêu thị DT (DT FOOD) — Website Thương Mại Điện Tử Yến Sào & Rong Nho Khánh Hòa

Ứng dụng web thương mại điện tử xây dựng cho **Công Ty Cổ Phần DT FOOD (DT GROUP)**, vận hành hoàn toàn từ **Database dạng JSON 10 bảng** (`public/database.json`) chuẩn hóa theo lược đồ MySQL, hỗ trợ giao diện Desktop & Mobile và triển khai trực tiếp lên GitHub Pages qua thư mục `docs/`.

---

## 1. Công nghệ & Đặc điểm chính

- **Frontend:** React 19 + TypeScript + Vite 6
- **Định tuyến:** React Router DOM v7 (`BrowserRouter` với `basename` cho local/server, tự động dùng `HashRouter` trên `*.github.io` và `file://`)
- **Icons:** Lucide React
- **Dữ liệu JSON 10 bảng:** Tự động đọc `public/database.json` để sinh toàn bộ giao diện, đồng bộ `localStorage` và hỗ trợ nạp / xuất / reset JSON trực tiếp tại `/admin/database-json`.
- **Trải nghiệm Responsive:**
  - **Desktop:** Thanh tìm kiếm co giãn toàn bộ khoảng trống header, lưới sản phẩm 5 cột, bảng quản trị cố định cột.
  - **Mobile:** Header tối giản dạng icon (Tìm kiếm, Giỏ hàng kèm badge số lượng mặt hàng, Tài khoản), bỏ menu drawer & bottom nav ở trang khách, thay bằng các **dialog bộ lọc riêng** (`FilterDialog`), nút `← Quay lại` trên các trang phụ; khu vực Admin có menu trượt (`≡ Menu`) và giao diện thẻ (card) cho Đơn hàng & Sản phẩm.

---

## 2. Cấu trúc Database JSON (10 bảng nghiệp vụ)

File dữ liệu nguồn nằm tại [`public/database.json`](public/database.json) gồm đúng 10 bảng tương ứng lược đồ MySQL:

| STT | Bảng | Mô tả |
|---|---|---|
| 1 | `danh_muc` | Danh mục sản phẩm (`Yến sào`, `Rong nho`) |
| 2 | `san_pham` | Thông tin sản phẩm, quy cách, thành phần, cách dùng, `khong_duong`, `gia_ban`, `so_luong_ton`, `hien_thi` |
| 3 | `anh_san_pham` | Thư viện nhiều ảnh cho từng sản phẩm (`duong_dan_anh`) |
| 4 | `khuyen_mai` | Chương trình khuyến mãi (`phan_tram_giam`, `ngay_bat_dau`, `ngay_ket_thuc`) |
| 5 | `san_pham_khuyen_mai` | Bảng nối sản phẩm với khuyến mãi |
| 6 | `khach_hang` | Hồ sơ khách hàng định danh theo `so_dien_thoai` (10 chữ số) |
| 7 | `xac_thuc_otp` | Yêu cầu & trạng thái xác thực OTP theo Unix timestamp giây |
| 8 | `quan_tri_vien` | Tài khoản quản trị đăng nhập bằng `ten_dang_nhap` & mật khẩu |
| 9 | `don_hang` | Đơn hàng (`ma_tra_cuu`, trạng thái `cho_xac_nhan` / `da_xac_nhan` / `dang_giao` / `hoan_tat` / `da_huy`, `thu_cod_luc`) |
| 10 | `chi_tiet_don_hang` | Chi tiết sản phẩm và đơn giá tại thời điểm đặt hàng |

---

## 3. Cấu trúc thư mục

```text
dt-st-test/
├── index.html
├── package.json
├── vite.config.ts                # base: '/dt-st-test/', build.outDir: 'docs'
├── tsconfig.json
├── public/
│   ├── database.json             # Dữ liệu JSON 10 bảng nghiệp vụ
│   └── images/products/          # Hình ảnh sản phẩm & chứng nhận
├── docs/                         # Thư mục build production dùng deploy GitHub Pages
├── wireframe/                    # Bộ wireframe lo-fi Desktop & Mobile (HTML thuần)
│   ├── admin-quan-ly-san-pham.html
│   ├── admin-quan-ly-don-hang.html
│   ├── desktop/
│   └── mobile/
└── src/
    ├── main.tsx
    ├── App.tsx                   # Khai báo toàn bộ route khách hàng & quản trị
    ├── types/index.ts            # Định nghĩa TypeScript cho 10 bảng JSON
    ├── context/StoreContext.tsx  # Đọc/nạp/lưu JSON DB, giỏ hàng, OTP, Admin CRUD
    ├── utils/format.ts           # Định dạng tiền VND, ngày giờ, resolveAssetUrl, tính KM
    ├── styles/index.css          # Hệ thống thiết kế xanh ngọc – vàng đồng & responsive
    ├── components/
    │   ├── CustomerLayout.tsx    # Header, Sidebar, Back bar, Footer khách hàng
    │   ├── AdminLayout.tsx       # Sidebar trượt mobile & Topbar quản trị
    │   ├── ProductCard.tsx       # Thẻ sản phẩm
    │   ├── FilterDialog.tsx      # Dialog bộ lọc bottom-sheet cho điện thoại
    │   └── RouteGuards.tsx       # Bảo vệ route khách hàng & quản trị
    └── pages/
        ├── HomePage.tsx
        ├── CatalogPages.tsx
        ├── ProductDetailPage.tsx
        ├── CartCheckoutPages.tsx
        ├── AuthPages.tsx         # Đăng nhập khách hàng bằng SĐT / OTP
        ├── AccountPages.tsx      # Hồ sơ & lịch sử đơn hàng khách
        ├── InfoPages.tsx         # Giới thiệu, Liên hệ, Chính sách, 404
        └── admin/
            ├── AdminAuthDashboard.tsx    # Đăng nhập Admin & Tổng quan
            ├── AdminCatalogPages.tsx     # Sản phẩm, Chi tiết SP, Danh mục, Khuyến mãi
            └── AdminOperationsPages.tsx  # Đơn hàng, Chi tiết đơn, Khách hàng, QTV, JSON DB
```

---

## 4. Hệ thống định tuyến (Routes)

### 4.1. Khu vực khách hàng

| Đường dẫn | Mô tả |
|---|---|
| `/` | Trang chủ (Hero Banner, thanh lọc/sắp xếp, lưới sản phẩm 5 cột, xem thêm) |
| `/san-pham` & `/san-pham/:categoryId` | Danh sách sản phẩm theo danh mục (`Yến sào`, `Rong nho`), lọc Không đường / Khuyến mãi |
| `/san-pham/:categoryId/:productId` | Chi tiết sản phẩm, gallery nhiều ảnh, giá khuyến mãi, thành phần & cách dùng |
| `/tim-kiem?q=<tu-khoa>` | Tìm kiếm theo tên sản phẩm, quy cách, mô tả, thành phần |
| `/gio-hang` | Giỏ hàng (hiển thị số lượng mặt hàng trên badge header) |
| `/thanh-toan` | Đặt hàng (COD / Chuyển khoản) |
| `/tra-cuu-don-hang` | Tra cứu đơn hàng theo mã tra cứu hoặc SĐT nhận hàng |
| `/dang-nhap` | Đăng nhập khách hàng bằng SĐT 10 số + mã OTP |
| `/thong-tin-khach-hang/thong-tin-ca-nhan` | Cập nhật hồ sơ khách hàng *(yêu cầu đăng nhập OTP)* |
| `/thong-tin-khach-hang/don-hang` | Lịch sử & chi tiết đơn hàng của khách *(yêu cầu đăng nhập OTP)* |
| `/gioi-thieu`, `/lien-he`, `/chinh-sach-bao-mat`, `/dieu-khoan-su-dung` | Các trang thông tin & chính sách |

### 4.2. Khu vực quản trị (`/admin`)

| Đường dẫn | Mô tả |
|---|---|
| `/admin/dang-nhap` | Đăng nhập quản trị viên bằng tên đăng nhập & mật khẩu |
| `/admin/tong-quan` | Tổng quan doanh thu, đơn chờ xác nhận, cảnh báo tồn kho thấp |
| `/admin/quan-ly-san-pham` | Quản lý danh sách sản phẩm (bảng Desktop / card Mobile) |
| `/admin/quan-ly-san-pham/them` & `/admin/quan-ly-san-pham/:productId` | Thêm / sửa chi tiết sản phẩm, thư viện ảnh và khuyến mãi áp dụng |
| `/admin/quan-ly-danh-muc` | Quản lý danh mục sản phẩm |
| `/admin/khuyen-mai` | Quản lý chương trình khuyến mãi |
| `/admin/don-hang` & `/admin/don-hang/:orderId` | Quản lý đơn hàng (Xác nhận / Hủy / Chi tiết) & cập nhật trạng thái |
| `/admin/khach-hang` | Danh sách khách hàng & lịch sử xác thực OTP |
| `/admin/quan-tri-vien` | Quản lý tài khoản quản trị viên (thêm mới, khóa/mở khóa) |
| `/admin/database-json` | Xem, chỉnh sửa, nạp file `.json`, tải xuống hoặc reset dữ liệu từ `database.json` |

---

## 5. Cài đặt, Chạy & Deploy GitHub Pages

### Yêu cầu môi trường
- Node.js `>= 18`
- npm `>= 9`

### Cài đặt & chạy Dev Server

```bash
npm install
npm run dev
# Trên Windows PowerShell nếu bị chặn script npm.ps1, dùng npm.cmd:
npm.cmd run dev
```

Mở trình duyệt tại `http://localhost:5173/dt-st-test/` (đã bật `host: true` để truy cập qua LAN/điện thoại cùng mạng Wi-Fi).

### Build Production & Deploy GitHub Pages

```bash
npm run build
# hoặc:
npm.cmd run build
```

Lệnh build sẽ kiểm tra TypeScript (`tsc -b`) và xuất toàn bộ tệp tĩnh trực tiếp vào thư mục **`docs/`** (gồm `index.html`, `database.json`, `assets/`, `images/`). Sau đó chỉ cần commit & push thư mục `docs/` lên GitHub và chọn nguồn **Deploy from a branch → `/docs`** trong GitHub Pages Settings.

---

## 6. Tài khoản & Dữ liệu dùng thử

- **Khách hàng (`/dang-nhap` — SĐT / OTP):**
  - SĐT mẫu: `0908111222`, `0912345678` (hoặc nhập bất kỳ SĐT 10 chữ số nào)
  - Mã OTP: nhập mã 6 số hiển thị trên màn hình sau khi bấm **Gửi mã OTP** (hoặc `123456`)
- **Quản trị viên (`/admin/dang-nhap`):**
  - `admin` / `admin123`
  - `nhanvien` / `staff123`
- **Mã tra cứu đơn hàng mẫu (`/tra-cuu-don-hang`):**
  - `DT2026120101`, `DT2026120402`, `DT2026120703`, `DT2026120804`
