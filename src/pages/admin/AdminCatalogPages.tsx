import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import {
  formatDateOnly,
  formatVND,
  getPrimaryImage,
  getProductBestDiscount,
  getProductImages,
  isPromotionActive,
  resolveAssetUrl,
} from '../../utils/format';

export const AdminProductsPage: React.FC = () => {
  const { db, toggleProductVisibility, deleteProduct, showToast } = useStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('ALL');
  const [sugarFreeFilter, setSugarFreeFilter] = useState<string>('ALL');
  const [visibilityFilter, setVisibilityFilter] = useState<string>('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.san_pham.filter((p) => {
      if (catFilter !== 'ALL' && p.ma_danh_muc !== Number(catFilter)) return false;
      if (sugarFreeFilter !== 'ALL' && Number(p.khong_duong ?? 0) !== Number(sugarFreeFilter)) return false;
      if (visibilityFilter !== 'ALL' && p.hien_thi !== Number(visibilityFilter)) return false;
      if (
        q &&
        !`${p.ma_san_pham} ${p.sku} ${p.ten_san_pham} ${p.thuong_hieu ?? ''} ${p.quy_cach ?? ''}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [db.san_pham, search, catFilter, sugarFreeFilter, visibilityFilter]);

  const visibleCount = db.san_pham.filter((p) => p.hien_thi === 1).length;
  const promoCount = db.san_pham.filter((p) => getProductBestDiscount(db, p.ma_san_pham) !== null).length;

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
          Quản lý sản phẩm ({filtered.length}/{db.san_pham.length})
        </h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/admin/quan-ly-danh-muc" className="btn btn-outline btn-sm">
            QUẢN LÝ DANH MỤC
          </Link>
          <Link to="/admin/quan-ly-san-pham/them" className="btn btn-primary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Plus size={15} /> THÊM SẢN PHẨM
          </Link>
        </div>
      </div>

      {/* 3 KPI Cards matching Figma (3-col Desktop, 2+1 Mobile) */}
      <div className="admin-kpi-3">
        <div className="kpi-card">
          <span>Tổng sản phẩm</span>
          <strong>{db.san_pham.length}</strong>
        </div>
        <div className="kpi-card">
          <span>Đang hiển thị</span>
          <strong>{visibleCount}</strong>
        </div>
        <div className="kpi-card">
          <span>Đang khuyến mãi</span>
          <strong>{promoCount}</strong>
        </div>
      </div>

      <div className="card" style={{ padding: 14, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <input
          className="form-input"
          style={{ flex: 1, minWidth: 220 }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo mã, tên sản phẩm hoặc quy cách..."
        />
        <select className="form-select" style={{ width: 'auto' }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
          <option value="ALL">Tất cả danh mục</option>
          {db.danh_muc.map((c) => (
            <option key={c.ma_danh_muc} value={c.ma_danh_muc}>
              {c.ten_danh_muc}
            </option>
          ))}
        </select>
        <select className="form-select" style={{ width: 'auto' }} value={sugarFreeFilter} onChange={(e) => setSugarFreeFilter(e.target.value)}>
          <option value="ALL">Đường: Tất cả</option>
          <option value="1">Không đường</option>
          <option value="0">Có đường</option>
        </select>
        <select className="form-select" style={{ width: 'auto' }} value={visibilityFilter} onChange={(e) => setVisibilityFilter(e.target.value)}>
          <option value="ALL">Hiển thị: Tất cả</option>
          <option value="1">Đang hiện</option>
          <option value="0">Đang ẩn</option>
        </select>
      </div>

      <div className="card table-wrap admin-desktop-table">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã SP</th>
              <th>Sản phẩm &amp; Quy cách</th>
              <th>Danh mục</th>
              <th style={{ textAlign: 'right' }}>Giá bán</th>
              <th style={{ textAlign: 'right' }}>Tồn kho</th>
              <th style={{ textAlign: 'center' }}>Khuyến mãi</th>
              <th style={{ textAlign: 'center' }}>Hiển thị</th>
              <th style={{ textAlign: 'center' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const cat = db.danh_muc.find((c) => c.ma_danh_muc === p.ma_danh_muc);
              const promo = getProductBestDiscount(db, p.ma_san_pham);
              const imgCount = getProductImages(db, p.ma_san_pham).length;
              return (
                <tr key={p.ma_san_pham}>
                  <td>
                    <strong>{p.sku}</strong>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>#{p.ma_san_pham}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <img
                        src={getPrimaryImage(db, p.ma_san_pham)}
                        alt={p.ten_san_pham}
                        style={{ width: 42, height: 42, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }}
                      />
                      <div>
                        <strong>{p.ten_san_pham}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {p.thuong_hieu ? `${p.thuong_hieu} • ` : ''}
                          {p.quy_cach || '—'} • {imgCount} ảnh
                          {p.khong_duong === 1 && ' • Không đường'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{cat?.ten_danh_muc ?? `#${p.ma_danh_muc}`}</td>
                  <td style={{ textAlign: 'right' }}><strong>{formatVND(p.gia_ban)}</strong></td>
                  <td style={{ textAlign: 'right' }}>{p.so_luong_ton}</td>
                  <td style={{ textAlign: 'center' }}>
                    {promo ? (
                      <span className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                        -{promo.phan_tram_giam}%
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      className="badge"
                      style={{
                        border: 'none',
                        cursor: 'pointer',
                        background: p.hien_thi === 1 ? '#dcfce7' : '#e5e7eb',
                        color: p.hien_thi === 1 ? '#166534' : '#374151',
                      }}
                      onClick={() => toggleProductVisibility(p.ma_san_pham)}
                    >
                      {p.hien_thi === 1 ? 'Hiện' : 'Ẩn'}
                    </button>
                  </td>
                  <td style={{ textAlign: 'center', whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <Link to={`/admin/quan-ly-san-pham/${p.ma_san_pham}`} className="btn btn-outline btn-sm">
                        Chi tiết
                      </Link>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: '#b91c1c' }}
                        onClick={() => {
                          const res = deleteProduct(p.ma_san_pham);
                          if (!res.ok && res.error) showToast(res.error);
                        }}
                      >
                        Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards for Admin Products */}
      <div className="admin-mobile-cards">
        {filtered.map((p) => {
          const cat = db.danh_muc.find((c) => c.ma_danh_muc === p.ma_danh_muc);
          const promo = getProductBestDiscount(db, p.ma_san_pham);
          return (
            <div key={p.ma_san_pham} className="card" style={{ padding: 14, display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <img
                  src={getPrimaryImage(db, p.ma_san_pham)}
                  alt={p.ten_san_pham}
                  style={{ width: 52, height: 52, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong style={{ display: 'block', fontSize: '0.9rem', lineHeight: 1.3 }}>
                    {p.ten_san_pham}
                  </strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    #{p.ma_san_pham} · {cat?.ten_danh_muc} {p.quy_cach ? `· ${p.quy_cach}` : ''}
                  </div>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 5 }}>
                    {p.khong_duong === 1 && (
                      <span className="badge" style={{ background: '#ccfbf1', color: '#0f766e' }}>Không đường</span>
                    )}
                    {promo && (
                      <span className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>-{promo.phan_tram_giam}%</span>
                    )}
                    <button
                      type="button"
                      className="badge"
                      style={{
                        border: 'none',
                        cursor: 'pointer',
                        background: p.hien_thi === 1 ? '#dcfce7' : '#e5e7eb',
                        color: p.hien_thi === 1 ? '#166534' : '#374151',
                      }}
                      onClick={() => toggleProductVisibility(p.ma_san_pham)}
                    >
                      {p.hien_thi === 1 ? 'Hiện' : 'Ẩn'}
                    </button>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid var(--border)', fontSize: '0.86rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Giá bán / Tồn kho</span>
                <span>
                  <strong style={{ color: 'var(--brand-primary)' }}>{formatVND(p.gia_ban)}</strong> · Tồn: <strong>{p.so_luong_ton}</strong>
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <Link to={`/admin/quan-ly-san-pham/${p.ma_san_pham}`} className="btn btn-outline btn-sm">
                  Chi tiết / Sửa
                </Link>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    const res = deleteProduct(p.ma_san_pham);
                    if (!res.ok && res.error) showToast(res.error);
                  }}
                >
                  Xóa
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AdminProductFormPage: React.FC = () => {
  const { productId } = useParams<{ productId?: string }>();
  const { db, saveProduct } = useStore();
  const navigate = useNavigate();

  const existing = productId
    ? db.san_pham.find((p) => p.ma_san_pham === Number(productId))
    : undefined;
  const existingImages = existing
    ? getProductImages(db, existing.ma_san_pham).map((a) => a.duong_dan_anh)
    : ['/images/products/dtnest-duong-phen-hop.webp'];
  const existingPromoIds = existing
    ? db.san_pham_khuyen_mai
      .filter((l) => l.ma_san_pham === existing.ma_san_pham)
      .map((l) => l.ma_khuyen_mai)
    : [];
  const existingExtraCatIds = existing
    ? db.san_pham_danh_muc
      .filter((l) => l.ma_san_pham === existing.ma_san_pham)
      .map((l) => l.ma_danh_muc)
    : [];

  const [sku, setSku] = useState(existing?.sku ?? '');
  const [maDanhMuc, setMaDanhMuc] = useState(
    existing?.ma_danh_muc ?? db.danh_muc[0]?.ma_danh_muc ?? 1
  );
  const [extraCatIds, setExtraCatIds] = useState<number[]>(existingExtraCatIds);
  const [tenSanPham, setTenSanPham] = useState(existing?.ten_san_pham ?? '');
  const [thuongHieu, setThuongHieu] = useState(existing?.thuong_hieu ?? 'DTNest');
  const [quyCach, setQuyCach] = useState(existing?.quy_cach ?? '');
  const [moTa, setMoTa] = useState(existing?.mo_ta ?? '');
  const [thanhPhan, setThanhPhan] = useState(existing?.thanh_phan ?? '');
  const [cachDung, setCachDung] = useState(existing?.cach_dung ?? '');
  const [giaBan, setGiaBan] = useState(existing?.gia_ban ?? 250000);
  const [soLuongTon, setSoLuongTon] = useState(existing?.so_luong_ton ?? 50);
  const [khongDuong, setKhongDuong] = useState<0 | 1>(existing?.khong_duong === 1 ? 1 : 0);
  const [hienThi, setHienThi] = useState<0 | 1>(existing ? existing.hien_thi : 1);
  const [imageUrls, setImageUrls] = useState<string[]>(existingImages);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [promoIds, setPromoIds] = useState<number[]>(existingPromoIds);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = saveProduct(
      {
        ma_san_pham: existing?.ma_san_pham,
        sku,
        ma_danh_muc: maDanhMuc,
        ten_san_pham: tenSanPham,
        thuong_hieu: thuongHieu,
        quy_cach: quyCach,
        mo_ta: moTa,
        thanh_phan: thanhPhan,
        cach_dung: cachDung,
        khong_duong: khongDuong,
        gia_ban: Number(giaBan),
        so_luong_ton: Number(soLuongTon),
        hien_thi: hienThi,
      },
      imageUrls,
      promoIds,
      extraCatIds
    );
    if (!res.ok) {
      setError(res.error ?? 'Không thể lưu sản phẩm');
      return;
    }
    navigate('/admin/quan-ly-san-pham');
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
          {existing ? `Chi tiết sản phẩm #${existing.ma_san_pham}` : 'Thêm sản phẩm mới'}
        </h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link to="/admin/quan-ly-san-pham" className="btn btn-outline btn-sm">
            ← Quay lại
          </Link>
          <button type="submit" className="btn btn-primary btn-sm">
            Lưu thay đổi
          </button>
        </div>
      </div>

      {error && (
        <div style={{ background: '#fee2e2', color: '#991b1b', padding: 12, borderRadius: 8 }}>{error}</div>
      )}

      <div className="admin-dash-grid" style={{ alignItems: 'start' }}>
        <div className="card" style={{ padding: 20, display: 'grid', gap: 12 }}>
          <h3 style={{ margin: 0 }}>Thông tin sản phẩm</h3>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Mã SKU *</label>
              <input
                className="form-input"
                required
                placeholder="VD: DT-YDP70HQ"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Thương hiệu</label>
              <input
                className="form-input"
                placeholder="VD: DTNest, KhaNest, Okinawa..."
                value={thuongHieu}
                onChange={(e) => setThuongHieu(e.target.value)}
              />
            </div>
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Danh mục chính *</label>
              <select
                className="form-select"
                value={maDanhMuc}
                onChange={(e) => setMaDanhMuc(Number(e.target.value))}
              >
                {db.danh_muc.map((c) => (
                  <option key={c.ma_danh_muc} value={c.ma_danh_muc}>
                    #{c.ma_danh_muc} — {c.ten_danh_muc}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Danh mục bổ sung</label>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 6 }}>
                {db.danh_muc
                  .filter((c) => c.ma_danh_muc !== maDanhMuc)
                  .map((c) => (
                    <label key={c.ma_danh_muc} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.86rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={extraCatIds.includes(c.ma_danh_muc)}
                        onChange={(e) =>
                          setExtraCatIds((prev) =>
                            e.target.checked
                              ? [...prev, c.ma_danh_muc]
                              : prev.filter((id) => id !== c.ma_danh_muc)
                          )
                        }
                      />
                      <span>{c.ten_danh_muc}</span>
                    </label>
                  ))}
              </div>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Tên sản phẩm *</label>
            <input className="form-input" required value={tenSanPham} onChange={(e) => setTenSanPham(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Quy cách</label>
            <input className="form-input" value={quyCach} onChange={(e) => setQuyCach(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Mô tả</label>
            <textarea className="form-input" rows={3} value={moTa} onChange={(e) => setMoTa(e.target.value)} />
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Thành phần</label>
              <textarea className="form-input" rows={3} value={thanhPhan} onChange={(e) => setThanhPhan(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Cách dùng</label>
              <textarea className="form-input" rows={3} value={cachDung} onChange={(e) => setCachDung(e.target.value)} />
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gap: 16 }}>
          <div className="card" style={{ padding: 20, display: 'grid', gap: 12 }}>
            <h3 style={{ margin: 0 }}>Giá bán, Tồn kho &amp; Thuộc tính</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Giá bán *</label>
                <input
                  type="number"
                  min={1}
                  required
                  className="form-input"
                  value={giaBan}
                  onChange={(e) => setGiaBan(Number(e.target.value))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Số lượng tồn</label>
                <input
                  type="number"
                  min={0}
                  required
                  className="form-input"
                  value={soLuongTon}
                  onChange={(e) => setSoLuongTon(Number(e.target.value))}
                />
              </div>
            </div>

            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={khongDuong === 1}
                onChange={(e) => setKhongDuong(e.target.checked ? 1 : 0)}
              />
              <span>Sản phẩm không đường</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={hienThi === 1}
                onChange={(e) => setHienThi(e.target.checked ? 1 : 0)}
              />
              <span>Hiển thị trên cửa hàng</span>
            </label>
          </div>

          <div className="card" style={{ padding: 20, display: 'grid', gap: 10 }}>
            <h3 style={{ margin: 0 }}>Thư viện ảnh sản phẩm</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 8 }}>
              {imageUrls.map((url, idx) => (
                <div key={`${url}-${idx}`} style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 6 }}>
                  <img
                    src={resolveAssetUrl(url)}
                    alt={`Ảnh ${idx + 1}`}
                    style={{ width: '100%', height: 74, objectFit: 'cover', borderRadius: 6 }}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ width: '100%', color: '#b91c1c', marginTop: 4 }}
                    onClick={() => setImageUrls((prev) => prev.filter((_, i) => i !== idx))}
                  >
                    <Trash2 size={13} /> Xóa
                  </button>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="form-input"
                placeholder="/images/products/..."
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  if (!newImageUrl.trim()) return;
                  setImageUrls((prev) => [...prev, newImageUrl.trim()]);
                  setNewImageUrl('');
                }}
              >
                + Thêm ảnh
              </button>
            </div>
          </div>

          <div className="card" style={{ padding: 20, display: 'grid', gap: 8 }}>
            <h3 style={{ margin: 0 }}>Khuyến mãi áp dụng</h3>
            {db.khuyen_mai.map((km) => {
              const checked = promoIds.includes(km.ma_khuyen_mai);
              return (
                <label
                  key={km.ma_khuyen_mai}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: '#f8fafc',
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setPromoIds((prev) =>
                          e.target.checked
                            ? [...prev, km.ma_khuyen_mai]
                            : prev.filter((id) => id !== km.ma_khuyen_mai)
                        )
                      }
                    />
                    <span>
                      <strong>{km.ten_khuyen_mai}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {formatDateOnly(km.ngay_bat_dau)} → {formatDateOnly(km.ngay_ket_thuc)}
                      </div>
                    </span>
                  </span>
                  <span className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                    -{km.phan_tram_giam}%
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </form>
  );
};

export const AdminCategoriesPage: React.FC = () => {
  const { db, saveCategory, deleteCategory, showToast } = useStore();
  const [ten, setTen] = useState('');
  const [moTa, setMoTa] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveCategory({
      ma_danh_muc: editingId ?? undefined,
      ten_danh_muc: ten,
      mo_ta: moTa,
    });
    if (!res.ok && res.error) {
      showToast(res.error);
      return;
    }
    setTen('');
    setMoTa('');
    setEditingId(null);
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Quản lý danh mục ({db.danh_muc.length})</h1>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 18, display: 'grid', gap: 10 }}>
        <h3 style={{ margin: 0 }}>{editingId ? `Sửa danh mục #${editingId}` : 'Thêm danh mục mới'}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
          <input
            className="form-input"
            required
            placeholder="Nhập tên danh mục"
            value={ten}
            onChange={(e) => setTen(e.target.value)}
          />
          <input
            className="form-input"
            placeholder="Nhập mô tả danh mục"
            value={moTa}
            onChange={(e) => setMoTa(e.target.value)}
          />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" className="btn btn-primary btn-sm">
            {editingId ? 'Cập nhật' : 'Thêm danh mục'}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setEditingId(null);
                setTen('');
                setMoTa('');
              }}
            >
              Hủy
            </button>
          )}
        </div>
      </form>

      <div className="card table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã DM</th>
              <th>Tên danh mục</th>
              <th>Mô tả</th>
              <th>Số SP</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {db.danh_muc.map((c) => {
              const count = db.san_pham.filter((p) => p.ma_danh_muc === c.ma_danh_muc).length;
              return (
                <tr key={c.ma_danh_muc}>
                  <td>#{c.ma_danh_muc}</td>
                  <td><strong>{c.ten_danh_muc}</strong></td>
                  <td style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>{c.mo_ta || '—'}</td>
                  <td>{count}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ marginRight: 6 }}
                      onClick={() => {
                        setEditingId(c.ma_danh_muc);
                        setTen(c.ten_danh_muc);
                        setMoTa(c.mo_ta ?? '');
                      }}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ color: '#b91c1c' }}
                      onClick={() => {
                        const res = deleteCategory(c.ma_danh_muc);
                        if (!res.ok && res.error) showToast(res.error);
                      }}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminPromotionsPage: React.FC = () => {
  const { db, savePromotion, deletePromotion, showToast } = useStore();
  const [ten, setTen] = useState('');
  const [phanTram, setPhanTram] = useState(10);
  const [batDau, setBatDau] = useState('2026-12-01');
  const [ketThuc, setKetThuc] = useState('2026-12-31');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = savePromotion({
      ten_khuyen_mai: ten,
      phan_tram_giam: Number(phanTram),
      ngay_bat_dau: batDau,
      ngay_ket_thuc: ketThuc,
    });
    if (!res.ok && res.error) {
      showToast(res.error);
      return;
    }
    setTen('');
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Quản lý khuyến mãi ({db.khuyen_mai.length})</h1>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 18, display: 'grid', gap: 10 }}>
        <h3 style={{ margin: 0 }}>Tạo chương trình khuyến mãi mới</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 10 }}>
          <input
            className="form-input"
            required
            placeholder="Nhập tên chương trình khuyến mãi"
            value={ten}
            onChange={(e) => setTen(e.target.value)}
          />
          <input
            type="number"
            min={1}
            max={99}
            required
            className="form-input"
            value={phanTram}
            onChange={(e) => setPhanTram(Number(e.target.value))}
            placeholder="% giảm (1-99)"
          />
          <input type="date" required className="form-input" value={batDau} onChange={(e) => setBatDau(e.target.value)} />
          <input type="date" required className="form-input" value={ketThuc} onChange={(e) => setKetThuc(e.target.value)} />
        </div>
        <div>
          <button type="submit" className="btn btn-primary btn-sm">
            + Thêm khuyến mãi
          </button>
        </div>
      </form>

      <div className="card table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã KM</th>
              <th>Tên khuyến mãi</th>
              <th>Giảm</th>
              <th>Thời gian</th>
              <th>Trạng thái</th>
              <th>Số SP áp dụng</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {db.khuyen_mai.map((km) => {
              const active = isPromotionActive(km);
              const spCount = db.san_pham_khuyen_mai.filter((l) => l.ma_khuyen_mai === km.ma_khuyen_mai).length;
              return (
                <tr key={km.ma_khuyen_mai}>
                  <td>#{km.ma_khuyen_mai}</td>
                  <td><strong>{km.ten_khuyen_mai}</strong></td>
                  <td>
                    <span className="badge" style={{ background: '#fee2e2', color: '#b91c1c' }}>
                      -{km.phan_tram_giam}%
                    </span>
                  </td>
                  <td>
                    {formatDateOnly(km.ngay_bat_dau)} → {formatDateOnly(km.ngay_ket_thuc)}
                  </td>
                  <td>
                    <span
                      className="badge"
                      style={{
                        background: active ? '#dcfce7' : '#e5e7eb',
                        color: active ? '#166534' : '#374151',
                      }}
                    >
                      {active ? 'Đang chạy' : 'Hết hạn / Chưa chạy'}
                    </span>
                  </td>
                  <td>{spCount} SP</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ color: '#b91c1c' }}
                      onClick={() => deletePromotion(km.ma_khuyen_mai)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminBannersPage: React.FC = () => {
  const { db, saveBanner, deleteBanner, toggleBannerVisibility, showToast } = useStore();
  const [tieuDe, setTieuDe] = useState('');
  const [duongDanAnh, setDuongDanAnh] = useState('/images/products/dtnest-duong-phen-hop.webp');
  const [duongDanLienKet, setDuongDanLienKet] = useState('/?khuyen_mai=1');
  const [thuTu, setThuTu] = useState(db.banner.length + 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = saveBanner({
      tieu_de: tieuDe,
      duong_dan_anh: duongDanAnh,
      duong_dan_lien_ket: duongDanLienKet,
      thu_tu: Number(thuTu),
      hien_thi: 1,
    });
    if (!res.ok && res.error) {
      showToast(res.error);
      return;
    }
    setTieuDe('');
    setThuTu(db.banner.length + 2);
  };

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Quản lý Banner ({db.banner.length})</h1>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 18, display: 'grid', gap: 10 }}>
        <h3 style={{ margin: 0 }}>Thêm banner mới</h3>
        <div className="form-grid-2">
          <input
            className="form-input"
            placeholder="Tiêu đề banner"
            value={tieuDe}
            onChange={(e) => setTieuDe(e.target.value)}
          />
          <input
            className="form-input"
            required
            placeholder="Đường dẫn ảnh (/images/products/...)"
            value={duongDanAnh}
            onChange={(e) => setDuongDanAnh(e.target.value)}
          />
        </div>
        <div className="form-grid-2">
          <input
            className="form-input"
            placeholder="Đường dẫn liên kết (VD: /?khuyen_mai=1)"
            value={duongDanLienKet}
            onChange={(e) => setDuongDanLienKet(e.target.value)}
          />
          <input
            type="number"
            min={0}
            className="form-input"
            placeholder="Thứ tự hiển thị"
            value={thuTu}
            onChange={(e) => setThuTu(Number(e.target.value))}
          />
        </div>
        <div>
          <button type="submit" className="btn btn-primary btn-sm">
            + Thêm banner
          </button>
        </div>
      </form>

      <div className="card table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ảnh</th>
              <th>Tiêu đề &amp; Liên kết</th>
              <th style={{ textAlign: 'center' }}>Thứ tự</th>
              <th style={{ textAlign: 'center' }}>Hiển thị</th>
              <th style={{ textAlign: 'center' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {db.banner
              .slice()
              .sort((a, b) => a.thu_tu - b.thu_tu)
              .map((b) => (
                <tr key={b.ma_banner}>
                  <td>
                    <img
                      src={resolveAssetUrl(b.duong_dan_anh)}
                      alt={b.tieu_de || `Banner #${b.ma_banner}`}
                      style={{ width: 72, height: 44, objectFit: 'cover', borderRadius: 6 }}
                    />
                  </td>
                  <td>
                    <strong>{b.tieu_de || `Banner #${b.ma_banner}`}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {b.duong_dan_lien_ket || '—'}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>{b.thu_tu}</td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      className="badge"
                      style={{
                        border: 'none',
                        cursor: 'pointer',
                        background: b.hien_thi === 1 ? '#dcfce7' : '#e5e7eb',
                        color: b.hien_thi === 1 ? '#166534' : '#374151',
                      }}
                      onClick={() => toggleBannerVisibility(b.ma_banner)}
                    >
                      {b.hien_thi === 1 ? 'Hiện' : 'Ẩn'}
                    </button>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ color: '#b91c1c' }}
                      onClick={() => deleteBanner(b.ma_banner)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
