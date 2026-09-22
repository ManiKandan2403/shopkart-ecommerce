import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, CartItem, Order, Category, Coupon } from '../types.ts';
import { auth, signInWithGoogle, logOutUser } from '../lib/firebase.ts';
import { onAuthStateChanged, User } from 'firebase/auth';

interface ShopContextType {
  currentUser: User | null;
  userId: string;
  isAuthLoading: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  addToCart: (product: Product, variantId?: number | null, quantity?: number) => Promise<void>;
  updateCartQuantity: (cartId: number, quantity: number) => Promise<void>;
  removeFromCart: (cartId: number) => Promise<void>;
  clearCart: () => void;
  wishlist: number[]; // product IDs
  toggleWishlist: (productId: number) => void;
  isInWishlist: (productId: number) => boolean;
  activeView: 'home' | 'listing' | 'cart' | 'orders' | 'wishlist' | 'admin' | 'stores';
  setActiveView: (view: 'home' | 'listing' | 'cart' | 'orders' | 'wishlist' | 'admin' | 'stores') => void;
  selectedCategory: string;
  setSelectedCategory: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  isAiChatOpen: boolean;
  setIsAiChatOpen: (open: boolean) => void;
  isDealFinderOpen: boolean;
  setIsDealFinderOpen: (open: boolean) => void;
  activeTrackingOrder: Order | null;
  setActiveTrackingOrder: (order: Order | null) => void;
  recentNotification: string | null;
  setRecentNotification: (msg: string | null) => void;
  refreshProductsSignal: number;
  triggerProductsRefresh: () => void;
}

const ShopContext = createContext<ShopContextType | undefined>(undefined);

export const ShopProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userId, setUserId] = useState<string>(() => {
    return localStorage.getItem('shopkart_user_id') || `guest_${Math.random().toString(36).substring(2, 9)}`;
  });
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem('shopkart_wishlist');
      return saved ? JSON.parse(saved) : [1, 4];
    } catch {
      return [1, 4];
    }
  });

  const [activeView, setActiveView] = useState<'home' | 'listing' | 'cart' | 'orders' | 'wishlist' | 'admin' | 'stores'>('home');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState<boolean>(false);
  const [isAiChatOpen, setIsAiChatOpen] = useState<boolean>(false);
  const [isDealFinderOpen, setIsDealFinderOpen] = useState<boolean>(false);
  const [activeTrackingOrder, setActiveTrackingOrder] = useState<Order | null>(null);
  const [recentNotification, setRecentNotification] = useState<string | null>(null);
  const [refreshProductsSignal, setRefreshProductsSignal] = useState(0);

  // Sync auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        setUserId(user.uid);
        localStorage.setItem('shopkart_user_id', user.uid);
      }
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    try {
      const user = await signInWithGoogle();
      if (user) {
        setUserId(user.uid);
        setRecentNotification(`Namaste, ${user.displayName || 'Shopper'}! Logged in successfully.`);
      }
    } catch (err: any) {
      console.error('Login failed:', err);
    }
  };

  const logout = async () => {
    await logOutUser();
    setCurrentUser(null);
    const guestId = `guest_${Math.random().toString(36).substring(2, 9)}`;
    setUserId(guestId);
    localStorage.setItem('shopkart_user_id', guestId);
    setRecentNotification('Logged out successfully');
  };

  // Fetch Cart from Backend
  const fetchCart = async () => {
    try {
      const res = await fetch(`/api/cart?userId=${userId}`, {
        headers: { 'x-user-id': userId },
      });
      if (res.ok) {
        const data = await res.json();
        setCart(data);
      }
    } catch (err) {
      console.error('Failed to load cart:', err);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [userId]);

  // Wishlist persistence
  const toggleWishlist = (productId: number) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const updated = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      localStorage.setItem('shopkart_wishlist', JSON.stringify(updated));
      setRecentNotification(exists ? 'Removed from Wishlist' : 'Saved to your Wishlist ❤️');
      return updated;
    });
  };

  const isInWishlist = (productId: number) => wishlist.includes(productId);

  // Cart operations
  const addToCart = async (product: Product, variantId?: number | null, quantity = 1) => {
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify({
          userId,
          productId: product.id,
          variantId: variantId || null,
          quantity,
        }),
      });

      if (res.ok) {
        await fetchCart();
        setIsCartDrawerOpen(true);
        setRecentNotification(`Added "${product.title.slice(0, 30)}..." to your bag!`);
      }
    } catch (err) {
      console.error('Add to cart failed:', err);
    }
  };

  const updateCartQuantity = async (cartId: number, quantity: number) => {
    try {
      const res = await fetch(`/api/cart/${cartId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity }),
      });
      if (res.ok) {
        await fetchCart();
      }
    } catch (err) {
      console.error('Failed to update cart quantity:', err);
    }
  };

  const removeFromCart = async (cartId: number) => {
    try {
      const res = await fetch(`/api/cart/${cartId}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchCart();
        setRecentNotification('Item removed from bag');
      }
    } catch (err) {
      console.error('Failed to remove cart item:', err);
    }
  };

  const clearCart = () => {
    setCart([]);
  };

  const triggerProductsRefresh = () => {
    setRefreshProductsSignal((s) => s + 1);
  };

  // Real-time Event Listener (Server-Sent Events)
  useEffect(() => {
    let evtSource: EventSource | null = null;
    try {
      evtSource = new EventSource('/api/realtime/events');

      evtSource.addEventListener('order_placed', (event) => {
        const data = JSON.parse(event.data);
        setRecentNotification(`⚡ Flash Update: Order ${data.orderNumber} placed just now! Stock adjusted.`);
        triggerProductsRefresh();
      });

      evtSource.addEventListener('order_status_updated', (event) => {
        const data = JSON.parse(event.data);
        if (activeTrackingOrder && activeTrackingOrder.orderNumber === data.orderNumber) {
          setActiveTrackingOrder((prev) => prev ? { ...prev, orderStatus: data.status } : null);
        }
        setRecentNotification(`📦 Order #${data.orderNumber} status updated to: ${data.status.replace(/_/g, ' ').toUpperCase()}`);
      });

      evtSource.addEventListener('product_updated', () => {
        triggerProductsRefresh();
      });
      evtSource.addEventListener('product_added', () => {
        triggerProductsRefresh();
      });
    } catch (err) {
      console.error('SSE connection error:', err);
    }

    return () => {
      if (evtSource) evtSource.close();
    };
  }, [activeTrackingOrder]);

  // Auto-dismiss notification
  useEffect(() => {
    if (recentNotification) {
      const timer = setTimeout(() => {
        setRecentNotification(null);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [recentNotification]);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <ShopContext.Provider
      value={{
        currentUser,
        userId,
        isAuthLoading,
        loginWithGoogle,
        logout,
        cart,
        cartCount,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        isInWishlist,
        activeView,
        setActiveView,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        selectedProduct,
        setSelectedProduct,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        isAiChatOpen,
        setIsAiChatOpen,
        isDealFinderOpen,
        setIsDealFinderOpen,
        activeTrackingOrder,
        setActiveTrackingOrder,
        recentNotification,
        setRecentNotification,
        refreshProductsSignal,
        triggerProductsRefresh,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop must be used within a ShopProvider');
  return context;
};
