import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ShoppingCart, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import {
  formatDateOnly,
  formatVND,
  getEffectivePrice,
  getProductImages,
} from '../utils/format';

export const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const { db, addToCart } = useStore();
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
        <Link to="/san-pham" className="btn btn-primary">
          Quay lại danh sách sản phẩm
        </Link>
      </div>
    );
  }

  const category = db.danh_muc.find((c) => c.ma_danh_muc === sp.ma_danh_muc);
  const { originalPrice, finalPrice, discountPercent, promotion } = getEffectivePrice(db, sp);
  const activeUrl =
    images[selectedImg]?.duong_dan_anh || '/images/products/dtnest-duong-phen-hop.jpg';
  const related = db.san_pham
    .filter((p) => p.hien_thi === 1 && p.ma_danh_muc === sp.ma_danh_muc && p.ma_san_pham !== sp.ma_san_pham)
    .slice(0, 4);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <Link to="/">Trang chủ</Link> /{' '}
        {category && (
          <>
            <Link to={`/san-pham/${category.ma_danh_muc}`}>{category.ten_danh_muc}</Link> /{' '}
          </>
        )}
        <span>{sp.ten_san_pham}</span>
      </div>

      <section
        className="card"
        style={{
          padding: 24,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: 26,
        }}
      >
        {/* Multi-image gallery from anh_san_pham */}
        <div>
          <div
            style={{
              aspectRatio: '1 / 1',
              borderRadius: 12,
              overflow: 'hidden',
              border: '1px solid var(--border-color)',
              background: '#f9fafb',
            }}
          >
            <img
              src={activeUrl}
              alt={sp.ten_san_pham}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          {images.length > 1 && (
            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              {images.map((img, idx) => (
                <button
                  key={img.ma_anh}
                  type="button"
                  onClick={() => setSelectedImg(idx)}
                  style={{
                    width: 64,
                    height: 64,
                    padding: 0,
                    borderRadius: 8,
                    overflow: 'hidden',
                    border: idx === selectedImg ? '2px solid var(--brand-primary)' : '1px solid var(--border-color)',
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

        {/* Product info from san_pham + khuyen_mai */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {category && (
              <span className="badge" style={{ background: '#e8f5ee', color: '#006837' }}>
                {category.ten_danh_muc}
              </span>
            )}
            {sp.khong_duong === 1 && (
              <span className="badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
                Không đường
              </span>
            )}
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Mã SP: #{sp.ma_san_pham}
            </span>
          </div>

          <h1 style={{ margin: 0, fontSize: '1.5rem', lineHeight: 1.3 }}>{sp.ten_san_pham}</h1>

          {sp.quy_cach && (
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <strong>Quy cách:</strong> {sp.quy_cach}
            </div>
          )}

          <div
            style={{
              background: '#f8fafc',
              borderRadius: 12,
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'baseline',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <strong style={{ fontSize: '1.6rem', color: '#dc2626' }}>{formatVND(finalPrice)}</strong>
            {discountPercent > 0 && (
              <>
                <del style={{ color: '#9ca3af', fontSize: '1rem' }}>{formatVND(originalPrice)}</del>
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
                padding: '10px 12px',
                borderRadius: 8,
                background: '#fef2f2',
                color: '#991b1b',
                fontSize: '0.85rem',
              }}
            >
              <Tag size={15} />
              <span>
                <strong>{promotion.ten_khuyen_mai}</strong> (đến {formatDateOnly(promotion.ngay_ket_thuc)})
              </span>
            </div>
          )}

          <div style={{ fontSize: '0.88rem' }}>
            Tồn kho:{' '}
            <strong style={{ color: sp.so_luong_ton > 0 ? '#006837' : '#dc2626' }}>
              {sp.so_luong_ton > 0 ? `Còn ${sp.so_luong_ton} sản phẩm` : 'Hết hàng'}
            </strong>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginTop: 6, flexWrap: 'wrap' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--border-color)', borderRadius: 8 }}>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span style={{ padding: '0 14px', fontWeight: 700 }}>{qty}</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setQty((q) => Math.min(Math.max(1, sp.so_luong_ton), q + 1))}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              disabled={sp.so_luong_ton <= 0}
              onClick={() => addToCart(sp.ma_san_pham, qty)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <ShoppingCart size={16} /> Thêm vào giỏ
            </button>

            <button
              type="button"
              className="btn btn-outline"
              disabled={sp.so_luong_ton <= 0}
              onClick={() => {
                addToCart(sp.ma_san_pham, qty);
                navigate('/thanh-toan');
              }}
            >
              Mua ngay
            </button>
          </div>
        </div>
      </section>

      {/* Detailed specs: mo_ta, thanh_phan, cach_dung */}
      <section className="card" style={{ padding: 24, display: 'grid', gap: 16 }}>
        <div>
          <h3 style={{ margin: '0 0 6px' }}>Mô tả sản phẩm</h3>
          <p style={{ margin: 0, color: 'var(--text-muted)', lineHeight: 1.65 }}>
            {sp.mo_ta || 'Đang cập nhật mô tả.'}
          </p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          <div style={{ background: '#f8fafc', padding: 16, borderRadius: 10 }}>
            <h4 style={{ margin: '0 0 6px' }}>Thành phần</h4>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              {sp.thanh_phan || 'Đang cập nhật.'}
            </p>
          </div>
          <div style={{ background: '#f8fafc', padding: 16, borderRadius: 10 }}>
            <h4 style={{ margin: '0 0 6px' }}>Cách dùng</h4>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              {sp.cach_dung || 'Đang cập nhật.'}
            </p>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section>
          <h3 style={{ margin: '0 0 12px' }}>Sản phẩm cùng danh mục</h3>
          <div className="bhx-grid">
            {related.map((p) => (
              <ProductCard key={p.ma_san_pham} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
