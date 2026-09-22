import React, { useState, useEffect } from 'react';
import { ShopProvider, useShop } from './context/ShopContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { HeroCarousel } from './components/HeroCarousel.tsx';
import { CategoryGrid } from './components/CategoryGrid.tsx';
import { FlashSaleBanner } from './components/FlashSaleBanner.tsx';
import { ProductListing } from './components/ProductListing.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { CheckoutModal } from './components/CheckoutModal.tsx';
import { GstInvoiceModal } from './components/GstInvoiceModal.tsx';
import { OrderTrackingModal } from './components/OrderTrackingModal.tsx';
import { OrdersPage } from './components/OrdersPage.tsx';
import { WishlistPage } from './components/WishlistPage.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { StoreLocator } from './components/StoreLocator.tsx';
import { AiShoppingAssistant } from './components/AiShoppingAssistant.tsx';
import { DealFinderModal } from './components/DealFinderModal.tsx';
import { Footer } from './components/Footer.tsx';
import { ProductCard } from './components/ProductCard.tsx';
import { Product, Order } from './types.ts';
import { Sparkles, ArrowRight, ShieldCheck, Zap, Bell, CheckCircle2 } from 'lucide-react';

const ShopApp: React.FC = () => {
  const {
    activeView,
    setActiveView,
    selectedProduct,
    setSelectedProduct,
    setIsAiChatOpen,
    setIsDealFinderOpen,
    recentNotification,
    setRecentNotification,
    refreshProductsSignal,
  } = useShop();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [activeInvoiceOrder, setActiveInvoiceOrder] = useState<Order | null>(null);
  const [activeTrackingOrder, setActiveTrackingOrder] = useState<Order | null>(null);

  // Fetch Products from Cloud SQL API
  const loadProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [refreshProductsSignal]);

  const featuredProducts = products.filter((p) => p.isFeatured);

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50/50 text-neutral-900 font-sans selection:bg-orange-500 selection:text-white">
      {/* 1. Global Navigation */}
      <Navbar />

      {/* 2. Floating Live Notification Toast */}
      {recentNotification && (
        <div className="fixed bottom-6 left-6 z-50 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <div className="bg-neutral-950/95 text-white px-4 py-3 rounded-2xl shadow-2xl border border-neutral-800 flex items-center gap-3 backdrop-blur-md max-w-md">
            <div className="w-8 h-8 rounded-xl bg-orange-600/30 border border-orange-500/40 text-orange-400 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4 animate-bounce" />
            </div>
            <p className="text-xs font-semibold leading-snug">{recentNotification}</p>
            <button
              onClick={() => setRecentNotification(null)}
              className="text-neutral-400 hover:text-white text-xs ml-2 cursor-pointer font-bold"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* 3. Main Views */}
      <div className="flex-1">
        {/* VIEW: HOME */}
        {activeView === 'home' && (
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Hero Carousel */}
            <HeroCarousel />

            {/* Shop by Category */}
            <CategoryGrid />

            {/* Flash Sale Section with Live Countdown */}
            <FlashSaleBanner products={products} />

            {/* Featured Collection Grid */}
            <section className="my-10">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-orange-600">
                    <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                    Curated Picks
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-neutral-900 tracking-tight font-sans">
                    Trending Across India
                  </h2>
                </div>
                <button
                  onClick={() => setActiveView('listing')}
                  className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
                >
                  <span>Explore All ({products.length})</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {isLoading ? (
                <div className="py-20 text-center text-xs text-neutral-400">
                  Loading authentic Indian products...
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {featuredProducts.slice(0, 8).map((prod) => (
                    <ProductCard key={prod.id} product={prod} />
                  ))}
                </div>
              )}
            </section>

            {/* AI Deal Finder Autonomous Feature Banner */}
            <section className="my-12 p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-950 to-orange-950 text-white relative overflow-hidden shadow-xl">
              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-orange-600/30 text-amber-300 border border-orange-500/40">
                  <Zap className="w-3.5 h-3.5 fill-amber-300" />
                  Autonomous AI Agent
                </span>
                <h3 className="text-2xl sm:text-4xl font-black tracking-tight font-serif text-amber-50">
                  Have a specific budget in ₹? Let our AI build the ideal bundle.
                </h3>
                <p className="text-neutral-300 text-xs sm:text-sm leading-relaxed">
                  Tell Kartik your budget (e.g. ₹5,000 for festive gifting or ₹10,000 for kitchen upgrades). It scans our Cloud SQL inventory and combines products with maximum savings and exact GST calculations.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setIsDealFinderOpen(true)}
                    className="px-6 py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-orange-950/50 hover:scale-102 transition-all cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Launch AI Deal Finder</span>
                  </button>
                </div>
              </div>

              {/* Background decorative glow */}
              <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-orange-600/20 to-transparent pointer-events-none blur-3xl" />
            </section>
          </main>
        )}

        {/* VIEW: PRODUCT LISTING */}
        {activeView === 'listing' && (
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ProductListing products={products} />
          </main>
        )}

        {/* VIEW: ORDERS */}
        {activeView === 'orders' && (
          <OrdersPage
            onTrackOrder={(order) => setActiveTrackingOrder(order)}
            onViewInvoice={(order) => setActiveInvoiceOrder(order)}
          />
        )}

        {/* VIEW: WISHLIST */}
        {activeView === 'wishlist' && <WishlistPage products={products} />}

        {/* VIEW: ADMIN / SELLER */}
        {activeView === 'admin' && <AdminDashboard />}

        {/* VIEW: STORE LOCATOR */}
        {activeView === 'stores' && <StoreLocator />}
      </div>

      {/* 4. Global Modals & Drawers */}
      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {/* Cart Drawer */}
      <CartDrawer onOpenCheckout={() => setIsCheckoutOpen(true)} />

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <CheckoutModal
          onClose={() => setIsCheckoutOpen(false)}
          onOrderSuccess={(order) => {
            setActiveTrackingOrder(order);
          }}
        />
      )}

      {/* GST Tax Invoice Modal */}
      {activeInvoiceOrder && (
        <GstInvoiceModal
          order={activeInvoiceOrder}
          onClose={() => setActiveInvoiceOrder(null)}
        />
      )}

      {/* Order Tracking Modal */}
      {activeTrackingOrder && (
        <OrderTrackingModal
          order={activeTrackingOrder}
          onClose={() => setActiveTrackingOrder(null)}
          onViewInvoice={() => {
            setActiveInvoiceOrder(activeTrackingOrder);
            setActiveTrackingOrder(null);
          }}
        />
      )}

      {/* AI Assistant Chatbot */}
      <AiShoppingAssistant />

      {/* AI Deal Finder Modal */}
      <DealFinderModal products={products} />

      {/* Floating AI Kartik Launcher (Bottom Right) */}
      <button
        onClick={() => setIsAiChatOpen(true)}
        className="fixed bottom-6 right-6 z-40 px-4 py-3 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-full shadow-2xl flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer group"
      >
        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        <Sparkles className="w-4 h-4 text-yellow-300" />
        <span className="text-xs font-black tracking-wide font-sans">Ask Kartik AI</span>
      </button>

      {/* 5. Footer */}
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <ShopProvider>
      <ShopApp />
    </ShopProvider>
  );
}
