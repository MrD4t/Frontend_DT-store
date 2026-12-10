import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { FilterDialog } from '../components/FilterDialog';
import { getEffectivePrice, getProductBestDiscount } from '../utils/format';

type CatalogDialog = null | 'category' | 'diet' | 'sort';

export const ProductListPage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { db } = useStore();
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');
  const [activeDialog, setActiveDialog] = useState<CatalogDialog>(null);

  const selectedCatId = categoryId ? Number(categoryId) : null;
  const onlySugarFree = searchParams.get('khong_duong') === '1';
  const onlyPromo = searchParams.get('khuyen_mai') === '1';

  const currentCategory = selectedCatId
    ? db.danh_muc.find((c) => c.ma_danh_muc === selectedCatId) ?? null
    : null;

  const filtered = useMemo(() => {
    let list = db.san_pham.filter((p) => p.hien_thi === 1);
    if (selectedCatId && !Number.isNaN(selectedCatId)) {
      list = list.filter((p) => p.ma_danh_muc === selectedCatId);
    }
    if (onlySugarFree) {
      list = list.filter((p) => p.khong_duong === 1);
    }
    if (onlyPromo) {
      list = list.filter((p) => getProductBestDiscount(db, p.ma_san_pham) !== null);
    }
    if (sortBy === 'price_asc') {
      list = [...list].sort(
        (a, b) => getEffectivePrice(db, a).finalPrice - getEffectivePrice(db, b).finalPrice
      );
    } else if (sortBy === 'price_desc') {
      list = [...list].sort(
        (a, b) => getEffectivePrice(db, b).finalPrice - getEffectivePrice(db, a).finalPrice
      );
    }
    return list;
  }, [db, selectedCatId, onlySugarFree, onlyPromo, sortBy]);

  const toggleParam = (key: string) => {
    const next = new URLSearchParams(searchParams);
    if (next.get(key) === '1') next.delete(key);
    else next.set(key, '1');
    setSearchParams(next);
  };

  const categoryOptions = [
    {
      value: 'ALL',
      label: 'Tất cả danh mục',
      sublabel: `${db.san_pham.filter((p) => p.hien_thi === 1).length} sản phẩm`,
    },
    ...db.danh_muc.map((c) => ({
      value: String(c.ma_danh_muc),
      label: c.ten_danh_muc,
      sublabel: `${db.san_pham.filter((p) => p.hien_thi === 1 && p.ma_danh_muc === c.ma_danh_muc).length} sản phẩm`,
    })),
  ];

  const dietValue = onlySugarFree ? 'sugar_free' : onlyPromo ? 'promo' : 'ALL';
  const dietOptions = [
    { value: 'ALL', label: 'Tất cả sản phẩm' },
    { value: 'sugar_free', label: 'Không đường' },
    { value: 'promo', label: 'Đang khuyến mãi' },
  ];

  const sortOptions = [
    { value: 'default', label: 'Mặc định' },
    { value: 'price_asc', label: 'Giá tăng dần' },
    { value: 'price_desc', label: 'Giá giảm dần' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.3rem' }}>
              {currentCategory ? currentCategory.ten_danh_muc : 'Tất cả sản phẩm'} ({filtered.length})
            </h1>
            {currentCategory?.mo_ta && (
              <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                {currentCategory.mo_ta}
              </p>
            )}
          </div>

          {/* Desktop Controls */}
          <div className="desktop-filter-inline" style={{ gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className={`btn btn-sm ${onlySugarFree ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => toggleParam('khong_duong')}
            >
              Không đường
            </button>
            <button
              type="button"
              className={`btn btn-sm ${onlyPromo ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => toggleParam('khuyen_mai')}
            >
              Đang khuyến mãi
            </button>
            <select
              className="dt-filter-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc')}
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  Sắp xếp: {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Filter Pills */}
      <section className="mobile-filter-pills" aria-label="Bộ lọc danh mục di động">
        <button
          type="button"
          className={`mobile-filter-pill ${selectedCatId ? 'active' : ''}`}
          onClick={() => setActiveDialog('category')}
        >
          <span>{currentCategory ? currentCategory.ten_danh_muc : 'Danh mục'}</span>
          <ChevronDown size={14} />
        </button>

        <button
          type="button"
          className={`mobile-filter-pill ${dietValue !== 'ALL' ? 'active' : ''}`}
          onClick={() => setActiveDialog('diet')}
        >
          <span>
            {dietValue === 'sugar_free' ? 'Không đường' : dietValue === 'promo' ? 'Khuyến mãi' : 'Nhu cầu'}
          </span>
          <ChevronDown size={14} />
        </button>

        <button
          type="button"
          className={`mobile-filter-pill ${sortBy !== 'default' ? 'active' : ''}`}
          onClick={() => setActiveDialog('sort')}
        >
          <span>{sortOptions.find((o) => o.value === sortBy)?.label ?? 'Sắp xếp'}</span>
          <ChevronDown size={14} />
        </button>
      </section>

      {filtered.length === 0 ? (
        <div className="card" style={{ padding: 36, textAlign: 'center' }}>
          <p style={{ margin: '0 0 12px', color: 'var(--text-muted)' }}>
            Không tìm thấy sản phẩm phù hợp với bộ lọc hiện tại.
          </p>
          <Link to="/san-pham" className="btn btn-primary">
            Xem tất cả sản phẩm
          </Link>
        </div>
      ) : (
        <div className="product-grid">
          {filtered.map((p) => (
            <ProductCard key={p.ma_san_pham} product={p} />
          ))}
        </div>
      )}

      <FilterDialog
        open={activeDialog === 'category'}
        title="Chọn danh mục"
        options={categoryOptions}
        selectedValue={selectedCatId ? String(selectedCatId) : 'ALL'}
        onSelect={(val) => {
          navigate(val === 'ALL' ? '/san-pham' : `/san-pham/${val}`);
        }}
        onClose={() => setActiveDialog(null)}
      />

      <FilterDialog
        open={activeDialog === 'diet'}
        title="Chọn nhu cầu"
        options={dietOptions}
        selectedValue={dietValue}
        onSelect={(val) => {
          const next = new URLSearchParams(searchParams);
          next.delete('khong_duong');
          next.delete('khuyen_mai');
          if (val === 'sugar_free') next.set('khong_duong', '1');
          if (val === 'promo') next.set('khuyen_mai', '1');
          setSearchParams(next);
        }}
        onClose={() => setActiveDialog(null)}
      />

      <FilterDialog
        open={activeDialog === 'sort'}
        title="Sắp xếp sản phẩm"
        options={sortOptions}
        selectedValue={sortBy}
        onSelect={(val) => setSortBy(val as 'default' | 'price_asc' | 'price_desc')}
        onClose={() => setActiveDialog(null)}
      />
    </div>
  );
};

export const SearchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { db } = useStore();
  const q = (searchParams.get('q') ?? '').trim().toLowerCase();

  const results = useMemo(() => {
    const visible = db.san_pham.filter((p) => p.hien_thi === 1);
    if (!q) return visible;
    return visible.filter((p) =>
      [p.sku, p.ten_san_pham, p.thuong_hieu ?? '', p.mo_ta ?? '', p.quy_cach ?? '', p.thanh_phan ?? '']
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [db.san_pham, q]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '18px 20px' }}>
        <h1 style={{ margin: 0, fontSize: '1.3rem' }}>
          {q ? `Kết quả tìm kiếm cho "${searchParams.get('q')}"` : 'Tìm kiếm sản phẩm'} ({results.length})
        </h1>
      </div>

      {results.length === 0 ? (
        <div className="card" style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
          Không có sản phẩm nào khớp với từ khóa của bạn.
        </div>
      ) : (
        <div className="product-grid">
          {results.map((p) => (
            <ProductCard key={p.ma_san_pham} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};
