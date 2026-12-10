# Siêu thị DT (DT FOOD) — Website Thương Mại Điện Tử Yến Sào & Rong Nho Khánh Hòa

Ứng dụng web thương mại điện tử xây dựng cho **Công Ty Cổ Phần DT FOOD (DT GROUP)**, vận hành hoàn toàn từ **Database dạng JSON 13 bảng** (`public/database.json`) chuẩn hóa theo lược đồ MySQL, hỗ trợ giao diện Desktop & Mobile và triển khai tự động lên GitHub Pages qua thư mục `docs/` cùng GitHub Actions.

---

## 1. Công nghệ & Đặc điểm chính

- **Frontend:** React 19 + TypeScript + Vite 6
- **Định tuyến:** React Router DOM v7 (`BrowserRouter` với `basename` cho local/server, tự động dùng `HashRouter` trên `*.github.io` và `file://`; Vite tự sinh `404.html` & `.nojekyll` cho SPA trên GitHub Pages)
- **Icons:** Lucide React
- **Dữ liệu JSON 13 bảng:** Tự động đọc `public/database.json` để sinh toàn bộ giao diện, đồng bộ `localStorage` và hỗ trợ xem / chỉnh sửa / nạp / xuất / reset JSON trực tiếp tại `/admin/database-json`.
- **Trải nghiệm Khách hàng (Desktop & Mobile):**
  - **Banner Carousel:** Hỗ trợ ảnh và căn vị trí riêng cho Desktop & Mobile.
  - **Bộ lọc nâng cao:** Lọc theo danh mục, thương hiệu, khoảng giá (`PriceRangeSlider`), sản phẩm không đường, khuyến mãi và sắp xếp theo giá / mức giảm; trên Mobile hiển thị dạng **dialog bộ lọc** (`FilterDialog`).
  - **Chi tiết sản phẩm & Đánh giá:** Gallery nhiều ảnh, tự động tính giá khuyến mãi tốt nhất, thông tin thành phần/cách dùng và hệ thống đánh giá 1–5 sao kèm bình luận.
  - **Giỏ hàng & Đặt hàng:** Hộp thoại xác nhận (`ConfirmDialog`) khi xóa hoặc giảm số lượng về 0, hỗ trợ đặt hàng COD / Chuyển khoản, tra cứu đơn hàng và đăng nhập SĐT / OTP.
- **Khu vực Quản trị (`/admin`):**
  - **Tổng quan trực quan:** Hiển thị 6 thẻ KPI, biểu đồ thống kê (doanh thu/đơn theo ngày, tỷ trọng trạng thái, phân bổ theo danh mục), Top sản phẩm bán chạy, cảnh báo tồn kho thấp và nút thao tác nhanh.
  - **Quản trị toàn diện (bố cục 2 cột đầy đủ):** Tách trang Thêm và Chi tiết riêng cho Sản phẩm, Danh mục, Banner, Khuyến mãi, Quản trị viên với bảng thống kê tổng quan, danh sách dữ liệu liên kết và thanh tiến trình 4 bước cho Đơn hàng; hỗ trợ bấm trực tiếp vào dòng để mở chi tiết; chọn nhiều & xác nhận hàng loạt ở trang Đơn hàng.
  - **Tải ảnh hiện đại:** Khung kéo thả ảnh từ thiết bị (`admin-dropzone`) kết hợp nhập URL tách riêng, thư viện ảnh sản phẩm tỷ lệ 4:3 hỗ trợ gắn nhãn & đổi **Ảnh chính**, xem trước Banner trực tiếp theo cả tỷ lệ Desktop (3:1) và Mobile (16:9).
  - **Responsive:** Sidebar cố định trên Desktop, menu trượt (`≡ Menu`) và giao diện thẻ (card) tối ưu trên Mobile.

---

## 2. Cấu trúc Database JSON (13 bảng nghiệp vụ)

File dữ liệu nguồn nằm tại [`public/database.json`](public/database.json) gồm 13 bảng tương ứng lược đồ MySQL:

