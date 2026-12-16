import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import { SanPham } from '../types';
import { useStore } from '../context/StoreContext';
import {
  formatVND,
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

  const activeVariant =
    (initialVariantId ? variants.find((v) => v.ma_quy_cach === initialVariantId) : undefined) ??
    variants[0] ??
    getDefaultVariant(db, product.ma_san_pham, false);

  const primaryImage = activeVariant
    ? getVariantPrimaryImage(db, activeVariant.ma_quy_cach)
    : getProductPrimaryImage(db, product.ma_san_pham);

  const { originalPrice, finalPrice, discountPercent } = activeVariant
    ? getEffectiveVariantPrice(db, activeVariant.ma_quy_cach, activeVariant.gia_ban)
    : { originalPrice: 0, finalPrice: 0, discountPercent: 0 };

  const { avg, count } = getProductRating(db, product.ma_san_pham);
  const category = db.danh_muc.find((c) => c.ma_danh_muc === product.ma_danh_muc);
  const outOfStock = !activeVariant || activeVariant.so_luong_ton <= 0;
  const detailUrl = activeVariant
    ? `/san-pham/${product.ma_danh_muc}/${product.ma_san_pham}?qc=${activeVariant.ma_quy_cach}`
    : `/san-pham/${product.ma_danh_muc}/${product.ma_san_pham}`;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-600/45 hover:shadow-md">
      {/* Product Image */}
      <Link
        to={detailUrl}
        aria-label={product.ten_san_pham}
        className="relative block aspect-square w-full overflow-hidden bg-stone-100"
      >
        <img
          src={primaryImage}
          alt={
            activeVariant
              ? `${product.ten_san_pham} - ${activeVariant.ten_quy_cach}`
              : product.ten_san_pham
          }
          loading="lazy"
          onError={handleImageError}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {/* Flat Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {discountPercent > 0 && (
            <span className="inline-flex items-center rounded-lg bg-red-600 px-2 py-0.5 text-[11px] font-extrabold text-white shadow-2xs">
              -{discountPercent}%
            </span>
          )}
          {product.khong_duong === 1 && (
            <span className="inline-flex items-center rounded-lg bg-teal-700 px-2 py-0.5 text-[11px] font-bold text-white shadow-2xs">
              Không đường
            </span>
          )}
          {outOfStock && (
            <span className="inline-flex items-center rounded-lg bg-stone-700 px-2 py-0.5 text-[11px] font-bold text-white shadow-2xs">
              Hết hàng
            </span>
          )}
        </div>
      </Link>

      {/* Product Body */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4 gap-2">
        <div className="flex items-center justify-between gap-1.5">
          <span className="truncate text-[11px] font-extrabold uppercase tracking-wider text-gold-600">
            {product.thuong_hieu || category?.ten_danh_muc || 'DT FOOD'}
          </span>
          {count > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-bold text-amber-800">
              <Star size={11} className="fill-amber-500 text-amber-500" />
              {avg}
              <span className="text-amber-600/80 font-medium">({count})</span>
            </span>
          )}
        </div>

        <Link
          to={detailUrl}
          className="line-clamp-2 min-h-[2.5rem] text-sm sm:text-[15px] font-bold leading-snug text-stone-900 transition-colors group-hover:text-brand-600"
        >
          {product.ten_san_pham}
        </Link>

        {activeVariant && (
          <div className="flex items-center gap-1.5">
            <span className="inline-block max-w-full truncate rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-semibold text-stone-600">
              {activeVariant.ten_quy_cach}
            </span>
            {variants.length > 1 && (
              <span className="shrink-0 text-[11px] font-semibold text-brand-600">
                +{variants.length - 1} lựa chọn
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-1 flex flex-col gap-2.5">
          <div className="flex items-baseline gap-2 flex-wrap">
            <strong
              className={`text-base sm:text-[17px] font-extrabold tracking-tight ${
                discountPercent > 0 ? 'text-red-600' : 'text-brand-600'
              }`}
            >
              {formatVND(finalPrice)}
            </strong>
            {discountPercent > 0 && (
              <del className="text-xs font-medium text-stone-400">
                {formatVND(originalPrice)}
              </del>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => activeVariant && addToCart(activeVariant.ma_quy_cach, 1)}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold tracking-wide transition-colors ${
              outOfStock
                ? 'cursor-not-allowed bg-stone-200 text-stone-500'
                : 'bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800'
            }`}
          >
            <ShoppingCart size={14} />
            <span>{outOfStock ? 'TẠM HẾT HÀNG' : 'THÊM VÀO GIỎ'}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
