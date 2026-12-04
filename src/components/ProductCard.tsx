import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatVND, getMaxPrice, getMinPrice, getProductUrl } from '../utils/format';

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart } = useStore();
  const minPrice = getMinPrice(product);
  const maxPrice = getMaxPrice(product);
  const defaultVariant = product.variants[0];
  const url = getProductUrl(product);

  return (
    <article className="product-card">
      <Link to={url} className="product-thumb">
        <img src={product.images[0]} alt={product.name} loading="lazy" />
        <div className="product-badges">
          {product.isNew && <span className="badge badge-green">Mới</span>}
          {product.featured && <span className="badge badge-gold">Nổi bật</span>}
        </div>
      </Link>

      <div className="product-body">
        <span className="product-brand">{product.brand}</span>
        <Link to={url} className="product-title">
          {product.name}
        </Link>
        <div className="product-meta">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            <Star size={13} fill="#c89b3c" color="#c89b3c" /> {product.rating.toFixed(1)}
          </span>
          <span>Đã bán {product.soldCount}</span>
          <span>{product.variants.length} quy cách</span>
        </div>

        <div className="product-price-row">
          <div>
            <span className="product-price">{formatVND(minPrice)}</span>
            {maxPrice > minPrice && (
              <span className="product-price-sub">đến {formatVND(maxPrice)}</span>
            )}
          </div>
          {defaultVariant && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => addToCart(product.id, defaultVariant.id, 1)}
              title={`Thêm nhanh ${defaultVariant.label}`}
            >
              <ShoppingCart size={15} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
