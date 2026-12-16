# Siêu thị DT (DT FOOD) — Website Thương Mại Điện Tử Yến Sào & Rong Nho Khánh Hòa

> **Lưu ý:** Đây là phiên bản **Frontend thử nghiệm phục vụ kỳ thực tập** tại **Công Ty Cổ Phần DT FOOD (DT GROUP)**, chưa kết nối Backend (dữ liệu mô phỏng cục bộ bằng `public/database.json` + `localStorage`) và **sẽ được đồng bộ với Backend tại [VOVANNAM2812/DT_WEB](https://github.com/VOVANNAM2812/DT_WEB)**. Thông tin doanh nghiệp và sản phẩm tham khảo từ [dtvietnam.com](https://dtvietnam.com/) và [sieuthidt.com](https://sieuthidt.com/).

- **URL triển khai (GitHub Pages):** [https://frontend-dt-store.thanhdat.fun](https://frontend-dt-store.thanhdat.fun)

---

## 1. Thông tin doanh nghiệp tham khảo

- **Đơn vị:** CÔNG TY CỔ PHẦN DT FOOD (thuộc hệ sinh thái **DT GROUP**, khởi nguồn 08/2010 tại Khánh Hòa) — GPKD: `4201794039`
- **Thương hiệu chủ lực:** Yến sào **DTNest / KhaNest**, Rong nho biển **Okinawa**, **Khasea**
- **Chứng nhận & giải thưởng:** **FDA (Hoa Kỳ)**, **HACCP**, **ISO**, **OCOP 4 sao**, **Sao Vàng đất Việt 2024**, **Kỷ lục Việt Nam (VietKings)**
- **Địa chỉ nhà máy:** KCN Đắc Lộc, xã Vĩnh Phương, TP. Nha Trang, Tỉnh Khánh Hòa
- **Liên hệ:** `0258.222.6999` – `0833.831.183` • `info@dtvietnam.com` • [dtvietnam.com](https://dtvietnam.com/) • [sieuthidt.com](https://sieuthidt.com/)

---

## 2. Công nghệ & Tính năng chính

- **Công nghệ:** React 19, TypeScript, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), React Router DOM v7, Lucide React
- **Dữ liệu JSON 14 bảng:** Đọc từ `public/database.json`, lưu trạng thái cục bộ qua `localStorage`, hỗ trợ xem / chỉnh sửa / nạp / xuất JSON tại `/admin/database-json` và thanh **Reset Database** tách riêng dưới Footer.
- **Khu vực Khách hàng (Desktop & Mobile):**
  - **Trang chủ & Lọc sản phẩm:** Banner Carousel `.webp`, lọc theo danh mục, thương hiệu, khoảng giá (`PriceRangeSlider` + các mốc giá), 2 nút *Không đường* & *Khuyến mãi*; sắp xếp dạng dropdown trên Desktop và nút xoay vòng trên Mobile (*Giá giảm dần → Giá tăng dần → Mặc định*).
  - **Chi tiết sản phẩm & Quy cách:** Hỗ trợ nhiều quy cách (`quy_cach`), ảnh & giá khuyến mãi tính riêng theo từng quy cách, gallery ngang kéo mượt + `ImageLightbox`, đánh giá 5 sao lẻ và thanh mua hàng ghim đáy trên Mobile.
  - **Giỏ hàng & Thanh toán (`/thanh-toan`):** Bố cục không sidebar tập trung, thanh tiến trình 3 bước, chọn nhanh ghi chú, thẻ chọn COD / Chuyển khoản Vietcombank DT FOOD, thanh đặt hàng ghim đáy trên Mobile và màn hình hoàn tất có nút sao chép mã đơn.
  - **Trang Nhà máy Yến sào (`/gioi-thieu/nha-may-yen-sao`):** Thiết kế phẳng *Modern Industrial Corporate* với CSS riêng (`factory.css`), 8 phần nội dung, quy trình 6 giai đoạn và thư viện Masonry 34 ảnh `.webp`.
  - **Tài khoản khách hàng:** Đăng nhập SĐT 10 số + OTP, quản lý hồ sơ, lịch sử/chi tiết đơn hàng và danh sách **Sản phẩm đã đánh giá** (`/thong-tin-khach-hang/danh-gia`).
  - **Tiện ích chung:** Nút cuộn lên đầu trang (`ScrollToTopButton`) tự nâng vị trí khi có thanh ghim đáy trên Mobile.
- **Khu vực Quản trị (`/admin`):**
  - **Tổng quan:** 6 thẻ KPI, biểu đồ doanh thu/đơn hàng, top sản phẩm bán chạy, cảnh báo tồn kho thấp.
  - **Sản phẩm, Quy cách & Nhập kho:** Quản lý đa quy cách (`quy_cach`), thư viện ảnh theo quy cách (`anh_quy_cach`), gắn khuyến mãi riêng từng quy cách và nhập hàng tồn kho (`/admin/nhap-hang`).
  - **Khuyến mãi (`/admin/khuyen-mai`):** 4 thẻ KPI, lọc 3 trạng thái (*Đang chạy*, *Sắp diễn ra*, *Đã kết thúc*), thời gian chuẩn `DATETIME` (`datetime-local` + chọn nhanh *24 giờ Flash Sale* / *7–30 ngày*), bộ chọn quy cách áp dụng gom nhóm theo sản phẩm (`quy_cach_khuyen_mai`) và mô phỏng giá sau giảm trực tiếp.
  - **Đơn hàng, Khách hàng, Banner, Danh mục, Quản trị viên & Database JSON:** Quản trị đầy đủ, tối ưu bảng Desktop và thẻ Mobile.

---

## 3. Cấu trúc Database JSON (14 bảng)

Tệp nguồn [`public/database.json`](public/database.json) chuẩn hóa theo lược đồ MySQL:

| STT | Bảng | Số bản ghi mẫu | Mô tả |
|---|---|---:|---|
| 1 | `danh_muc` | 2 | Danh mục sản phẩm (`Yến sào`, `Rong nho`) |
| 2 | `san_pham` | 16 | Thông tin sản phẩm (tên, slug, thương hiệu, mô tả, thành phần, cách dùng, `khong_duong`, `hien_thi`) |
| 3 | `quy_cach` | 44 | Các quy cách/biến thể của sản phẩm (`sku`, `ten_quy_cach`, `gia_ban`, `so_luong_ton`, `hien_thi`) |
| 4 | `san_pham_danh_muc` | 2 | Bảng nối sản phẩm thuộc nhiều danh mục |
| 5 | `anh_quy_cach` | 180 | Thư viện ảnh theo từng quy cách (`duong_dan_anh`, `thu_tu`) |
| 6 | `banner` | 3 | Banner trang chủ (`yen-sao.webp`, `rong-nho-va-yen-sao-tinh-khiet.webp`, `rong-nho.webp`) |
| 7 | `khuyen_mai` | 3 | Chương trình khuyến mãi (`phan_tram_giam`, `ngay_bat_dau` & `ngay_ket_thuc` kiểu `DATETIME`) |
| 8 | `quy_cach_khuyen_mai` | 18 | Bảng nối khuyến mãi theo từng quy cách (`ma_quy_cach`, `ma_khuyen_mai`) |
| 9 | `khach_hang` | 8 | Hồ sơ khách hàng định danh theo `so_dien_thoai` (10 chữ số) |
| 10 | `danh_gia_san_pham` | 5 | Đánh giá sao (1–5) và bình luận theo sản phẩm |
| 11 | `xac_thuc_otp` | 1 | Lịch sử yêu cầu và trạng thái xác thực OTP |
| 12 | `quan_tri_vien` | 4 | Tài khoản quản trị viên |
| 13 | `don_hang` | 16 | Đơn hàng (`ma_tra_cuu`, trạng thái, `phi_giao_hang`, `thu_cod_luc`, `hoan_kho_luc`) |
| 14 | `chi_tiet_don_hang` | 34 | Chi tiết quy cách và đơn giá tại thời điểm đặt hàng |

---

## 4. Cấu trúc thư mục

```text
Frontend_DT-store/
├── .github/
│   ├── scripts/
│   │   ├── deploy-docs.sh             # Xác minh /docs & push khi chạy trên nhánh deploy
│   │   ├── pr-code-review.mjs         # Review code chi tiết tự động cho PR
│   │   ├── pr-fix-conflict.sh         # Tự động xử lý conflict với nhánh deploy
│   │   └── pr-review-and-merge.sh     # Gửi kết quả kiểm tra & merge PR vào deploy
│   └── workflows/
│       ├── build-docs.yml             # Build & deploy GitHub Pages khi push main/deploy
│       ├── pr-auto-merge-deploy.yml   # Kiểm tra TS, fix conflict & merge PR vào deploy
│       └── pr-code-review.yml         # Tự động review code chi tiết cho mọi PR
├── public/
│   ├── CNAME                          # frontend-dt-store.thanhdat.fun
│   ├── database.json                  # Dữ liệu JSON 14 bảng
│   └── images/
│       ├── logo.png
│       ├── banner/                    # 3 banner trang chủ (.webp)
│       ├── factory/                   # 34 ảnh Nhà máy Yến sào (.webp)
│       └── products/                  # Ảnh sản phẩm & chứng nhận
├── src/
│   ├── App.tsx                        # Khai báo toàn bộ route khách hàng & quản trị
│   ├── types/index.ts                 # Kiểu TypeScript cho 14 bảng JSON
│   ├── context/StoreContext.tsx       # State cửa hàng, giỏ hàng, OTP, đánh giá, Admin CRUD
│   ├── utils/format.ts                # Định dạng tiền/ngày giờ DATETIME, khuyến mãi, resolveAssetUrl
│   ├── styles/
│   │   ├── tailwind.css               # Cấu hình Tailwind CSS v4 & Design Tokens (@theme)
│   │   ├── index.css                  # CSS component dùng chung (@layer components) & responsive
│   │   └── factory.css                # CSS riêng cho trang Nhà máy Yến sào (@layer components)
│   ├── components/                    # Layout, Carousel, ProductCard, FilterBar, Lightbox, Guards
│   └── pages/
│       ├── HomePage.tsx
│       ├── CatalogPages.tsx           # Tìm kiếm sản phẩm
│       ├── ProductDetailPage.tsx      # Chi tiết sản phẩm, quy cách & đánh giá
│       ├── FactoryPage.tsx            # Trang giới thiệu Nhà máy Yến sào
│       ├── CartCheckoutPages.tsx      # Giỏ hàng, Thanh toán, Tra cứu đơn hàng
│       ├── AuthPages.tsx              # Đăng nhập SĐT / OTP
│       ├── AccountPages.tsx           # Hồ sơ, đơn hàng & sản phẩm đã đánh giá
│       ├── InfoPages.tsx              # Giới thiệu, Liên hệ, Chính sách, 404
│       └── admin/
│           ├── AdminAuthDashboard.tsx
│           ├── AdminCatalogPages.tsx  # Sản phẩm, Danh mục, Khuyến mãi, Banner
│           ├── AdminStockImportPage.tsx # Nhập hàng & cập nhật tồn kho quy cách
│           └── AdminOperationsPages.tsx # Đơn hàng, Khách hàng, Quản trị viên, DB JSON
├── index.html
├── vite.config.ts                     # base: '/', outDir: 'docs', tự sinh 404.html & .nojekyll
└── package.json
```

---

## 5. Hệ thống định tuyến (Routes)

- **Khách hàng:** `/`, `/san-pham/:categoryId/:productId`, `/tim-kiem`, `/gio-hang`, `/thanh-toan`, `/tra-cuu-don-hang`, `/dang-nhap`, `/thong-tin-khach-hang/{thong-tin-ca-nhan,don-hang,danh-gia}`, `/gioi-thieu`, `/gioi-thieu/nha-may-yen-sao`, `/lien-he`, `/chinh-sach-bao-mat`, `/dieu-khoan-su-dung`
- **Quản trị (`/admin`):** `/admin/dang-nhap`, `/admin/tong-quan`, `/admin/quan-ly-san-pham`, `/admin/nhap-hang`, `/admin/quan-ly-danh-muc`, `/admin/banner`, `/admin/khuyen-mai`, `/admin/don-hang`, `/admin/khach-hang`, `/admin/quan-tri-vien`, `/admin/database-json`

---

## 6. Cài đặt, Chạy & Deploy

```bash
npm install
npm run dev
# Nếu cổng 5173 bị chiếm quyền trên Windows (EACCES):
npm run dev -- --port 3000

# Build production vào thư mục docs/ & xem trước:
npm run build
npm run preview
```

- **Triển khai GitHub Pages:** Tự động build và deploy lên [https://frontend-dt-store.thanhdat.fun](https://frontend-dt-store.thanhdat.fun) khi push lên `main` hoặc `deploy` (`build-docs.yml`).

---

## 7. Tài khoản & Dữ liệu dùng thử

- **Khách hàng (`/dang-nhap` — SĐT / OTP):** `0908111222`, `0912345678`, `0987654321` (hoặc bất kỳ SĐT 10 số nào) • Mã OTP hiển thị trực tiếp trên màn hình (hoặc `123456`).
- **Quản trị viên (`/admin/dang-nhap`):** `admin` / `admin123` • `nhanvien` / `staff123` • `quanly_donhang` / `order123` • `kho_khanhhoa` / `kho123`.
- **Mã tra cứu đơn hàng mẫu (`/tra-cuu-don-hang`):** `DT2026120101`, `DT2026120402`, `DT2026120703`, `DT2026120804`.