| STT | Bảng | Mô tả |
|---|---|---|
| 1 | `danh_muc` | Danh mục sản phẩm (`Yến sào`, `Rong nho`) |
| 2 | `san_pham` | Thông tin sản phẩm (`sku`, `thuong_hieu`, quy cách, thành phần, cách dùng, `khong_duong`, `gia_ban`, `so_luong_ton`, `hien_thi`) |
| 3 | `san_pham_danh_muc` | Bảng nối cho phép một sản phẩm thuộc nhiều danh mục |
| 4 | `anh_san_pham` | Thư viện nhiều ảnh cho từng sản phẩm (`duong_dan_anh`) |
| 5 | `banner` | Banner quảng cáo trang chủ (ảnh & vị trí riêng Desktop/Mobile, liên kết, thứ tự, `hien_thi`) |
| 6 | `khuyen_mai` | Chương trình khuyến mãi (`phan_tram_giam`, `ngay_bat_dau`, `ngay_ket_thuc`) |
| 7 | `san_pham_khuyen_mai` | Bảng nối sản phẩm với khuyến mãi |
| 8 | `khach_hang` | Hồ sơ khách hàng định danh theo `so_dien_thoai` (10 chữ số) |
| 9 | `danh_gia_san_pham` | Đánh giá sao (1–5) và bình luận của khách hàng theo từng sản phẩm |
| 10 | `xac_thuc_otp` | Yêu cầu & trạng thái xác thực OTP theo Unix timestamp giây |
| 11 | `quan_tri_vien` | Tài khoản quản trị đăng nhập bằng `ten_dang_nhap` & mật khẩu |
| 12 | `don_hang` | Đơn hàng (`ma_tra_cuu`, trạng thái `cho_xac_nhan` / `da_xac_nhan` / `dang_giao` / `hoan_tat` / `da_huy`, `phi_giao_hang`, `thu_cod_luc`) |
| 13 | `chi_tiet_don_hang` | Chi tiết sản phẩm và đơn giá tại thời điểm đặt hàng |

---

## 3. Cấu trúc thư mục

```text
Frontend_DT-store/
├── .github/
│   └── workflows/
│       ├── build-docs.yml             # Tự động build /docs & deploy GitHub Pages khi push nhánh deploy
│       └── pr-auto-merge-deploy.yml   # Tự động kiểm tra TS/Build, xử lý conflict & merge PR vào deploy
├── index.html
├── package.json
├── vite.config.ts                     # base: '/Frontend_DT-store/', build.outDir: 'docs'
├── tsconfig.json
├── public/
│   ├── database.json                  # Dữ liệu JSON 13 bảng nghiệp vụ
│   └── images/
│       ├── logo.png
│       ├── banner/                    # Hình ảnh banner trang chủ
│       └── products/                  # Hình ảnh sản phẩm & chứng nhận
├── docs/                              # Thư mục build production dùng deploy GitHub Pages
├── thong-tin-san-pham/                # Tài liệu & tư liệu sản phẩm gốc
├── wireframe/                         # Bộ wireframe lo-fi Desktop & Mobile (HTML thuần)
│   ├── admin-quan-ly-san-pham.html
│   ├── admin-quan-ly-don-hang.html
│   ├── desktop/
│   └── mobile/
└── src/
    ├── main.tsx
    ├── App.tsx                        # Khai báo toàn bộ route khách hàng & quản trị
    ├── types/index.ts                 # Định nghĩa TypeScript cho 13 bảng JSON
    ├── context/StoreContext.tsx       # Đọc/nạp/lưu JSON DB, giỏ hàng, OTP, đánh giá, Admin CRUD
    ├── utils/format.ts                # Định dạng VND, ngày giờ, resolveAssetUrl, tính KM & đánh giá
    ├── styles/index.css               # Hệ thống thiết kế xanh ngọc – vàng đồng & responsive
    ├── components/
    │   ├── CustomerLayout.tsx         # Header, Sidebar, Back bar, Footer khách hàng
    │   ├── AdminLayout.tsx            # Sidebar cố định Desktop, menu trượt Mobile & Topbar quản trị
    │   ├── BannerCarousel.tsx         # Slider banner trang chủ (Desktop & Mobile)
    │   ├── ProductCard.tsx            # Thẻ sản phẩm
    │   ├── ProductFilterBar.tsx       # Thanh lọc & sắp xếp sản phẩm
    │   ├── PriceRangeSlider.tsx       # Thanh trượt lọc theo khoảng giá
    │   ├── FilterDialog.tsx           # Dialog bộ lọc bottom-sheet cho điện thoại
    │   ├── ConfirmDialog.tsx          # Hộp thoại xác nhận dùng chung
    │   └── RouteGuards.tsx            # Bảo vệ route khách hàng, quản trị & ScrollToTop
    └── pages/
        ├── HomePage.tsx
        ├── CatalogPages.tsx           # Trang tìm kiếm sản phẩm
        ├── ProductDetailPage.tsx      # Chi tiết sản phẩm & đánh giá
        ├── CartCheckoutPages.tsx      # Giỏ hàng, Thanh toán, Tra cứu đơn hàng
        ├── AuthPages.tsx              # Đăng nhập khách hàng bằng SĐT / OTP
        ├── AccountPages.tsx           # Hồ sơ, lịch sử & chi tiết đơn hàng khách
        ├── InfoPages.tsx              # Giới thiệu, Liên hệ, Chính sách, 404
        └── admin/
            ├── AdminAuthDashboard.tsx    # Đăng nhập Admin & Tổng quan (KPI, biểu đồ)
            ├── AdminCatalogPages.tsx     # Sản phẩm, Danh mục, Banner, Khuyến mãi (Danh sách & Form)
            └── AdminOperationsPages.tsx  # Đơn hàng, Khách hàng, Quản trị viên, Database JSON
```

