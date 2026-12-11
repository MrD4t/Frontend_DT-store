import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  FileText,
  Leaf,
  Package,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Star,
  Tag,
  Truck,
} from 'lucide-react';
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
        const instantVel = (state.lastX - ev.clientX) / dt;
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

      let vel = state.velocity * 16;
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
  const savedAmount = Math.max(0, originalPrice - finalPrice);
  const { avg: ratingAvg, count: ratingCount } = getProductRating(db, sp.ma_san_pham);
  const reviews = db.danh_gia_san_pham.filter((r) => r.ma_san_pham === sp.ma_san_pham);
  const activeUrl =
    images[selectedImg]?.duong_dan_anh ||
    resolveAssetUrl('/images/products/dtnest-duong-phen-hop.webp');
  const related = db.san_pham
    .filter((p) => p.hien_thi === 1 && p.ma_danh_muc === sp.ma_danh_muc && p.ma_san_pham !== sp.ma_san_pham)
    .slice(0, 5);

  const starCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.so_sao === star).length,
  }));

  const scrollToReviews = () => {
    const el = document.getElementById('pd-reviews-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const specRows: { label: string; value: string }[] = [
    { label: 'Mã sản phẩm (SKU)', value: sp.sku },
    ...(sp.thuong_hieu ? [{ label: 'Thương hiệu', value: sp.thuong_hieu }] : []),
    ...(category ? [{ label: 'Danh mục', value: category.ten_danh_muc }] : []),
    ...(sp.quy_cach ? [{ label: 'Quy cách đóng gói', value: sp.quy_cach }] : []),
    { label: 'Dòng sản phẩm', value: sp.khong_duong === 1 ? 'Không đường (phù hợp ăn kiêng)' : 'Tiêu chuẩn' },
    { label: 'Xuất xứ', value: settings.address },
  ];

  return (
    <div className="pd-page">
      {/* Breadcrumb */}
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

      {/* 1. HERO PRODUCT CARD */}
      <section className="card pd-hero-card">
        {/* Left: Product Gallery */}
        <div className="pd-gallery">
          <div className="pd-main-photo">
            <img
              src={activeUrl}
              alt={sp.ten_san_pham}
              onError={handleImageError}
              draggable={false}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />

            {discountPercent > 0 && (
              <span className="pd-photo-sale-tag">-{discountPercent}%</span>
            )}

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
                <span className="pd-photo-counter" aria-live="polite">
                  {selectedImg + 1} / {images.length}
                </span>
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

        {/* Right: Premium Info & Purchase Column */}
        <div className="pd-info-col">
          {/* Badges */}
          <div className="pd-badges">
            {category && <span className="badge badge-green">{category.ten_danh_muc}</span>}
            <span className="badge badge-gold pd-badge-icon">
              <ShieldCheck size={13} /> CHÍNH HÃNG DT FOOD
            </span>
            {sp.khong_duong === 1 && (
              <span className="badge pd-badge-sugarfree">Không đường</span>
            )}
          </div>

          {/* Product Name */}
          <h1 className="pd-title">{sp.ten_san_pham}</h1>

          {/* Rating & Availability Bar */}
          <div className="pd-status-bar">
            {ratingCount > 0 ? (
              <button
                type="button"
                className="pd-meta-rating pd-rating-link"
                onClick={scrollToReviews}
              >
                <span className="pd-rating-score">
                  <span>{ratingAvg.toFixed(1)}</span>
                  <RatingStars value={ratingAvg} size={15} />
                </span>
                <span className="pd-rating-sep" aria-hidden="true">|</span>
                <span className="pd-rating-count">{ratingCount} đánh giá</span>
              </button>
            ) : (
              <button
                type="button"
                className="pd-meta-rating pd-rating-link"
                onClick={scrollToReviews}
              >
                <RatingStars value={0} size={15} />
                <span className="pd-rating-sep" aria-hidden="true">|</span>
                <span className="pd-rating-count">Chưa có đánh giá</span>
              </button>
            )}

            <span className="pd-rating-sep" aria-hidden="true">|</span>
            <span className={`pd-stock-pill ${sp.so_luong_ton > 0 ? 'in-stock' : 'out-stock'}`}>
              <span className="pd-stock-dot" aria-hidden="true" />
              {sp.so_luong_ton > 0 ? `Còn hàng (${sp.so_luong_ton})` : 'Tạm hết hàng'}
            </span>
          </div>

          {/* Highlighted Price Panel */}
          <div className="pd-price-panel">
            <div className="pd-price-main-row">
              <strong
                className="pd-price-current"
                style={{ color: discountPercent > 0 ? '#dc2626' : 'var(--brand-primary)' }}
              >
                {formatVND(finalPrice)}
              </strong>
              {discountPercent > 0 && (
                <>
                  <del className="pd-price-old">{formatVND(originalPrice)}</del>
                  <span className="pd-discount-pill">-{discountPercent}%</span>
                </>
              )}
            </div>

            {savedAmount > 0 && (
              <div className="pd-price-saving">
                Tiết kiệm <strong>{formatVND(savedAmount)}</strong> so với giá niêm yết
              </div>
            )}

            {promotion && (
              <div className="pd-promo-banner">
                <Tag size={15} style={{ flexShrink: 0 }} />
                <span>
                  <strong>{promotion.ten_khuyen_mai}</strong> • Áp dụng đến {formatDateOnly(promotion.ngay_ket_thuc)}
                </span>
              </div>
            )}
          </div>

          {/* Delivery & Origin Quick Rows */}
          <div className="pd-quick-perks">
            <div className="pd-perk-row">
              <span className="pd-perk-label">
                <Truck size={15} /> Vận chuyển
              </span>
              <span className="pd-perk-value">
                <strong>Miễn phí giao hàng</strong> cho đơn từ {formatVND(settings.freeShippingThreshold)}
              </span>
            </div>
            <div className="pd-perk-row">
              <span className="pd-perk-label">
                <Package size={15} /> Xuất xứ
              </span>
              <span className="pd-perk-value">{settings.address}</span>
            </div>
          </div>

          {/* Quantity & CTA Buttons */}
          <div className="pd-actions">
            <div className="pd-qty-row">
              <span className="pd-qty-label">Số lượng</span>
              <div className="pd-qty-controls">
                <div className="pd-qty-stepper">
                  <button
                    type="button"
                    className="pd-qty-btn"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    aria-label="Giảm số lượng"
                  >
                    −
                  </button>
                  <span className="pd-qty-value">{qty}</span>
                  <button
                    type="button"
                    className="pd-qty-btn"
                    onClick={() => setQty((q) => Math.min(Math.max(1, sp.so_luong_ton), q + 1))}
                    disabled={qty >= sp.so_luong_ton}
                    aria-label="Tăng số lượng"
                  >
                    +
                  </button>
                </div>
                <span className="pd-stock-hint">
                  {sp.so_luong_ton > 0 ? `${sp.so_luong_ton} sản phẩm có sẵn` : 'Tạm hết hàng'}
                </span>
              </div>
            </div>

            <div className="pd-cta-row">
              <button
                type="button"
                className="pd-cta-btn pd-cta-cart"
                disabled={sp.so_luong_ton <= 0}
                onClick={() => addToCart(sp.ma_san_pham, qty)}
              >
                <ShoppingCart size={18} />
                <span>Thêm vào giỏ hàng</span>
              </button>

              <button
                type="button"
                className="pd-cta-btn pd-cta-buy"
                disabled={sp.so_luong_ton <= 0}
                onClick={() => {
                  addToCart(sp.ma_san_pham, qty);
                  navigate('/thanh-toan');
                }}
              >
                <span>Mua ngay</span>
              </button>
            </div>
          </div>

          {/* 3-Column Brand Trust Badges */}
          <div className="pd-trust-grid">
            <div className="pd-trust-item">
              <span className="pd-trust-icon">
                <ShieldCheck size={17} />
              </span>
              <div>
                <strong>100% Chính hãng</strong>
                <span>Sản xuất tại DT FOOD</span>
              </div>
            </div>
            <div className="pd-trust-item">
              <span className="pd-trust-icon">
                <Truck size={17} />
              </span>
              <div>
                <strong>Giao hàng nhanh</strong>
                <span>Đóng gói chống sốc kỹ</span>
              </div>
            </div>
            <div className="pd-trust-item">
              <span className="pd-trust-icon">
                <Award size={17} />
              </span>
              <div>
                <strong>Chuẩn ISO &amp; HACCP</strong>
                <span>Kiểm hàng khi nhận</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MÔ TẢ SẢN PHẨM (chứa SKU, Thương hiệu, Quy cách, Mô tả & Thành phần) */}
      <section className="card pd-section-card">
        <div className="pd-section-header">
          <span className="pd-section-icon">
            <FileText size={18} />
          </span>
          <div>
            <h2 className="pd-section-title">Mô tả sản phẩm</h2>
            <p className="pd-section-sub">Thông tin chi tiết, quy cách và thành phần sản phẩm</p>
          </div>
        </div>

        {/* Structured Product Specs Table (SKU, Brand, Quy cách...) */}
        <div className="pd-spec-table" role="list" aria-label="Thông số sản phẩm">
          {specRows.map((row) => (
            <div key={row.label} className="pd-spec-row" role="listitem">
              <span className="pd-spec-label">{row.label}</span>
              <strong className="pd-spec-value">{row.value}</strong>
            </div>
          ))}
        </div>

        {/* Product Overview */}
        <div className="pd-desc-block">
          <h3 className="pd-sub-heading">Giới thiệu sản phẩm</h3>
          <p className="pd-description">
            {sp.mo_ta || 'Đang cập nhật mô tả chi tiết cho sản phẩm này.'}
          </p>
        </div>

        {/* Ingredients */}
        <div className="pd-ingredient-box">
          <div className="pd-ingredient-head">
            <Leaf size={17} />
            <strong>Thành phần nguyên liệu</strong>
          </div>
          <p className="pd-ingredient-text">
            {sp.thanh_phan || 'Đang cập nhật thông tin thành phần.'}
          </p>
        </div>
      </section>

      {/* 3. HƯỚNG DẪN SỬ DỤNG & BẢO QUẢN (tách riêng hoàn toàn) */}
      <section className="card pd-section-card">
        <div className="pd-section-header">
          <span className="pd-section-icon pd-section-icon-gold">
            <BookOpen size={18} />
          </span>
          <div>
            <h2 className="pd-section-title">Hướng dẫn sử dụng &amp; Bảo quản</h2>
            <p className="pd-section-sub">Cách dùng đúng chuẩn để giữ trọn dưỡng chất tự nhiên</p>
          </div>
        </div>

        <div className="pd-usage-grid">
          <div className="pd-usage-card pd-usage-primary">
            <div className="pd-usage-title">
              <Sparkles size={16} />
              <strong>Cách sử dụng ngon nhất</strong>
            </div>
            <p>{sp.cach_dung || 'Lắc nhẹ trước khi dùng, ngon hơn khi ướp lạnh.'}</p>
          </div>

          <div className="pd-usage-card pd-usage-storage">
            <div className="pd-usage-title">
              <Check size={16} />
              <strong>Lưu ý bảo quản</strong>
            </div>
            <ul className="pd-storage-list">
              <li>Bảo quản nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.</li>
              <li>Nên dùng hết ngay sau khi mở nắp hoặc bảo quản ngăn mát trong 24 giờ.</li>
              <li>Kiểm tra nắp kín và hạn sử dụng in trên bao bì trước khi thưởng thức.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. ĐÁNH GIÁ SẢN PHẨM */}
      <section id="pd-reviews-section" className="card pd-section-card" style={{ scrollMarginTop: 84 }}>
        <div className="pd-section-header">
          <span className="pd-section-icon pd-section-icon-amber">
            <Star size={18} fill="#f59e0b" color="#f59e0b" />
          </span>
          <div>
            <h2 className="pd-section-title">Đánh giá sản phẩm</h2>
            <p className="pd-section-sub">Nhận xét thực tế từ khách hàng đã mua tại Siêu thị DT</p>
          </div>
        </div>

        {/* Rating Summary + Star Distribution Bars */}
        <div className="pd-rating-summary">
          <div className="pd-rating-summary-left">
            <div className="pd-rating-big-num">
              {ratingCount > 0 ? ratingAvg.toFixed(1) : '0.0'}
              <span>/5</span>
            </div>
            <RatingStars value={ratingAvg} size={20} />
            <div className="pd-rating-total">{ratingCount} đánh giá</div>
          </div>

          <div className="pd-rating-bars">
            {starCounts.map(({ star, count }) => {
              const pct = ratingCount > 0 ? Math.round((count / ratingCount) * 100) : 0;
              return (
                <div key={star} className="pd-rating-bar-row">
                  <span className="pd-rating-bar-label">
                    {star} <Star size={12} fill="#f59e0b" color="#f59e0b" />
                  </span>
                  <div className="pd-rating-bar-track">
                    <div className="pd-rating-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="pd-rating-bar-count">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Review Form */}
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
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Chọn mức độ hài lòng:</span>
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
                      size={22}
                      fill={n <= reviewStars ? '#f59e0b' : 'none'}
                      color={n <= reviewStars ? '#f59e0b' : '#cbd5e1'}
                    />
                  </button>
                ))}
              </div>
            </div>
            {reviewError && (
              <div style={{ color: '#b91c1c', fontSize: '0.86rem' }}>{reviewError}</div>
            )}
            <div className="pd-review-input-row">
              <input
                className="form-input"
                placeholder="Chia sẻ cảm nhận của bạn về hương vị, chất lượng đóng gói..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm pd-review-submit">
                Gửi đánh giá
              </button>
            </div>
          </form>
        ) : (
          <div className="pd-review-login-prompt">
            <Link to="/dang-nhap" style={{ color: 'var(--brand-primary)', fontWeight: 700 }}>
              Đăng nhập bằng SĐT / OTP
            </Link>{' '}
            để viết đánh giá cho sản phẩm này.
          </div>
        )}

        {/* Review Items */}
        {reviews.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Chưa có đánh giá nào cho sản phẩm này. Hãy là người đầu tiên nhận xét!
          </p>
        ) : (
          <div className="pd-review-list">
            {reviews.map((rv) => {
              const customer = db.khach_hang.find((k) => k.ma_khach_hang === rv.ma_khach_hang);
              const displayName = customer?.ho_ten || `Khách hàng #${rv.ma_khach_hang}`;
              const initial = displayName.trim().charAt(0).toUpperCase();
              return (
                <div key={rv.ma_danh_gia} className="pd-review-item">
                  <div className="pd-review-avatar" aria-hidden="true">
                    {initial}
                  </div>
                  <div className="pd-review-body">
                    <div className="pd-review-item-head">
                      <strong className="pd-review-author">{displayName}</strong>
                      <span className="pd-review-date">{formatDateTime(rv.ngay_tao)}</span>
                    </div>
                    <RatingStars value={rv.so_sao} size={13} />
                    <p className="pd-review-text">{rv.binh_luan}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. SẢN PHẨM CÙNG DANH MỤC */}
      {related.length > 0 && (
        <section className="pd-related-section">
          <div className="pd-related-head">
            <h2 className="pd-section-title">Sản phẩm cùng danh mục</h2>
            {category && (
              <Link to={`/?danh_muc=${category.ma_danh_muc}`} className="pd-related-more">
                Xem tất cả →
              </Link>
            )}
          </div>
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
