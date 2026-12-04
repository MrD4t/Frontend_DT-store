import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Headphones,
  Leaf,
  MessageCircle,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { getMinPrice } from '../utils/format';

const HERO_SLIDES = [
  {
    eyebrow: 'DT Foods — Yến Sào & Rong Nho Khánh Hòa',
    title: 'Thương con — Mẹ dùng trước khi con dùng',
    desc: '100% tổ yến nguyên chất Khánh Hòa chưng sẵn chuẩn ISO, HACCP tại Nhà máy Yến sào Duy Trang. Dinh dưỡng tinh túy cho cả gia đình.',
    ctaLabel: 'Khám phá Yến chưng DTNest',
    ctaTo: '/san-pham/yen-chung-dtnest',
    image: '/images/products/dtnest-duong-phen-hop.jpg',
  },
  {
    eyebrow: 'Bộ Sưu Tập Quà Biếu Premium',
    title: 'Chè Tổ Yến Rong Nho & Ngũ Vị Cao Cấp',
    desc: 'Kết hợp sợi yến nguyên chất cùng rong nho biển và ngũ vị dưỡng nhan. Hộp quà sang trọng, giao nhanh toàn quốc.',
    ctaLabel: 'Xem Chè Tổ Yến',
    ctaTo: '/san-pham/che-to-yen-yen-tuoi',
    image: '/images/products/che-yen-premium.jpg',
  },
  {
    eyebrow: 'Chứng Nhận Hữu Cơ Quốc Tế',
    title: 'Rong Nho Tách Nước Okinawa Giòn Tươi',
    desc: 'Công nghệ tách nước Nhật Bản giữ trọn khoáng chất biển. Ngâm 3 phút nở giòn như vừa thu hoạch tại Khánh Hòa.',
    ctaLabel: 'Mua Rong Nho Okinawa',
    ctaTo: '/san-pham/rong-nho-thach-okinawa',
    image: '/images/products/okinawa-hop-240g.jpg',
  },
];

