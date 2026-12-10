import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import { SanPham } from '../types';
import { useStore } from '../context/StoreContext';
import {
  formatVND,
  getEffectivePrice,
  getPrimaryImage,
  getProductRating,
  handleImageError,
} from '../utils/format';

interface ProductCardProps {
  product: SanPham;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { db, addToCart } = useStore();
  const primaryImage = getPrimaryImage(db, product.ma_san_pham);
  const { originalPrice, finalPrice, discountPercent } = getEffectivePrice(db, product);
  const { avg, count } = getProductRating(db, product.ma_san_pham);
  const category = db.danh_muc.find((c) => c.ma_danh_muc === product.ma_danh_muc);
  const outOfStock = product.so_luong_ton <= 0;
  const detailUrl = `/san-pham/${product.ma_danh_muc}/${product.ma_san_pham}`;

  return (
    <article className="product-card">
      <Link to={detailUrl} className="product-thumb" aria-label={product.ten_san_pham}>
        <img src={primaryImage} alt={product.ten_san_pham} loading="lazy" onError={handleImageError} />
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

        <div className="product-price-block">
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
            <span className="product-price" style={{ color: discountPercent > 0 ? '#b91c1c' : 'var(--brand-primary)' }}>
              {formatVND(finalPrice)}
            </span>
            {discountPercent > 0 && (
              <del style={{ fontSize: '0.74rem', color: '#9ca3af' }}>
                {formatVND(originalPrice)}
              </del>
            )}
          </div>
          {product.quy_cach && <span className="product-price-sub">{product.quy_cach}</span>}
        </div>

        <button
          type="button"
          className="dt-buy-btn"
          disabled={outOfStock}
          onClick={() => addToCart(product.ma_san_pham, 1)}
          style={{ opacity: outOfStock ? 0.5 : 1 }}
        >
          <ShoppingCart size={14} />
          {outOfStock ? 'HẾT HÀNG' : 'THÊM VÀO GIỎ HÀNG'}
        </button>
      </div>
    </article>
  );
};
