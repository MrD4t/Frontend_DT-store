import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Factory,
  FileCheck2,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ImageLightbox } from '../components/ImageLightbox';
import { resolveAssetUrl } from '../utils/format';

export const AboutPage: React.FC = () => {
  const { settings } = useStore();
  const [certOpen, setCertOpen] = useState(false);
  const certUrl = resolveAssetUrl('/images/products/cert-huu-co.webp');
  const gateUrl = resolveAssetUrl('/images/factory/gate-hero.webp');

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-8">
      {/* Top Breadcrumb + Tag */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
          <Link to="/" className="hover:text-brand-600 transition-colors">
            Trang chủ
          </Link>
          <span className="text-stone-300">/</span>
          <strong className="font-semibold text-stone-800">Giới thiệu</strong>
        </nav>

        <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3.5 py-1 text-xs font-semibold text-stone-700">
          <span className="h-2 w-2 rounded-full bg-brand-600" aria-hidden="true" />
          Hệ sinh thái DT GROUP • Khánh Hòa
        </span>
      </div>

      {/* Hero Corporate Card */}
      <section className="grid grid-cols-1 gap-6 rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 lg:grid-cols-12 lg:items-center shadow-xs">
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-flex items-center rounded-full bg-gold-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-700 ring-1 ring-gold-200">
            DT GROUP — Khởi nguồn từ 2010 tại Khánh Hòa
          </span>

          <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-stone-900">
            {settings.companyName}
          </h1>

          <p className="text-sm sm:text-[15px] leading-relaxed text-stone-700">
            <strong>Công Ty Cổ Phần DT FOOD</strong> (GPKD:{' '}
            <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-xs font-bold text-stone-800">
              4201794039
            </code>
            ) là đơn vị tiên phong nghiên cứu, nuôi trồng, sản xuất và phân phối các dòng thực phẩm
            chăm sóc sức khỏe từ đặc sản thiên nhiên Khánh Hòa: Yến sào <strong>DTNest</strong>{' '}
            &amp; <strong>KhaNest</strong>, Rong nho Nhật Bản <strong>Okinawa</strong> và dòng chế
            biến sâu <strong>Khasea</strong>.
          </p>

          <p className="text-sm leading-relaxed text-stone-500">
            Toàn bộ sản phẩm xuất xưởng từ nhà máy tại <strong className="text-stone-700">{settings.address}</strong>{' '}
            theo dây chuyền một chiều khép kín, đạt chứng nhận quốc tế và giữ trọn giá trị dinh
            dưỡng tự nhiên.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 ring-1 ring-brand-200/70">
              <ShieldCheck size={14} /> ISO 22000 &amp; HACCP
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 ring-1 ring-brand-200/70">
              <Award size={14} /> FDA Hoa Kỳ &amp; OCOP 4 Sao
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-gold-50 px-3 py-1.5 text-xs font-bold text-gold-700 ring-1 ring-gold-200">
              <Sparkles size={14} /> Sao Vàng Đất Việt 2024
            </span>
          </div>
        </div>

        <div className="lg:col-span-5">
          <button
            type="button"
            onClick={() => setCertOpen(true)}
            aria-label="Phóng to Giấy chứng nhận hữu cơ DT FOOD"
            className="group relative block w-full overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 text-left transition-all hover:border-brand-300"
          >
            <img
              src={certUrl}
              alt="Giấy chứng nhận hữu cơ DT FOOD"
              className="h-72 sm:h-80 w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
            <span
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-stone-900/80 px-3 py-1.5 text-xs font-semibold text-white"
              aria-hidden="true"
            >
              <ZoomIn size={14} /> Xem chứng nhận
            </span>
          </button>
        </div>
      </section>

      {/* Core Brands Grid */}
      <section aria-label="Các thương hiệu chủ lực" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <article className="flex flex-col gap-3 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <span className="self-start rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700">
            Yến sào Khánh Hòa
          </span>
          <h3 className="text-lg font-extrabold text-stone-900">Yến sào DTNest &amp; KhaNest</h3>
          <p className="text-sm leading-relaxed text-stone-600">
            Yến chưng sẵn đường phèn, ăn kiêng không đường, đông trùng hạ thảo, yến trẻ em và chè tổ
            yến cao cấp — sơ chế thủ công phòng sạch, tiệt trùng không chất bảo quản.
          </p>
        </article>

        <article className="flex flex-col gap-3 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <span className="self-start rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700">
            Kỷ lục Việt Nam
          </span>
          <h3 className="text-lg font-extrabold text-stone-900">Rong nho biển Okinawa</h3>
          <p className="text-sm leading-relaxed text-stone-600">
            Thương hiệu đạt Kỷ lục Việt Nam về sản lượng nuôi trồng rong nho Nhật Bản, chứng nhận
            OCOP 4 sao với các dòng rong nho tách nước, rong nho tươi và snack dinh dưỡng.
          </p>
        </article>

        <article className="flex flex-col gap-3 rounded-2xl border border-stone-200/90 bg-white p-6 shadow-xs">
          <span className="self-start rounded-lg bg-gold-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-gold-700">
            Xuất khẩu &amp; Quà tặng
          </span>
          <h3 className="text-lg font-extrabold text-stone-900">Khasea &amp; Bộ Quà Biếu</h3>
          <p className="text-sm leading-relaxed text-stone-600">
            Các dòng thực phẩm chế biến sâu và hộp quà biếu doanh nghiệp sang trọng, phân phối rộng
            khắp hệ thống siêu thị toàn quốc và xuất khẩu quốc tế.
          </p>
        </article>
      </section>

      {/* Flat Solid Corporate Factory Banner (No Gradient) */}
      <section
        aria-label="Khám phá Nhà máy Yến sào"
        className="grid grid-cols-1 gap-6 rounded-2xl bg-brand-800 p-6 sm:p-7 text-white lg:grid-cols-12 lg:items-center"
      >
        <div className="lg:col-span-4 overflow-hidden rounded-xl border border-white/15 bg-brand-900">
          <img
            src={gateUrl}
            alt="Nhà máy Yến sào Duy Trang — KCN Đắc Lộc, Nha Trang"
            loading="lazy"
            className="h-48 w-full object-cover"
          />
        </div>

        <div className="lg:col-span-5 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gold-300">
            <Factory size={14} />
            <span>Tham quan trực tuyến 34 hình ảnh thực tế</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-white leading-snug">
            Hồ sơ Nhà máy Yến sào Duy Trang — KCN Đắc Lộc, Nha Trang
          </h2>
          <p className="text-sm leading-relaxed text-stone-200">
            Trải nghiệm chi tiết khuôn viên nhà máy, dây chuyền sản xuất 5 công đoạn khép kín và hoạt
            động đón tiếp đoàn khách &amp; đối tác thực tế tại Khánh Hòa.
          </p>
        </div>

        <div className="lg:col-span-3 flex flex-col gap-2.5">
          <Link
            to="/gioi-thieu/nha-may-yen-sao"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gold-500 px-4 text-sm font-bold text-stone-950 transition-colors hover:bg-gold-400"
          >
            <span>Tham quan Nhà máy</span>
            <ArrowRight size={15} />
          </Link>
          <Link
            to="/?scroll=san-pham"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-white/25 bg-transparent px-4 text-sm font-semibold text-white transition-colors hover:bg-white/10"
          >
            Xem danh mục sản phẩm
          </Link>
        </div>
      </section>

      <ImageLightbox
        open={certOpen}
        images={[{ src: certUrl, alt: 'Giấy chứng nhận hữu cơ DT FOOD' }]}
        title="Giấy chứng nhận hữu cơ DT FOOD"
        onClose={() => setCertOpen(false)}
      />
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { settings, showToast } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    showToast('Đã gửi thông tin liên hệ tới DT FOOD');
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-10">
      <nav className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
        <Link to="/" className="hover:text-brand-600 transition-colors">
          Trang chủ
        </Link>
        <span className="text-stone-300">/</span>
        <strong className="font-semibold text-stone-800">Liên hệ</strong>
      </nav>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-7 shadow-xs">
          <div>
            <span className="inline-flex items-center rounded-lg bg-brand-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700">
              Kết nối doanh nghiệp
            </span>
            <h1 className="mt-2 font-serif text-2xl font-bold text-stone-900">Liên hệ DT FOOD</h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              Quý khách cần tư vấn đặt lẻ, đặt hộp quà doanh nghiệp hoặc đăng ký đại lý phân phối
              toàn quốc, vui lòng liên hệ trực tiếp:
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <MapPin size={17} />
                </span>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Nhà máy &amp; Văn phòng
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-stone-800">{settings.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Phone size={17} />
                </span>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Điện thoại hỗ trợ
                  </div>
                  <p className="mt-0.5 text-sm text-stone-800">
                    Hotline: <strong>{settings.hotline}</strong> • PKD:{' '}
                    <strong>{settings.salesPhone}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <Mail size={17} />
                </span>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-stone-400">
                    Hộp thư điện tử
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-stone-800">{settings.email}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-stone-200/80 bg-stone-50 p-3.5 text-xs text-stone-600">
            Thời gian làm việc: <strong>07:30 – 17:30</strong> (Thứ Hai – Thứ Bảy). Hỗ trợ đơn quà
            tặng doanh nghiệp có xuất hóa đơn VAT.
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-7 shadow-xs">
          <h2 className="font-serif text-xl font-bold text-stone-900">
            Gửi yêu cầu tư vấn &amp; báo giá
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Để lại thông tin, đội ngũ CSKH DT FOOD sẽ phản hồi trong thời gian sớm nhất.
          </p>

          {sent ? (
            <div className="mt-6 flex flex-col items-start gap-3 rounded-2xl border border-brand-200 bg-brand-50/70 p-5 text-sm text-brand-900">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
                <CheckCircle2 size={20} />
              </span>
              <div>
                <strong className="text-base font-bold">Cảm ơn {name}!</strong>
                <p className="mt-1 text-brand-800">
                  Bộ phận CSKH DT FOOD đã ghi nhận yêu cầu và sẽ liên hệ lại qua số{' '}
                  <strong>{phone}</strong> trong thời gian sớm nhất.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setMessage('');
                }}
                className="rounded-xl border border-brand-300 bg-white px-3.5 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-50"
              >
                Gửi thêm tin nhắn khác
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700">
                    Họ và tên *
                  </label>
                  <input
                    required
                    className="h-11 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    placeholder="Nguyễn Văn A"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-stone-700">
                    Số điện thoại *
                  </label>
                  <input
                    required
                    className="h-11 w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    placeholder="0908xxxxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-stone-700">
                  Nội dung cần tư vấn *
                </label>
                <textarea
                  required
                  rows={4}
                  className="w-full rounded-xl border border-stone-300 bg-white p-3.5 text-sm text-stone-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  placeholder="Tư vấn sản phẩm yến chưng, hộp quà doanh nghiệp hoặc chính sách đại lý..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-700"
              >
                <Send size={15} />
                <span>Gửi yêu cầu</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => (
  <div className="mx-auto max-w-3xl space-y-5 pb-10">
    <nav className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
      <Link to="/" className="hover:text-brand-600 transition-colors">
        Trang chủ
      </Link>
      <span className="text-stone-300">/</span>
      <strong className="font-semibold text-stone-800">Chính sách bảo mật</strong>
    </nav>

    <div className="rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-5">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <ShieldCheck size={20} />
        </span>
        <h1 className="font-serif text-2xl font-bold text-stone-900">
          Chính sách bảo mật thông tin
        </h1>
      </div>

      <p className="text-sm leading-relaxed text-stone-600">
        Công Ty Cổ Phần DT FOOD cam kết bảo mật tuyệt đối thông tin cá nhân của khách hàng khi truy
        cập và đặt mua hàng trên hệ thống website chính hãng.
      </p>

      <div className="space-y-2 border-t border-stone-100 pt-4">
        <h3 className="text-base font-bold text-stone-900">1. Mục đích thu thập thông tin</h3>
        <p className="text-sm leading-relaxed text-stone-600">
          Thông tin họ tên, số điện thoại, email và địa chỉ giao hàng chỉ được sử dụng để xác nhận
          đơn hàng, giao nhận, xuất hóa đơn và chăm sóc khách hàng theo yêu cầu.
        </p>
      </div>

      <div className="space-y-2 border-t border-stone-100 pt-4">
        <h3 className="text-base font-bold text-stone-900">
          2. Cam kết không chia sẻ cho bên thứ ba
        </h3>
        <p className="text-sm leading-relaxed text-stone-600">
          DT FOOD không bán hoặc trao đổi thông tin khách hàng dưới mọi hình thức, ngoại trừ đơn vị
          vận chuyển nhằm mục đích giao đơn hàng thành công tới tay người nhận.
        </p>
      </div>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="mx-auto max-w-3xl space-y-5 pb-10">
    <nav className="flex items-center gap-1.5 text-xs font-medium text-stone-500">
      <Link to="/" className="hover:text-brand-600 transition-colors">
        Trang chủ
      </Link>
      <span className="text-stone-300">/</span>
      <strong className="font-semibold text-stone-800">Điều khoản sử dụng</strong>
    </nav>

    <div className="rounded-2xl border border-stone-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-5">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <FileCheck2 size={20} />
        </span>
        <h1 className="font-serif text-2xl font-bold text-stone-900">Điều khoản sử dụng</h1>
      </div>

      <p className="text-sm leading-relaxed text-stone-600">
        Khi truy cập và đặt hàng tại website chính hãng của Công Ty Cổ Phần DT FOOD, quý khách đồng
        ý với các điều khoản thương mại dưới đây.
      </p>

      <div className="space-y-2 border-t border-stone-100 pt-4">
        <h3 className="text-base font-bold text-stone-900">1. Giá bán &amp; Quy cách sản phẩm</h3>
        <p className="text-sm leading-relaxed text-stone-600">
          Giá niêm yết là giá bán lẻ đã bao gồm VAT theo bảng báo giá hiện hành của DT FOOD. Khách
          hàng mua sỉ theo thùng hoặc đặt quà tặng doanh nghiệp vui lòng liên hệ PKD để nhận chiết
          khấu ưu đãi.
        </p>
      </div>

      <div className="space-y-2 border-t border-stone-100 pt-4">
        <h3 className="text-base font-bold text-stone-900">2. Chính sách kiểm hàng &amp; đổi trả</h3>
        <p className="text-sm leading-relaxed text-stone-600">
          Quý khách được đồng kiểm ngoại quan trước khi thanh toán. Hỗ trợ đổi mới miễn phí trong
          vòng 7 ngày nếu sản phẩm có lỗi từ nhà sản xuất hoặc vỡ hỏng trong quá trình vận chuyển.
        </p>
      </div>
    </div>
  </div>
);

export const NotFoundPage: React.FC<{ message?: string; isAdmin?: boolean }> = ({
  message,
  isAdmin = false,
}) => (
  <div className="mx-auto max-w-lg py-12 text-center">
    <div className="rounded-2xl border border-stone-200/90 bg-white p-8 sm:p-10 shadow-xs">
      <div className="font-serif text-6xl font-extrabold text-gold-500 leading-none">404</div>
      <h1 className="mt-4 text-xl font-extrabold text-stone-900">Không tìm thấy trang</h1>
      <p className="mt-2 text-sm text-stone-500">
        {message || 'Đường dẫn bạn truy cập không tồn tại hoặc đã bị di chuyển.'}
      </p>
      <Link
        to={isAdmin ? '/admin/tong-quan' : '/'}
        className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-bold text-white transition-colors hover:bg-brand-700"
      >
        {isAdmin ? 'Quay về Tổng quan quản trị' : 'Quay về Trang chủ'}
      </Link>
    </div>
  </div>
);
