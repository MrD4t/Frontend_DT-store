import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { SanPham } from '../types';
import { useStore } from '../context/StoreContext';
import { formatVND, getEffectivePrice, getPrimaryImage } from '../utils/format';

interface ProductCardProps {
  product: SanPham;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { db, addToCart } = useStore();
  const primaryImage = getPrimaryImage(db, product.ma_san_pham);
  const { originalPrice, finalPrice, discountPercent } = getEffectivePrice(db, product);
  const category = db.danh_muc.find((c) => c.ma_danh_muc === product.ma_danh_muc);
  const outOfStock = product.so_luong_ton <= 0;
  const detailUrl = `/san-pham/${product.ma_danh_muc}/${product.ma_san_pham}`;

  return (
    <article className="bhx-card">
      <Link to={detailUrl} className="bhx-card-thumb" aria-label={product.ten_san_pham}>
        <img src={primaryImage} alt={product.ten_san_pham} loading="lazy" />
        <div className="bhx-badges">
          {discountPercent > 0 && (
            <span className="bhx-badge" style={{ background: '#dc2626', color: '#fff' }}>
              -{discountPercent}%
            </span>
          )}
          {product.khong_duong === 1 && (
            <span className="bhx-badge" style={{ background: '#0f766e', color: '#fff' }}>
              Không đường
            </span>
          )}
          {outOfStock && (
            <span className="bhx-badge" style={{ background: '#6b7280', color: '#fff' }}>
              Hết hàng
            </span>
          )}
        </div>
      </Link>

      <div className="bhx-card-body">
        {category && (
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 2 }}>
            {category.ten_danh_muc}
          </div>
        )}
        <Link to={detailUrl} className="bhx-card-title">
          {product.ten_san_pham}
        </Link>
        {product.quy_cach && (
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
            {product.quy_cach}
          </div>
        )}

        <div className="bhx-card-price" style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
          <span>{formatVND(finalPrice)}</span>
          {discountPercent > 0 && (
            <del style={{ fontSize: '0.78rem', color: '#9ca3af', fontWeight: 400 }}>
              {formatVND(originalPrice)}
            </del>
          )}
        </div>

        <button
          type="button"
          className="bhx-buy-btn"
          disabled={outOfStock}
          onClick={() => addToCart(product.ma_san_pham, 1)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            opacity: outOfStock ? 0.5 : 1,
          }}
        >
          <ShoppingCart size={14} />
          {outOfStock ? 'HẾT HÀNG' : 'MUA NGAY'}
        </button>
      </div>
    </article>
  );
};
