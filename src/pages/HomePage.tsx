import React, { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { getEffectivePrice, getProductBestDiscount } from '../utils/format';

export const HomePage: React.FC = () => {
  const { db } = useStore();
  const outletCtx = useOutletContext<{ openFilterDrawer?: () => void } | null>();
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [priceFilter, setPriceFilter] = useState<string>('ALL');
  const [sugarFreeOnly, setSugarFreeOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc' | 'discount'>('default');
  const [visibleCount, setVisibleCount] = useState(10);

  const filteredProducts = useMemo(() => {
    let list = db.san_pham.filter((p) => p.hien_thi === 1);
    if (catFilter !== 'ALL') {
      list = list.filter((p) => p.ma_danh_muc === Number(catFilter));
    }
    if (sugarFreeOnly) {
      list = list.filter((p) => p.khong_duong === 1);
    }
    if (priceFilter === 'under_250') {
      list = list.filter((p) => getEffectivePrice(db, p).finalPrice < 250000);
    } else if (priceFilter === '250_350') {
      list = list.filter((p) => {
        const price = getEffectivePrice(db, p).finalPrice;
        return price >= 250000 && price <= 350000;
      });
    } else if (priceFilter === 'over_350') {
      list = list.filter((p) => getEffectivePrice(db, p).finalPrice > 350000);
    }

    if (sortBy === 'price_asc') {
      list = [...list].sort(
        (a, b) => getEffectivePrice(db, a).finalPrice - getEffectivePrice(db, b).finalPrice
      );
    } else if (sortBy === 'price_desc') {
      list = [...list].sort(
        (a, b) => getEffectivePrice(db, b).finalPrice - getEffectivePrice(db, a).finalPrice
      );
    } else if (sortBy === 'discount') {
      list = [...list].sort(
        (a, b) =>
          (getProductBestDiscount(db, b.ma_san_pham)?.phan_tram_giam ?? 0) -
          (getProductBestDiscount(db, a.ma_san_pham)?.phan_tram_giam ?? 0)
      );
    }
    return list;
  }, [db, catFilter, priceFilter, sugarFreeOnly, sortBy]);

  const shownProducts = filteredProducts.slice(0, visibleCount);
  const remaining = filteredProducts.length - shownProducts.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Figma Split Hero Banner */}
      <section
        className="card"
        style={{
          overflow: 'hidden',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          minHeight: 250,
          background: 'linear-gradient(135deg, #edf7f1 0%, #ffffff 55%)',
        }}
      >
        <div style={{ padding: '28px 28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10 }}>
          <span className="badge badge-green" style={{ width: 'fit-content' }}>
            CHÍNH HÃNG DT FOOD KHÁNH HÒA
          </span>
          <h1 style={{ margin: 0, fontSize: '1.65rem', lineHeight: 1.25, color: 'var(--text-main)' }}>
            Yến Sào Nguyên Chất &amp; Rong Nho Hữu Cơ
          </h1>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.55 }}>
            Sản xuất trực tiếp tại Nhà máy Yến sào Duy Trang đạt chuẩn ISO &amp; HACCP. Giao hàng COD toàn quốc, miễn phí vận chuyển đơn từ 500.000đ.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 6, flexWrap: 'wrap' }}>
            <Link to="/san-pham?khuyen_mai=1" className="btn btn-primary btn-sm">
              Ưu đãi đang chạy
            </Link>
            <Link to="/san-pham?khong_duong=1" className="btn btn-outline btn-sm">
              Yến Không Đường
            </Link>
          </div>
        </div>

        <div style={{ position: 'relative', minHeight: 220, background: '#006837' }}>
          <img
            src="/images/products/dtnest-duong-phen-hop.jpg"
            alt="DTNest Tổ Yến Chưng Đường Phèn"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      </section>

      {/* Figma Filter & Sort Bar */}
      <section
        className="card"
        style={{
          padding: '12px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary btn-sm mobile-filter-trigger"
            onClick={() => outletCtx?.openFilterDrawer?.()}
          >
            <SlidersHorizontal size={14} /> Lọc
          </button>
          <span className="desktop-filter-label" style={{ alignItems: 'center', gap: 5, fontWeight: 700, fontSize: '0.86rem' }}>
            <SlidersHorizontal size={15} /> Bộ lọc:
          </span>

          <select
            className="dt-filter-select"
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value);
              setVisibleCount(10);
            }}
          >
            <option value="ALL">Danh mục: Tất cả</option>
            {db.danh_muc.map((c) => (
              <option key={c.ma_danh_muc} value={c.ma_danh_muc}>
                {c.ten_danh_muc}
              </option>
            ))}
          </select>

          <select
            className="dt-filter-select"
            value={priceFilter}
            onChange={(e) => {
              setPriceFilter(e.target.value);
              setVisibleCount(10);
            }}
          >
            <option value="ALL">Khoảng giá: Tất cả</option>
            <option value="under_250">Dưới 250.000đ</option>
            <option value="250_350">250.000đ – 350.000đ</option>
            <option value="over_350">Trên 350.000đ</option>
          </select>

          <button
            type="button"
            className={`btn btn-sm ${sugarFreeOnly ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setSugarFreeOnly((v) => !v)}
          >
            Không đường
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>Sắp xếp:</span>
          <select
            className="dt-filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc' | 'discount')}
          >
            <option value="default">Đề xuất</option>
            <option value="discount">Giảm giá nhiều nhất</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
          </select>
        </div>
      </section>

      {/* 5-Column Product Grid */}
      {shownProducts.length === 0 ? (
        <div className="card" style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
          Không có sản phẩm phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <section className="product-grid">
          {shownProducts.map((p) => (
            <ProductCard key={p.ma_san_pham} product={p} />
          ))}
        </section>
      )}

      {/* Figma Centered Load More Button */}
      {remaining > 0 && (
        <div style={{ textAlign: 'center', marginTop: 4 }}>
          <button
            type="button"
            className="btn btn-outline"
            style={{ borderRadius: 999, padding: '9px 26px' }}
            onClick={() => setVisibleCount((c) => c + 10)}
          >
            XEM THÊM SẢN PHẨM ({remaining}) +
          </button>
        </div>
      )}
    </div>
  );
};
