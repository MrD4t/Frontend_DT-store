import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  Banner,
  CartItem,
  DanhMuc,
  DatabaseSchema,
  DonHang,
  KhachHang,
  KhuyenMai,
  QuanTriVien,
  SanPham,
  StoreSettings,
  TrangThaiDonHang,
} from '../types';
import {
  formatNowSql,
  getEffectivePrice,
  isValidDatabaseSchema,
  isValidPhone10,
  resolveAssetUrl,
} from '../utils/format';

const DB_STORAGE_KEY = 'dtfood_json_db_v7';
const SESSION_STORAGE_KEY = 'dtfood_session_v3';

const EMPTY_DB: DatabaseSchema = {
  danh_muc: [],
  san_pham: [],
  san_pham_danh_muc: [],
  anh_san_pham: [],
  banner: [],
  khuyen_mai: [],
  san_pham_khuyen_mai: [],
  khach_hang: [],
  danh_gia_san_pham: [],
  xac_thuc_otp: [],
  quan_tri_vien: [],
  don_hang: [],
  chi_tiet_don_hang: [],
};

const DEFAULT_SETTINGS: StoreSettings = {
  companyName: 'Siêu thị DT — DT FOOD Khánh Hòa',
  hotline: '0833 41 6868',
  salesPhone: '0833 41 6868',
  email: 'cskh@dtfood.vn',
  address: 'Nhà máy Yến sào Duy Trang, TP. Nha Trang, Khánh Hòa',
  freeShippingThreshold: 500000,
  defaultShippingFee: 30000,
};

interface SessionState {
  cart: CartItem[];
  currentCustomerId: number | null;
  currentAdminId: number | null;
}

function loadSession(): SessionState {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SessionState>;
      return {
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        currentCustomerId: typeof parsed.currentCustomerId === 'number' ? parsed.currentCustomerId : null,
        currentAdminId: typeof parsed.currentAdminId === 'number' ? parsed.currentAdminId : null,
      };
    }
  } catch {
    // ignore
  }
  return { cart: [], currentCustomerId: null, currentAdminId: null };
}

interface StoreContextValue {
  db: DatabaseSchema;
  loading: boolean;
  loadError: string | null;
  dataSource: 'json' | 'localStorage' | 'imported';
  settings: StoreSettings;
  toast: string | null;
  showToast: (msg: string) => void;

  // Sessions
  cart: CartItem[];
  cartCount: number;
  currentCustomer: KhachHang | null;
  currentAdmin: QuanTriVien | null;

  // Cart
  addToCart: (maSanPham: number, soLuong?: number) => void;
  updateCartQty: (maSanPham: number, soLuong: number) => void;
  removeFromCart: (maSanPham: number) => void;
  clearCart: () => void;

  // Customer OTP Auth (khach_hang + xac_thuc_otp)
  requestOtp: (soDienThoai: string) => { ok: boolean; otpDemo?: string; error?: string };
  verifyOtp: (soDienThoai: string, otpCode: string) => { ok: boolean; error?: string };
  logoutCustomer: () => void;
  updateCustomerProfile: (data: { ho_ten: string; email: string; dia_chi: string }) => void;

  // Admin Auth (quan_tri_vien)
  adminLogin: (tenDangNhap: string, matKhau: string) => { ok: boolean; error?: string };
  logoutAdmin: () => void;

  // Checkout (don_hang + chi_tiet_don_hang)
  placeOrder: (payload: {
    ten_nguoi_nhan: string;
    so_dien_thoai_nhan: string;
    dia_chi_giao: string;
    ghi_chu?: string;
  }) => { ok: boolean; order?: DonHang; error?: string };

  // Admin CRUD
  saveCategory: (cat: Omit<DanhMuc, 'ma_danh_muc'> & { ma_danh_muc?: number }) => { ok: boolean; error?: string };
  deleteCategory: (maDanhMuc: number) => { ok: boolean; error?: string };

  saveProduct: (
    sp: Omit<SanPham, 'ma_san_pham'> & { ma_san_pham?: number },
    imageUrls: string[],
    promotionIds: number[],
    extraCategoryIds?: number[]
  ) => { ok: boolean; maSanPham?: number; error?: string };
  deleteProduct: (maSanPham: number) => { ok: boolean; error?: string };
  updateProductStock: (maSanPham: number, soLuongTon: number) => void;
  toggleProductVisibility: (maSanPham: number) => void;

  submitReview: (maSanPham: number, soSao: number, binhLuan: string) => { ok: boolean; error?: string };

  saveBanner: (b: Omit<Banner, 'ma_banner'> & { ma_banner?: number }) => { ok: boolean; error?: string };
  deleteBanner: (maBanner: number) => void;
  toggleBannerVisibility: (maBanner: number) => void;

  savePromotion: (km: Omit<KhuyenMai, 'ma_khuyen_mai'> & { ma_khuyen_mai?: number }) => { ok: boolean; error?: string };
  deletePromotion: (maKhuyenMai: number) => void;
  toggleProductPromotion: (maSanPham: number, maKhuyenMai: number) => void;

