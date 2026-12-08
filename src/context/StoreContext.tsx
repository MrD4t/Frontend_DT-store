import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS } from '../data/catalog';
import { INITIAL_ORDERS, INITIAL_SETTINGS, INITIAL_USERS } from '../data/seed';
import {
  Address,
  CartItem,
  Category,
  Order,
  OrderStatus,
  Product,
  RepurchaseReminder,
  StoreSettings,
  UserAccount,
} from '../types';

const STORAGE_KEY = 'dtfood_store_v2';

interface PersistedState {
  categories: Category[];
  products: Product[];
  users: UserAccount[];
  orders: Order[];
  cart: CartItem[];
  currentUserId: string | null;
  settings: StoreSettings;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        categories: parsed.categories?.length ? parsed.categories : INITIAL_CATEGORIES,
        products: parsed.products?.length ? parsed.products : INITIAL_PRODUCTS,
        users: parsed.users?.length ? parsed.users : INITIAL_USERS,
        orders: parsed.orders?.length ? parsed.orders : INITIAL_ORDERS,
        cart: parsed.cart ?? [],
        currentUserId: parsed.currentUserId ?? null,
        settings: { ...INITIAL_SETTINGS, ...(parsed.settings ?? {}) },
      };
    }
  } catch {
    // ignore corrupted localStorage
  }
  return {
    categories: INITIAL_CATEGORIES,
    products: INITIAL_PRODUCTS,
    users: INITIAL_USERS,
    orders: INITIAL_ORDERS,
    cart: [],
    currentUserId: null,
    settings: INITIAL_SETTINGS,
  };
}

interface StoreContextValue {
  categories: Category[];
  products: Product[];
  users: UserAccount[];
  orders: Order[];
  cart: CartItem[];
  currentUser: UserAccount | null;
  settings: StoreSettings;
  toast: string | null;
  showToast: (msg: string) => void;

  // Cart
  addToCart: (productId: string, variantId: string, quantity?: number) => void;
  updateCartQty: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  cartCount: number;

  // Auth
  login: (email: string, password: string, requireAdmin?: boolean) => { ok: boolean; error?: string };
  register: (data: { fullName: string; email: string; phone: string; password: string }) => {
    ok: boolean;
    error?: string;
  };
  logout: () => void;

  // Customer profile
  updateProfile: (data: { fullName: string; phone: string }) => void;
  addAddress: (addr: Omit<Address, 'id'>) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  addReminder: (rem: Omit<RepurchaseReminder, 'id'>) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;

