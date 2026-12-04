import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BellRing,
  RefreshCw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { getMinPrice } from '../utils/format';

const SLIDES = [
  {
    badge: 'Nhà máy Yến sào Duy Trang — Khánh Hòa',
    title: 'Tinh Hoa Yến Sào DTNest & KhaNest Chính Hãng',
    desc: '100% tổ yến nguyên chất chưng sẵn trên dây chuyền chuẩn ISO & HACCP. Đa dạng quy cách hũ lẻ, lốc 6 hũ và hộp quà biếu sang trọng.',
    ctaLabel: 'Khám phá Yến chưng DTNest',
    ctaTo: '/san-pham/yen-chung-dtnest',
    image: '/images/products/dtnest-duong-phen-hop.jpg',
  },
  {
    badge: 'Bộ Sưu Tập Quà Biếu Premium',
    title: 'Chè Tổ Yến Rong Nho & Ngũ Vị Cao Cấp',
    desc: 'Hòa quyện sợi yến thượng hạng cùng rong nho biển và ngũ vị dưỡng nhan. Quà tặng sức khỏe đẳng cấp cho đối tác và người thân.',
    ctaLabel: 'Xem Chè Tổ Yến',
    ctaTo: '/san-pham/che-to-yen-yen-tuoi',
    image: '/images/products/che-yen-premium.jpg',
  },
  {
    badge: 'Chứng Nhận Hữu Cơ Quốc Tế',
    title: 'Rong Nho Tách Nước Okinawa & Thạch Rong Nho',
    desc: 'Công nghệ tách nước Nhật Bản giữ trọn độ giòn tươi và khoáng chất biển. Ngâm 3 phút là dùng ngay.',
    ctaLabel: 'Mua Rong Nho Okinawa',
    ctaTo: '/san-pham/rong-nho-thach-okinawa',
    image: '/images/products/okinawa-hop-240g.jpg',
  },
];