  updateOrderStatus: (maDonHang: number, trangThai: TrangThaiDonHang) => void;

  addAdminAccount: (tenDangNhap: string, matKhau: string) => { ok: boolean; error?: string };
  toggleAdminActive: (maQuanTriVien: number) => void;

  // JSON Database I/O
  reloadFromJson: () => Promise<void>;
  importDatabaseJson: (rawJson: string) => { ok: boolean; error?: string };
  exportDatabaseJson: () => string;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<DatabaseSchema>(EMPTY_DB);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<'json' | 'localStorage' | 'imported'>('json');
  const [session, setSession] = useState<SessionState>(loadSession);
  const [demoOtpMap, setDemoOtpMap] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  const fetchJsonDatabase = useCallback(async (forceReset = false) => {
    setLoading(true);
    setLoadError(null);
    try {
      if (!forceReset) {
        const cached = localStorage.getItem(DB_STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (isValidDatabaseSchema(parsed)) {
            setDb(parsed);
            setDataSource('localStorage');
            setLoading(false);
            return;
          }
        }
      }
      const dbUrl = resolveAssetUrl('database.json');
      const res = await fetch(dbUrl, { cache: 'no-store' });
      if (!res.ok) throw new Error(`Không thể đọc ${dbUrl} (HTTP ${res.status})`);
      const json = await res.json();
      if (!isValidDatabaseSchema(json)) {
        throw new Error('File /database.json thiếu 1 trong 10 bảng nghiệp vụ bắt buộc.');
      }
      setDb(json);
      setDataSource('json');
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(json));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Lỗi đọc database.json');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchJsonDatabase(false);
  }, [fetchJsonDatabase]);

