import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { getMinPrice } from '../utils/format';
import { NotFoundPage } from './InfoPages';

export const ProductListPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const { categories, products } = useStore();
  const [selectedBrand, setSelectedBrand] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'newest'>('popular');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const currentCategory = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : undefined;

  if (categorySlug && !currentCategory) {
    return <NotFoundPage message={`Không tìm thấy danh mục "${categorySlug}".`} />;
  }

  const brands = useMemo(() => {
    const set = new Set(products.filter((p) => p.active).map((p) => p.brand));
    return ['ALL', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.active);
    if (categorySlug) {
      list = list.filter((p) => p.categorySlug === categorySlug);
    }
    if (selectedBrand !== 'ALL') {
      list = list.filter((p) => p.brand === selectedBrand);
    }
    if (sortBy === 'price-asc') list.sort((a, b) => getMinPrice(a) - getMinPrice(b));
    else if (sortBy === 'price-desc') list.sort((a, b) => getMinPrice(b) - getMinPrice(a));
    else if (sortBy === 'newest') list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else list.sort((a, b) => b.soldCount - a.soldCount);
    return list;
  }, [products, categorySlug, selectedBrand, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="container" style={{ paddingBottom: 48 }}>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        {currentCategory ? (
          <>
            <Link to="/san-pham">Sản phẩm</Link>
            <span>/</span>
            <strong>{currentCategory.name}</strong>
          </>
        ) : (
          <strong>Tất cả sản phẩm</strong>
        )}
      </nav>

      <div
        className="card"
        style={{
          padding: 24,
          marginBottom: 24,
          background: 'linear-gradient(120deg, #0f4c3a 0%, #1b6951 100%)',
          color: '#fff',
        }}
      >
        <h1 className="serif" style={{ margin: '0 0 8px', fontSize: '1.85rem' }}>
          {currentCategory ? currentCategory.name : 'Tất Cả Sản Phẩm DT FOOD'}
        </h1>
        <p style={{ margin: 0, color: 'rgba(255,255,255,0.88)', maxWidth: 720 }}>
          {currentCategory
            ? currentCategory.description
            : 'Khám phá trọn bộ sản phẩm Yến sào Khánh Hòa DTNest, KhaNest, Chè tổ yến, Rong nho hữu cơ Okinawa và Nước trái cây Baby Joy.'}
        </p>
      </div>

      {/* Category quick chips */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        <Link
          to="/san-pham"
          className={`btn btn-sm ${!categorySlug ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setPage(1)}
        >
          Tất cả
        </Link>
        {categories
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((cat) => (
            <Link
              key={cat.id}
              to={`/san-pham/${cat.slug}`}
              className={`btn btn-sm ${categorySlug === cat.slug ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setPage(1)}
            >
              {cat.name}
            </Link>
          ))}
      </div>

      {/* Filters & Sort Bar */}
      <div
        className="card"
        style={{
          padding: '14px 18px',
          marginBottom: 22,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>Thương hiệu:</span>
          {brands.map((b) => (
            <button
              key={b}
              type="button"
              className={`btn btn-sm ${selectedBrand === b ? 'btn-gold' : 'btn-ghost'}`}
              onClick={() => {
                setSelectedBrand(b);
                setPage(1);
              }}
            >
              {b === 'ALL' ? 'Tất cả' : b}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {filtered.length} sản phẩm
          </span>
          <select
            className="form-select"
            style={{ width: 'auto' }}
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

      {paginated.length === 0 ? (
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
            {paginated.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: 8,
                marginTop: 28,
              }}
            >
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`btn btn-sm ${p === safePage ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setPage(p)}
                >
                  Trang {p}
                </button>
              ))}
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
