import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { formatDateOnly, getProductBestDiscount, isPromotionActive } from '../utils/format';

export const HomePage: React.FC = () => {
  const { db } = useStore();
  const visibleProducts = db.san_pham.filter((p) => p.hien_thi === 1);
  const activePromotions = db.khuyen_mai.filter((km) => isPromotionActive(km));
  const promoProducts = visibleProducts.filter((p) => getProductBestDiscount(db, p.ma_san_pham));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      {/* Hero Banner */}
      <section
        style={{
          background: 'linear-gradient(135deg, #004e29 0%, #006837 65%, #0c8549 100%)',
          color: '#fff',
          borderRadius: 16,
          padding: '28px 28px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 20,
        }}
      >
        <div style={{ maxWidth: 620 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(255,255,255,0.16)',
              padding: '4px 12px',
              borderRadius: 999,
              fontSize: '0.78rem',
              fontWeight: 600,
              marginBottom: 10,
            }}
          >
            <Sparkles size={14} /> Sinh tự động từ JSON Database (10 bảng nghiệp vụ)
          </div>
          <h1 style={{ margin: '0 0 8px', fontSize: '1.75rem', lineHeight: 1.25 }}>
            Siêu thị DT — Yến Sào &amp; Rong Nho Khánh Hòa
          </h1>
          <p style={{ margin: '0 0 16px', opacity: 0.92, fontSize: '0.94rem' }}>
            Đang hiển thị <strong>{visibleProducts.length}</strong> sản phẩm thuộc{' '}
            <strong>{db.danh_muc.length}</strong> danh mục và{' '}
            <strong>{activePromotions.length}</strong> chương trình khuyến mãi đang áp dụng.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/san-pham" className="btn" style={{ background: '#fff', color: '#006837', fontWeight: 700 }}>
              Xem tất cả sản phẩm
            </Link>
            <Link
              to="/san-pham?khong_duong=1"
              className="btn"
              style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', border: '1px solid rgba(255,255,255,0.35)' }}
            >
              Sản phẩm Không đường
            </Link>
          </div>
        </div>
      </section>

      {/* Active Promotions Strip */}
      {activePromotions.length > 0 && (
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
          {activePromotions.map((km) => (
            <div
              key={km.ma_khuyen_mai}
              className="card"
              style={{
                padding: '14px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                borderLeft: '4px solid #dc2626',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{km.ten_khuyen_mai}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {formatDateOnly(km.ngay_bat_dau)} – {formatDateOnly(km.ngay_ket_thuc)}
                </div>
              </div>
              <span
                style={{
                  background: '#fee2e2',
                  color: '#b91c1c',
                  fontWeight: 800,
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: '0.84rem',
                  whiteSpace: 'nowrap',
                }}
              >
                -{km.phan_tram_giam}%
              </span>
            </div>
          ))}
        </section>
      )}

      {/* Promo Products Shelf */}
      {promoProducts.length > 0 && (
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 style={{ margin: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Tag size={18} color="#dc2626" /> Sản phẩm đang khuyến mãi
            </h2>
            <Link to="/san-pham?khuyen_mai=1" style={{ fontSize: '0.86rem', color: 'var(--brand-primary)', fontWeight: 600 }}>
              Xem tất cả <ArrowRight size={14} style={{ verticalAlign: 'middle' }} />
            </Link>
          </div>
          <div className="bhx-grid">
            {promoProducts.slice(0, 5).map((p) => (
              <ProductCard key={p.ma_san_pham} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Dynamic Category Shelves from db.danh_muc */}
      {db.danh_muc.map((cat) => {
        const items = visibleProducts.filter((p) => p.ma_danh_muc === cat.ma_danh_muc);
        if (items.length === 0) return null;
        return (
          <section key={cat.ma_danh_muc}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12, gap: 12 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.18rem' }}>{cat.ten_danh_muc}</h2>
                {cat.mo_ta && (
                  <p style={{ margin: '3px 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {cat.mo_ta}
                  </p>
                )}
              </div>
              <Link
                to={`/san-pham/${cat.ma_danh_muc}`}
                style={{ fontSize: '0.86rem', color: 'var(--brand-primary)', fontWeight: 600, whiteSpace: 'nowrap' }}
              >
                Xem ({items.length}) →
              </Link>
            </div>
            <div className="bhx-grid">
              {items.map((p) => (
                <ProductCard key={p.ma_san_pham} product={p} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};
