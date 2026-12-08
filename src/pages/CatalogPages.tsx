import React, { useMemo, useState } from 'react';
import { Link, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { getEffectivePrice, getProductBestDiscount } from '../utils/format';

export const ProductListPage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { db } = useStore();
  const outletCtx = useOutletContext<{ openFilterDrawer?: () => void } | null>();
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');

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

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ padding: '18px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
              {currentCategory ? currentCategory.ten_danh_muc : 'Tất cả sản phẩm'} ({filtered.length})
            </h1>
            {currentCategory?.mo_ta && (
              <p style={{ margin: '4px 0 0', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                {currentCategory.mo_ta}
              </p>
            )}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm mobile-filter-trigger"
              onClick={() => outletCtx?.openFilterDrawer?.()}
            >
              <SlidersHorizontal size={14} /> Lọc
            </button>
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
              className="form-select"
              style={{ width: 'auto', padding: '6px 10px', fontSize: '0.85rem' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc')}
            >
              <option value="default">Sắp xếp: Mặc định</option>
              <option value="price_asc">Giá tăng dần</option>
              <option value="price_desc">Giá giảm dần</option>
            </select>
          </div>
        </div>
      </div>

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
      [p.ten_san_pham, p.mo_ta ?? '', p.quy_cach ?? '', p.thanh_phan ?? '']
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
