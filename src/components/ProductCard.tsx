import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import { SanPham } from '../types';
import { useStore } from '../context/StoreContext';
import {
  formatVND,
  getCompactVariantLabel,
  getDefaultVariant,
  getEffectiveVariantPrice,
  getProductPrimaryImage,
  getProductRating,
  getProductVariants,
  getVariantPrimaryImage,
  handleImageError,
} from '../utils/format';

interface ProductCardProps {
  product: SanPham;
  initialVariantId?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, initialVariantId }) => {
  const { db, addToCart } = useStore();
  const variants = useMemo(
    () => getProductVariants(db, product.ma_san_pham, true),
    [db, product.ma_san_pham]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    () => initialVariantId ?? variants[0]?.ma_quy_cach ?? null
  );

  useEffect(() => {
    if (initialVariantId && variants.some((v) => v.ma_quy_cach === initialVariantId)) {
      setSelectedVariantId(initialVariantId);
      return;
    }
    setSelectedVariantId((prev) =>
      prev && variants.some((v) => v.ma_quy_cach === prev)
        ? prev
        : variants[0]?.ma_quy_cach ?? null
    );
  }, [product.ma_san_pham, initialVariantId, variants]);

  const activeVariant =
    variants.find((v) => v.ma_quy_cach === selectedVariantId) ??
    variants[0] ??
    getDefaultVariant(db, product.ma_san_pham, false);

  const primaryImage = activeVariant
    ? getVariantPrimaryImage(db, activeVariant.ma_quy_cach)
    : getProductPrimaryImage(db, product.ma_san_pham);

  const { originalPrice, finalPrice, discountPercent } = activeVariant
    ? getEffectiveVariantPrice(db, product.ma_san_pham, activeVariant.gia_ban)
    : { originalPrice: 0, finalPrice: 0, discountPercent: 0 };

  const { avg, count } = getProductRating(db, product.ma_san_pham);
  const category = db.danh_muc.find((c) => c.ma_danh_muc === product.ma_danh_muc);
  const outOfStock = !activeVariant || activeVariant.so_luong_ton <= 0;
  const detailUrl = activeVariant
    ? `/san-pham/${product.ma_danh_muc}/${product.ma_san_pham}?qc=${activeVariant.ma_quy_cach}`
    : `/san-pham/${product.ma_danh_muc}/${product.ma_san_pham}`;

  return (
    <article className="product-card">
      <Link to={detailUrl} className="product-thumb" aria-label={product.ten_san_pham}>
        <img
          src={primaryImage}
          alt={activeVariant ? `${product.ten_san_pham} - ${activeVariant.ten_quy_cach}` : product.ten_san_pham}
          loading="lazy"
          onError={handleImageError}
        />
        <div className="product-badges">
          {discountPercent > 0 && (
            <span className="badge" style={{ background: '#dc2626', color: '#fff' }}>
              -{discountPercent}%
            </span>
          )}
          {product.khong_duong === 1 && (
            <span className="badge" style={{ background: '#0f766e', color: '#fff' }}>
              Không đường
            </span>
          )}
          {outOfStock && (
            <span className="badge" style={{ background: '#6b7280', color: '#fff' }}>
              Hết hàng
            </span>
          )}
        </div>
      </Link>

      <div className="product-body">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 6,
            marginBottom: 3,
          }}
        >
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: 'var(--brand-accent)',
            }}
          >
            {product.thuong_hieu || category?.ten_danh_muc || 'DT FOOD'}
          </span>
          {count > 0 && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 2,
                fontSize: '0.72rem',
                fontWeight: 600,
                color: '#b45309',
              }}
            >
              <Star size={11} fill="#f59e0b" color="#f59e0b" /> {avg} ({count})
            </span>
          )}
        </div>

        <Link to={detailUrl} className="product-title" style={{ fontWeight: 600 }}>
          {product.ten_san_pham}
        </Link>

        {variants.length > 1 && (
          <div className="product-variant-strip" role="group" aria-label="Chọn quy cách">
            {variants.map((v) => {
              const isSelected = activeVariant?.ma_quy_cach === v.ma_quy_cach;
              const isOut = v.so_luong_ton <= 0;
              return (
                <button
                  key={v.ma_quy_cach}
                  type="button"
                  className={`product-variant-chip ${isSelected ? 'is-active' : ''} ${isOut ? 'is-out' : ''}`}
                  onClick={() => setSelectedVariantId(v.ma_quy_cach)}
                  title={`${v.ten_quy_cach} — ${formatVND(getEffectiveVariantPrice(db, product.ma_san_pham, v.gia_ban).finalPrice)}`}
                  aria-pressed={isSelected}
                >
                  {getCompactVariantLabel(v.ten_quy_cach)}
                </button>
              );
            })}
          </div>
        )}

        <div className="product-price-block">
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
            <span
              className="product-price"
              style={{ color: discountPercent > 0 ? '#b91c1c' : 'var(--brand-primary)' }}
            >
              {formatVND(finalPrice)}
            </span>
            {discountPercent > 0 && (
              <del style={{ fontSize: '0.74rem', color: '#9ca3af' }}>
                {formatVND(originalPrice)}
              </del>
            )}
          </div>
          {activeVariant && (
            <span className="product-price-sub">{activeVariant.ten_quy_cach}</span>
          )}
        </div>

        <button
          type="button"
          className="dt-buy-btn"
          disabled={outOfStock}
          onClick={() => activeVariant && addToCart(activeVariant.ma_quy_cach, 1)}
          style={{ opacity: outOfStock ? 0.5 : 1 }}
        >
          <ShoppingCart size={14} />
          {outOfStock ? 'HẾT HÀNG' : 'THÊM VÀO GIỎ'}
        </button>
      </div>
    </article>
  );
};