export const HomePage: React.FC = () => {
  const { categories, products } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'newest'>('popular');
  const [visibleCount, setVisibleCount] = useState(8);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const activeProducts = useMemo(() => products.filter((p) => p.active), [products]);
  const featuredProducts = useMemo(
    () => activeProducts.filter((p) => p.featured).slice(0, 4),
    [activeProducts]
  );
  const newProducts = useMemo(
    () => activeProducts.filter((p) => p.isNew).slice(0, 4),
    [activeProducts]
  );

  const sortedAllProducts = useMemo(() => {
    const list = [...activeProducts];
    if (sortBy === 'price-asc') list.sort((a, b) => getMinPrice(a) - getMinPrice(b));
    else if (sortBy === 'price-desc') list.sort((a, b) => getMinPrice(b) - getMinPrice(a));
    else if (sortBy === 'newest') list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else list.sort((a, b) => b.soldCount - a.soldCount);
    return list;
  }, [activeProducts, sortBy]);

  const sortedCategories = useMemo(
    () => categories.slice().sort((a, b) => a.order - b.order),
    [categories]
  );

  const slide = SLIDES[slideIdx];

  return (
    <div>
      {/* Banner / Slider */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-banner">
            <div className="hero-content">
              <span className="badge badge-gold">{slide.badge}</span>
              <h1 className="serif">{slide.title}</h1>
              <p>{slide.desc}</p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to={slide.ctaTo} className="btn btn-gold">
                  {slide.ctaLabel} <ArrowRight size={17} />
                </Link>
                <Link
                  to="/san-pham"
                  className="btn"
                  style={{
                    background: 'rgba(255,255,255,0.14)',
                    color: '#fff',
                    borderColor: 'rgba(255,255,255,0.35)',
                  }}
                >
                  Xem tất cả sản phẩm
                </Link>
              </div>
              <div className="hero-dots">
                {SLIDES.map((s, idx) => (
                  <button
                    key={s.title}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    className={`hero-dot ${idx === slideIdx ? 'active' : ''}`}
                    onClick={() => setSlideIdx(idx)}
                  />
                ))}
              </div>
            </div>
            <div className="hero-visual">
              <img src={slide.image} alt={slide.title} />
            </div>
          </div>
        </div>
      </section>

      {/* Danh mục nổi bật */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title serif">Danh mục nổi bật</h2>
              <p className="section-sub">
                Đầy đủ các dòng sản phẩm dinh dưỡng từ Công Ty Cổ Phần DT FOOD
              </p>
            </div>
            <Link to="/san-pham" className="btn btn-outline btn-sm">
              Xem tất cả <ArrowRight size={15} />
            </Link>
          </div>

          <div className="cat-grid">
            {sortedCategories.map((cat) => {
              const count = activeProducts.filter((p) => p.categorySlug === cat.slug).length;
              return (
                <Link key={cat.id} to={`/san-pham/${cat.slug}`} className="cat-card">
                  <img src={cat.image} alt={cat.name} loading="lazy" />
                  <div className="cat-card-body">
                    <h3>{cat.name}</h3>
                    <span>{count} dòng sản phẩm</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sản phẩm nổi bật */}
      <section className="section" style={{ background: '#f3efe6' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title serif">Sản phẩm nổi bật</h2>
              <p className="section-sub">Được khách hàng và doanh nghiệp lựa chọn nhiều nhất</p>
            </div>
            <Link to="/san-pham" className="btn btn-outline btn-sm">
              Khám phá thêm <ArrowRight size={15} />
            </Link>
          </div>
          <div className="product-grid">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Sản phẩm mới */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title serif">Sản phẩm mới</h2>
              <p className="section-sub">Cập nhật những dòng yến chưng &amp; thức uống dinh dưỡng mới nhất</p>
            </div>
            <Link to="/san-pham" className="btn btn-ghost btn-sm">
              Xem toàn bộ <ArrowRight size={15} />
            </Link>
          </div>
          <div className="product-grid">
            {newProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Sản phẩm theo danh mục */}
      {sortedCategories.slice(0, 3).map((cat) => {
        const catProducts = activeProducts.filter((p) => p.categorySlug === cat.slug).slice(0, 4);
        if (!catProducts.length) return null;
        return (
          <section key={cat.id} className="section" style={{ paddingTop: 14 }}>
            <div className="container">
              <div className="section-header">
                <div>
                  <h2 className="section-title serif">{cat.name}</h2>
                  <p className="section-sub">{cat.description}</p>
                </div>
                <Link to={`/san-pham/${cat.slug}`} className="btn btn-outline btn-sm">
                  Xem danh mục <ArrowRight size={15} />
                </Link>
              </div>
              <div className="product-grid">
                {catProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {/* Tất cả sản phẩm (Sắp xếp + Product Grid + Xem thêm) */}
      <section className="section" style={{ background: '#f3efe6' }}>
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title serif">Tất cả sản phẩm</h2>
              <p className="section-sub">
                Hiển thị {Math.min(visibleCount, sortedAllProducts.length)} / {sortedAllProducts.length} dòng sản phẩm
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label htmlFor="home-sort" style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                Sắp xếp:
              </label>
              <select
                id="home-sort"
                className="form-select"
                style={{ width: 'auto', minWidth: 185 }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              >
                <option value="popular">Bán chạy nhất</option>
                <option value="newest">Mới nhất</option>
                <option value="price-asc">Giá thấp đến cao</option>
                <option value="price-desc">Giá cao đến thấp</option>
              </select>
            </div>
          </div>

          <div className="product-grid">
            {sortedAllProducts.slice(0, visibleCount).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {visibleCount < sortedAllProducts.length && (
            <div style={{ textAlign: 'center', marginTop: 28 }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setVisibleCount((c) => c + 8)}
              >
                Xem thêm sản phẩm ({sortedAllProducts.length - visibleCount} còn lại)
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Thông tin và lợi ích mua sắm */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title serif">Cam kết chất lượng &amp; Lợi ích mua sắm</h2>
              <p className="section-sub">
                Mua trực tiếp từ nhà sản xuất Công Ty Cổ Phần DT FOOD — minh bạch nguồn gốc
              </p>
            </div>
            <Link to="/gioi-thieu" className="btn btn-ghost btn-sm">
              Xem chứng nhận ISO / HACCP / Hữu cơ <Award size={15} />
            </Link>
          </div>

          <div className="benefits-grid">
            <div className="benefit-card">
              <div className="benefit-icon">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h4>Chuẩn ISO, HACCP &amp; Hữu cơ</h4>
                <p>Sản xuất trực tiếp tại Nhà máy Yến sào Duy Trang với đầy đủ giấy chứng nhận ATTP.</p>
              </div>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <Truck size={22} />
              </div>
              <div>
                <h4>Miễn phí vận chuyển</h4>
                <p>Freeship toàn quốc cho đơn hàng từ 500.000đ, đóng gói chống sốc cẩn thận.</p>
              </div>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <RefreshCw size={22} />
              </div>
              <div>
                <h4>Đổi trả nhanh 7 ngày</h4>
                <p>Hỗ trợ đổi mới 100% nếu sản phẩm bị vỡ nắp, móp hộp trong quá trình vận chuyển.</p>
              </div>
            </div>
            <div className="benefit-card">
              <div className="benefit-icon">
                <BellRing size={22} />
              </div>
              <div>
                <h4>Nhắc mua lại định kỳ</h4>
                <p>Chủ động đặt lịch bổ sung yến sào &amp; rong nho hàng tháng cho cả gia đình.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
