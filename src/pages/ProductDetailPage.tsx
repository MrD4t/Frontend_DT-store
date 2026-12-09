import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, ShoppingCart, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import {
  formatDateOnly,
  formatVND,
  getEffectivePrice,
  getProductImages,
  handleImageError,
  resolveAssetUrl,
} from '../utils/format';

export const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const { db, addToCart, settings } = useStore();
  const navigate = useNavigate();

  const sp = db.san_pham.find((p) => p.ma_san_pham === Number(productId) && p.hien_thi === 1);
  const images = sp ? getProductImages(db, sp.ma_san_pham) : [];
  const [selectedImg, setSelectedImg] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSelectedImg(0);
    setQty(1);
  }, [productId]);

  if (!sp) {
    return (
      <div className="card" style={{ padding: 36, textAlign: 'center' }}>
        <h2>Không tìm thấy sản phẩm</h2>
        <Link to="/?scroll=san-pham" className="btn btn-primary">
          Quay lại danh sách sản phẩm
        </Link>
      </div>
    );
  }

  const category = db.danh_muc.find((c) => c.ma_danh_muc === sp.ma_danh_muc);
  const { originalPrice, finalPrice, discountPercent, promotion } = getEffectivePrice(db, sp);
  const activeUrl =
    images[selectedImg]?.duong_dan_anh ||
    resolveAssetUrl('/images/products/dtnest-duong-phen-hop.jpg');
  const related = db.san_pham
    .filter((p) => p.hien_thi === 1 && p.ma_danh_muc === sp.ma_danh_muc && p.ma_san_pham !== sp.ma_san_pham)
    .slice(0, 5);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <nav style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
        <Link to="/">Trang chủ</Link> / <Link to="/?scroll=san-pham">Sản phẩm</Link> /{' '}
        {category && (
          <>
            <Link to={`/?danh_muc=${category.ma_danh_muc}`}>{category.ten_danh_muc}</Link> /{' '}
          </>
        )}
        <strong style={{ color: 'var(--text-main)' }}>{sp.ten_san_pham}</strong>
      </nav>

      {/* Figma 2-column Product Detail Card */}
      <section
        className="card"
        style={{
          padding: 24,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 28,
        }}
      >
        {/* Left: 1:1 Main Photo + 4-column Thumbnail Strip */}
        <div>
          <div
            style={{
              aspectRatio: '1 / 1',
              borderRadius: 12,
              overflow: 'hidden',
              border: '1px solid var(--border)',
              background: '#f9fafb',
            }}
          >
            <img
              src={activeUrl}
              alt={sp.ten_san_pham}
              onError={handleImageError}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          {images.length > 1 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: 8,
                marginTop: 10,
              }}
            >
              {images.map((img, idx) => (
                <button
                  key={img.ma_anh}
                  type="button"
                  onClick={() => setSelectedImg(idx)}
                  style={{
                    aspectRatio: '1 / 1',
                    padding: 0,
                    borderRadius: 8,
                    overflow: 'hidden',
                    border: idx === selectedImg ? '2px solid var(--brand-primary)' : '1px solid var(--border)',
                    cursor: 'pointer',
                    background: '#fff',
                  }}
                >
                  <img
                    src={img.duong_dan_anh}
                    alt={`${sp.ten_san_pham} #${idx + 1}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Badges, Title, Price Box, Actions, Dashed Info Box */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            {category && <span className="badge badge-green">{category.ten_danh_muc}</span>}
            <span className="badge badge-gold">CHÍNH HÃNG DT FOOD</span>
            {sp.khong_duong === 1 && (
              <span className="badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
                Không đường
              </span>
            )}
          </div>

          <h1 style={{ margin: 0, fontSize: '1.48rem', lineHeight: 1.3 }}>{sp.ten_san_pham}</h1>

          <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Mã sản phẩm: <strong>#{sp.ma_san_pham}</strong>
            {sp.quy_cach && (
              <>
                {' '}• Quy cách: <strong>{sp.quy_cach}</strong>
              </>
            )}
          </div>

          <div
            style={{
              background: '#f5f6f8',
              borderRadius: 10,
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'baseline',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <strong style={{ fontSize: '1.6rem', color: discountPercent > 0 ? '#dc2626' : 'var(--brand-primary)' }}>
              {formatVND(finalPrice)}
            </strong>
            {discountPercent > 0 && (
              <>
                <del style={{ color: '#9ca3af', fontSize: '0.96rem' }}>{formatVND(originalPrice)}</del>
                <span className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                  -{discountPercent}%
                </span>
              </>
            )}
          </div>

          {promotion && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 12px',
                borderRadius: 8,
                background: '#fef2f2',
                color: '#991b1b',
                fontSize: '0.84rem',
              }}
            >
              <Tag size={15} />
              <span>
                <strong>{promotion.ten_khuyen_mai}</strong> (đến {formatDateOnly(promotion.ngay_ket_thuc)})
              </span>
            </div>
          )}

          {/* Stepper + Add to Cart + Buy Now */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginTop: 4 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                border: '1px solid var(--border)',
                borderRadius: 8,
                background: '#fff',
              }}
            >
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ border: 'none' }}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span style={{ minWidth: 34, textAlign: 'center', fontWeight: 700 }}>{qty}</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ border: 'none' }}
                onClick={() => setQty((q) => Math.min(Math.max(1, sp.so_luong_ton), q + 1))}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn-outline"
              disabled={sp.so_luong_ton <= 0}
              onClick={() => addToCart(sp.ma_san_pham, qty)}
            >
              <ShoppingCart size={16} /> THÊM VÀO GIỎ HÀNG
            </button>

            <button
              type="button"
              className="btn btn-primary"
              disabled={sp.so_luong_ton <= 0}
              onClick={() => {
                addToCart(sp.ma_san_pham, qty);
                navigate('/thanh-toan');
              }}
            >
              MUA NGAY
            </button>
          </div>

          {/* Dashed Status & Guarantee Box from Figma */}
          <div
            style={{
              marginTop: 6,
              padding: '12px 14px',
              borderRadius: 10,
              border: '1px dashed var(--border)',
              background: '#fafafa',
              display: 'grid',
              gap: 6,
              fontSize: '0.84rem',
              color: 'var(--text-body)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Check size={15} color="#006837" />
              <span>
                Tình trạng:{' '}
                <strong style={{ color: sp.so_luong_ton > 0 ? '#006837' : '#dc2626' }}>
                  {sp.so_luong_ton > 0 ? `Còn hàng (${sp.so_luong_ton} sản phẩm)` : 'Tạm hết hàng'}
                </strong>
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Check size={15} color="#006837" />
              <span>Xuất xứ: {settings.address}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Check size={15} color="#006837" />
              <span>Miễn phí vận chuyển cho đơn từ {formatVND(settings.freeShippingThreshold)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Specs Card */}
      <section className="card" style={{ padding: 24, display: 'grid', gap: 16 }}>
        <h3 style={{ margin: 0 }}>Mô tả sản phẩm / Thành phần / Hướng dẫn sử dụng</h3>
        <p style={{ margin: 0, color: 'var(--text-muted)', lineHeight: 1.65 }}>
          {sp.mo_ta || 'Đang cập nhật mô tả.'}
        </p>
        <div className="form-grid-2">
          <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10 }}>
            <strong style={{ display: 'block', marginBottom: 4 }}>Thành phần</strong>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
              {sp.thanh_phan || 'Đang cập nhật.'}
            </div>
          </div>
          <div style={{ background: '#f8fafc', padding: 14, borderRadius: 10 }}>
            <strong style={{ display: 'block', marginBottom: 4 }}>Cách dùng &amp; Bảo quản</strong>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
              {sp.cach_dung || 'Đang cập nhật.'}
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section>
          <h3 style={{ margin: '0 0 12px' }}>Sản phẩm cùng danh mục</h3>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.ma_san_pham} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