  const persistDb = useCallback((updater: (prev: DatabaseSchema) => DatabaseSchema) => {
    setDb((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
      // ignore
    }
  }, [session]);

  const currentCustomer = useMemo(
    () => db.khach_hang.find((k) => k.ma_khach_hang === session.currentCustomerId) ?? null,
    [db.khach_hang, session.currentCustomerId]
  );

  const currentAdmin = useMemo(
    () =>
      db.quan_tri_vien.find(
        (q) => q.ma_quan_tri_vien === session.currentAdminId && q.dang_hoat_dong === 1
      ) ?? null,
    [db.quan_tri_vien, session.currentAdminId]
  );

  const cartCount = useMemo(
    () =>
      session.cart.filter(
        (item) =>
          item.so_luong > 0 && db.san_pham.some((p) => p.ma_san_pham === item.ma_san_pham)
      ).length,
    [session.cart, db.san_pham]
  );

  // Cart actions
  const addToCart = useCallback(
    (maSanPham: number, soLuong = 1) => {
      const sp = db.san_pham.find((p) => p.ma_san_pham === maSanPham);
      if (!sp || sp.hien_thi !== 1 || sp.so_luong_ton <= 0) {
        showToast('Sản phẩm hiện hết hàng hoặc đang ẩn.');
        return;
      }
      setSession((prev) => {
        const existing = prev.cart.find((i) => i.ma_san_pham === maSanPham);
        const nextQty = Math.min(sp.so_luong_ton, (existing?.so_luong ?? 0) + soLuong);
        const cart = existing
          ? prev.cart.map((i) => (i.ma_san_pham === maSanPham ? { ...i, so_luong: nextQty } : i))
          : [...prev.cart, { ma_san_pham: maSanPham, so_luong: nextQty }];
        return { ...prev, cart };
      });
      showToast(`Đã thêm "${sp.ten_san_pham}" vào giỏ hàng`);
    },
    [db.san_pham, showToast]
  );

  const updateCartQty = useCallback(
    (maSanPham: number, soLuong: number) => {
      if (soLuong <= 0) {
        setSession((prev) => ({
          ...prev,
          cart: prev.cart.filter((i) => i.ma_san_pham !== maSanPham),
        }));
        return;
      }
      const sp = db.san_pham.find((p) => p.ma_san_pham === maSanPham);
      const maxStock = sp ? Math.max(1, sp.so_luong_ton) : soLuong;
      setSession((prev) => ({
        ...prev,
        cart: prev.cart.map((i) =>
          i.ma_san_pham === maSanPham ? { ...i, so_luong: Math.min(soLuong, maxStock) } : i
        ),
      }));
    },
    [db.san_pham]
  );

  const removeFromCart = useCallback((maSanPham: number) => {
    setSession((prev) => ({
      ...prev,
      cart: prev.cart.filter((i) => i.ma_san_pham !== maSanPham),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setSession((prev) => ({ ...prev, cart: [] }));
  }, []);

  // Customer OTP Auth
  const requestOtp = useCallback(
    (soDienThoai: string) => {
      const phone = soDienThoai.trim();
      if (!isValidPhone10(phone)) {
        return { ok: false, error: 'Số điện thoại phải gồm đúng 10 chữ số.' };
      }
      const otpCode = String(Math.floor(100000 + Math.random() * 900000));
      const nowSec = Math.floor(Date.now() / 1000);
      const record = {
        so_dien_thoai: phone,
        ma_yeu_cau: `otp_req_${nowSec}_${phone.slice(-4)}`,
        ma_otp_hmac: `hmac_sha256_demo_${otpCode}`,
        tao_luc: nowSec,
        het_han_luc: nowSec + 300,
        so_lan_thu: 0,
        da_dung_luc: null,
      };
      persistDb((prev) => ({
        ...prev,
        xac_thuc_otp: [
          ...prev.xac_thuc_otp.filter((r) => r.so_dien_thoai !== phone),
          record,
        ],
      }));
      setDemoOtpMap((prev) => ({ ...prev, [phone]: otpCode }));
      showToast(`Mã OTP demo gửi tới ${phone}: ${otpCode}`);
      return { ok: true, otpDemo: otpCode };
    },
    [persistDb, showToast]
  );

  const verifyOtp = useCallback(
    (soDienThoai: string, otpCode: string) => {
      const phone = soDienThoai.trim();
      const code = otpCode.trim();
      if (!isValidPhone10(phone)) {
        return { ok: false, error: 'Số điện thoại không hợp lệ (10 chữ số).' };
      }
      const otpRow = db.xac_thuc_otp.find((r) => r.so_dien_thoai === phone);
      if (!otpRow) {
        return { ok: false, error: 'Chưa có yêu cầu OTP cho số điện thoại này. Vui lòng bấm Gửi mã OTP.' };
      }
      const nowSec = Math.floor(Date.now() / 1000);
      if (otpRow.da_dung_luc !== null) {
        return { ok: false, error: 'Mã OTP này đã được sử dụng. Vui lòng yêu cầu mã mới.' };
      }
      if (nowSec >= otpRow.het_han_luc) {
        return { ok: false, error: 'Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.' };
      }
      const expected = demoOtpMap[phone] || otpRow.ma_otp_hmac.replace('hmac_sha256_demo_', '');
      if (code !== expected && code !== '123456') {
        persistDb((prev) => ({
          ...prev,
          xac_thuc_otp: prev.xac_thuc_otp.map((r) =>
            r.so_dien_thoai === phone ? { ...r, so_lan_thu: r.so_lan_thu + 1 } : r
          ),
        }));
        return { ok: false, error: 'Mã OTP không chính xác. (Demo: nhập mã vừa gửi hoặc 123456)' };
      }

      const verifiedAt = formatNowSql();
      const existingCustomer = db.khach_hang.find((k) => k.so_dien_thoai === phone);
      const nextId = existingCustomer
        ? existingCustomer.ma_khach_hang
        : db.khach_hang.reduce((m, k) => Math.max(m, k.ma_khach_hang), 0) + 1;

      persistDb((prev) => ({
        ...prev,
        xac_thuc_otp: prev.xac_thuc_otp.map((r) =>
          r.so_dien_thoai === phone
            ? { ...r, so_lan_thu: r.so_lan_thu + 1, da_dung_luc: nowSec }
            : r
        ),
        khach_hang: existingCustomer
          ? prev.khach_hang.map((k) =>
            k.ma_khach_hang === existingCustomer.ma_khach_hang
              ? { ...k, xac_minh_so_dien_thoai_luc: verifiedAt }
              : k
          )
          : [
            ...prev.khach_hang,
            {
              ma_khach_hang: nextId,
              ho_ten: `Khách hàng ${phone.slice(-4)}`,
              so_dien_thoai: phone,
              xac_minh_so_dien_thoai_luc: verifiedAt,
              email: null,
              dia_chi: null,
            },
          ],
      }));

      setSession((prev) => ({ ...prev, currentCustomerId: nextId }));
      showToast('Xác thực OTP thành công!');
      return { ok: true };
    },
    [db.khach_hang, db.xac_thuc_otp, demoOtpMap, persistDb, showToast]
  );

  const logoutCustomer = useCallback(() => {
    setSession((prev) => ({ ...prev, currentCustomerId: null }));
    showToast('Đã đăng xuất tài khoản khách hàng');
  }, [showToast]);

  const updateCustomerProfile = useCallback(
    (data: { ho_ten: string; email: string; dia_chi: string }) => {
      if (!session.currentCustomerId) return;
      persistDb((prev) => ({
        ...prev,
        khach_hang: prev.khach_hang.map((k) =>
          k.ma_khach_hang === session.currentCustomerId
            ? {
              ...k,
              ho_ten: data.ho_ten.trim() || null,
              email: data.email.trim() || null,
              dia_chi: data.dia_chi.trim() || null,
            }
            : k
        ),
      }));
      showToast('Đã cập nhật hồ sơ khách hàng');
    },
    [persistDb, session.currentCustomerId, showToast]
  );

  // Admin Auth (quan_tri_vien)
  const adminLogin = useCallback(
    (tenDangNhap: string, matKhau: string) => {
      const username = tenDangNhap.trim();
      const admin = db.quan_tri_vien.find((q) => q.ten_dang_nhap === username);
      if (!admin) {
        return { ok: false, error: 'Tên đăng nhập quản trị không tồn tại.' };
      }
      if (admin.dang_hoat_dong !== 1) {
        return { ok: false, error: 'Tài khoản quản trị này đang bị tạm khóa.' };
      }
      const expectedDemo = admin.mat_khau_bam.startsWith('$2y$10$demo_')
        ? admin.mat_khau_bam.replace('$2y$10$demo_', '')
        : admin.mat_khau_bam;
      if (matKhau !== expectedDemo && matKhau !== admin.mat_khau_bam) {
        return { ok: false, error: 'Mật khẩu quản trị không chính xác.' };
      }
      setSession((prev) => ({ ...prev, currentAdminId: admin.ma_quan_tri_vien }));
      showToast(`Xin chào quản trị viên ${admin.ten_dang_nhap}`);
      return { ok: true };
    },
    [db.quan_tri_vien, showToast]
  );

  const logoutAdmin = useCallback(() => {
    setSession((prev) => ({ ...prev, currentAdminId: null }));
    showToast('Đã đăng xuất quản trị viên');
  }, [showToast]);

  // Checkout
  const placeOrder = useCallback(
    (payload: {
      ten_nguoi_nhan: string;
      so_dien_thoai_nhan: string;
      dia_chi_giao: string;
      ghi_chu?: string;
    }) => {
      if (session.cart.length === 0) {
        return { ok: false, error: 'Giỏ hàng đang trống.' };
      }
      const phone = payload.so_dien_thoai_nhan.trim();
      if (!isValidPhone10(phone)) {
        return { ok: false, error: 'Số điện thoại nhận hàng phải gồm đúng 10 chữ số.' };
      }
      if (!payload.ten_nguoi_nhan.trim() || !payload.dia_chi_giao.trim()) {
        return { ok: false, error: 'Vui lòng nhập đầy đủ họ tên và địa chỉ giao hàng.' };
      }

      const nextOrderId = db.don_hang.reduce((m, d) => Math.max(m, d.ma_don_hang), 0) + 1;
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const maTraCuu = `DT${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${String(nextOrderId).padStart(2, '0')}`;

      let subtotal = 0;
      const details = session.cart
        .map((item) => {
          const sp = db.san_pham.find((p) => p.ma_san_pham === item.ma_san_pham);
          if (!sp) return null;
          const { finalPrice } = getEffectivePrice(db, sp);
          subtotal += finalPrice * item.so_luong;
          return {
            ma_don_hang: nextOrderId,
            ma_san_pham: sp.ma_san_pham,
            ten_san_pham_luc_dat: sp.ten_san_pham,
            so_luong: item.so_luong,
            don_gia_luc_dat: finalPrice,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      const shippingFee =
        subtotal >= DEFAULT_SETTINGS.freeShippingThreshold ? 0 : DEFAULT_SETTINGS.defaultShippingFee;

      const newOrder: DonHang = {
        ma_don_hang: nextOrderId,
        ma_tra_cuu: maTraCuu,
        ma_khach_hang: session.currentCustomerId,
        ten_nguoi_nhan: payload.ten_nguoi_nhan.trim(),
        so_dien_thoai_nhan: phone,
        dia_chi_giao: payload.dia_chi_giao.trim(),
        ghi_chu: payload.ghi_chu?.trim() || null,
        phi_giao_hang: shippingFee,
        trang_thai: 'cho_xac_nhan',
        thu_cod_luc: null,
        ngay_dat: formatNowSql(),
      };

      persistDb((prev) => ({
        ...prev,
        don_hang: [newOrder, ...prev.don_hang],
        chi_tiet_don_hang: [...prev.chi_tiet_don_hang, ...details],
        san_pham: prev.san_pham.map((sp) => {
          const ordered = details.find((d) => d.ma_san_pham === sp.ma_san_pham);
          if (!ordered) return sp;
          return { ...sp, so_luong_ton: Math.max(0, sp.so_luong_ton - ordered.so_luong) };
        }),
      }));

      setSession((prev) => ({ ...prev, cart: [] }));
      showToast(`Đặt hàng thành công! Mã tra cứu: ${maTraCuu}`);
      return { ok: true, order: newOrder };
    },
    [db, persistDb, session.cart, session.currentCustomerId, showToast]
  );

  // Admin Category CRUD
  const saveCategory = useCallback(
    (cat: Omit<DanhMuc, 'ma_danh_muc'> & { ma_danh_muc?: number }) => {
      const name = cat.ten_danh_muc.trim();
      if (!name) return { ok: false, error: 'Tên danh mục không được để trống.' };
      const duplicate = db.danh_muc.find(
        (d) =>
          d.ten_danh_muc.toLowerCase() === name.toLowerCase() &&
          d.ma_danh_muc !== cat.ma_danh_muc
      );
      if (duplicate) return { ok: false, error: 'Tên danh mục đã tồn tại.' };

      persistDb((prev) => {
        if (cat.ma_danh_muc) {
          return {
            ...prev,
            danh_muc: prev.danh_muc.map((d) =>
              d.ma_danh_muc === cat.ma_danh_muc
                ? { ...d, ten_danh_muc: name, mo_ta: cat.mo_ta?.trim() || null }
                : d
            ),
          };
        }
        const nextId = prev.danh_muc.reduce((m, d) => Math.max(m, d.ma_danh_muc), 0) + 1;
        return {
          ...prev,
          danh_muc: [...prev.danh_muc, { ma_danh_muc: nextId, ten_danh_muc: name, mo_ta: cat.mo_ta?.trim() || null }],
        };
      });
      showToast('Đã lưu danh mục');
      return { ok: true };
    },
    [db.danh_muc, persistDb, showToast]
  );

  const deleteCategory = useCallback(
    (maDanhMuc: number) => {
      const hasProducts =
        db.san_pham.some((p) => p.ma_danh_muc === maDanhMuc) ||
        db.san_pham_danh_muc.some((l) => l.ma_danh_muc === maDanhMuc);
      if (hasProducts) {
        return { ok: false, error: 'Không thể xóa danh mục đang có sản phẩm.' };
      }
      persistDb((prev) => ({
        ...prev,
        danh_muc: prev.danh_muc.filter((d) => d.ma_danh_muc !== maDanhMuc),
      }));
      showToast('Đã xóa danh mục');
      return { ok: true };
    },
    [db.san_pham, db.san_pham_danh_muc, persistDb, showToast]
  );

  // Admin Product + Images + Promotions + Extra Categories CRUD
  const saveProduct = useCallback(
    (
      sp: Omit<SanPham, 'ma_san_pham'> & { ma_san_pham?: number },
      imageUrls: string[],
      promotionIds: number[],
      extraCategoryIds: number[] = []
    ) => {
      const cleanSku = sp.sku.trim().toUpperCase();
      if (!cleanSku) return { ok: false, error: 'Mã SKU không được để trống.' };
      if (!sp.ten_san_pham.trim()) return { ok: false, error: 'Tên sản phẩm không được để trống.' };
      if (sp.gia_ban <= 0) return { ok: false, error: 'Giá bán phải lớn hơn 0.' };

      const targetId =
        sp.ma_san_pham ?? db.san_pham.reduce((m, p) => Math.max(m, p.ma_san_pham), 0) + 1;

      const duplicateSku = db.san_pham.find(
        (p) => p.sku.toLowerCase() === cleanSku.toLowerCase() && p.ma_san_pham !== targetId
      );
      if (duplicateSku) return { ok: false, error: `Mã SKU "${cleanSku}" đã tồn tại.` };

      const cleanUrls = imageUrls.map((u) => u.trim()).filter(Boolean);

      persistDb((prev) => {
        const productRecord: SanPham = {
          ma_san_pham: targetId,
          sku: cleanSku,
          ma_danh_muc: sp.ma_danh_muc,
          ten_san_pham: sp.ten_san_pham.trim(),
          thuong_hieu: sp.thuong_hieu?.trim() || null,
          mo_ta: sp.mo_ta?.trim() || null,
          quy_cach: sp.quy_cach?.trim() || null,
          thanh_phan: sp.thanh_phan?.trim() || null,
          cach_dung: sp.cach_dung?.trim() || null,
          khong_duong: sp.khong_duong === 1 ? 1 : 0,
          gia_ban: Math.round(sp.gia_ban),
          so_luong_ton: Math.max(0, Math.round(sp.so_luong_ton)),
          hien_thi: sp.hien_thi === 1 ? 1 : 0,
        };

        const exists = prev.san_pham.some((p) => p.ma_san_pham === targetId);
        const nextProducts = exists
          ? prev.san_pham.map((p) => (p.ma_san_pham === targetId ? productRecord : p))
          : [...prev.san_pham, productRecord];

        const otherImages = prev.anh_san_pham.filter((a) => a.ma_san_pham !== targetId);
        let nextImgId = prev.anh_san_pham.reduce((m, a) => Math.max(m, a.ma_anh), 0) + 1;
        const newImages = cleanUrls.map((url) => ({
          ma_anh: nextImgId++,
          ma_san_pham: targetId,
          duong_dan_anh: url,
        }));

        const otherLinks = prev.san_pham_khuyen_mai.filter((l) => l.ma_san_pham !== targetId);
        const uniqueKm = Array.from(new Set(promotionIds));
        const newLinks = uniqueKm.map((kmId) => ({
          ma_san_pham: targetId,
          ma_khuyen_mai: kmId,
        }));

        const otherExtraCats = prev.san_pham_danh_muc.filter((l) => l.ma_san_pham !== targetId);
        const uniqueExtraCats = Array.from(new Set(extraCategoryIds)).filter(
          (catId) => catId !== sp.ma_danh_muc
        );
        const newExtraCats = uniqueExtraCats.map((catId) => ({
          ma_san_pham: targetId,
          ma_danh_muc: catId,
        }));

        return {
          ...prev,
          san_pham: nextProducts,
          san_pham_danh_muc: [...otherExtraCats, ...newExtraCats],
          anh_san_pham: [...otherImages, ...newImages],
          san_pham_khuyen_mai: [...otherLinks, ...newLinks],
        };
      });

      showToast('Đã lưu thông tin sản phẩm');
      return { ok: true, maSanPham: targetId };
    },
    [db.san_pham, persistDb, showToast]
  );

  const deleteProduct = useCallback(
    (maSanPham: number) => {
      const inOrder = db.chi_tiet_don_hang.some((ct) => ct.ma_san_pham === maSanPham);
      if (inOrder) {
        return {
          ok: false,
          error: 'Sản phẩm đã có trong đơn hàng nên không thể xóa. Hãy chuyển sang trạng thái Ẩn.',
        };
      }
      persistDb((prev) => ({
        ...prev,
        san_pham: prev.san_pham.filter((p) => p.ma_san_pham !== maSanPham),
        san_pham_danh_muc: prev.san_pham_danh_muc.filter((l) => l.ma_san_pham !== maSanPham),
        anh_san_pham: prev.anh_san_pham.filter((a) => a.ma_san_pham !== maSanPham),
        san_pham_khuyen_mai: prev.san_pham_khuyen_mai.filter((l) => l.ma_san_pham !== maSanPham),
        danh_gia_san_pham: prev.danh_gia_san_pham.filter((r) => r.ma_san_pham !== maSanPham),
      }));
      showToast('Đã xóa sản phẩm');
      return { ok: true };
    },
    [db.chi_tiet_don_hang, persistDb, showToast]
  );

  const submitReview = useCallback(
    (maSanPham: number, soSao: number, binhLuan: string) => {
      if (!session.currentCustomerId) {
        return { ok: false, error: 'Vui lòng đăng nhập bằng SĐT/OTP để gửi đánh giá.' };
      }
      const comment = binhLuan.trim();
      if (!comment) return { ok: false, error: 'Vui lòng nhập nội dung đánh giá.' };
      const stars = Math.min(5, Math.max(1, Math.round(soSao)));
      const customerId = session.currentCustomerId;

      persistDb((prev) => {
        const existing = prev.danh_gia_san_pham.find(
          (r) => r.ma_san_pham === maSanPham && r.ma_khach_hang === customerId
        );
        if (existing) {
          return {
            ...prev,
            danh_gia_san_pham: prev.danh_gia_san_pham.map((r) =>
              r.ma_danh_gia === existing.ma_danh_gia
                ? { ...r, so_sao: stars, binh_luan: comment, ngay_tao: formatNowSql() }
                : r
            ),
          };
        }
        const nextId = prev.danh_gia_san_pham.reduce((m, r) => Math.max(m, r.ma_danh_gia), 0) + 1;
        return {
          ...prev,
          danh_gia_san_pham: [
            {
              ma_danh_gia: nextId,
              ma_san_pham: maSanPham,
              ma_khach_hang: customerId,
              so_sao: stars,
              binh_luan: comment,
              ngay_tao: formatNowSql(),
            },
            ...prev.danh_gia_san_pham,
          ],
        };
      });
      showToast('Cảm ơn bạn đã gửi đánh giá sản phẩm!');
      return { ok: true };
    },
    [persistDb, session.currentCustomerId, showToast]
  );

  const saveBanner = useCallback(
    (b: Omit<Banner, 'ma_banner'> & { ma_banner?: number }) => {
      const img = b.duong_dan_anh.trim();
      if (!img) return { ok: false, error: 'Đường dẫn ảnh banner không được để trống.' };
      persistDb((prev) => {
        if (b.ma_banner) {
          return {
            ...prev,
            banner: prev.banner.map((item) =>
              item.ma_banner === b.ma_banner
                ? {
                    ...item,
                    tieu_de: b.tieu_de?.trim() || null,
                    duong_dan_anh: img,
                    duong_dan_lien_ket: b.duong_dan_lien_ket?.trim() || null,
                    thu_tu: Math.max(0, Math.round(b.thu_tu)),
                    hien_thi: b.hien_thi === 1 ? 1 : 0,
                  }
                : item
            ),
          };
        }
        const nextId = prev.banner.reduce((m, item) => Math.max(m, item.ma_banner), 0) + 1;
        return {
          ...prev,
          banner: [
            ...prev.banner,
            {
              ma_banner: nextId,
              tieu_de: b.tieu_de?.trim() || null,
              duong_dan_anh: img,
              duong_dan_lien_ket: b.duong_dan_lien_ket?.trim() || null,
              thu_tu: Math.max(0, Math.round(b.thu_tu)),
              hien_thi: b.hien_thi === 1 ? 1 : 0,
            },
          ],
        };
      });
      showToast('Đã lưu banner');
      return { ok: true };
    },
    [persistDb, showToast]
  );

  const deleteBanner = useCallback(
    (maBanner: number) => {
      persistDb((prev) => ({
        ...prev,
        banner: prev.banner.filter((b) => b.ma_banner !== maBanner),
      }));
      showToast('Đã xóa banner');
    },
    [persistDb, showToast]
  );

  const toggleBannerVisibility = useCallback(
    (maBanner: number) => {
      persistDb((prev) => ({
        ...prev,
        banner: prev.banner.map((b) =>
          b.ma_banner === maBanner ? { ...b, hien_thi: b.hien_thi === 1 ? 0 : 1 } : b
        ),
      }));
      showToast('Đã đổi trạng thái hiển thị banner');
    },
    [persistDb, showToast]
  );

  const updateProductStock = useCallback(
    (maSanPham: number, soLuongTon: number) => {
      persistDb((prev) => ({
        ...prev,
        san_pham: prev.san_pham.map((p) =>
          p.ma_san_pham === maSanPham ? { ...p, so_luong_ton: Math.max(0, Math.round(soLuongTon)) } : p
        ),
      }));
      showToast('Đã cập nhật tồn kho');
    },
    [persistDb, showToast]
  );

  const toggleProductVisibility = useCallback(
    (maSanPham: number) => {
      persistDb((prev) => ({
        ...prev,
        san_pham: prev.san_pham.map((p) =>
          p.ma_san_pham === maSanPham ? { ...p, hien_thi: p.hien_thi === 1 ? 0 : 1 } : p
        ),
      }));
      showToast('Đã đổi trạng thái hiển thị sản phẩm');
    },
    [persistDb, showToast]
  );

  // Promotions CRUD
  const savePromotion = useCallback(
    (km: Omit<KhuyenMai, 'ma_khuyen_mai'> & { ma_khuyen_mai?: number }) => {
      if (!km.ten_khuyen_mai.trim()) return { ok: false, error: 'Tên khuyến mãi không được để trống.' };
      if (km.phan_tram_giam < 1 || km.phan_tram_giam > 99) {
        return { ok: false, error: 'Phần trăm giảm phải từ 1% đến 99%.' };
      }
      if (km.ngay_bat_dau > km.ngay_ket_thuc) {
        return { ok: false, error: 'Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc.' };
      }

      persistDb((prev) => {
        if (km.ma_khuyen_mai) {
          return {
            ...prev,
            khuyen_mai: prev.khuyen_mai.map((item) =>
              item.ma_khuyen_mai === km.ma_khuyen_mai
                ? {
                  ...item,
                  ten_khuyen_mai: km.ten_khuyen_mai.trim(),
                  phan_tram_giam: Math.round(km.phan_tram_giam),
                  ngay_bat_dau: km.ngay_bat_dau,
                  ngay_ket_thuc: km.ngay_ket_thuc,
                }
                : item
            ),
          };
        }
        const nextId = prev.khuyen_mai.reduce((m, item) => Math.max(m, item.ma_khuyen_mai), 0) + 1;
        return {
          ...prev,
          khuyen_mai: [
            ...prev.khuyen_mai,
            {
              ma_khuyen_mai: nextId,
              ten_khuyen_mai: km.ten_khuyen_mai.trim(),
              phan_tram_giam: Math.round(km.phan_tram_giam),
              ngay_bat_dau: km.ngay_bat_dau,
              ngay_ket_thuc: km.ngay_ket_thuc,
            },
          ],
        };
      });
      showToast('Đã lưu chương trình khuyến mãi');
      return { ok: true };
    },
    [persistDb, showToast]
  );

  const deletePromotion = useCallback(
    (maKhuyenMai: number) => {
      persistDb((prev) => ({
        ...prev,
        khuyen_mai: prev.khuyen_mai.filter((k) => k.ma_khuyen_mai !== maKhuyenMai),
        san_pham_khuyen_mai: prev.san_pham_khuyen_mai.filter((l) => l.ma_khuyen_mai !== maKhuyenMai),
      }));
      showToast('Đã xóa khuyến mãi');
    },
    [persistDb, showToast]
  );

  const toggleProductPromotion = useCallback(
    (maSanPham: number, maKhuyenMai: number) => {
      persistDb((prev) => {
        const exists = prev.san_pham_khuyen_mai.some(
          (l) => l.ma_san_pham === maSanPham && l.ma_khuyen_mai === maKhuyenMai
        );
        return {
          ...prev,
          san_pham_khuyen_mai: exists
            ? prev.san_pham_khuyen_mai.filter(
              (l) => !(l.ma_san_pham === maSanPham && l.ma_khuyen_mai === maKhuyenMai)
            )
            : [...prev.san_pham_khuyen_mai, { ma_san_pham: maSanPham, ma_khuyen_mai: maKhuyenMai }],
        };
      });
    },
    [persistDb]
  );

  // Order status update (enforces hoan_tat -> thu_cod_luc NOT NULL, and restores stock on da_huy)
  const updateOrderStatus = useCallback(
    (maDonHang: number, trangThai: TrangThaiDonHang) => {
      persistDb((prev) => {
        const target = prev.don_hang.find((d) => d.ma_don_hang === maDonHang);
        const shouldRestoreStock =
          target && target.trang_thai !== 'da_huy' && trangThai === 'da_huy';
        const orderItems = shouldRestoreStock
          ? prev.chi_tiet_don_hang.filter((ct) => ct.ma_don_hang === maDonHang)
          : [];

        return {
          ...prev,
          don_hang: prev.don_hang.map((d) =>
            d.ma_don_hang === maDonHang
              ? {
                ...d,
                trang_thai: trangThai,
                thu_cod_luc:
                  trangThai === 'hoan_tat' ? d.thu_cod_luc || formatNowSql() : d.thu_cod_luc,
              }
              : d
          ),
          san_pham: shouldRestoreStock
            ? prev.san_pham.map((sp) => {
                const it = orderItems.find((x) => x.ma_san_pham === sp.ma_san_pham);
                return it ? { ...sp, so_luong_ton: sp.so_luong_ton + it.so_luong } : sp;
              })
            : prev.san_pham,
        };
      });
      showToast(`Đã cập nhật trạng thái đơn hàng #${maDonHang}`);
    },
    [persistDb, showToast]
  );

  // Admin accounts
  const addAdminAccount = useCallback(
    (tenDangNhap: string, matKhau: string) => {
      const username = tenDangNhap.trim();
      if (!username || !matKhau.trim()) {
        return { ok: false, error: 'Vui lòng nhập tên đăng nhập và mật khẩu.' };
      }
      if (db.quan_tri_vien.some((q) => q.ten_dang_nhap === username)) {
        return { ok: false, error: 'Tên đăng nhập đã tồn tại.' };
      }
      persistDb((prev) => {
        const nextId = prev.quan_tri_vien.reduce((m, q) => Math.max(m, q.ma_quan_tri_vien), 0) + 1;
        return {
          ...prev,
          quan_tri_vien: [
            ...prev.quan_tri_vien,
            {
              ma_quan_tri_vien: nextId,
              ten_dang_nhap: username,
              mat_khau_bam: `$2y$10$demo_${matKhau.trim()}`,
              dang_hoat_dong: 1,
              ngay_tao: formatNowSql(),
            },
          ],
        };
      });
      showToast(`Đã thêm quản trị viên "${username}"`);
      return { ok: true };
    },
    [db.quan_tri_vien, persistDb, showToast]
  );

  const toggleAdminActive = useCallback(
    (maQuanTriVien: number) => {
      persistDb((prev) => ({
        ...prev,
        quan_tri_vien: prev.quan_tri_vien.map((q) =>
          q.ma_quan_tri_vien === maQuanTriVien
            ? { ...q, dang_hoat_dong: q.dang_hoat_dong === 1 ? 0 : 1 }
            : q
        ),
      }));
      showToast('Đã cập nhật trạng thái tài khoản quản trị');
    },
    [persistDb, showToast]
  );

  // JSON Database I/O
  const reloadFromJson = useCallback(async () => {
    localStorage.removeItem(DB_STORAGE_KEY);
    await fetchJsonDatabase(true);
    showToast('Đã tải lại toàn bộ dữ liệu từ /database.json');
  }, [fetchJsonDatabase, showToast]);

  const importDatabaseJson = useCallback(
    (rawJson: string) => {
      try {
        const parsed = JSON.parse(rawJson);
        if (!isValidDatabaseSchema(parsed)) {
          return {
            ok: false,
            error:
              'JSON không đúng cấu trúc 10 bảng (danh_muc, san_pham, anh_san_pham, khuyen_mai, san_pham_khuyen_mai, khach_hang, xac_thuc_otp, quan_tri_vien, don_hang, chi_tiet_don_hang).',
          };
        }
        setDb(parsed);
        setDataSource('imported');
        localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(parsed));
        showToast('Đã nạp JSON database mới — giao diện đã được sinh lại!');
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? `JSON lỗi cú pháp: ${err.message}` : 'JSON không hợp lệ',
        };
      }
    },
    [showToast]
  );

  const exportDatabaseJson = useCallback(() => JSON.stringify(db, null, 2), [db]);

  const value: StoreContextValue = {
    db,
    loading,
    loadError,
    dataSource,
    settings: DEFAULT_SETTINGS,
    toast,
    showToast,
    cart: session.cart,
    cartCount,
    currentCustomer,
    currentAdmin,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    requestOtp,
    verifyOtp,
    logoutCustomer,
    updateCustomerProfile,
    adminLogin,
    logoutAdmin,
    placeOrder,
    saveCategory,
    deleteCategory,
    saveProduct,
    deleteProduct,
    updateProductStock,
    toggleProductVisibility,
    submitReview,
    saveBanner,
    deleteBanner,
    toggleBannerVisibility,
    savePromotion,
    deletePromotion,
    toggleProductPromotion,
    updateOrderStatus,
    addAdminAccount,
    toggleAdminActive,
    reloadFromJson,
    importDatabaseJson,
    exportDatabaseJson,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