export const HomePage: React.FC = () => {
  const { categories, products, settings } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [priceFilter, setPriceFilter] = useState<'ALL' | 'UNDER_100' | '100_300' | 'OVER_300'>(
    'ALL'
  );
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'recommended' | 'newest' | 'price-asc' | 'price-desc'>(
    'recommended'
  );
  const [visibleCount, setVisibleCount] = useState(10);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const activeProducts = useMemo(() => products.filter((p) => p.active), [products]);

  const brands = useMemo(() => {
    const set = new Set(activeProducts.map((p) => p.brand));
    return ['ALL', ...Array.from(set)];
  }, [activeProducts]);

  const filteredProducts = useMemo(() => {
    let list = [...activeProducts];
    if (brandFilter !== 'ALL') {
      list = list.filter((p) => p.brand === brandFilter);
    }
    if (categoryFilter !== 'ALL') {
      list = list.filter((p) => p.categorySlug === categoryFilter);
    }
    if (priceFilter === 'UNDER_100') {
      list = list.filter((p) => getMinPrice(p) < 100000);
    } else if (priceFilter === '100_300') {
      list = list.filter((p) => {
        const pr = getMinPrice(p);
        return pr >= 100000 && pr <= 300000;
      });
    } else if (priceFilter === 'OVER_300') {
      list = list.filter((p) => getMinPrice(p) > 300000);
    }

    if (sortBy === 'price-asc') list.sort((a, b) => getMinPrice(a) - getMinPrice(b));
    else if (sortBy === 'price-desc') list.sort((a, b) => getMinPrice(b) - getMinPrice(a));
    else if (sortBy === 'newest') list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.soldCount - a.soldCount);

    return list;
  }, [activeProducts, brandFilter, categoryFilter, priceFilter, sortBy]);

  const slide = HERO_SLIDES[slideIdx];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* 1. Wide Rounded Hero Banner */}
      <section className="dt-hero">
        <div className="dt-hero-copy">
          <div className="dt-hero-eyebrow">{slide.eyebrow}</div>
          <h1>{slide.title}</h1>
          <p>{slide.desc}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to={slide.ctaTo} className="btn btn-primary">
              {slide.ctaLabel} <ChevronRight size={16} />
            </Link>
            <Link to="/gioi-thieu" className="btn btn-outline">
              Chứng nhận ISO / Hữu cơ
            </Link>
          </div>
          <div className="dt-hero-dots">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                aria-label={`Banner ${idx + 1}`}
                className={`dt-hero-dot ${idx === slideIdx ? 'active' : ''}`}
                onClick={() => setSlideIdx(idx)}
              />
            ))}
          </div>
        </div>
        <div className="dt-hero-media">
          <img src={slide.image} alt={slide.title} />
        </div>
      </section>

      {/* 2. Filter & Sort Toolbar (sieuthidt.com style) */}
      <section className="dt-toolbar" aria-label="Bộ lọc và sắp xếp sản phẩm">
        <div className="dt-toolbar-left">
          <span className="dt-filter-label">
            <SlidersHorizontal size={15} color="var(--brand-primary)" />
            Bộ lọc
          </span>

          <select
            className="dt-filter-select"
            aria-label="Lọc theo thương hiệu"
            value={brandFilter}
            onChange={(e) => setBrandFilter(e.target.value)}
          >
            {brands.map((b) => (
              <option key={b} value={b}>
                {b === 'ALL' ? 'Thương hiệu: Tất cả' : b}
              </option>
            ))}
          </select>

          <select
            className="dt-filter-select"
            aria-label="Lọc theo khoảng giá"
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value as typeof priceFilter)}
          >
            <option value="ALL">Khoảng giá: Tất cả</option>
            <option value="UNDER_100">Dưới 100.000 đ</option>
            <option value="100_300">100.000 đ — 300.000 đ</option>
            <option value="OVER_300">Trên 300.000 đ</option>
          </select>

          <select
            className="dt-filter-select"
            aria-label="Lọc theo danh mục"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">Danh mục: Tất cả</option>
            {categories
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
          </select>
        </div>

        <div className="dt-toolbar-right">
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Sắp xếp:</span>
          <select
            className="dt-filter-select"
            aria-label="Sắp xếp sản phẩm"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          >
            <option value="recommended">Đề xuất</option>
            <option value="newest">Mới nhất</option>
            <option value="price-asc">Giá thấp đến cao</option>
            <option value="price-desc">Giá cao đến thấp</option>
          </select>
        </div>
      </section>

      {/* 3. 5-Column Product Grid */}
      <section>
        {filteredProducts.length === 0 ? (
          <div className="card" style={{ padding: 36, textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: 14 }}>
              Không tìm thấy sản phẩm phù hợp với bộ lọc đã chọn.
            </p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setBrandFilter('ALL');
                setPriceFilter('ALL');
                setCategoryFilter('ALL');
              }}
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <>
            <div className="product-grid">
              {filteredProducts.slice(0, visibleCount).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {visibleCount < filteredProducts.length && (
              <div style={{ textAlign: 'center', marginTop: 18 }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ borderRadius: 999, padding: '9px 24px' }}
                  onClick={() => setVisibleCount((c) => c + 10)}
                >
                  Xem thêm sản phẩm <Plus size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* 4. 3-Column Trust Feature Cards (sieuthidt.com style) */}
      <section className="dt-trust-grid" aria-label="Giá trị và hỗ trợ từ DT">
        <Link to="/gioi-thieu" className="dt-trust-card">
          <div className="dt-trust-icon">
            <Leaf size={21} />
          </div>
          <div>
            <h4>Từ Khánh Hòa đến bạn</h4>
            <p>Khám phá yến sào và rong nho DT</p>
          </div>
        </Link>

        <Link to="/san-pham" className="dt-trust-card">
          <div className="dt-trust-icon">
            <ShoppingBag size={21} />
          </div>
          <div>
            <h4>Dễ chọn, dễ mua</h4>
            <p>Đặt hàng nhanh, giao tận nơi toàn quốc</p>
          </div>
        </Link>

        <Link to="/lien-he" className="dt-trust-card">
          <div className="dt-trust-icon">
            <Headphones size={21} />
          </div>
          <div>
            <h4>Cần tư vấn? Có DT đây</h4>
            <p>Liên hệ DT để chọn món phù hợp</p>
          </div>
        </Link>
      </section>

      {/* 5. Green Support & Hotline Strip */}
      <section className="dt-hotline-strip">
        <span>Tư vấn mua hàng &amp; Hỗ trợ đơn hàng:</span>
        <strong>{settings.salesPhone}</strong>
        <Link to="/lien-he" className="dt-zalo-pill">
          <MessageCircle size={15} /> Nhắn DT qua Zalo <ChevronRight size={14} />
        </Link>
      </section>
    </div>
  );
};
