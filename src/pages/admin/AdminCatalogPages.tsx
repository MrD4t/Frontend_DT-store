import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Category, Product } from '../../types';
import { formatVND, getMinPrice, getTotalStock, slugify } from '../../utils/format';

export const AdminProductsPage: React.FC = () => {
  const { products, categories, deleteProduct } = useStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');

  const filtered = products.filter((p) => {
    const matchCat = catFilter === 'ALL' || p.categorySlug === catFilter;
    const matchQ =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.brand.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 18,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <h1 className="serif" style={{ margin: 0 }}>
          Quản lý sản phẩm ({products.length})
        </h1>
        <Link to="/admin/quan-ly-san-pham/them" className="btn btn-primary">
          <Plus size={17} /> Thêm sản phẩm mới
        </Link>
      </div>

      <div
        className="card"
        style={{ padding: 14, marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}
      >
        <input
          className="form-input"
          style={{ maxWidth: 320 }}
          placeholder="Tìm theo tên hoặc thương hiệu..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="form-select"
          style={{ maxWidth: 240 }}
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
        >
          <option value="ALL">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="card table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Sản phẩm</th>
              <th>Danh mục</th>
              <th>Giá từ</th>
              <th>Quy cách</th>
              <th>Tổng tồn</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const cat = categories.find((c) => c.slug === p.categorySlug);
              return (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        style={{ width: 46, height: 38, objectFit: 'cover', borderRadius: 6 }}
                      />
                      <div>
                        <strong>{p.name}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {p.brand} • /{p.slug}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{cat?.name ?? p.categorySlug}</td>
                  <td>{formatVND(getMinPrice(p))}</td>
                  <td>{p.variants.length} SKU</td>
                  <td>{getTotalStock(p)}</td>
                  <td>
                    <span className={`badge ${p.active ? 'badge-green' : 'badge-gold'}`}>
                      {p.active ? 'Đang bán' : 'Đang ẩn'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link
                        to={`/admin/quan-ly-san-pham/${p.id}`}
                        className="btn btn-outline btn-sm"
                      >
                        <Edit3 size={14} /> Sửa
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => deleteProduct(p.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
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

export const AdminProductFormPage: React.FC = () => {
  const { productId } = useParams<{ productId?: string }>();
  const { products, categories, saveProduct } = useStore();
  const navigate = useNavigate();

  const existing = productId ? products.find((p) => p.id === productId) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [brand, setBrand] = useState<Product['brand']>(existing?.brand ?? 'DTNest');
  const [categorySlug, setCategorySlug] = useState(
    existing?.categorySlug ?? categories[0]?.slug ?? 'yen-chung-dtnest'
  );
  const [shortDescription, setShortDescription] = useState(existing?.shortDescription ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [sku, setSku] = useState(existing?.variants[0]?.sku ?? 'DT-NEW01');
  const [variantLabel, setVariantLabel] = useState(existing?.variants[0]?.label ?? 'Hũ lẻ 70ml');
  const [price, setPrice] = useState(existing?.variants[0]?.price ?? 50000);
  const [stock, setStock] = useState(existing?.variants[0]?.stock ?? 100);
  const [image, setImage] = useState(
    existing?.images[0] ?? '/images/products/dtnest-duong-phen-hop.jpg'
  );
  const [featured, setFeatured] = useState(existing?.featured ?? false);
  const [isNew, setIsNew] = useState(existing?.isNew ?? true);
  const [active, setActive] = useState(existing?.active ?? true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = existing?.id ?? `prod-${Date.now()}`;
    const slug = existing?.slug ?? slugify(name);
    const nextVariants = existing
      ? existing.variants.map((v, idx) =>
          idx === 0 ? { ...v, sku, label: variantLabel, price: Number(price), stock: Number(stock) } : v
        )
      : [
          {
            id: `var-${Date.now()}`,
            sku,
            label: variantLabel,
            packSpec: '60 Hũ/Thùng',
            price: Number(price),
            stock: Number(stock),
            image,
          },
        ];

    saveProduct({
      id,
      slug,
      name,
      brand,
      categorySlug,
      shortDescription,
      description,
      ingredients: existing?.ingredients ?? 'Tổ yến Khánh Hòa, Đường phèn, Nước tinh khiết.',
      usage: existing?.usage ?? 'Lắc nhẹ trước khi uống, ngon hơn khi dùng lạnh.',
      origin: existing?.origin ?? 'Nhà máy Yến sào Duy Trang, Khánh Hòa',
      images: existing ? [image, ...existing.images.slice(1)] : [image],
      variants: nextVariants,
      featured,
      isNew,
      rating: existing?.rating ?? 5.0,
      soldCount: existing?.soldCount ?? 0,
      active,
      createdAt: existing?.createdAt ?? new Date().toISOString().slice(0, 10),
    });

    navigate('/admin/quan-ly-san-pham');
  };

  return (
    <div style={{ maxWidth: 780 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
        <h1 className="serif" style={{ margin: 0 }}>
          {existing ? `Chỉnh sửa: ${existing.name}` : 'Thêm sản phẩm mới'}
        </h1>
        <Link to="/admin/quan-ly-san-pham" className="btn btn-ghost btn-sm">
          ← Quay lại
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="card" style={{ padding: 24 }}>
        <div className="form-group">
          <label className="form-label">Tên sản phẩm *</label>
          <input
            required
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Thương hiệu</label>
            <select
              className="form-select"
              value={brand}
              onChange={(e) => setBrand(e.target.value as Product['brand'])}
            >
              <option value="DTNest">DTNest</option>
              <option value="KhaNest">KhaNest</option>
              <option value="Okinawa">Okinawa</option>
              <option value="Khasea">Khasea</option>
              <option value="Baby Joy">Baby Joy</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Danh mục</label>
            <select
              className="form-select"
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Mã SKU chính</label>
            <input required className="form-input" value={sku} onChange={(e) => setSku(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Quy cách</label>
            <input
              required
              className="form-input"
              value={variantLabel}
              onChange={(e) => setVariantLabel(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Giá bán lẻ (VND)</label>
            <input
              type="number"
              required
              min={1000}
              className="form-input"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Tồn kho</label>
            <input
              type="number"
              required
              min={0}
              className="form-input"
              value={stock}
              onChange={(e) => setStock(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Đường dẫn hình ảnh</label>
          <input className="form-input" value={image} onChange={(e) => setImage(e.target.value)} />
        </div>

        <div className="form-group">
          <label className="form-label">Mô tả ngắn</label>
          <input
            className="form-input"
            value={shortDescription}
            onChange={(e) => setShortDescription(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Mô tả chi tiết</label>
          <textarea
            rows={4}
            className="form-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: 20, marginBottom: 20, flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            Sản phẩm nổi bật
          </label>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={isNew} onChange={(e) => setIsNew(e.target.checked)} />
            Sản phẩm mới
          </label>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            Hiển thị bán hàng
          </label>
        </div>

        <button type="submit" className="btn btn-primary">
          {existing ? 'Cập nhật sản phẩm' : 'Tạo sản phẩm'}
        </button>
      </form>
    </div>
  );
};

export const AdminCategoriesPage: React.FC = () => {
  const { categories, products, saveCategory, deleteCategory } = useStore();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const cat: Category = {
      id: `cat-${Date.now()}`,
      slug: slugify(name),
      name,
      description,
      image: '/images/products/dtnest-duong-phen-hop.jpg',
      featured: true,
      order: categories.length + 1,
    };
    saveCategory(cat);
    setName('');
    setDescription('');
  };

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <h1 className="serif" style={{ margin: 0 }}>
        Quản lý danh mục ({categories.length})
      </h1>

      <div className="card table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Tên danh mục</th>
              <th>Slug URL</th>
              <th>Số sản phẩm</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>
                  <strong>{c.name}</strong>
                </td>
                <td>
                  <code>/san-pham/{c.slug}</code>
                </td>
                <td>{products.filter((p) => p.categorySlug === c.slug).length}</td>
                <td>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => deleteCategory(c.id)}
                  >
                    <Trash2 size={14} /> Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form onSubmit={handleAdd} className="card" style={{ padding: 22, maxWidth: 620 }}>
        <h3 style={{ marginTop: 0 }}>Thêm danh mục mới</h3>
        <div className="form-group">
          <label className="form-label">Tên danh mục *</label>
          <input required className="form-input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Mô tả</label>
          <input
            className="form-input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Thêm danh mục
        </button>
      </form>
    </div>
  );
};

export const AdminInventoryPage: React.FC = () => {
  const { products, updateVariantStock } = useStore();

  return (
    <div>
      <h1 className="serif" style={{ margin: '0 0 18px' }}>
        Quản lý kho hàng theo SKU
      </h1>

      <div className="card table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Mã SKU</th>
              <th>Sản phẩm &amp; Quy cách</th>
              <th>Giá bán lẻ</th>
              <th>Tồn kho hiện tại</th>
              <th>Điều chỉnh nhanh</th>
            </tr>
          </thead>
          <tbody>
            {products.flatMap((p) =>
              p.variants.map((v) => (
                <tr key={v.id}>
                  <td>
                    <strong>{v.sku}</strong>
                  </td>
                  <td>
                    {p.name}
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {v.label} • {v.packSpec}
                    </div>
                  </td>
                  <td>{formatVND(v.price)}</td>
                  <td>
                    <span className={`badge ${v.stock < 30 ? 'badge-gold' : 'badge-green'}`}>
                      {v.stock}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => updateVariantStock(p.id, v.id, v.stock - 10)}
                      >
                        -10
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => updateVariantStock(p.id, v.id, v.stock + 20)}
                      >
                        +20 nhập kho
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
