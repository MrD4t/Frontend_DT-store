import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, ShoppingCart, Star, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatVND } from '../utils/format';
import { ProductCard } from '../components/ProductCard';
import { NotFoundPage } from './InfoPages';

export const ProductDetailPage: React.FC = () => {
  const { categorySlug, productSlug } = useParams<{
    categorySlug: string;
    productSlug: string;
  }>();
  const { categories, products, addToCart } = useStore();
  const navigate = useNavigate();

  const product = products.find(
    (p) => p.slug === productSlug && p.categorySlug === categorySlug && p.active
  );
  const category = categories.find((c) => c.slug === categorySlug);

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [activeImage, setActiveImage] = useState<string>('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setActiveImage(product.images[0] ?? '');
      setQty(1);
    }
  }, [product?.id]);

  if (!product || !category) {
    return (
      <NotFoundPage
        message={`Sản phẩm "${productSlug}" không tồn tại hoặc không thuộc danh mục "${categorySlug}".`}
      />
    );
  }

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const handleVariantSelect = (variantId: string) => {
    setSelectedVariantId(variantId);
    const v = product.variants.find((item) => item.id === variantId);
    if (v?.image) setActiveImage(v.image);
  };

  const handleBuyNow = () => {
    if (!selectedVariant) return;
    addToCart(product.id, selectedVariant.id, qty);
    navigate('/thanh-toan');
  };

  const related = products
    .filter((p) => p.active && p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="container" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <Link to="/san-pham">Sản phẩm</Link>
        <span>/</span>
        <Link to={`/san-pham/${category.slug}`}>{category.name}</Link>
        <span>/</span>
        <strong>{product.name}</strong>
      </nav>

      <div
        className="card"
        style={{
          padding: 28,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 32,
          marginBottom: 28,
        }}
      >
        {/* Gallery */}
        <div>
          <div
            style={{
              borderRadius: 14,
              overflow: 'hidden',
              border: '1px solid var(--border)',
              background: '#f7f5ef',
              aspectRatio: '4 / 3',
            }}
          >
            <img
              src={activeImage || product.images[0]}
              alt={product.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          {product.images.length > 1 && (
            <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
              {product.images.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  style={{
                    width: 72,
                    height: 58,
                    padding: 0,
                    borderRadius: 8,
                    overflow: 'hidden',
                    border:
                      activeImage === img
                        ? '2px solid var(--brand-primary)'
                        : '1px solid var(--border)',
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={img}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Variant Selector */}
        <div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
            <span className="badge badge-gold">{product.brand}</span>
            <span className="badge badge-green">Chính hãng DT FOOD</span>
          </div>

          <h1 className="serif" style={{ margin: '0 0 10px', fontSize: '1.8rem' }}>
            {product.name}
          </h1>

          <div
            style={{
              display: 'flex',
              gap: 16,
              fontSize: '0.88rem',
              color: 'var(--text-muted)',
              marginBottom: 16,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Star size={15} fill="#c89b3c" color="#c89b3c" /> {product.rating.toFixed(1)} / 5.0
            </span>
            <span>Đã bán {product.soldCount}</span>
            {selectedVariant && <span>SKU: <strong>{selectedVariant.sku}</strong></span>}
          </div>

          <div
            style={{
              background: '#faf8f2',
              border: '1px solid #ece6d6',
              borderRadius: 12,
              padding: '16px 18px',
              marginBottom: 20,
            }}
          >
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--brand-primary)' }}>
              {selectedVariant ? formatVND(selectedVariant.price) : 'Liên hệ'}
            </div>
            {selectedVariant?.casePrice && (
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Quy cách thùng: <strong>{selectedVariant.packSpec}</strong> • Giá sỉ theo thùng:{' '}
                <strong>{formatVND(selectedVariant.casePrice)}</strong>
              </div>
            )}
          </div>

          <p style={{ margin: '0 0 18px', color: 'var(--text-muted)' }}>
            {product.shortDescription}
          </p>

          {/* Variants */}
          <div style={{ marginBottom: 20 }}>
            <div className="form-label">Chọn quy cách đóng gói:</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {product.variants.map((v) => {
                const active = v.id === selectedVariant?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleVariantSelect(v.id)}
                    className={`btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ borderColor: active ? 'var(--brand-primary)' : 'var(--border)' }}
                  >
                    {v.label} — {formatVND(v.price)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              flexWrap: 'wrap',
              marginBottom: 22,
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                border: '1.5px solid var(--border)',
                borderRadius: 8,
                overflow: 'hidden',
              }}
            >
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ border: 'none', borderRadius: 0 }}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span style={{ padding: '0 16px', fontWeight: 700 }}>{qty}</span>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ border: 'none', borderRadius: 0 }}
                onClick={() =>
                  setQty((q) => Math.min(selectedVariant?.stock || 99, q + 1))
                }
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn-outline"
              disabled={!selectedVariant || selectedVariant.stock <= 0}
              onClick={() => selectedVariant && addToCart(product.id, selectedVariant.id, qty)}
            >
              <ShoppingCart size={18} /> Thêm vào giỏ hàng
            </button>

            <button
              type="button"
              className="btn btn-gold"
              disabled={!selectedVariant || selectedVariant.stock <= 0}
              onClick={handleBuyNow}
            >
              Mua ngay
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gap: 8,
              fontSize: '0.86rem',
              color: 'var(--text-muted)',
              borderTop: '1px solid var(--border)',
              paddingTop: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={16} color="var(--brand-primary)" />
              Tình trạng:{' '}
              <strong style={{ color: 'var(--brand-primary)' }}>
                {selectedVariant && selectedVariant.stock > 0
                  ? `Còn hàng (${selectedVariant.stock} sẵn tại kho)`
                  : 'Tạm hết hàng'}
              </strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ShieldCheck size={16} color="var(--brand-primary)" />
              Xuất xứ: {product.origin}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Truck size={16} color="var(--brand-primary)" />
              Miễn phí vận chuyển cho đơn từ 500.000đ trên toàn quốc.
            </div>
          </div>
        </div>
      </div>

      {/* Product Details */}
      <div
        className="card"
        style={{
          padding: 28,
          marginBottom: 32,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 28,
        }}
      >
        <div>
          <h2 className="serif" style={{ marginTop: 0 }}>
            Mô tả sản phẩm
          </h2>
          <p>{product.description}</p>
          <p>
            <strong>Thành phần:</strong> {product.ingredients}
          </p>
          <p>
            <strong>Hướng dẫn sử dụng:</strong> {product.usage}
          </p>
        </div>

        <div>
          <h3 style={{ marginTop: 0 }}>Bảng quy cách &amp; Mã vạch</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã SKU</th>
                  <th>Quy cách</th>
                  <th>Giá bán lẻ</th>
                </tr>
              </thead>
              <tbody>
                {product.variants.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <strong>{v.sku}</strong>
                      {v.barcode && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {v.barcode}
                        </div>
                      )}
                    </td>
                    <td>
                      {v.label}
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {v.packSpec}
                      </div>
                    </td>
                    <td>
                      <strong>{formatVND(v.price)}</strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <div className="section-header">
            <h2 className="section-title serif">Sản phẩm cùng danh mục</h2>
            <Link to={`/san-pham/${category.slug}`} className="btn btn-ghost btn-sm">
              Xem tất cả
            </Link>
          </div>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
