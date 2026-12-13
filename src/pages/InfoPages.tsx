import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Mail, MapPin, Phone, ShieldCheck, ZoomIn } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ImageLightbox } from '../components/ImageLightbox';
import { resolveAssetUrl } from '../utils/format';

export const AboutPage: React.FC = () => {
  const { settings } = useStore();
  const [certOpen, setCertOpen] = useState(false);
  const certUrl = resolveAssetUrl('/images/products/cert-huu-co.webp');
  return (
    <div className="container" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <strong>Giới thiệu</strong>
      </nav>

      <div
        className="card"
        style={{
          padding: 32,
          marginBottom: 24,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 28,
          alignItems: 'center',
        }}
      >
        <div>
          <span className="badge badge-gold">DT GROUP — KHÁNH HÒA</span>
          <h1 className="serif" style={{ fontSize: '2rem', margin: '12px 0' }}>
            {settings.companyName}
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Công Ty Cổ Phần DT FOOD là đơn vị tiên phong sản xuất và phân phối các sản phẩm dinh
            dưỡng từ thiên nhiên Khánh Hòa: Yến sào chưng sẵn <strong>DTNest</strong>,{' '}
            <strong>KhaNest</strong>, Chè tổ yến cao cấp, Rong nho tách nước hữu cơ{' '}
            <strong>Okinawa</strong>, <strong>Khasea</strong> và Thức uống trái cây yến sào{' '}
            <strong>Baby Joy</strong>.
          </p>
          <p style={{ color: 'var(--text-muted)' }}>
            Toàn bộ sản phẩm được sản xuất tại <strong>{settings.address}</strong> với quy trình
            khép kín, đảm bảo vệ sinh an toàn thực phẩm, giữ trọn dưỡng chất tự nhiên.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
            <span className="badge badge-green">
              <ShieldCheck size={14} /> ISO 22000 &amp; HACCP
            </span>
            <span className="badge badge-green">
              <Award size={14} /> Chứng nhận Hữu cơ
            </span>
            <span className="badge badge-green">ATTP &amp; ĐKKD đầy đủ</span>
          </div>
        </div>
        <button
          type="button"
          className="dt-zoomable-box"
          onClick={() => setCertOpen(true)}
          aria-label="Phóng to Giấy chứng nhận hữu cơ DT FOOD"
          style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid var(--border)' }}
        >
          <img
            src={certUrl}
            alt="Giấy chứng nhận hữu cơ DT FOOD"
            style={{ width: '100%', maxHeight: 420, objectFit: 'cover' }}
          />
          <span className="pd-zoom-badge" aria-hidden="true">
            <ZoomIn size={15} />
          </span>
        </button>
      </div>

      <ImageLightbox
        open={certOpen}
        images={[{ src: certUrl, alt: 'Giấy chứng nhận hữu cơ DT FOOD' }]}
        title="Giấy chứng nhận hữu cơ DT FOOD"
        onClose={() => setCertOpen(false)}
      />

      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
        <Link to="/gioi-thieu/nha-may-yen-sao" className="btn btn-primary">
          Khám phá Nhà máy Yến sào DT FOOD
        </Link>
        <Link to="/?scroll=san-pham" className="btn btn-outline">
          Xem danh mục sản phẩm DT FOOD
        </Link>
      </div>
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
    <div className="container" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <strong>Liên hệ</strong>
      </nav>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 24,
        }}
      >
        <div className="card" style={{ padding: 28 }}>
          <h1 className="serif" style={{ marginTop: 0 }}>
            Liên hệ DT FOOD
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Quý khách cần tư vấn đặt lẻ, đặt hộp quà doanh nghiệp hoặc đăng ký đại lý phân phối, vui
            lòng liên hệ trực tiếp:
          </p>
          <div style={{ display: 'grid', gap: 14, marginTop: 18 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <MapPin size={19} color="var(--brand-primary)" />
              <span>{settings.address}</span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <Phone size={19} color="var(--brand-primary)" />
              <span>
                Hotline: <strong>{settings.hotline}</strong> • PKD: <strong>{settings.salesPhone}</strong>
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <Mail size={19} color="var(--brand-primary)" />
              <span>{settings.email}</span>
            </div>
          </div>
        </div>

        <div className="card" style={{ padding: 28 }}>
          <h2 className="serif" style={{ marginTop: 0 }}>
            Gửi lời nhắn cho chúng tôi
          </h2>
          {sent ? (
            <div style={{ padding: 20, background: 'var(--brand-primary-light)', borderRadius: 10 }}>
              <strong>Cảm ơn {name}!</strong> Bộ phận CSKH DT FOOD sẽ liên hệ lại qua số {phone}{' '}
              trong thời gian sớm nhất.
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Họ và tên *</label>
                <input
                  required
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Số điện thoại *</label>
                <input
                  required
                  className="form-input"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Nội dung cần tư vấn *</label>
                <textarea
                  required
                  rows={4}
                  className="form-textarea"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Gửi yêu cầu
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => (
  <div className="container" style={{ paddingBottom: 48, maxWidth: 860 }}>
    <nav className="breadcrumb">
      <Link to="/">Trang chủ</Link>
      <span>/</span>
      <strong>Chính sách bảo mật</strong>
    </nav>
    <div className="card" style={{ padding: 32 }}>
      <h1 className="serif" style={{ marginTop: 0 }}>
        Chính sách bảo mật thông tin
      </h1>
      <p>
        Công Ty Cổ Phần DT FOOD cam kết bảo mật tuyệt đối thông tin cá nhân của khách hàng khi truy
        cập và đặt mua hàng trên hệ thống website.
      </p>
      <h3>1. Mục đích thu thập thông tin</h3>
      <p>
        Thông tin họ tên, số điện thoại, email và địa chỉ giao hàng chỉ được sử dụng để xác nhận
        đơn hàng, giao nhận, xuất hóa đơn và chăm sóc lịch nhắc mua lại theo yêu cầu của khách hàng.
      </p>
      <h3>2. Cam kết không chia sẻ cho bên thứ ba</h3>
      <p>
        DT FOOD không bán, trao đổi thông tin khách hàng dưới mọi hình thức, ngoại trừ đơn vị vận
        chuyển nhằm mục đích giao đơn hàng thành công.
      </p>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="container" style={{ paddingBottom: 48, maxWidth: 860 }}>
    <nav className="breadcrumb">
      <Link to="/">Trang chủ</Link>
      <span>/</span>
      <strong>Điều khoản sử dụng</strong>
    </nav>
    <div className="card" style={{ padding: 32 }}>
      <h1 className="serif" style={{ marginTop: 0 }}>
        Điều khoản sử dụng
      </h1>
      <p>
        Khi truy cập và đặt hàng tại website chính hãng của Công Ty Cổ Phần DT FOOD, quý khách đồng
        ý với các điều khoản dưới đây.
      </p>
      <h3>1. Giá bán &amp; Quy cách sản phẩm</h3>
      <p>
        Giá niêm yết là giá bán lẻ đã bao gồm VAT theo bảng báo giá hiện hành của DT FOOD. Khách
        hàng mua sỉ theo thùng vui lòng liên hệ PKD để nhận chiết khấu đại lý.
      </p>
      <h3>2. Chính sách đổi trả</h3>
      <p>
        Hỗ trợ đổi mới miễn phí trong vòng 7 ngày nếu sản phẩm có lỗi từ nhà sản xuất hoặc vỡ hỏng
        trong quá trình vận chuyển.
      </p>
    </div>
  </div>
);

export const NotFoundPage: React.FC<{ message?: string; isAdmin?: boolean }> = ({
  message,
  isAdmin = false,
}) => (
  <div className="container" style={{ padding: '64px 20px', textAlign: 'center', maxWidth: 560 }}>
    <div className="card" style={{ padding: 40 }}>
      <div
        className="serif"
        style={{ fontSize: '4rem', fontWeight: 700, color: 'var(--brand-gold)', lineHeight: 1 }}
      >
        404
      </div>
      <h1 style={{ margin: '12px 0 8px' }}>Không tìm thấy trang</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
        {message || 'Đường dẫn bạn truy cập không tồn tại hoặc đã bị di chuyển.'}
      </p>
      <Link to={isAdmin ? '/admin/tong-quan' : '/'} className="btn btn-primary">
        {isAdmin ? 'Quay về Tổng quan quản trị' : 'Quay về Trang chủ'}
      </Link>
    </div>
  </div>
);
