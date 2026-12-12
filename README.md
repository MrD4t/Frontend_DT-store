# DT FOOD — Website Thương Mại Điện Tử Yến Sào & Rong Nho Khánh Hòa


Ứng dụng web thương mại điện tử mô hình **E-commerce Marketplace** xây dựng cho **Công Ty Cổ Phần DT FOOD (DT GROUP)**, sử dụng dữ liệu sản phẩm, quy cách, giá bán lẻ và hình ảnh thực tế của các thương hiệu **DTNest, KhaNest, Okinawa, Khasea, Baby Joy**.

---

## 1. Công nghệ sử dụng

- **Frontend:** React 19 + TypeScript
- **Build tool:** Vite 6
- **Định tuyến:** React Router DOM v7 (History API mặc định, tự động hỗ trợ Hash Routing fallback)
- **Icons:** Lucide React
- **Lưu trữ trạng thái:** React Context API + `localStorage` (đồng bộ tức thì giữa khu vực quản trị và giao diện khách hàng)

---

## 2. Cấu trúc thư mục

```text
dt-st-test/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── public/
│   └── images/
│       └── products/          # 37 hình ảnh sản phẩm & chứng nhận đã tối ưu cho web
├── thong-tin-san-pham/        # Thư mục tư liệu gốc (bảng giá, quy cách, chứng nhận, ảnh gốc)
└── src/
    ├── main.tsx
    ├── App.tsx                # Khai báo toàn bộ route khách hàng & quản trị
    ├── types/index.ts         # Định nghĩa kiểu dữ liệu TypeScript
    ├── data/
    │   ├── catalog.ts         # Danh mục & sản phẩm DT FOOD (kèm biến thể SKU/barcode/giá)
    │   └── seed.ts            # Dữ liệu mẫu tài khoản, đơn hàng, cài đặt cửa hàng
    ├── context/
    │   └── StoreContext.tsx   # Quản lý state giỏ hàng, auth, đơn hàng, kho, sản phẩm
    ├── utils/format.ts        # Format tiền tệ VND, ngày tháng, slug, URL sản phẩm
    ├── styles/index.css       # Hệ thống thiết kế & responsive CSS
    ├── components/
    │   ├── CustomerLayout.tsx # Header, Navigation, Footer khu vực khách hàng
    │   ├── AdminLayout.tsx    # Sidebar & Topbar khu vực quản trị
    │   ├── ProductCard.tsx    # Thẻ sản phẩm dùng chung
    │   └── RouteGuards.tsx    # Bảo vệ route đăng nhập khách hàng & phân quyền admin
    └── pages/
        ├── HomePage.tsx
        ├── CatalogPages.tsx
        ├── ProductDetailPage.tsx
        ├── CartCheckoutPages.tsx
        ├── AuthPages.tsx
        ├── AccountPages.tsx
        ├── InfoPages.tsx
        └── admin/
            ├── AdminAuthDashboard.tsx
            ├── AdminCatalogPages.tsx
            └── AdminOperationsPages.tsx
```

---

## 3. Sitemap & Hệ thống định tuyến

### 3.1. Khu vực khách hàng

| Đường dẫn | Mô tả |
|---|---|
| `/` | Trang chủ Marketplace (Slider, Danh mục nổi bật, Sản phẩm nổi bật, Sản phẩm mới, Sản phẩm theo danh mục, Tất cả sản phẩm kèm sắp xếp & xem thêm, Lợi ích mua sắm) |
| `/gioi-thieu` | Giới thiệu DT FOOD, Nhà máy Yến sào Duy Trang & Chứng nhận ISO/HACCP/Hữu cơ |
| `/lien-he` | Thông tin liên hệ & biểu mẫu gửi yêu cầu tư vấn |
| `/san-pham` | Tất cả sản phẩm (lọc thương hiệu, sắp xếp, phân trang) |
| `/san-pham/:danh-muc-san-pham` | Danh sách sản phẩm theo danh mục |
| `/san-pham/:danh-muc-san-pham/:ten-san-pham` | Chi tiết sản phẩm, chọn quy cách (Hũ lẻ, Khay, Lốc, Hộp quà), bảng SKU/barcode |
| `/tim-kiem?q=<tu-khoa>` | Tìm kiếm theo tên sản phẩm, thương hiệu hoặc mã SKU |
| `/gio-hang` | Quản lý giỏ hàng, tính phí ship & ngưỡng miễn phí vận chuyển |
| `/thanh-toan` | Đặt hàng (COD hoặc chuyển khoản Vietcombank DT FOOD) |
| `/tra-cuu-don-hang` | Tra cứu trạng thái đơn hàng theo mã đơn |
| `/dang-nhap`, `/dang-ky`, `/quen-mat-khau` | Xác thực tài khoản khách hàng |
| `/thong-tin-khach-hang/thong-tin-ca-nhan` | Cập nhật thông tin cá nhân *(yêu cầu đăng nhập)* |
| `/thong-tin-khach-hang/don-hang` | Lịch sử đơn hàng *(yêu cầu đăng nhập)* |
| `/thong-tin-khach-hang/don-hang/:ma-don-hang` | Chi tiết đơn hàng *(yêu cầu đăng nhập)* |
| `/thong-tin-khach-hang/dia-chi` | Quản lý sổ địa chỉ giao hàng *(yêu cầu đăng nhập)* |
| `/thong-tin-khach-hang/nhac-mua-lai` | Đặt lịch nhắc mua lại định kỳ & nút mua lại nhanh *(yêu cầu đăng nhập)* |
| `/chinh-sach-bao-mat` | Chính sách bảo mật thông tin |
| `/dieu-khoan-su-dung` | Điều khoản sử dụng |
| `/404` | Trang báo lỗi không tìm thấy |