---

## 4. Hệ thống định tuyến (Routes)

### 4.1. Khu vực khách hàng

| Đường dẫn | Mô tả |
|---|---|
| `/` | Trang chủ (Banner Carousel, bộ lọc danh mục/thương hiệu/giá/không đường/khuyến mãi, lưới sản phẩm) |
| `/san-pham` & `/san-pham/:categoryId` | Chuyển hướng về khu vực lọc sản phẩm tương ứng trên Trang chủ |
| `/san-pham/:categoryId/:productId` | Chi tiết sản phẩm, gallery nhiều ảnh, giá khuyến mãi, thành phần, cách dùng & đánh giá |
| `/tim-kiem?q=<tu-khoa>` | Tìm kiếm theo tên sản phẩm, quy cách, mô tả, thành phần |
| `/gio-hang` | Giỏ hàng (hiển thị số lượng mặt hàng trên badge header, xác nhận khi xóa) |
| `/thanh-toan` | Đặt hàng (COD / Chuyển khoản) |
| `/tra-cuu-don-hang` | Tra cứu đơn hàng theo mã tra cứu hoặc SĐT nhận hàng |
| `/dang-nhap` (`/dang-ky`, `/quen-mat-khau`) | Đăng nhập khách hàng bằng SĐT 10 số + mã OTP |
| `/thong-tin-khach-hang/thong-tin-ca-nhan` | Cập nhật hồ sơ khách hàng *(yêu cầu đăng nhập OTP)* |
| `/thong-tin-khach-hang/don-hang` & `/thong-tin-khach-hang/don-hang/:orderCode` | Lịch sử & chi tiết đơn hàng của khách *(yêu cầu đăng nhập OTP)* |
| `/gioi-thieu`, `/lien-he`, `/chinh-sach-bao-mat`, `/dieu-khoan-su-dung` | Các trang thông tin & chính sách |

### 4.2. Khu vực quản trị (`/admin`)

