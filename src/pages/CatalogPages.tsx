import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { getMinPrice } from '../utils/format';
import { NotFoundPage } from './InfoPages';

const COLLECTION_GROUPS: Record<
  string,
  { name: string; description: string; categorySlugs: string[] }
> = {
  'yen-sao': {
    name: 'Yến Sào Khánh Hòa',
    description:
      'Trọn bộ các dòng Yến sào Khánh Hòa chuẩn ISO & HACCP từ DT Food: Tổ Yến Chưng DTNest, KhaNest, Yến & Sữa Yến Trẻ Em, Chè Tổ Yến & Yến Tươi.',
    categorySlugs: [
      'yen-chung-dtnest',
      'yen-chung-khanest',
      'yen-cho-tre-em',
      'che-to-yen-yen-tuoi',
    ],
  },
};

export const ProductListPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const { categories, products } = useStore();
  const [selectedBrand, setSelectedBrand] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'newest'>('popular');
  const stepSize = 10;
  const [visibleCount, setVisibleCount] = useState(stepSize);

  useEffect(() => {
    setSelectedBrand('ALL');
  }, [categorySlug]);

  useEffect(() => {
    setVisibleCount(stepSize);
  }, [categorySlug, selectedBrand, sortBy]);

  const currentCategory = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : undefined;
  const currentGroup =
    categorySlug && !currentCategory ? COLLECTION_GROUPS[categorySlug] : undefined;
  const activeHeader = currentCategory ?? currentGroup;

  const categoryProducts = useMemo(() => {
    const active = products.filter((p) => p.active);
    if (currentCategory) {
      return active.filter((p) => p.categorySlug === currentCategory.slug);
    }
    if (currentGroup) {
      return active.filter((p) => currentGroup.categorySlugs.includes(p.categorySlug));
    }
    return active;
  }, [products, currentCategory, currentGroup]);

  const brands = useMemo(() => {
    const set = new Set(categoryProducts.map((p) => p.brand));
    return ['ALL', ...Array.from(set)];
  }, [categoryProducts]);

  const filtered = useMemo(() => {
    let list = [...categoryProducts];
    if (selectedBrand !== 'ALL') {
      list = list.filter((p) => p.brand === selectedBrand);
    }
    if (sortBy === 'price-asc') list.sort((a, b) => getMinPrice(a) - getMinPrice(b));
    else if (sortBy === 'price-desc') list.sort((a, b) => getMinPrice(b) - getMinPrice(a));
    else if (sortBy === 'newest') list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else list.sort((a, b) => b.soldCount - a.soldCount);
    return list;
  }, [categoryProducts, selectedBrand, sortBy]);

  if (categorySlug && !activeHeader) {
    return <NotFoundPage message={`Không tìm thấy danh mục "${categorySlug}".`} />;
  }

  const visibleProducts = filtered.slice(0, visibleCount);
  const remainingCount = Math.max(0, filtered.length - visibleCount);

  return (
    <div style={{ paddingBottom: 32 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        {activeHeader ? (
          <>
            <Link to="/san-pham">Sản phẩm</Link>
            <span>/</span>
            <strong>{activeHeader.name}</strong>
          </>
        ) : (
          <strong>Tất cả sản phẩm</strong>
        )}
      </nav>

      <div
        className="card"
        style={{
          padding: 22,
          marginBottom: 18,
          background: 'linear-gradient(120deg, #006837 0%, #008848 100%)',
          color: '#fff',
        }}
      >
        <h1 className="serif" style={{ margin: '0 0 6px', fontSize: '1.65rem' }}>
          {activeHeader ? activeHeader.name : 'Tất Cả Sản Phẩm DT FOOD'}
        </h1>
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.88)', maxWidth: 720, fontSize: '0.92rem' }}>
          {activeHeader
            ? activeHeader.description
            : 'Khám phá trọn bộ sản phẩm Yến sào Khánh Hòa DTNest, KhaNest, Chè tổ yến, Rong nho hữu cơ Okinawa và Nước trái cây Baby Joy.'}
        </p>
      </div>

      {/* Category quick chips */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        <Link
          to="/san-pham"
          className={`btn btn-sm ${!categorySlug ? 'btn-primary' : 'btn-ghost'}`}
        >
          Tất cả
        </Link>
        <Link
          to="/san-pham/yen-sao"
          className={`btn btn-sm ${categorySlug === 'yen-sao' ? 'btn-primary' : 'btn-ghost'}`}
        >
          Yến Sào
        </Link>
        {categories
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((cat) => (
            <Link
              key={cat.id}
              to={`/san-pham/${cat.slug}`}
              className={`btn btn-sm ${categorySlug === cat.slug ? 'btn-primary' : 'btn-ghost'}`}
            >
              {cat.name}
            </Link>
          ))}
      </div>

      {/* Filters & Sort Bar */}
      <div
        className="card"
        style={{
          padding: '12px 16px',
          marginBottom: 18,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 14,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Thương hiệu:</span>
          {brands.map((b) => (
            <button
              key={b}
              type="button"
              className={`btn btn-sm ${selectedBrand === b ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setSelectedBrand(b)}
            >
              {b === 'ALL' ? 'Tất cả' : b}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Hiển thị {visibleProducts.length} / {filtered.length} sản phẩm
          </span>
          <select
            className="dt-filter-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          >
            <option value="popular">Bán chạy nhất</option>
            <option value="newest">Mới nhất</option>
            <option value="price-asc">Giá thấp đến cao</option>
            <option value="price-desc">Giá cao đến thấp</option>
          </select>
        </div>
      </div>

      {visibleProducts.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
            Không có sản phẩm phù hợp với bộ lọc hiện tại.
          </p>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setSelectedBrand('ALL')}
          >
            Xóa bộ lọc thương hiệu
          </button>
        </div>
      ) : (
        <>
          <div className="product-grid">
            {visibleProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {remainingCount > 0 && (
            <div style={{ textAlign: 'center', marginTop: 22 }}>
              <button
                type="button"
                className="btn btn-outline"
                style={{ borderRadius: 999, padding: '9px 24px' }}
                onClick={() => setVisibleCount((c) => c + stepSize)}
              >
                Xem thêm sản phẩm ({remainingCount} còn lại) <Plus size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') ?? '';
  const [inputVal, setInputVal] = useState(q);
  const { products } = useStore();

  const results = useMemo(() => {
    const keyword = q.trim().toLowerCase();
    const active = products.filter((p) => p.active);
    if (!keyword) return active;
    return active.filter((p) => {
      const hay = [
        p.name,
        p.brand,
        p.shortDescription,
        p.description,
        ...p.variants.map((v) => `${v.sku} ${v.label}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(keyword);
    });
  }, [products, q]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = inputVal.trim();
    setSearchParams(next ? { q: next } : {});
  };

  return (
    <div className="container" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <strong>Tìm kiếm</strong>
      </nav>

      <div className="card" style={{ padding: 24, marginBottom: 24 }}>
        <h1 className="serif" style={{ margin: '0 0 14px', fontSize: '1.65rem' }}>
          {q ? `Kết quả tìm kiếm cho "${q}"` : 'Tìm kiếm sản phẩm DT FOOD'}
        </h1>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, maxWidth: 580 }}>
          <input
            type="search"
            className="form-input"
            placeholder="Nhập tên sản phẩm, mã SKU (vd: DT-YDP70, Okinawa, Đông trùng)..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">
            <Search size={17} /> Tìm kiếm
          </button>
        </form>
        <p style={{ margin: '12px 0 0', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
          Tìm thấy <strong>{results.length}</strong> sản phẩm phù hợp.
        </p>
      </div>

      {results.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
            Rất tiếc, không tìm thấy sản phẩm nào khớp với từ khóa "{q}".
          </p>
          <Link to="/san-pham" className="btn btn-primary">
            Xem tất cả sản phẩm
          </Link>
        </div>
      ) : (
        <div className="product-grid">
          {results.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};