  // Orders
  placeOrder: (input: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    shippingAddress: string;
    paymentMethod: 'cod' | 'bank_transfer';
    note?: string;
  }) => Order | null;
  updateOrderStatus: (code: string, status: OrderStatus) => void;

  // Admin catalog & inventory
  saveProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  updateVariantStock: (productId: string, variantId: string, newStock: number) => void;
  saveCategory: (category: Category) => void;
  deleteCategory: (id: string) => void;
  updateSettings: (next: StoreSettings) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const currentUser = state.users.find((u) => u.id === state.currentUserId) ?? null;

  const cartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = (productId: string, variantId: string, quantity = 1) => {
    setState((prev) => {
      const idx = prev.cart.findIndex(
        (c) => c.productId === productId && c.variantId === variantId
      );
      const nextCart = [...prev.cart];
      if (idx >= 0) {
        nextCart[idx] = { ...nextCart[idx], quantity: nextCart[idx].quantity + quantity };
      } else {
        nextCart.push({ productId, variantId, quantity });
      }
      return { ...prev, cart: nextCart };
    });
    showToast('Đã thêm sản phẩm vào giỏ hàng');
  };

  const updateCartQty = (productId: string, variantId: string, quantity: number) => {
    setState((prev) => ({
      ...prev,
      cart:
        quantity <= 0
          ? prev.cart.filter((c) => !(c.productId === productId && c.variantId === variantId))
          : prev.cart.map((c) =>
              c.productId === productId && c.variantId === variantId ? { ...c, quantity } : c
            ),
    }));
  };

  const removeFromCart = (productId: string, variantId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => !(c.productId === productId && c.variantId === variantId)),
    }));
  };

  const clearCart = () => setState((prev) => ({ ...prev, cart: [] }));

  const login = (email: string, password: string, requireAdmin = false) => {
    const normalized = email.trim().toLowerCase();
    const user = state.users.find(
      (u) => u.email.toLowerCase() === normalized && u.password === password
    );
    if (!user) {
      return { ok: false, error: 'Email hoặc mật khẩu không chính xác.' };
    }
    if (requireAdmin && user.role !== 'admin') {
      return { ok: false, error: 'Tài khoản này không có quyền truy cập khu vực quản trị.' };
    }
    setState((prev) => ({ ...prev, currentUserId: user.id }));
    showToast(`Xin chào, ${user.fullName}`);
    return { ok: true };
  };

  const register = (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    const normalized = data.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === normalized)) {
      return { ok: false, error: 'Email này đã được đăng ký.' };
    }
    const newUser: UserAccount = {
      id: `usr-${Date.now()}`,
      fullName: data.fullName.trim(),
      email: normalized,
      phone: data.phone.trim(),
      password: data.password,
      role: 'customer',
      joinedAt: new Date().toISOString().slice(0, 10),
      addresses: [],
      reminders: [],
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      currentUserId: newUser.id,
    }));
    showToast('Đăng ký tài khoản thành công');
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    showToast('Đã đăng xuất');
  };

  const updateCurrentUser = (updater: (u: UserAccount) => UserAccount) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === prev.currentUserId ? updater(u) : u)),
    }));
  };

  const updateProfile = (data: { fullName: string; phone: string }) => {
    updateCurrentUser((u) => ({ ...u, fullName: data.fullName, phone: data.phone }));
    showToast('Đã cập nhật thông tin cá nhân');
  };

  const addAddress = (addr: Omit<Address, 'id'>) => {
    updateCurrentUser((u) => {
      const nextId = `addr-${Date.now()}`;
      const base = addr.isDefault
        ? u.addresses.map((a) => ({ ...a, isDefault: false }))
        : u.addresses;
      return {
        ...u,
        addresses: [...base, { ...addr, id: nextId, isDefault: addr.isDefault || base.length === 0 }],
      };
    });
    showToast('Đã thêm địa chỉ mới');
  };

  const deleteAddress = (id: string) => {
    updateCurrentUser((u) => ({
      ...u,
      addresses: u.addresses.filter((a) => a.id !== id),
    }));
  };

  const setDefaultAddress = (id: string) => {
    updateCurrentUser((u) => ({
      ...u,
      addresses: u.addresses.map((a) => ({ ...a, isDefault: a.id === id })),
    }));
  };

  const addReminder = (rem: Omit<RepurchaseReminder, 'id'>) => {
    updateCurrentUser((u) => ({
      ...u,
      reminders: [...u.reminders, { ...rem, id: `rem-${Date.now()}` }],
    }));
    showToast('Đã tạo lịch nhắc mua lại');
  };

  const toggleReminder = (id: string) => {
    updateCurrentUser((u) => ({
      ...u,
      reminders: u.reminders.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    }));
  };

  const deleteReminder = (id: string) => {
    updateCurrentUser((u) => ({
      ...u,
      reminders: u.reminders.filter((r) => r.id !== id),
    }));
  };

  const placeOrder: StoreContextValue['placeOrder'] = (input) => {
    if (!state.cart.length) return null;
    const orderItems = state.cart
      .map((ci) => {
        const product = state.products.find((p) => p.id === ci.productId);
        const variant = product?.variants.find((v) => v.id === ci.variantId);
        if (!product || !variant) return null;
        return {
          productId: product.id,
          productName: product.name,
          productSlug: product.slug,
          categorySlug: product.categorySlug,
          variantId: variant.id,
          variantLabel: variant.label,
          sku: variant.sku,
          price: variant.price,
          quantity: ci.quantity,
          image: variant.image || product.images[0] || '',
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (!orderItems.length) return null;

    const subtotal = orderItems.reduce((s, i) => s + i.price * i.quantity, 0);
    const shippingFee =
      subtotal >= state.settings.freeShipThreshold ? 0 : state.settings.defaultShippingFee;
    const code = `DT${new Date().getFullYear()}${String(state.orders.length + 1201)}`;

    const order: Order = {
      code,
      customerId: currentUser?.id,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail,
      shippingAddress: input.shippingAddress,
      paymentMethod: input.paymentMethod,
      status: 'pending',
      items: orderItems,
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
      note: input.note,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      cart: [],
      products: prev.products.map((p) => {
        const ordered = orderItems.filter((oi) => oi.productId === p.id);
        if (!ordered.length) return p;
        return {
          ...p,
          soldCount: p.soldCount + ordered.reduce((s, o) => s + o.quantity, 0),
          variants: p.variants.map((v) => {
            const match = ordered.find((o) => o.variantId === v.id);
            return match ? { ...v, stock: Math.max(0, v.stock - match.quantity) } : v;
          }),
        };
      }),
    }));

    showToast(`Đặt hàng thành công! Mã đơn: ${code}`);
    return order;
  };

  const updateOrderStatus = (code: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.code === code ? { ...o, status } : o)),
    }));
    showToast(`Đã cập nhật trạng thái đơn ${code}`);
  };

  const saveProduct = (product: Product) => {
    setState((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      return {
        ...prev,
        products: exists
          ? prev.products.map((p) => (p.id === product.id ? product : p))
          : [product, ...prev.products],
      };
    });
    showToast('Đã lưu sản phẩm');
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
    showToast('Đã xóa sản phẩm');
  };

  const updateVariantStock = (productId: string, variantId: string, newStock: number) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              variants: p.variants.map((v) =>
                v.id === variantId ? { ...v, stock: Math.max(0, newStock) } : v
              ),
            }
          : p
      ),
    }));
    showToast('Đã cập nhật tồn kho');
  };

  const saveCategory = (category: Category) => {
    setState((prev) => {
      const exists = prev.categories.some((c) => c.id === category.id);
      return {
        ...prev,
        categories: exists
          ? prev.categories.map((c) => (c.id === category.id ? category : c))
          : [...prev.categories, category],
      };
    });
    showToast('Đã lưu danh mục');
  };

  const deleteCategory = (id: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
    showToast('Đã xóa danh mục');
  };

  const updateSettings = (next: StoreSettings) => {
    setState((prev) => ({ ...prev, settings: next }));
    showToast('Đã lưu cài đặt hệ thống');
  };

  return (
    <StoreContext.Provider
      value={{
        categories: state.categories,
        products: state.products,
        users: state.users,
        orders: state.orders,
        cart: state.cart,
        currentUser,
        settings: state.settings,
        toast,
        showToast,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartCount,
        login,
        register,
        logout,
        updateProfile,
        addAddress,
        deleteAddress,
        setDefaultAddress,
        addReminder,
        toggleReminder,
        deleteReminder,
        placeOrder,
        updateOrderStatus,
        saveProduct,
        deleteProduct,
        updateVariantStock,
        saveCategory,
        deleteCategory,
        updateSettings,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