| Đường dẫn | Mô tả |
|---|---|
| `/admin/dang-nhap` | Đăng nhập quản trị viên bằng tên đăng nhập & mật khẩu |
| `/admin/tong-quan` | Tổng quan doanh thu, biểu đồ trực quan, đơn chờ xác nhận, cảnh báo tồn kho thấp |
| `/admin/quan-ly-san-pham`, `/them`, `/:productId` | Quản lý sản phẩm (bảng Desktop / card Mobile), thêm mới & sửa chi tiết, thư viện ảnh kéo thả / đổi ảnh chính, danh mục, khuyến mãi |
| `/admin/quan-ly-danh-muc`, `/them`, `/:categoryId` | Quản lý danh mục sản phẩm (danh sách, thêm mới & chi tiết kèm danh sách sản phẩm và thống kê tồn kho/giá) |
| `/admin/banner`, `/them`, `/:bannerId` | Quản lý banner trang chủ (tải ảnh kéo thả/URL, xem trước Desktop 3:1 & Mobile 16:9, thứ tự, liên kết, bật/tắt hiển thị) |
| `/admin/khuyen-mai`, `/them`, `/:promoId` | Quản lý chương trình khuyến mãi (danh sách, thêm mới & chi tiết kèm sản phẩm áp dụng và mô phỏng giá sau giảm) |
| `/admin/don-hang` & `/admin/don-hang/:orderId` | Quản lý đơn hàng (chọn nhiều, xác nhận hàng loạt, tiến trình 4 bước, cập nhật trạng thái, chi tiết giao hàng & đối soát COD) |
| `/admin/khach-hang` & `/admin/khach-hang/:customerId` | Danh sách khách hàng, chi tiết hồ sơ, lịch sử đơn hàng, đánh giá sản phẩm & xác thực OTP |
| `/admin/quan-tri-vien`, `/them`, `/:adminId` | Quản lý tài khoản quản trị viên (danh sách, thêm mới & chi tiết kèm phân hệ cấp quyền) |
| `/admin/database-json` | Xem, chỉnh sửa, nạp file `.json`, tải xuống hoặc reset dữ liệu từ `database.json` |

---

## 5. Cài đặt, Chạy & Deploy GitHub Pages

### Yêu cầu môi trường
- Node.js `>= 18` (khuyến nghị Node.js 20)
- npm `>= 9`

### Cài đặt & chạy Dev Server

```bash
npm install
npm run dev
# Trên Windows PowerShell nếu bị chặn script npm.ps1, dùng npm.cmd:
npm.cmd run dev
```

Mở trình duyệt tại `http://localhost:5173/Frontend_DT-store/` (đã bật `host: true` để truy cập qua LAN/điện thoại cùng mạng Wi-Fi).

### Build Production & Xem trước

```bash
npm run build
npm run preview
```

Lệnh `npm run build` sẽ kiểm tra TypeScript (`tsc -b`) và xuất toàn bộ tệp tĩnh vào thư mục **`docs/`** (gồm `index.html`, `404.html`, `.nojekyll`, `database.json`, `assets/`, `images/`). Lệnh `npm run preview` chạy bản build tại `http://localhost:4173/Frontend_DT-store/`.

### Triển khai tự động với GitHub Actions
- **Pull Request vào nhánh `deploy`** (`pr-auto-merge-deploy.yml`): Sử dụng `pull_request_target` (giới hạn trong cùng repository) kèm `workflow_dispatch` để chạy ổn định ngay cả khi PR có merge conflict — tự động đồng bộ `deploy`, xử lý xung đột (`docs/*`, `tsconfig.tsbuildinfo`, mã nguồn), kiểm tra `tsc -b` & `npm run build`, gửi review, tự động merge khi đạt và kích hoạt build `/docs`.
- **Push lên nhánh `deploy`** (`build-docs.yml`): Tự động build thư mục `docs/`, rebase & push lên nhánh `deploy` để GitHub Pages (nguồn nhánh `deploy` / thư mục `/docs`) tự động triển khai một lần duy nhất.

---

## 6. Tài khoản & Dữ liệu dùng thử

- **Khách hàng (`/dang-nhap` — SĐT / OTP):**
  - SĐT mẫu: `0908111222`, `0912345678`, `0987654321` (hoặc nhập bất kỳ SĐT 10 chữ số nào)
  - Mã OTP: nhập mã 6 số hiển thị trên màn hình sau khi bấm **Gửi mã OTP** (hoặc `123456`)
- **Quản trị viên (`/admin/dang-nhap`):**
  - `admin` / `admin123`
  - `nhanvien` / `staff123`
- **Mã tra cứu đơn hàng mẫu (`/tra-cuu-don-hang`):**
  - `DT2026120101`, `DT2026120402`, `DT2026120703`, `DT2026120804`
