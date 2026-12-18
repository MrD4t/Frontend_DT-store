import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AnhQuyCach,
  Banner,
  CartItem,
  DanhMuc,
  DatabaseSchema,
  DonHang,
  KhachHang,
  KhuyenMai,
  QuanTriVien,
  QuyCach,
  SanPham,
  StockImportItem,
  StockImportReceipt,
  StoreSettings,
  TrangThaiDonHang,
} from '../types';
import {
  formatNowSql,
  getEffectiveVariantPrice,
  isValidDatabaseSchema,
  isValidPhone10,
  normalizeDatabaseImagePaths,
  normalizeSqlDateTime,
  parsePromotionDateTime,
  resolveAssetUrl,
  slugifyVietnamese,
} from '../utils/format';

const DB_STORAGE_KEY = 'dtfood_json_db_v11';
const SESSION_STORAGE_KEY = 'dtfood_session_v4';
const STOCK_IMPORTS_STORAGE_KEY = 'dtfood_stock_imports_v1';

function loadStockReceipts(): StockImportReceipt[] {
  try {
    const raw = localStorage.getItem(STOCK_IMPORTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as StockImportReceipt[];
    }
  } catch {
    // ignore
  }
  return [];
}

const EMPTY_DB: DatabaseSchema = {
  danh_muc: [],
  san_pham: [],
  quy_cach: [],
  san_pham_danh_muc: [],
  anh_quy_cach: [],
  banner: [],
  khuyen_mai: [],
  quy_cach_khuyen_mai: [],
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

export interface VariantInput {
  ma_quy_cach?: number;
  sku: string;
  ten_quy_cach: string;
  thu_tu: number;
  gia_ban: number;
  so_luong_ton: number;
  hien_thi: 0 | 1;
  imageUrls: string[];
  promoIds?: number[];
}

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
        cart: Array.isArray(parsed.cart)
          ? parsed.cart.filter(
              (c): c is CartItem =>
                Boolean(c) &&
                typeof c.ma_quy_cach === 'number' &&
                typeof c.so_luong === 'number' &&
                c.so_luong > 0
            )
          : [],
        currentCustomerId:
          typeof parsed.currentCustomerId === 'number' ? parsed.currentCustomerId : null,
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

  // Cart (by ma_quy_cach)
  addToCart: (maQuyCach: number, soLuong?: number) => void;
  updateCartQty: (maQuyCach: number, soLuong: number) => void;
  removeFromCart: (maQuyCach: number) => void;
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
  saveCategory: (cat: Omit<DanhMuc, 'ma_danh_muc'> & { ma_danh_muc?: number }) => {
    ok: boolean;
    error?: string;
  };
  deleteCategory: (maDanhMuc: number) => { ok: boolean; error?: string };

  saveProduct: (
    sp: Omit<SanPham, 'ma_san_pham'> & { ma_san_pham?: number },
    variants: VariantInput[],
    promotionIds: number[],
    extraCategoryIds?: number[]
  ) => { ok: boolean; maSanPham?: number; error?: string };
  deleteProduct: (maSanPham: number) => { ok: boolean; error?: string };
  updateVariantStock: (maQuyCach: number, soLuongTon: number) => void;
  stockReceipts: StockImportReceipt[];
  importVariantStock: (payload: {
    ma_phieu?: string;
    nha_cung_cap: string;
    ghi_chu?: string;
    items: { ma_quy_cach: number; so_luong_nhap: number; don_gia_nhap: number }[];
  }) => { ok: boolean; receipt?: StockImportReceipt; error?: string };
  toggleProductVisibility: (maSanPham: number) => void;

  submitReview: (maSanPham: number, soSao: number, binhLuan: string) => { ok: boolean; error?: string };
  deleteReview: (maDanhGia: number) => { ok: boolean; error?: string };

  saveBanner: (b: Omit<Banner, 'ma_banner'> & { ma_banner?: number }) => {
    ok: boolean;
    error?: string;
  };
  deleteBanner: (maBanner: number) => void;
  toggleBannerVisibility: (maBanner: number) => void;

  savePromotion: (
    km: Omit<KhuyenMai, 'ma_khuyen_mai'> & { ma_khuyen_mai?: number; variantIds?: number[] }
  ) => {
    ok: boolean;
    error?: string;
  };
  deletePromotion: (maKhuyenMai: number) => void;
  toggleVariantPromotion: (maQuyCach: number, maKhuyenMai: number) => void;

  updateOrderStatus: (
    maDonHang: number,
    trangThai: TrangThaiDonHang,
    lyDoGiaoThatBai?: string
  ) => void;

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
  const [stockReceipts, setStockReceipts] = useState<StockImportReceipt[]>(loadStockReceipts);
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
            const normalized = normalizeDatabaseImagePaths(parsed);
            setDb(normalized);
            if (normalized !== parsed) {
              localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(normalized));
            }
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
        throw new Error('File /database.json thiếu 1 trong 14 bảng nghiệp vụ bắt buộc.');
      }
      const normalized = normalizeDatabaseImagePaths(json);
      setDb(normalized);
      setDataSource('json');
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(normalized));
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
          item.so_luong > 0 && db.quy_cach.some((q) => q.ma_quy_cach === item.ma_quy_cach)
      ).length,
    [session.cart, db.quy_cach]
  );

  // Cart actions (by ma_quy_cach)
  const addToCart = useCallback(
    (maQuyCach: number, soLuong = 1) => {
      const qc = db.quy_cach.find((q) => q.ma_quy_cach === maQuyCach);
      const sp = qc ? db.san_pham.find((p) => p.ma_san_pham === qc.ma_san_pham) : undefined;
      if (!qc || !sp || sp.hien_thi !== 1 || qc.hien_thi !== 1 || qc.so_luong_ton <= 0) {
        showToast('Quy cách sản phẩm hiện hết hàng hoặc đang ẩn.');
        return;
      }
      setSession((prev) => {
        const existing = prev.cart.find((i) => i.ma_quy_cach === maQuyCach);
        const nextQty = Math.min(qc.so_luong_ton, (existing?.so_luong ?? 0) + soLuong);
        const cart = existing
          ? prev.cart.map((i) => (i.ma_quy_cach === maQuyCach ? { ...i, so_luong: nextQty } : i))
          : [...prev.cart, { ma_quy_cach: maQuyCach, so_luong: nextQty }];
        return { ...prev, cart };
      });
      showToast(`Đã thêm "${sp.ten_san_pham} (${qc.ten_quy_cach})" vào giỏ hàng`);
    },
    [db.quy_cach, db.san_pham, showToast]
  );

  const updateCartQty = useCallback(
    (maQuyCach: number, soLuong: number) => {
      if (soLuong <= 0) {
        setSession((prev) => ({
          ...prev,
          cart: prev.cart.filter((i) => i.ma_quy_cach !== maQuyCach),
        }));
        return;
      }
      const qc = db.quy_cach.find((q) => q.ma_quy_cach === maQuyCach);
      const maxStock = qc ? Math.max(1, qc.so_luong_ton) : soLuong;
      setSession((prev) => ({
        ...prev,
        cart: prev.cart.map((i) =>
          i.ma_quy_cach === maQuyCach ? { ...i, so_luong: Math.min(soLuong, maxStock) } : i
        ),
      }));
    },
    [db.quy_cach]
  );

  const removeFromCart = useCallback((maQuyCach: number) => {
    setSession((prev) => ({
      ...prev,
      cart: prev.cart.filter((i) => i.ma_quy_cach !== maQuyCach),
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
          const qc = db.quy_cach.find((q) => q.ma_quy_cach === item.ma_quy_cach);
          const sp = qc ? db.san_pham.find((p) => p.ma_san_pham === qc.ma_san_pham) : undefined;
          if (!qc || !sp) return null;
          const { finalPrice } = getEffectiveVariantPrice(db, qc.ma_quy_cach, qc.gia_ban);
          subtotal += finalPrice * item.so_luong;
          return {
            ma_don_hang: nextOrderId,
            ma_quy_cach: qc.ma_quy_cach,
            ten_san_pham_luc_dat: sp.ten_san_pham,
            ten_quy_cach_luc_dat: qc.ten_quy_cach,
            so_luong: item.so_luong,
            don_gia_luc_dat: finalPrice,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (details.length === 0) {
        return { ok: false, error: 'Không có quy cách sản phẩm hợp lệ trong giỏ hàng.' };
      }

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
        giao_that_bai_luc: null,
        ly_do_giao_that_bai: null,
        hoan_kho_luc: null,
        ngay_dat: formatNowSql(),
      };

      persistDb((prev) => ({
        ...prev,
        don_hang: [newOrder, ...prev.don_hang],
        chi_tiet_don_hang: [...prev.chi_tiet_don_hang, ...details],
        quy_cach: prev.quy_cach.map((qc) => {
          const ordered = details.find((d) => d.ma_quy_cach === qc.ma_quy_cach);
          if (!ordered) return qc;
          return { ...qc, so_luong_ton: Math.max(0, qc.so_luong_ton - ordered.so_luong) };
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
          danh_muc: [
            ...prev.danh_muc,
            { ma_danh_muc: nextId, ten_danh_muc: name, mo_ta: cat.mo_ta?.trim() || null },
          ],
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

  // Admin Product + Variants (quy_cach + anh_quy_cach) + Promotions + Extra Categories CRUD
  const saveProduct = useCallback(
    (
      sp: Omit<SanPham, 'ma_san_pham'> & { ma_san_pham?: number },
      variants: VariantInput[],
      promotionIds: number[],
      extraCategoryIds: number[] = []
    ) => {
      const cleanName = sp.ten_san_pham.trim();
      if (!cleanName) return { ok: false, error: 'Tên sản phẩm không được để trống.' };

      const cleanSlug = (sp.slug?.trim() || slugifyVietnamese(cleanName)).toLowerCase();
      if (!cleanSlug) return { ok: false, error: 'Slug sản phẩm không hợp lệ.' };

      if (variants.length === 0) {
        return { ok: false, error: 'Sản phẩm phải có ít nhất 1 phân loại quy cách.' };
      }

      const targetId =
        sp.ma_san_pham ?? db.san_pham.reduce((m, p) => Math.max(m, p.ma_san_pham), 0) + 1;

      const duplicateSlug = db.san_pham.find(
        (p) => p.slug.toLowerCase() === cleanSlug && p.ma_san_pham !== targetId
      );
      if (duplicateSlug) return { ok: false, error: `Slug "${cleanSlug}" đã tồn tại.` };

      const seenSkus = new Set<string>();
      const seenVariantNames = new Set<string>();
      const keptVariantIds = new Set<number>();

      for (let i = 0; i < variants.length; i += 1) {
        const v = variants[i];
        const cleanSku = v.sku.trim().toUpperCase();
        const cleanVariantName = v.ten_quy_cach.trim();
        if (!cleanSku) return { ok: false, error: `Quy cách #${i + 1}: Mã SKU không được để trống.` };
        if (!cleanVariantName) {
          return { ok: false, error: `Quy cách #${i + 1}: Tên quy cách không được để trống.` };
        }
        if (v.gia_ban <= 0) {
          return { ok: false, error: `Quy cách "${cleanVariantName}": Giá bán phải lớn hơn 0.` };
        }
        if (seenSkus.has(cleanSku.toLowerCase())) {
          return { ok: false, error: `Mã SKU "${cleanSku}" bị trùng lặp trong cùng sản phẩm.` };
        }
        seenSkus.add(cleanSku.toLowerCase());

        if (seenVariantNames.has(cleanVariantName.toLowerCase())) {
          return { ok: false, error: `Tên quy cách "${cleanVariantName}" bị trùng lặp.` };
        }
        seenVariantNames.add(cleanVariantName.toLowerCase());

        const conflictSku = db.quy_cach.find(
          (q) =>
            q.sku.toLowerCase() === cleanSku.toLowerCase() &&
            q.ma_quy_cach !== v.ma_quy_cach
        );
        if (conflictSku) {
          return { ok: false, error: `Mã SKU "${cleanSku}" đã tồn tại ở quy cách khác.` };
        }
        if (v.ma_quy_cach) keptVariantIds.add(v.ma_quy_cach);
      }

      // Prevent deleting a variant that already exists in chi_tiet_don_hang
      const removedOrderedVariant = db.quy_cach.find(
        (q) =>
          q.ma_san_pham === targetId &&
          !keptVariantIds.has(q.ma_quy_cach) &&
          db.chi_tiet_don_hang.some((ct) => ct.ma_quy_cach === q.ma_quy_cach)
      );
      if (removedOrderedVariant) {
        return {
          ok: false,
          error: `Quy cách "${removedOrderedVariant.ten_quy_cach}" (${removedOrderedVariant.sku}) đã phát sinh trong đơn hàng nên không thể xóa. Hãy tắt hiển thị thay vì xóa.`,
        };
      }

      persistDb((prev) => {
        const productRecord: SanPham = {
          ma_san_pham: targetId,
          ma_danh_muc: sp.ma_danh_muc,
          ten_san_pham: cleanName,
          slug: cleanSlug,
          thuong_hieu: sp.thuong_hieu?.trim() || null,
          mo_ta: sp.mo_ta?.trim() || null,
          thanh_phan: sp.thanh_phan?.trim() || null,
          cach_dung: sp.cach_dung?.trim() || null,
          khong_duong: sp.khong_duong === 1 ? 1 : 0,
          hien_thi: sp.hien_thi === 1 ? 1 : 0,
        };

        const exists = prev.san_pham.some((p) => p.ma_san_pham === targetId);
        const nextProducts = exists
          ? prev.san_pham.map((p) => (p.ma_san_pham === targetId ? productRecord : p))
          : [...prev.san_pham, productRecord];

        let nextVariantId = prev.quy_cach.reduce((m, q) => Math.max(m, q.ma_quy_cach), 0) + 1;
        let nextImgId = prev.anh_quy_cach.reduce((m, a) => Math.max(m, a.ma_anh), 0) + 1;

        const oldProductVariantIds = new Set(
          prev.quy_cach.filter((q) => q.ma_san_pham === targetId).map((q) => q.ma_quy_cach)
        );
        const otherVariants = prev.quy_cach.filter((q) => q.ma_san_pham !== targetId);
        const otherImages = prev.anh_quy_cach.filter((a) => !oldProductVariantIds.has(a.ma_quy_cach));

        const newVariants: QuyCach[] = [];
        const newImages: AnhQuyCach[] = [];

        for (let i = 0; i < variants.length; i += 1) {
          const v = variants[i];
          const qcId = v.ma_quy_cach ?? nextVariantId++;
          newVariants.push({
            ma_quy_cach: qcId,
            ma_san_pham: targetId,
            sku: v.sku.trim().toUpperCase(),
            ten_quy_cach: v.ten_quy_cach.trim(),
            thu_tu: Math.max(0, Math.round(v.thu_tu ?? i + 1)),
            gia_ban: Math.round(v.gia_ban),
            so_luong_ton: Math.max(0, Math.round(v.so_luong_ton)),
            hien_thi: v.hien_thi === 1 ? 1 : 0,
          });

          const cleanUrls = v.imageUrls.map((u) => u.trim()).filter(Boolean);
          cleanUrls.forEach((url, imgIdx) => {
            newImages.push({
              ma_anh: nextImgId++,
              ma_quy_cach: qcId,
              duong_dan_anh: url,
              thu_tu: imgIdx + 1,
            });
          });
        }

        const otherLinks = prev.quy_cach_khuyen_mai.filter(
          (l) => !oldProductVariantIds.has(l.ma_quy_cach)
        );
        const newLinks: { ma_quy_cach: number; ma_khuyen_mai: number }[] = [];
        for (let i = 0; i < newVariants.length; i += 1) {
          const qc = newVariants[i];
          const vInput = variants[i];
          const kmList = vInput.promoIds !== undefined ? vInput.promoIds : promotionIds;
          for (const kmId of Array.from(new Set(kmList))) {
            newLinks.push({ ma_quy_cach: qc.ma_quy_cach, ma_khuyen_mai: kmId });
          }
        }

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
          quy_cach: [...otherVariants, ...newVariants],
          anh_quy_cach: [...otherImages, ...newImages],
          san_pham_danh_muc: [...otherExtraCats, ...newExtraCats],
          quy_cach_khuyen_mai: [...otherLinks, ...newLinks],
        };
      });

      showToast('Đã lưu thông tin sản phẩm và các quy cách');
      return { ok: true, maSanPham: targetId };
    },
    [db.chi_tiet_don_hang, db.quy_cach, db.san_pham, persistDb, showToast]
  );

  const deleteProduct = useCallback(
    (maSanPham: number) => {
      const variantIds = new Set(
        db.quy_cach.filter((q) => q.ma_san_pham === maSanPham).map((q) => q.ma_quy_cach)
      );
      const inOrder = db.chi_tiet_don_hang.some((ct) => variantIds.has(ct.ma_quy_cach));
      if (inOrder) {
        return {
          ok: false,
          error: 'Sản phẩm đã có trong đơn hàng nên không thể xóa. Hãy chuyển sang trạng thái Ẩn.',
        };
      }
      persistDb((prev) => ({
        ...prev,
        san_pham: prev.san_pham.filter((p) => p.ma_san_pham !== maSanPham),
        quy_cach: prev.quy_cach.filter((q) => q.ma_san_pham !== maSanPham),
        anh_quy_cach: prev.anh_quy_cach.filter((a) => !variantIds.has(a.ma_quy_cach)),
        san_pham_danh_muc: prev.san_pham_danh_muc.filter((l) => l.ma_san_pham !== maSanPham),
        quy_cach_khuyen_mai: prev.quy_cach_khuyen_mai.filter((l) => !variantIds.has(l.ma_quy_cach)),
        danh_gia_san_pham: prev.danh_gia_san_pham.filter((r) => r.ma_san_pham !== maSanPham),
      }));
      showToast('Đã xóa sản phẩm');
      return { ok: true };
    },
    [db.chi_tiet_don_hang, db.quy_cach, persistDb, showToast]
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

      const isUpdate = db.danh_gia_san_pham.some(
        (r) => r.ma_san_pham === maSanPham && r.ma_khach_hang === customerId
      );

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
      showToast(
        isUpdate ? 'Đã cập nhật đánh giá của bạn!' : 'Cảm ơn bạn đã gửi đánh giá sản phẩm!'
      );
      return { ok: true };
    },
    [db.danh_gia_san_pham, persistDb, session.currentCustomerId, showToast]
  );

  const deleteReview = useCallback(
    (maDanhGia: number) => {
      if (!session.currentCustomerId) {
        return { ok: false, error: 'Vui lòng đăng nhập để xóa đánh giá.' };
      }
      const target = db.danh_gia_san_pham.find((r) => r.ma_danh_gia === maDanhGia);
      if (!target) {
        return { ok: false, error: 'Không tìm thấy đánh giá cần xóa.' };
      }
      if (target.ma_khach_hang !== session.currentCustomerId) {
        return { ok: false, error: 'Bạn chỉ có thể xóa đánh giá của chính mình.' };
      }
      persistDb((prev) => ({
        ...prev,
        danh_gia_san_pham: prev.danh_gia_san_pham.filter((r) => r.ma_danh_gia !== maDanhGia),
      }));
      showToast('Đã xóa đánh giá của bạn');
      return { ok: true };
    },
    [db.danh_gia_san_pham, persistDb, session.currentCustomerId, showToast]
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

  const updateVariantStock = useCallback(
    (maQuyCach: number, soLuongTon: number) => {
      persistDb((prev) => ({
        ...prev,
        quy_cach: prev.quy_cach.map((q) =>
          q.ma_quy_cach === maQuyCach
            ? { ...q, so_luong_ton: Math.max(0, Math.round(soLuongTon)) }
            : q
        ),
      }));
      showToast('Đã cập nhật tồn kho quy cách');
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
    (km: Omit<KhuyenMai, 'ma_khuyen_mai'> & { ma_khuyen_mai?: number; variantIds?: number[] }) => {
      if (!km.ten_khuyen_mai.trim()) return { ok: false, error: 'Tên khuyến mãi không được để trống.' };
      if (km.phan_tram_giam < 1 || km.phan_tram_giam > 99) {
        return { ok: false, error: 'Phần trăm giảm phải từ 1% đến 99%.' };
      }
      const normalizedStart = normalizeSqlDateTime(km.ngay_bat_dau, false);
      const normalizedEnd = normalizeSqlDateTime(km.ngay_ket_thuc, true);
      const startMs = parsePromotionDateTime(normalizedStart, false);
      const endMs = parsePromotionDateTime(normalizedEnd, true);
      if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
        return { ok: false, error: 'Thời điểm bắt đầu hoặc kết thúc không hợp lệ.' };
      }
      if (startMs > endMs) {
        return { ok: false, error: 'Thời điểm bắt đầu phải nhỏ hơn hoặc bằng thời điểm kết thúc.' };
      }

      persistDb((prev) => {
        const promoId =
          km.ma_khuyen_mai ??
          prev.khuyen_mai.reduce((m, item) => Math.max(m, item.ma_khuyen_mai), 0) + 1;

        const nextPromos = km.ma_khuyen_mai
          ? prev.khuyen_mai.map((item) =>
              item.ma_khuyen_mai === km.ma_khuyen_mai
                ? {
                    ...item,
                    ten_khuyen_mai: km.ten_khuyen_mai.trim(),
                    phan_tram_giam: Math.round(km.phan_tram_giam),
                    ngay_bat_dau: normalizedStart,
                    ngay_ket_thuc: normalizedEnd,
                  }
                : item
            )
          : [
              ...prev.khuyen_mai,
              {
                ma_khuyen_mai: promoId,
                ten_khuyen_mai: km.ten_khuyen_mai.trim(),
                phan_tram_giam: Math.round(km.phan_tram_giam),
                ngay_bat_dau: normalizedStart,
                ngay_ket_thuc: normalizedEnd,
              },
            ];

        const nextLinks =
          km.variantIds !== undefined
            ? [
                ...prev.quy_cach_khuyen_mai.filter((l) => l.ma_khuyen_mai !== promoId),
                ...Array.from(new Set(km.variantIds)).map((ma_quy_cach) => ({
                  ma_quy_cach,
                  ma_khuyen_mai: promoId,
                })),
              ]
            : prev.quy_cach_khuyen_mai;

        return {
          ...prev,
          khuyen_mai: nextPromos,
          quy_cach_khuyen_mai: nextLinks,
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
        quy_cach_khuyen_mai: prev.quy_cach_khuyen_mai.filter((l) => l.ma_khuyen_mai !== maKhuyenMai),
      }));
      showToast('Đã xóa khuyến mãi');
    },
    [persistDb, showToast]
  );

  const toggleVariantPromotion = useCallback(
    (maQuyCach: number, maKhuyenMai: number) => {
      persistDb((prev) => {
        const exists = prev.quy_cach_khuyen_mai.some(
          (l) => l.ma_quy_cach === maQuyCach && l.ma_khuyen_mai === maKhuyenMai
        );
        return {
          ...prev,
          quy_cach_khuyen_mai: exists
            ? prev.quy_cach_khuyen_mai.filter(
                (l) => !(l.ma_quy_cach === maQuyCach && l.ma_khuyen_mai === maKhuyenMai)
              )
            : [...prev.quy_cach_khuyen_mai, { ma_quy_cach: maQuyCach, ma_khuyen_mai: maKhuyenMai }],
        };
      });
    },
    [persistDb]
  );

  // Order status update (enforces SQL constraints for hoan_tat, giao_that_bai, da_huy & stock restore)
  const updateOrderStatus = useCallback(
    (maDonHang: number, trangThai: TrangThaiDonHang, lyDoGiaoThatBai?: string) => {
      if (trangThai === 'cho_xac_nhan') {
        showToast('Không thể chuyển đơn hàng về trạng thái Chờ xác nhận.');
        return;
      }
      const existing = db.don_hang.find((d) => d.ma_don_hang === maDonHang);
      if (trangThai === 'da_huy' && existing && existing.trang_thai !== 'cho_xac_nhan') {
        showToast('Không thể hủy đơn hàng sau khi đã xác nhận.');
        return;
      }
      const nowSql = formatNowSql();
      persistDb((prev) => {
        const target = prev.don_hang.find((d) => d.ma_don_hang === maDonHang);
        const isRestockStatus = trangThai === 'da_huy' || trangThai === 'giao_that_bai';
        const alreadyRestocked = Boolean(target?.hoan_kho_luc);
        const shouldRestoreStock = Boolean(target && isRestockStatus && !alreadyRestocked);
        const shouldDeductBack = Boolean(target && !isRestockStatus && alreadyRestocked);
        const orderItems =
          shouldRestoreStock || shouldDeductBack
            ? prev.chi_tiet_don_hang.filter((ct) => ct.ma_don_hang === maDonHang)
            : [];

        return {
          ...prev,
          don_hang: prev.don_hang.map((d) => {
            if (d.ma_don_hang !== maDonHang) return d;
            return {
              ...d,
              trang_thai: trangThai,
              thu_cod_luc: trangThai === 'hoan_tat' ? d.thu_cod_luc || nowSql : d.thu_cod_luc,
              giao_that_bai_luc:
                trangThai === 'giao_that_bai' ? d.giao_that_bai_luc || nowSql : d.giao_that_bai_luc,
              ly_do_giao_that_bai:
                trangThai === 'giao_that_bai'
                  ? lyDoGiaoThatBai?.trim() || d.ly_do_giao_that_bai || 'Khách không nhận hàng'
                  : d.ly_do_giao_that_bai,
              hoan_kho_luc: isRestockStatus ? d.hoan_kho_luc || nowSql : null,
            };
          }),
          quy_cach: shouldRestoreStock
            ? prev.quy_cach.map((qc) => {
                const it = orderItems.find((x) => x.ma_quy_cach === qc.ma_quy_cach);
                return it ? { ...qc, so_luong_ton: qc.so_luong_ton + it.so_luong } : qc;
              })
            : shouldDeductBack
            ? prev.quy_cach.map((qc) => {
                const it = orderItems.find((x) => x.ma_quy_cach === qc.ma_quy_cach);
                return it
                  ? { ...qc, so_luong_ton: Math.max(0, qc.so_luong_ton - it.so_luong) }
                  : qc;
              })
            : prev.quy_cach,
        };
      });
      showToast(`Đã cập nhật trạng thái đơn hàng #${maDonHang}`);
    },
    [db.don_hang, persistDb, showToast]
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
              'JSON không đúng cấu trúc 14 bảng (danh_muc, san_pham, quy_cach, san_pham_danh_muc, anh_quy_cach, banner, khuyen_mai, quy_cach_khuyen_mai, khach_hang, danh_gia_san_pham, xac_thuc_otp, quan_tri_vien, don_hang, chi_tiet_don_hang).',
          };
        }
        const normalized = normalizeDatabaseImagePaths(parsed);
        setDb(normalized);
        setDataSource('imported');
        localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(normalized));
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

  const importVariantStock = useCallback(
    (payload: {
      ma_phieu?: string;
      nha_cung_cap: string;
      ghi_chu?: string;
      items: { ma_quy_cach: number; so_luong_nhap: number; don_gia_nhap: number }[];
    }) => {
      const supplier = payload.nha_cung_cap.trim();
      if (!supplier) {
        return { ok: false, error: 'Vui lòng nhập tên nhà cung cấp / nguồn nhập hàng.' };
      }
      if (!payload.items || payload.items.length === 0) {
        return { ok: false, error: 'Vui lòng chọn ít nhất 1 quy cách hàng hóa để nhập kho.' };
      }

      const detailItems: StockImportItem[] = [];
      const deltaMap = new Map<number, number>();

      for (const row of payload.items) {
        if (!Number.isInteger(row.so_luong_nhap) || row.so_luong_nhap < 1) {
          return { ok: false, error: 'Số lượng nhập của mỗi quy cách phải là số nguyên dương (≥ 1).' };
        }
        if (!Number.isInteger(row.don_gia_nhap) || row.don_gia_nhap < 1) {
          return { ok: false, error: 'Đơn giá nhập của mỗi quy cách phải là số nguyên dương (≥ 1).' };
        }
        const qty = row.so_luong_nhap;
        const unitCost = row.don_gia_nhap;
        const qc = db.quy_cach.find((q) => q.ma_quy_cach === row.ma_quy_cach);
        if (!qc) {
          return { ok: false, error: `Không tìm thấy quy cách #${row.ma_quy_cach}.` };
        }
        const sp = db.san_pham.find((p) => p.ma_san_pham === qc.ma_san_pham);
        const prevDelta = deltaMap.get(qc.ma_quy_cach) ?? 0;
        const tonTruoc = qc.so_luong_ton + prevDelta;
        const tonSau = tonTruoc + qty;
        deltaMap.set(qc.ma_quy_cach, prevDelta + qty);

        detailItems.push({
          ma_quy_cach: qc.ma_quy_cach,
          ma_san_pham: qc.ma_san_pham,
          sku: qc.sku,
          ten_san_pham: sp?.ten_san_pham ?? `Sản phẩm #${qc.ma_san_pham}`,
          ten_quy_cach: qc.ten_quy_cach,
          so_luong_nhap: qty,
          don_gia_nhap: unitCost,
          ton_truoc: tonTruoc,
          ton_sau: tonSau,
        });
      }

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const autoCode = `PN${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${String(
        stockReceipts.length + 1
      ).padStart(3, '0')}`;
      const maPhieu = payload.ma_phieu?.trim() || autoCode;

      const receipt: StockImportReceipt = {
        ma_phieu: maPhieu,
        ngay_nhap: formatNowSql(),
        nha_cung_cap: supplier,
        nguoi_nhap: currentAdmin?.ten_dang_nhap ?? 'admin',
        ghi_chu: payload.ghi_chu?.trim() || null,
        tong_so_luong: detailItems.reduce((s, it) => s + it.so_luong_nhap, 0),
        tong_gia_tri: detailItems.reduce((s, it) => s + it.so_luong_nhap * it.don_gia_nhap, 0),
        chi_tiet: detailItems,
      };

      persistDb((prev) => ({
        ...prev,
        quy_cach: prev.quy_cach.map((q) => {
          const add = deltaMap.get(q.ma_quy_cach);
          return add ? { ...q, so_luong_ton: q.so_luong_ton + add } : q;
        }),
      }));

      setStockReceipts((prev) => {
        const next = [receipt, ...prev];
        try {
          localStorage.setItem(STOCK_IMPORTS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore quota error
        }
        return next;
      });

      showToast(
        `Đã lập phiếu ${receipt.ma_phieu} (+${receipt.tong_so_luong} sản phẩm vào kho)`
      );
      return { ok: true, receipt };
    },
    [currentAdmin?.ten_dang_nhap, db.quy_cach, db.san_pham, persistDb, showToast, stockReceipts.length]
  );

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
    updateVariantStock,
    stockReceipts,
    importVariantStock,
    toggleProductVisibility,
    submitReview,
    deleteReview,
    saveBanner,
    deleteBanner,
    toggleBannerVisibility,
    savePromotion,
    deletePromotion,
    toggleVariantPromotion,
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
