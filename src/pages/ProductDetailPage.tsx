import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, ShoppingCart, Star, Tag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import {
  formatDateOnly,
  formatDateTime,
  formatVND,
  getEffectivePrice,
  getProductImages,
  getProductRating,
  handleImageError,
  resolveAssetUrl,
} from '../utils/format';

const RatingStars: React.FC<{ value: number; size?: number }> = ({ value, size = 15 }) => (
  <span className="pd-stars" aria-hidden="true">
    {[1, 2, 3, 4, 5].map((n) => {
      const fillPct = Math.max(0, Math.min(1, value - (n - 1))) * 100;
      return (
        <span key={n} className="pd-star-slot" style={{ width: size, height: size }}>
          <Star size={size} color="#cbd5e1" fill="#e2e8f0" />
          {fillPct > 0 && (
            <span className="pd-star-fill" style={{ width: `${fillPct}%` }}>
              <Star size={size} color="#f59e0b" fill="#f59e0b" />
            </span>
          )}
        </span>
      );
    })}
  </span>
);

export const ProductDetailPage: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const { db, addToCart, settings, currentCustomer, submitReview } = useStore();
  const navigate = useNavigate();

  const sp = db.san_pham.find((p) => p.ma_san_pham === Number(productId) && p.hien_thi === 1);
  const images = sp ? getProductImages(db, sp.ma_san_pham) : [];
  const [selectedImg, setSelectedImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [reviewStars, setReviewStars] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDraggingThumbs, setIsDraggingThumbs] = useState(false);
  const thumbStripRef = useRef<HTMLDivElement | null>(null);
  const thumbBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const momentumRafRef = useRef<number | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });

  useEffect(() => {
    setSelectedImg(0);
    setQty(1);
  }, [productId]);

  const updateThumbScrollState = () => {
    const el = thumbStripRef.current;
    if (!el) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  };

  useEffect(() => {
    const activeBtn = thumbBtnRefs.current[selectedImg];
    if (activeBtn && thumbStripRef.current) {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    }
  }, [selectedImg]);

  useEffect(() => {
    const el = thumbStripRef.current;
    if (!el) return;
    updateThumbScrollState();
    const onResize = () => updateThumbScrollState();
    window.addEventListener('resize', onResize);
    const raf = requestAnimationFrame(updateThumbScrollState);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
    };
  }, [images.length, productId]);

  const handleScrollThumbs = (direction: -1 | 1) => {
    const el = thumbStripRef.current;
    if (!el) return;
    const firstItem = el.querySelector<HTMLElement>('.pd-thumb-item');
    const step = firstItem ? Math.round(firstItem.getBoundingClientRect().width + 8) : 86;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const handlePrevImage = () => {
    if (images.length <= 1) return;
    setSelectedImg((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNextImage = () => {
    if (images.length <= 1) return;
    setSelectedImg((prev) => (prev + 1) % images.length);
  };

  const stopMomentum = () => {
    if (momentumRafRef.current !== null) {
      cancelAnimationFrame(momentumRafRef.current);
      momentumRafRef.current = null;
    }
  };

  useEffect(() => stopMomentum, []);

  const handleThumbMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = thumbStripRef.current;
    if (!el || e.button !== 0) return;
    stopMomentum();
    const now = performance.now();
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      lastX: e.clientX,
      lastTime: now,
      velocity: 0,
      moved: false,
    };
    setIsDraggingThumbs(true);

    const onWindowMouseMove = (ev: MouseEvent) => {
      const state = dragStateRef.current;
      const strip = thumbStripRef.current;
      if (!state.active || !strip) return;
      const dx = ev.clientX - state.startX;
      if (Math.abs(dx) > 3) {
        state.moved = true;
      }
      if (state.moved) {
        ev.preventDefault();
        strip.scrollLeft = state.startScrollLeft - dx;
        const t = performance.now();
        const dt = Math.max(1, t - state.lastTime);
        const instantVel = (state.lastX - ev.clientX) / dt; // px per ms
        state.velocity = state.velocity * 0.4 + instantVel * 0.6;
        state.lastX = ev.clientX;
        state.lastTime = t;
      }
    };

    const onWindowMouseUp = () => {
      window.removeEventListener('mousemove', onWindowMouseMove);
      window.removeEventListener('mouseup', onWindowMouseUp);
      const state = dragStateRef.current;
      state.active = false;
      setIsDraggingThumbs(false);

      // Hiệu ứng quán tính mượt sau khi thả chuột
      let vel = state.velocity * 16; // px per frame (~60fps)
      if (state.moved && Math.abs(vel) > 0.6) {
        const step = () => {
          const strip = thumbStripRef.current;
          if (!strip || Math.abs(vel) < 0.35) {
            momentumRafRef.current = null;
            return;
          }
          strip.scrollLeft += vel;
          vel *= 0.92;
          momentumRafRef.current = requestAnimationFrame(step);
        };
        momentumRafRef.current = requestAnimationFrame(step);
      }

      window.setTimeout(() => {
        dragStateRef.current.moved = false;
      }, 0);
    };

    window.addEventListener('mousemove', onWindowMouseMove);
    window.addEventListener('mouseup', onWindowMouseUp);
  };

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
  const { avg: ratingAvg, count: ratingCount } = getProductRating(db, sp.ma_san_pham);
  const reviews = db.danh_gia_san_pham.filter((r) => r.ma_san_pham === sp.ma_san_pham);
  const activeUrl =
    images[selectedImg]?.duong_dan_anh ||
    resolveAssetUrl('/images/products/dtnest-duong-phen-hop.webp');
  const related = db.san_pham
    .filter((p) => p.hien_thi === 1 && p.ma_danh_muc === sp.ma_danh_muc && p.ma_san_pham !== sp.ma_san_pham)
    .slice(0, 5);

  return (
    <div className="pd-page">
      <nav className="pd-breadcrumb" aria-label="Đường dẫn">
        <Link to="/">Trang chủ</Link>
        <span aria-hidden="true">/</span>
        <Link to="/?scroll=san-pham">Sản phẩm</Link>
        {category && (
          <>
            <span aria-hidden="true">/</span>
            <Link to={`/?danh_muc=${category.ma_danh_muc}`}>{category.ten_danh_muc}</Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <strong className="pd-breadcrumb-current">{sp.ten_san_pham}</strong>
      </nav>

      {/* 2-column Desktop / 1-column Mobile Product Hero Card */}
      <section className="card pd-hero-card">
        {/* Left: 1:1 Main Photo with Prev/Next Arrows + Horizontal Draggable Thumbnail Strip */}
        <div className="pd-gallery">
          <div className="pd-main-photo">
            <img
              src={activeUrl}
              alt={sp.ten_san_pham}
              onError={handleImageError}
              draggable={false}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="pd-nav-btn prev"
                  onClick={handlePrevImage}
                  aria-label="Ảnh trước"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  className="pd-nav-btn next"
                  onClick={handleNextImage}
                  aria-label="Ảnh sau"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>

          {images.length > 1 && (
            <div className="pd-thumb-wrap">
              {canScrollLeft && (
                <button
                  type="button"
                  className="pd-thumb-scroll-btn prev"
                  onClick={() => handleScrollThumbs(-1)}
                  aria-label="Kéo thanh ảnh sang trái"
                >
                  <ChevronLeft size={16} />
                </button>
              )}

              <div
                ref={thumbStripRef}
                className={`pd-thumb-strip ${isDraggingThumbs ? 'is-dragging' : ''}`}
                onScroll={updateThumbScrollState}
                onMouseDown={handleThumbMouseDown}
                role="list"
                aria-label="Danh sách ảnh sản phẩm"
              >
                {images.map((img, idx) => (
                  <button
                    key={img.ma_anh}
                    ref={(el) => {
                      thumbBtnRefs.current[idx] = el;
                    }}
                    type="button"
                    className={`pd-thumb-item ${idx === selectedImg ? 'active' : ''}`}
                    onMouseEnter={() => {
                      if (!dragStateRef.current.active) setSelectedImg(idx);
                    }}
                    onClick={() => {
                      if (!dragStateRef.current.moved) setSelectedImg(idx);
                    }}
                    aria-label={`Xem ảnh ${idx + 1}`}
                    aria-current={idx === selectedImg ? 'true' : undefined}
                  >
                    <img
                      src={img.duong_dan_anh}
                      alt={`${sp.ten_san_pham} #${idx + 1}`}
                      draggable={false}
                    />
                  </button>
                ))}
              </div>

              {canScrollRight && (
                <button
                  type="button"
                  className="pd-thumb-scroll-btn next"
                  onClick={() => handleScrollThumbs(1)}
                  aria-label="Kéo thanh ảnh sang phải"
                >
                  <ChevronRight size={16} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right: Badges, Title, Meta, Price Box, Actions, Guarantee Box */}
        <div className="pd-info-col">
          <div className="pd-badges">
            {category && <span className="badge badge-green">{category.ten_danh_muc}</span>}
            <span className="badge badge-gold">CHÍNH HÃNG DT FOOD</span>
            {sp.khong_duong === 1 && (
              <span className="badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>
                Không đường
              </span>
            )}
          </div>

          <h1 className="pd-title">{sp.ten_san_pham}</h1>

          <div className="pd-meta">
            <span>SKU: <strong>{sp.sku}</strong></span>
            {sp.thuong_hieu && (
              <span>• Thương hiệu: <strong>{sp.thuong_hieu}</strong></span>
            )}
            {sp.quy_cach && (
              <span>• Quy cách: <strong>{sp.quy_cach}</strong></span>
            )}
            {ratingCount > 0 && (
              <span className="pd-meta-rating">
                <span className="pd-rating-score">
                  <span>{ratingAvg.toFixed(1)}</span>
                  <RatingStars value={ratingAvg} size={15} />
                </span>
                <span className="pd-rating-sep" aria-hidden="true">|</span>
                <span className="pd-rating-count">{ratingCount} đánh giá</span>
              </span>
            )}
          </div>

          <div className="pd-price-box">
            <strong
              className="pd-price-current"
              style={{ color: discountPercent > 0 ? '#dc2626' : 'var(--brand-primary)' }}
            >
              {formatVND(finalPrice)}
            </strong>
            {discountPercent > 0 && (
              <>
                <del className="pd-price-old">{formatVND(originalPrice)}</del>
                <span className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                  -{discountPercent}%
                </span>
              </>
            )}
          </div>

          {promotion && (
            <div className="pd-promo-banner">
              <Tag size={15} style={{ flexShrink: 0 }} />
              <span>
                <strong>{promotion.ten_khuyen_mai}</strong> (đến {formatDateOnly(promotion.ngay_ket_thuc)})
              </span>
            </div>
          )}

          {/* Quantity Stepper + Add to Cart + Buy Now */}
          <div className="pd-actions">
            <div className="pd-qty-row">
              <span className="pd-qty-label">Số lượng:</span>
              <div className="pd-qty-stepper">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ border: 'none' }}
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng"
                >
                  −
                </button>
                <span className="pd-qty-value">{qty}</span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ border: 'none' }}
                  onClick={() => setQty((q) => Math.min(Math.max(1, sp.so_luong_ton), q + 1))}
                  aria-label="Tăng số lượng"
                >
                  +
                </button>
              </div>
              <span className="pd-stock-hint">
                {sp.so_luong_ton > 0 ? `${sp.so_luong_ton} sản phẩm có sẵn` : 'Tạm hết hàng'}
              </span>
            </div>

            <div className="pd-cta-row">
              <button
                type="button"
                className="btn btn-outline pd-cta-btn"
                disabled={sp.so_luong_ton <= 0}
                onClick={() => addToCart(sp.ma_san_pham, qty)}
              >
                <ShoppingCart size={16} /> <span>Thêm vào giỏ</span>
              </button>

              <button
                type="button"
                className="btn btn-primary pd-cta-btn"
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

          {/* Guarantee & Policy Box */}
          <div className="pd-guarantee-box">
            <div className="pd-guarantee-item">
              <Check size={15} color="#006837" style={{ flexShrink: 0 }} />
              <span>
                Tình trạng:{' '}
                <strong style={{ color: sp.so_luong_ton > 0 ? '#006837' : '#dc2626' }}>
                  {sp.so_luong_ton > 0 ? `Còn hàng (${sp.so_luong_ton} sản phẩm)` : 'Tạm hết hàng'}
                </strong>
              </span>
            </div>
            <div className="pd-guarantee-item">
              <Check size={15} color="#006837" style={{ flexShrink: 0 }} />
              <span>Xuất xứ: {settings.address}</span>
            </div>
            <div className="pd-guarantee-item">
              <Check size={15} color="#006837" style={{ flexShrink: 0 }} />
              <span>Miễn phí vận chuyển cho đơn từ {formatVND(settings.freeShippingThreshold)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Specs Card */}
      <section className="card pd-section-card">
        <h3 className="pd-section-title">Mô tả sản phẩm &amp; Hướng dẫn sử dụng</h3>
        <p className="pd-description">
          {sp.mo_ta || 'Đang cập nhật mô tả.'}
        </p>
        <div className="pd-specs-grid">
          <div className="pd-spec-box">
            <strong>Thành phần</strong>
            <div>{sp.thanh_phan || 'Đang cập nhật.'}</div>
          </div>
          <div className="pd-spec-box">
            <strong>Cách dùng &amp; Bảo quản</strong>
            <div>{sp.cach_dung || 'Đang cập nhật.'}</div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="card pd-section-card">
        <div className="pd-reviews-head">
          <h3 className="pd-section-title">
            Đánh giá sản phẩm ({ratingCount})
          </h3>
          {ratingCount > 0 && (
            <div className="pd-reviews-score">
              <span className="pd-rating-score">
                <span>{ratingAvg.toFixed(1)}</span>
                <RatingStars value={ratingAvg} size={17} />
              </span>
              <span className="pd-rating-sep" aria-hidden="true">|</span>
              <span className="pd-rating-count">{ratingCount} đánh giá</span>
            </div>
          )}
        </div>

        {currentCustomer ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setReviewError('');
              const res = submitReview(sp.ma_san_pham, reviewStars, reviewComment);
              if (!res.ok) {
                setReviewError(res.error ?? 'Không thể gửi đánh giá');
                return;
              }
              setReviewComment('');
            }}
            className="pd-review-form"
          >
            <div className="pd-review-stars-row">
              <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>Chọn số sao:</span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setReviewStars(n)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      padding: 3,
                    }}
                    aria-label={`${n} sao`}
                  >
                    <Star
                      size={20}
                      fill={n <= reviewStars ? '#f59e0b' : 'none'}
                      color={n <= reviewStars ? '#f59e0b' : '#cbd5e1'}
                    />
                  </button>
                ))}
              </div>
            </div>
            {reviewError && (
              <div style={{ color: '#b91c1c', fontSize: '0.84rem' }}>{reviewError}</div>
            )}
            <div className="pd-review-input-row">
              <input
                className="form-input"
                placeholder="Chia sẻ cảm nhận của bạn về sản phẩm..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm pd-review-submit">
                Gửi đánh giá
              </button>
            </div>
          </form>
        ) : (
          <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            <Link to="/dang-nhap" style={{ color: 'var(--brand-primary)', fontWeight: 600 }}>
              Đăng nhập bằng SĐT / OTP
            </Link>{' '}
            để viết đánh giá cho sản phẩm này.
          </div>
        )}

        {reviews.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            Chưa có đánh giá nào cho sản phẩm này.
          </p>
        ) : (
          <div className="pd-review-list">
            {reviews.map((rv) => {
              const customer = db.khach_hang.find((k) => k.ma_khach_hang === rv.ma_khach_hang);
              return (
                <div key={rv.ma_danh_gia} className="pd-review-item">
                  <div className="pd-review-item-head">
                    <strong style={{ fontSize: '0.88rem' }}>
                      {customer?.ho_ten || `Khách hàng #${rv.ma_khach_hang}`}
                    </strong>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {formatDateTime(rv.ngay_tao)}
                    </span>
                  </div>
                  <div style={{ display: 'inline-flex', gap: 2 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        size={13}
                        fill={n <= rv.so_sao ? '#f59e0b' : 'none'}
                        color={n <= rv.so_sao ? '#f59e0b' : '#cbd5e1'}
                      />
                    ))}
                  </div>
                  <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: 'var(--text-body)' }}>
                    {rv.binh_luan}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {related.length > 0 && (
        <section className="pd-related-section">
          <h3 className="pd-section-title" style={{ marginBottom: 12 }}>
            Sản phẩm cùng danh mục
          </h3>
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
