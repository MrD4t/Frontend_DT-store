import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { getMinPrice, getProductUrl } from '../utils/format';

function formatSieuthiPrice(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(amount)} đ`;
}

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart } = useStore();
  const minPrice = getMinPrice(product);
  const defaultVariant = product.variants[0];
  const url = getProductUrl(product);

  return (
    <article className="product-card">
      <Link to={url} className="product-thumb">
        <img src={product.images[0]} alt={product.name} loading="lazy" />
        <div className="product-badges">
          {product.featured && <span className="badge badge-solid-green">Nổi bật</span>}
          {!product.featured && product.isNew && (
            <span className="badge badge-solid-green">Mới</span>
          )}
        </div>
        {minPrice >= 200000 && <span className="product-freeship">VOUCHER FREESHIP</span>}
      </Link>

      <div className="product-body">
        <Link to={url} className="product-title" title={product.name}>
          {defaultVariant ? `[${defaultVariant.label}] ` : ''}
          {product.name}
        </Link>

        <div className="product-price-block">
          <div className="product-price">{formatSieuthiPrice(minPrice)}</div>
          {product.variants.length > 1 && (
            <span className="product-price-sub">{product.variants.length} quy cách đóng gói</span>
          )}
        </div>

        {defaultVariant && (
          <button
            type="button"
            className="dt-buy-btn"
            onClick={() => addToCart(product.id, defaultVariant.id, 1)}
          >
            MUA
          </button>
        )}
      </div>
    </article>
  );
};
