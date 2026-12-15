# Siêu thị DT (DT FOOD) — Website Thương Mại Điện Tử Yến Sào & Rong Nho Khánh Hòa

> **Lưu ý:** Dự án **chỉ là phần Frontend, chưa có Backend** (mọi dữ liệu và thao tác hiện được mô phỏng cục bộ qua `public/database.json` kết hợp `localStorage`) và **sẽ được đồng bộ với phần Backend tại repository [VOVANNAM2812/DT_WEB](https://github.com/VOVANNAM2812/DT_WEB)**. 

> Đây là trang web **thử nghiệm phục vụ kỳ thực tập** tại **Công Ty Cổ Phần DT FOOD (DT GROUP)**, không phải website bán hàng chính thức của doanh nghiệp; thông tin doanh nghiệp và sản phẩm được tham khảo từ [dtvietnam.com](https://dtvietnam.com/) và [sieuthidt.com](https://sieuthidt.com/) phục vụ mục đích học tập và trình diễn giao diện.

> Ứng dụng web thương mại điện tử thử nghiệm xây dựng trong kỳ thực tập tại **Công Ty Cổ Phần DT FOOD (thuộc DT GROUP)**, vận hành hoàn toàn từ **Database dạng JSON 13 bảng** (`public/database.json`) chuẩn hóa theo lược đồ MySQL, tối ưu giao diện Desktop & Mobile và tự động kiểm định / triển khai lên GitHub Pages qua GitHub Actions.

---

## 1. Giới thiệu doanh nghiệp & Thương hiệu

Thông tin doanh nghiệp và sản phẩm tham chiếu từ các website chính thức [https://dtvietnam.com/](https://dtvietnam.com/) và [https://sieuthidt.com/](https://sieuthidt.com/):

- **Tên doanh nghiệp:** CÔNG TY CỔ PHẦN DT FOOD (thuộc hệ sinh thái **DT GROUP**, khởi nguồn từ 08/2010 tại Khánh Hòa)
- **Mã số doanh nghiệp (GPKD):** `4201794039` (cấp ngày 23/05/2018)
- **Lĩnh vực hoạt động:** Nghiên cứu, nuôi trồng, sản xuất và phân phối các dòng thực phẩm chăm sóc sức khỏe và làm đẹp chiết xuất từ đặc sản thiên nhiên Khánh Hòa & Việt Nam.
- **Thương hiệu & dòng sản phẩm chủ lực:**
  - **Yến sào DTNEST / KHANEST:** Yến sào tinh chế, nước yến sào, yến chưng sẵn (đường phèn, không đường, đông trùng hạ thảo, trẻ em, chè yến, tứ vị...).
  - **Rong nho Okinawa:** Rong nho tươi, rong nho tách nước, snack rong nho, thạch rong nho, bột rong nho.
  - **KHASEA & Mỹ phẩm thiên nhiên:** Các dòng sản phẩm chế biến sâu từ rong biển/yến sào và mỹ phẩm từ bùn khoáng thiên nhiên.
- **Chứng nhận & thành tựu tiêu biểu:**
  - Hệ thống vùng nuôi trồng quy mô lớn tại Khánh Hòa, Phú Yên, Ninh Thuận cùng nhà máy đạt chuẩn **FDA (Hoa Kỳ)**, **HACCP**, **ISO**.
  - **Chứng nhận OCOP 4 sao** (Rong nho Okinawa), **Sản phẩm công nghiệp nông thôn tiêu biểu**, **Giải thưởng Sao Vàng đất Việt 2024** và **Kỷ lục Việt Nam (VietKings)** là *"Đơn vị nuôi trồng và thu hoạch sản lượng rong nho Nhật Bản lớn nhất Việt Nam"*.
- **Thông tin liên hệ chính thức:**
  - **Địa chỉ trụ sở / Nhà máy:** KCN Đắc Lộc, xã Vĩnh Phương, TP. Nha Trang, Tỉnh Khánh Hòa
  - **Hotline:** `0258.222.6999` – `0833.831.183`
  - **Email:** `info@dtvietnam.com`
  - **Website:** [https://dtvietnam.com/](https://dtvietnam.com/) • [https://sieuthidt.com/](https://sieuthidt.com/)

---

## 2. Công nghệ & Đặc điểm chính

- **Frontend:** React 19 + TypeScript + Vite 6
- **Định tuyến:** React Router DOM v7 (`BrowserRouter` với `basename` cho local/server, tự động dùng `HashRouter` trên `*.github.io` và `file://`; Vite tự sinh `404.html` & `.nojekyll` cho SPA trên GitHub Pages)
- **Icons:** Lucide React
- **Dữ liệu JSON 13 bảng:** Tự động đọc `public/database.json` để sinh toàn bộ giao diện, đồng bộ `localStorage`, hỗ trợ xem / chỉnh sửa / nạp / xuất / reset JSON tại `/admin/database-json` và có thanh tiện ích **Reset Database** tách riêng bên dưới Footer (kèm hộp thoại xác nhận).
- **SEO & Metadata:** Cấu hình đầy đủ Open Graph (`1200×630` JPEG `og-cover.jpg`), Twitter Card, JSON-LD (`Organization`) trong `index.html`, kết hợp `RouteMetadata` (`src/utils/metadata.ts`) tự động cập nhật `title`, `description`, `canonical`, `robots`, `og:*` và favicon theo từng trang và từng sản phẩm.
- **Trải nghiệm Khách hàng (Desktop & Mobile):**
  - **Banner Carousel:** Sử dụng bộ 3 banner `.webp` tối ưu (`yen-sao.webp`, `rong-nho-va-yen-sao-tinh-khiet.webp`, `rong-nho.webp`), hỗ trợ ảnh và căn vị trí riêng cho Desktop & Mobile.
  - **Bộ lọc & Tìm kiếm nâng cao:** Lọc theo danh mục, thương hiệu, khoảng giá (`Dưới 100k`, `Từ 100k đến 300k`, `Trên 300k` cùng thanh trượt `PriceRangeSlider`), 2 nút tách riêng **Không đường** & **Khuyến mãi**; sắp xếp dạng dropdown trên Desktop và nút xoay vòng trên Mobile ưu tiên **Giá giảm dần → Giá tăng dần → Mặc định**. Thanh lọc đồng bộ trên Sidebar Desktop, thanh ngang và bottom-sheet trên Mobile; ô tìm kiếm giữ từ khóa khi ở trang tìm kiếm và tự động xóa khi rời trang.
  - **Trang Giới thiệu & Nhà máy Yến sào (`/gioi-thieu/nha-may-yen-sao`):** Thiết kế theo phong cách **Modern Industrial Corporate** với file CSS riêng (`src/styles/factory.css`), 8 phần nội dung (Hero toàn cảnh, Lịch sử & Giá trị cốt lõi, Tổng quan năng lực, Cơ sở vật chất, Timeline quy trình sản xuất 6 giai đoạn, Chất lượng & Công nghệ, Thư viện Masonry 34 ảnh WebP có bộ lọc & `ImageLightbox`, Khối kết thúc), tối ưu riêng Desktop/Mobile và hỗ trợ `prefers-reduced-motion`.
  - **Chi tiết sản phẩm & Đánh giá:** Giao diện phẳng hiện đại (không gradient), thư viện ảnh ngang kéo mượt kèm nút điều hướng, hover xem nhanh, phóng to ảnh (`ImageLightbox`) và hỗ trợ vuốt chạm + thanh mua hàng ghim đáy trên Mobile; tách rõ thông số (SKU, Thương hiệu, Quy cách), Mô tả và Hướng dẫn sử dụng; hệ thống đánh giá 5 sao hiển thị sao lẻ (`x.x ★ | xx đánh giá`).
  - **Trang Thông tin khách hàng:** Gồm 3 mục **Thông tin cá nhân**, **Đơn hàng của tôi** và **Sản phẩm đã đánh giá** (lọc theo số sao `Tất cả`, `5★`–`1★`, hiển thị giá khuyến mãi/giá gốc, nút **Xem sản phẩm** & **Mua lại**), tối ưu bố cục cho cả Desktop và Mobile.
  - **Giỏ hàng & Đặt hàng:** Hộp thoại xác nhận (`ConfirmDialog`) khi xóa hoặc giảm số lượng về 0, hỗ trợ đặt hàng COD / Chuyển khoản, tra cứu đơn hàng và đăng nhập SĐT / OTP.
- **Khu vực Quản trị (`/admin`):**
  - **Tổng quan trực quan:** Hiển thị 6 thẻ KPI, biểu đồ thống kê (doanh thu/đơn theo ngày, tỷ trọng trạng thái, phân bổ theo danh mục), Top sản phẩm bán chạy, cảnh báo tồn kho thấp và nút thao tác nhanh.
  - **Quản trị toàn diện (bố cục 2 cột đầy đủ):** Tách trang Thêm và Chi tiết riêng cho Sản phẩm, Danh mục, Banner, Khuyến mãi, Quản trị viên với bảng thống kê tổng quan, danh sách dữ liệu liên kết và thanh tiến trình 4 bước cho Đơn hàng; hỗ trợ bấm trực tiếp vào dòng để mở chi tiết; chọn nhiều & xác nhận hàng loạt ở trang Đơn hàng.
  - **Tải ảnh hiện đại:** Khung kéo thả ảnh từ thiết bị (`admin-dropzone`) kết hợp nhập URL tách riêng, thư viện ảnh sản phẩm tỷ lệ 4:3 hỗ trợ gắn nhãn & đổi **Ảnh chính**, xem trước Banner trực tiếp theo cả tỷ lệ Desktop (3:1) và Mobile (16:9).
  - **Responsive:** Sidebar cố định trên Desktop, menu trượt (`≡ Menu`) hiển thị đầy đủ nút *Trang bán hàng* / *Đăng xuất* và giao diện thẻ (card) tối ưu trên Mobile.

---

## 3. Cấu trúc Database JSON (13 bảng nghiệp vụ)

File dữ liệu nguồn nằm tại [`public/database.json`](public/database.json) gồm 13 bảng tương ứng lược đồ MySQL:

| STT | Bảng | Số bản ghi mẫu | Mô tả |
|---|---|---:|---|
| 1 | `danh_muc` | 2 | Danh mục sản phẩm (`Yến sào`, `Rong nho`) |
| 2 | `san_pham` | 44 | Thông tin sản phẩm (`sku`, `thuong_hieu`, quy cách, thành phần, cách dùng, `khong_duong`, `gia_ban`, `so_luong_ton`, `hien_thi`) |
| 3 | `san_pham_danh_muc` | 9 | Bảng nối cho phép một sản phẩm thuộc nhiều danh mục |
| 4 | `anh_san_pham` | 180 | Thư viện nhiều ảnh cho từng sản phẩm (`duong_dan_anh`) |
| 5 | `banner` | 3 | Banner quảng cáo trang chủ (ảnh & vị trí riêng Desktop/Mobile, liên kết, thứ tự, `hien_thi`) |
| 6 | `khuyen_mai` | 3 | Chương trình khuyến mãi (`phan_tram_giam`, `ngay_bat_dau`, `ngay_ket_thuc`) |
| 7 | `san_pham_khuyen_mai` | 10 | Bảng nối sản phẩm với khuyến mãi |
| 8 | `khach_hang` | 8 | Hồ sơ khách hàng định danh theo `so_dien_thoai` (10 chữ số) |
| 9 | `danh_gia_san_pham` | 5 | Đánh giá sao (1–5) và bình luận của khách hàng theo từng sản phẩm |
| 10 | `xac_thuc_otp` | 1 | Yêu cầu & trạng thái xác thực OTP theo Unix timestamp giây |
| 11 | `quan_tri_vien` | 4 | Tài khoản quản trị đăng nhập bằng `ten_dang_nhap` & mật khẩu |
| 12 | `don_hang` | 16 | Đơn hàng (`ma_tra_cuu`, trạng thái `cho_xac_nhan` / `da_xac_nhan` / `dang_giao` / `hoan_tat` / `da_huy`, `phi_giao_hang`, `thu_cod_luc`) |
| 13 | `chi_tiet_don_hang` | 34 | Chi tiết sản phẩm và đơn giá tại thời điểm đặt hàng |

---

## 4. Cấu trúc thư mục

```text
Frontend_DT-store/
├── .github/
│   ├── scripts/
│   │   ├── deploy-docs.sh             # Kiểm tra & push thư mục /docs trên nhánh deploy
│   │   ├── pr-code-review.mjs         # Script review code chi tiết từng tệp & đăng 1 comment PR
│   │   ├── pr-fix-conflict.sh         # Tự động xử lý xung đột với nhánh deploy khi cần
│   │   └── pr-review-and-merge.sh     # Gửi kết quả kiểm tra, tự động merge & kích hoạt build
│   └── workflows/
│       ├── build-docs.yml             # Build /docs & deploy GitHub Pages khi push nhánh deploy
│       ├── pr-auto-merge-deploy.yml   # Kiểm tra TS, xử lý conflict & tự động merge PR vào deploy
│       └── pr-code-review.yml         # Tự động review code chi tiết cho mọi Pull Request
├── index.html
├── package.json
├── vite.config.ts                     # base: '/', build.outDir: 'docs' (custom domain GitHub Pages)
├── tsconfig.json
├── public/
│   ├── CNAME                          # Tên miền tùy chỉnh: frontend-dt-store.thanhdat.fun
│   ├── database.json                  # Dữ liệu JSON 13 bảng nghiệp vụ
│   └── images/
│       ├── logo.png
│       ├── og-cover.jpg               # Ảnh chia sẻ Open Graph chuẩn 1200×630 JPEG
│       ├── banner/                    # 3 ảnh banner trang chủ (.webp)
│       ├── factory/                   # 34 ảnh thực tế Nhà máy Yến sào (.webp)
│       └── products/                  # Hình ảnh sản phẩm & chứng nhận
├── docs/                              # Thư mục build production (chỉ build tự động ở nhánh deploy)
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
    ├── utils/
    │   ├── format.ts                  # Định dạng VND, ngày giờ, resolveAssetUrl, tính KM & đánh giá
    │   └── metadata.ts                # Cập nhật động title, description, canonical, OG, Twitter, favicon
    ├── styles/
    │   ├── index.css                  # Hệ thống thiết kế xanh ngọc – vàng đồng & responsive
    │   └── factory.css                # CSS riêng cho trang Nhà máy Yến sào & Giới thiệu doanh nghiệp
    ├── components/
    │   ├── CustomerLayout.tsx         # Header, Sidebar lọc, Back bar, Footer & khối Reset Database
    │   ├── AdminLayout.tsx            # Sidebar cố định Desktop, menu trượt Mobile & Topbar quản trị
    │   ├── BannerCarousel.tsx         # Slider banner trang chủ (Desktop & Mobile)
    │   ├── ProductCard.tsx            # Thẻ sản phẩm
    │   ├── ProductFilterBar.tsx       # Thanh lọc & sắp xếp thống nhất (Desktop & Mobile sheet)
    │   ├── PriceRangeSlider.tsx       # Thanh trượt & mốc lọc theo khoảng giá
    │   ├── ImageLightbox.tsx          # Xem phóng to & duyệt ảnh sản phẩm/nhà máy toàn màn hình
    │   ├── ConfirmDialog.tsx          # Hộp thoại xác nhận dùng chung
    │   └── RouteGuards.tsx            # Bảo vệ route, RouteMetadata & ScrollToTop
    └── pages/
        ├── HomePage.tsx
        ├── CatalogPages.tsx           # Trang tìm kiếm sản phẩm
        ├── ProductDetailPage.tsx      # Chi tiết sản phẩm, gallery & đánh giá
        ├── FactoryPage.tsx            # Trang giới thiệu Nhà máy Yến sào (8 phần + 34 ảnh WebP)
        ├── CartCheckoutPages.tsx      # Giỏ hàng, Thanh toán, Tra cứu đơn hàng
        ├── AuthPages.tsx              # Đăng nhập khách hàng bằng SĐT / OTP
        ├── AccountPages.tsx           # Hồ sơ, lịch sử/chi tiết đơn hàng & sản phẩm đã đánh giá
        ├── InfoPages.tsx              # Giới thiệu, Liên hệ, Chính sách, 404
        └── admin/
            ├── AdminAuthDashboard.tsx    # Đăng nhập Admin & Tổng quan (KPI, biểu đồ)
            ├── AdminCatalogPages.tsx     # Sản phẩm, Danh mục, Banner, Khuyến mãi (Danh sách & Form)
            └── AdminOperationsPages.tsx  # Đơn hàng, Khách hàng, Quản trị viên, Database JSON
```

---

## 5. Hệ thống định tuyến (Routes)

### 5.1. Khu vực khách hàng

| Đường dẫn | Mô tả |
|---|---|
| `/` | Trang chủ (Banner Carousel, bộ lọc danh mục/thương hiệu/giá/không đường/khuyến mãi, lưới sản phẩm) |
| `/san-pham` & `/san-pham/:categoryId` | Chuyển hướng về khu vực lọc sản phẩm tương ứng trên Trang chủ |
| `/san-pham/:categoryId/:productId` | Chi tiết sản phẩm (ẩn sidebar), gallery nhiều ảnh, lightbox, giá khuyến mãi, thông số, mô tả, cách dùng & đánh giá 5 sao |
| `/tim-kiem?q=<tu-khoa>` | Tìm kiếm theo mã SKU, tên sản phẩm, thương hiệu, quy cách, mô tả, thành phần |
| `/gio-hang` | Giỏ hàng (hiển thị số lượng mặt hàng trên badge header, xác nhận khi xóa) |
| `/thanh-toan` | Đặt hàng (COD / Chuyển khoản) |
| `/tra-cuu-don-hang` | Tra cứu đơn hàng theo mã tra cứu hoặc SĐT nhận hàng |
| `/dang-nhap` (`/dang-ky`, `/quen-mat-khau`) | Đăng nhập khách hàng bằng SĐT 10 số + mã OTP |
| `/thong-tin-khach-hang/thong-tin-ca-nhan` | Cập nhật hồ sơ khách hàng *(yêu cầu đăng nhập OTP)* |
| `/thong-tin-khach-hang/don-hang` & `/thong-tin-khach-hang/don-hang/:orderCode` | Lịch sử & chi tiết đơn hàng của khách *(yêu cầu đăng nhập OTP)* |
| `/thong-tin-khach-hang/danh-gia` | Danh sách sản phẩm đã đánh giá, lọc theo sao & mua lại *(yêu cầu đăng nhập OTP)* |
| `/gioi-thieu` | Giới thiệu doanh nghiệp DT FOOD (DT GROUP), hệ sinh thái thương hiệu & chứng nhận |
| `/gioi-thieu/nha-may-yen-sao` | Trang giới thiệu Nhà máy Yến sào (8 phần, quy trình 6 giai đoạn, thư viện Masonry 34 ảnh WebP) |
| `/lien-he`, `/chinh-sach-bao-mat`, `/dieu-khoan-su-dung` | Các trang liên hệ & chính sách |

### 5.2. Khu vực quản trị (`/admin`)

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

## 6. Cài đặt, Chạy & Deploy GitHub Pages

### Yêu cầu môi trường
- Node.js `>= 18` (khuyến nghị Node.js 20)
- npm `>= 9`

### Cài đặt & chạy Dev Server

```bash
npm install
npm run dev
# Trên Windows PowerShell nếu bị chặn script npm.ps1, dùng npm.cmd:
npm.cmd run dev
# Nếu cổng 5173 bị Windows (Hyper-V/WSL) giữ quyền (EACCES), chạy trên cổng khác:
npm run dev -- --port 3000
```

Mở trình duyệt tại `http://localhost:5173/` (đã bật `host: true` để truy cập qua LAN/điện thoại cùng mạng Wi-Fi).

### Build Production & Xem trước

```bash
npm run build
npm run preview
```

Lệnh `npm run build` sẽ kiểm tra TypeScript (`tsc -b`) và xuất toàn bộ tệp tĩnh vào thư mục **`docs/`** (gồm `index.html`, `404.html`, `.nojekyll`, `CNAME`, `database.json`, `assets/`, `images/`). Lệnh `npm run preview` chạy bản build tại `http://localhost:4173/`.

### Tên miền triển khai GitHub Pages
- **URL triển khai:** [https://frontend-dt-store.thanhdat.fun](https://frontend-dt-store.thanhdat.fun) (cấu hình tự động qua `public/CNAME` -> `docs/CNAME` và `base: '/'`).

### Tự động hóa CI/CD với GitHub Actions
- **Review Code Chi Tiết Pull Request (`pr-code-review.yml` + `.github/scripts/pr-code-review.mjs`):** Tự động chạy trên mọi PR (và hỗ trợ chạy tay qua `workflow_dispatch`), kiểm tra `tsc -b`, đo dung lượng bundle `vite build` ra thư mục tạm, đối chiếu toàn vẹn 13 bảng `public/database.json` & đường dẫn ảnh `public/images`, quét chất lượng diff theo dòng và đăng/cập nhật duy nhất 1 comment báo cáo chi tiết trong PR.
- **Tự động Review, Fix Conflict & Merge vào `deploy` (`pr-auto-merge-deploy.yml`):** Chỉ kiểm tra TypeScript (`tsc -b`) và xử lý xung đột nếu có (không build `/docs` trên nhánh phát triển `new++`), sau đó tự động viết báo cáo merge chi tiết, merge vào `deploy` và kích hoạt build.
- **Build `/docs` & Deploy GitHub Pages (`build-docs.yml` + `.github/scripts/deploy-docs.sh`):** Chỉ chạy trên nhánh `deploy`; build production vào `/docs`, xác minh đủ tệp cần thiết, commit `/docs` lên `deploy` và triển khai qua `actions/upload-pages-artifact@v3` & `actions/deploy-pages@v4`.

---

## 7. Tài khoản & Dữ liệu dùng thử

- **Khách hàng (`/dang-nhap` — SĐT / OTP):**
  - SĐT mẫu: `0908111222`, `0912345678`, `0987654321`, `0934567890`, `0971234568` (hoặc nhập bất kỳ SĐT 10 chữ số nào)
  - Mã OTP: nhập mã 6 số hiển thị trên màn hình sau khi bấm **Gửi mã OTP** (hoặc `123456`)
- **Quản trị viên (`/admin/dang-nhap`):**
  - `admin` / `admin123`
  - `nhanvien` / `staff123`
  - `quanly_donhang` / `order123`
  - `kho_khanhhoa` / `kho123`
- **Mã tra cứu đơn hàng mẫu (`/tra-cuu-don-hang`):**
  - `DT2026120101`, `DT2026120402`, `DT2026120703`, `DT2026120804`, `DT2026112605`, `DT2026112806`
