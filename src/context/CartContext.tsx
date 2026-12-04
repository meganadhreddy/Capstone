import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CartItem, Product } from '../types/index.ts';
import { apiRequest } from '../services/api.ts';
import { useAuth } from './AuthContext.tsx';
import { useToast } from './ToastContext.tsx';

const GUEST_CART_KEY = 'hiven_guest_cart_v1';
const GUEST_WISHLIST_KEY = 'hiven_guest_wishlist_v1';

interface CartContextValue {
  items: CartItem[];
  wishlistIds: string[];
  wishlistProducts: Product[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, size?: string, quantity?: number, openDrawer?: boolean) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleWishlist: (product: Product) => Promise<void>;
  refreshCart: () => Promise<void>;
  subtotal: number;
  itemCount: number;
}

const CartContext = createContext<CartContextValue>({
  items: [],
  wishlistIds: [],
  wishlistProducts: [],
  drawerOpen: false,
  setDrawerOpen: () => {},
  addToCart: async () => {},
  updateQuantity: async () => {},
  removeItem: async () => {},
  clearCart: async () => {},
  toggleWishlist: async () => {},
  refreshCart: async () => {},
  subtotal: 0,
  itemCount: 0,
});

function readGuestCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: CartItem[]) {
  try {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const refreshCart = useCallback(async () => {
    if (authLoading) return;
    if (user) {
      const guest = readGuestCart();
      if (guest.length > 0) {
        try {
          const merged = await apiRequest<{ items: CartItem[] }>('/cart/merge', {
            method: 'POST',
            body: JSON.stringify({
              items: guest.map((g) => ({ productId: g.product, size: g.size, quantity: g.quantity })),
            }),
          });
          localStorage.removeItem(GUEST_CART_KEY);
          setItems(merged.items);
        } catch {
          const data = await apiRequest<{ items: CartItem[] }>('/cart').catch(() => ({ items: [] }));
          setItems(data.items);
        }
      } else {
        const data = await apiRequest<{ items: CartItem[] }>('/cart').catch(() => ({ items: [] }));
        setItems(data.items);
      }
      const wl = await apiRequest<{ productIds: string[]; products: Product[] }>('/wishlist').catch(() => ({
        productIds: [],
        products: [],
      }));
      setWishlistIds(wl.productIds);
      setWishlistProducts(wl.products);
    } else {
      setItems(readGuestCart());
      try {
        const rawWl = localStorage.getItem(GUEST_WISHLIST_KEY);
        const ids: string[] = rawWl ? JSON.parse(rawWl) : [];
        setWishlistIds(ids);
        if (ids.length > 0) {
          const res = await apiRequest<{ products: Product[] }>('/products?limit=50').catch(() => ({ products: [] }));
          setWishlistProducts(res.products.filter((p) => ids.includes(p._id)));
        } else {
          setWishlistProducts([]);
        }
      } catch {
        setWishlistIds([]);
      }
    }
  }, [user, authLoading]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(
    async (product: Product, size?: string, quantity = 1, openDrawer = true) => {
      const chosenSize = size || product.sizes[0]?.label || 'Standard';
      const sizeObj = product.sizes.find((s) => s.label === chosenSize) || product.sizes[0];
      const basePrice = product.discountPrice ?? product.price;
      const unitPrice = basePrice + (sizeObj?.priceDelta || 0);

      if (user) {
        const res = await apiRequest<{ items: CartItem[] }>('/cart', {
          method: 'POST',
          body: JSON.stringify({ productId: product._id, size: chosenSize, quantity }),
        });
        setItems(res.items);
      } else {
        const current = readGuestCart();
        const idx = current.findIndex((i) => i.product === product._id && i.size === chosenSize);
        if (idx >= 0) {
          current[idx] = { ...current[idx], quantity: Math.min(50, current[idx].quantity + quantity) };
        } else {
          current.push({
            _id: `${product._id}-${chosenSize}`,
            product: product._id,
            name: product.name,
            slug: product.slug,
            image: product.images[0] || '',
            size: chosenSize,
            quantity,
            unitPrice,
            stock: product.stock,
          });
        }
        writeGuestCart(current);
        setItems([...current]);
      }

      showToast(`${product.name} added to bag`);
      if (openDrawer) setDrawerOpen(true);
    },
    [user, showToast]
  );

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      if (user) {
        const res = await apiRequest<{ items: CartItem[] }>(`/cart/${itemId}`, {
          method: 'PUT',
          body: JSON.stringify({ quantity }),
        });
        setItems(res.items);
      } else {
        let current = readGuestCart();
        if (quantity <= 0) {
          current = current.filter((i) => i._id !== itemId);
        } else {
          current = current.map((i) => (i._id === itemId ? { ...i, quantity: Math.min(50, quantity) } : i));
        }
        writeGuestCart(current);
        setItems(current);
      }
    },
    [user]
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      if (user) {
        const res = await apiRequest<{ items: CartItem[] }>(`/cart/${itemId}`, { method: 'DELETE' });
        setItems(res.items);
      } else {
        const next = readGuestCart().filter((i) => i._id !== itemId);
        writeGuestCart(next);
        setItems(next);
      }
      showToast('Removed from bag', 'info');
    },
    [user, showToast]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      await apiRequest('/cart', { method: 'DELETE' });
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
    }
    setItems([]);
  }, [user]);

  const toggleWishlist = useCallback(
    async (product: Product) => {
      const exists = wishlistIds.includes(product._id);
      if (user) {
        if (exists) {
          const res = await apiRequest<{ productIds: string[]; products: Product[] }>(`/wishlist/${product._id}`, {
            method: 'DELETE',
          });
          setWishlistIds(res.productIds);
          setWishlistProducts(res.products);
          showToast('Removed from wishlist', 'info');
        } else {
          const res = await apiRequest<{ productIds: string[]; products: Product[] }>('/wishlist', {
            method: 'POST',
            body: JSON.stringify({ productId: product._id }),
          });
          setWishlistIds(res.productIds);
          setWishlistProducts(res.products);
          showToast(`${product.name} saved to wishlist`);
        }
      } else {
        const next = exists ? wishlistIds.filter((id) => id !== product._id) : [...wishlistIds, product._id];
        localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
        setWishlistIds(next);
        setWishlistProducts((prev) =>
          exists ? prev.filter((p) => p._id !== product._id) : [...prev.filter((p) => p._id !== product._id), product]
        );
        showToast(exists ? 'Removed from wishlist' : `${product.name} saved to wishlist`);
      }
    },
    [user, wishlistIds, showToast]
  );

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        wishlistIds,
        wishlistProducts,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        toggleWishlist,
        refreshCart,
        subtotal,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