### 3.2. Khu vực quản trị (`/admin`)

| Đường dẫn | Mô tả |
|---|---|
| `/admin/dang-nhap` | Đăng nhập dành riêng cho tài khoản quyền quản trị (`admin`) |
| `/admin/tong-quan` | Dashboard doanh thu, đơn hàng gần đây, cảnh báo tồn kho thấp |
| `/admin/quan-ly-san-pham` | Danh sách, tìm kiếm, lọc và xóa sản phẩm |
| `/admin/quan-ly-san-pham/them` | Thêm sản phẩm mới (đồng bộ ngay lên trang khách hàng) |
| `/admin/quan-ly-san-pham/:id-san-pham` | Chỉnh sửa thông tin sản phẩm |
| `/admin/quan-ly-danh-muc` | Quản lý danh mục sản phẩm |
| `/admin/quan-ly-kho` | Điều chỉnh tồn kho theo từng SKU |
| `/admin/don-hang` & `/admin/don-hang/:ma-don-hang` | Xem và cập nhật trạng thái đơn hàng |
| `/admin/khach-hang` & `/admin/khach-hang/:id-khach-hang` | Danh sách và hồ sơ lịch sử mua hàng của khách |
| `/admin/bao-cao` | Báo cáo phân bổ danh mục & top sản phẩm bán chạy |
| `/admin/cai-dat` | Cấu hình thông tin doanh nghiệp, ngân hàng và phí vận chuyển |
| `/admin/404` | Trang 404 khu vực quản trị |

---

## 4. Hướng dẫn cài đặt và chạy dự án

### Yêu cầu môi trường
- Node.js `>= 18`
- npm `>= 9`

### Cài đặt thư viện

```bash
npm install
```

*(Trên Windows PowerShell nếu bị chặn Execution Policy đối với `npm.ps1`, dùng `npm.cmd` thay cho `npm`.)*

### Chạy môi trường phát triển (Dev Server)

```bash
npm run dev
# hoặc trên Windows PowerShell:
npm.cmd run dev
```

Mở trình duyệt tại:
- **Máy cục bộ (Local):** `http://localhost:5173/`
- **Mạng nội bộ (LAN IPv4 - Wi-Fi):** `http://192.168.88.195:5173/`

*(Đã cấu hình `host: true` trong `vite.config.ts` để các thiết bị khác trong cùng mạng LAN có thể truy cập trực tiếp qua IPv4.)*

### Build sản phẩm (Production)

```bash
npm run build
npm run preview
```

### Bật chế độ Hash Routing (tùy chọn)
Mặc định ứng dụng sử dụng **History API**. Nếu triển khai trên static host không cấu hình SPA fallback, có thể bật Hash Routing bằng biến môi trường:

```bash
VITE_HASH_ROUTER=true npm run build
```

---

## 5. Tài khoản & Dữ liệu kiểm thử mẫu

- **Khách hàng (`/dang-nhap`):**
  - Email: `khachhang@dtfood.vn`
  - Mật khẩu: `123456`
- **Quản trị viên (`/admin/dang-nhap`):**
  - Email: `admin@dtfood.vn`
  - Mật khẩu: `admin123`
- **Mã đơn hàng mẫu (`/tra-cuu-don-hang`):**
  - `DT20261201`, `DT20261202`, `DT20261203`
