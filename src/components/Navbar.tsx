import React, { useState } from 'react';
import { useShop } from '../context/ShopContext.tsx';
import {
  ShoppingBag,
  Heart,
  Search,
  MapPin,
  Sparkles,
  ShieldCheck,
  User as UserIcon,
  Store,
  Menu,
  X,
  Zap,
  ArrowRight,
} from 'lucide-react';
import { formatINR } from '../utils/currency.ts';

export const Navbar: React.FC = () => {
  const {
    cart,
    cartCount,
    wishlist,
    activeView,
    setActiveView,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    setIsCartDrawerOpen,
    setIsAiChatOpen,
    setIsDealFinderOpen,
    currentUser,
    loginWithGoogle,
    logout,
  } = useShop();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const cartTotalPaise = cart.reduce(
    (sum, item) => sum + (item.variant?.pricePaise || item.product?.pricePaise || 0) * item.quantity,
    0
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveView('listing');
  };

  const navCategories = [
    { label: 'All Products', slug: 'all' },
    { label: 'Echo & Alexa', slug: 'amazon-devices' },
    { label: 'Amazon Basics', slug: 'amazon-basics' },
    { label: 'Mobiles & Audio', slug: 'electronics' },
    { label: 'Home & Kitchen', slug: 'home-kitchen' },
    { label: 'Bedsheets & Bags', slug: 'fashion' },
    { label: 'Daily Care & Glow', slug: 'beauty-wellness' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-amber-100/80 shadow-xs backdrop-blur-md">
      {/* 1. Announcement Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between font-medium">
          <div className="flex items-center gap-2 truncate">
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-[10px] tracking-wide font-bold uppercase">
              🇮🇳 Festive Offer
            </span>
            <span className="truncate">
              Use code <strong className="underline underline-offset-2">FESTIVE20</strong> for 20% off | 100% GST
              Tax Invoice on all orders
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-xs shrink-0">
            <button
              onClick={() => setIsDealFinderOpen(true)}
              className="hover:underline flex items-center gap-1 cursor-pointer font-semibold text-amber-100"
            >
              <Zap className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
              AI Deal Finder
            </button>
            <span className="opacity-40">|</span>
            <button
              onClick={() => setActiveView('stores')}
              className="hover:underline flex items-center gap-1 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              Store Locator & Hubs
            </button>
            <span className="opacity-40">|</span>
            <button
              onClick={() => setActiveView('admin')}
              className="hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Store className="w-3.5 h-3.5" />
              Seller / Admin Hub
            </button>
          </div>
        </div>
      </div>

      {/* 2. Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setActiveView('home');
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="flex items-center gap-2 group text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white font-bold text-xl shadow-md group-hover:scale-105 transition-transform">
                <span className="text-2xl leading-none">₹</span>
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <span className="text-2xl font-black tracking-tight text-neutral-900 font-sans">
                    Shop<span className="text-orange-600">Kart</span>
                  </span>
                  <span className="text-[10px] bg-orange-100 text-orange-800 font-bold px-1.5 py-0.5 rounded-sm">
                    IN
                  </span>
                </div>
                <p className="text-[10px] text-neutral-500 font-medium tracking-tight -mt-0.5">
                  100% Genuine • GST Compliant
                </p>
              </div>
            </button>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 max-w-2xl hidden md:flex items-center relative"
          >
            <div className="relative w-full flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search smartphones, pure silk kurtas, tri-ply cookware, saffron..."
                className="w-full pl-10 pr-24 py-2.5 bg-neutral-50 border border-neutral-300 rounded-full text-sm text-neutral-900 placeholder:text-neutral-500 focus:outline-hidden focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
              />
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 pointer-events-none" />
              <button
                type="submit"
                className="absolute right-1.5 px-4 py-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded-full text-xs font-semibold shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
              >
                Search
              </button>
            </div>
          </form>

          {/* Actions: AI Assistant, Wishlist, Cart, User */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* AI Assistant button */}
            <button
              onClick={() => setIsAiChatOpen(true)}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-50 to-orange-50 border border-orange-200 text-orange-800 text-xs font-semibold hover:bg-orange-100 transition-colors shadow-2xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-orange-600 animate-pulse" />
              Ask AI Kartik
            </button>

            {/* Wishlist */}
            <button
              onClick={() => setActiveView('wishlist')}
              className={`p-2 sm:px-3 sm:py-2 rounded-lg flex items-center gap-1.5 text-sm font-medium transition-colors relative cursor-pointer ${
                activeView === 'wishlist'
                  ? 'bg-orange-50 text-orange-700'
                  : 'text-neutral-700 hover:bg-neutral-100'
              }`}
              title="Your Wishlist"
            >
              <Heart
                className={`w-5 h-5 ${
                  wishlist.length > 0 ? 'text-rose-500 fill-rose-500' : 'text-neutral-600'
                }`}
              />
              <span className="hidden sm:inline">Wishlist</span>
              {wishlist.length > 0 && (
                <span className="bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartDrawerOpen(true)}
              className="px-3 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg flex items-center gap-2 text-sm font-semibold transition-transform active:scale-95 shadow-xs cursor-pointer"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 text-orange-400" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-orange-600 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-neutral-900">
                    {cartCount}
                  </span>
                )}
              </div>
              <div className="text-left hidden sm:block">
                <span className="text-[11px] block leading-none text-neutral-400">Bag</span>
                <span className="text-xs font-bold text-amber-300">
                  {cartTotalPaise > 0 ? formatINR(cartTotalPaise) : '₹0'}
                </span>
              </div>
            </button>

            {/* Auth / Profile */}
            <div className="relative">
              {currentUser ? (
                <div>
                  <button
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-50 transition-colors cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold text-xs uppercase">
                      {currentUser.displayName ? currentUser.displayName[0] : 'U'}
                    </div>
                    <span className="text-xs font-medium text-neutral-800 hidden md:inline max-w-[90px] truncate">
                      {currentUser.displayName?.split(' ')[0] || 'Account'}
                    </span>
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-neutral-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-2 border-b border-neutral-100">
                        <p className="text-xs font-bold text-neutral-900 truncate">
                          {currentUser.displayName || 'Indian Shopper'}
                        </p>
                        <p className="text-[11px] text-neutral-500 truncate">{currentUser.email}</p>
                      </div>
                      <button
                        onClick={() => {
                          setActiveView('orders');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-neutral-700 hover:bg-neutral-50 flex items-center gap-2 cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4 text-orange-600" />
                        My Orders & Invoices
                      </button>
                      <button
                        onClick={() => {
                          setActiveView('wishlist');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-neutral-700 hover:bg-neutral-50 flex items-center gap-2 cursor-pointer"
                      >
                        <Heart className="w-4 h-4 text-rose-500" />
                        Saved Wishlist
                      </button>
                      <button
                        onClick={() => {
                          setActiveView('admin');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-neutral-700 hover:bg-neutral-50 flex items-center gap-2 cursor-pointer"
                      >
                        <Store className="w-4 h-4 text-emerald-600" />
                        Seller & Admin Panel
                      </button>
                      <div className="border-t border-neutral-100 my-1"></div>
                      <button
                        onClick={() => {
                          logout();
                          setUserDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-medium cursor-pointer"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  onClick={loginWithGoogle}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 text-neutral-800 text-xs font-semibold hover:bg-neutral-50 transition-colors cursor-pointer"
                >
                  <UserIcon className="w-4 h-4 text-neutral-600" />
                  <span>Sign In</span>
                </button>
              )}
            </div>

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 md:hidden text-neutral-700 hover:bg-neutral-100 rounded-lg cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* 3. Category Bar */}
        <div className="hidden md:flex items-center gap-1 overflow-x-auto py-2 border-t border-neutral-100 text-xs font-medium no-scrollbar">
          {navCategories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => {
                setSelectedCategory(cat.slug);
                setActiveView(cat.slug === 'all' ? 'home' : 'listing');
              }}
              className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat.slug && activeView === 'listing'
                  ? 'bg-orange-600 text-white font-semibold shadow-2xs'
                  : selectedCategory === cat.slug && activeView === 'home' && cat.slug === 'all'
                  ? 'bg-neutral-900 text-white font-semibold'
                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
          <div className="ml-auto flex items-center gap-3 text-neutral-500 text-[11px] shrink-0 font-normal">
            <span className="flex items-center gap-1 text-emerald-700 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              All Prices in ₹ (INR)
            </span>
          </div>
        </div>

        {/* Mobile Search input */}
        <form onSubmit={handleSearchSubmit} className="md:hidden py-2.5">
          <div className="relative w-full flex items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products in ₹ INR..."
              className="w-full pl-9 pr-20 py-2 bg-neutral-100 border border-neutral-200 rounded-lg text-xs text-neutral-900 placeholder:text-neutral-500 focus:outline-hidden focus:border-orange-500"
            />
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 pointer-events-none" />
            <button
              type="submit"
              className="absolute right-1 px-3 py-1 bg-orange-600 text-white rounded-md text-[11px] font-semibold cursor-pointer"
            >
              Search
            </button>
          </div>
        </form>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-100 py-3 space-y-2">
            <div className="grid grid-cols-2 gap-2 text-xs">
              {navCategories.map((cat) => (
                <button
                  key={cat.slug}
                  onClick={() => {
                    setSelectedCategory(cat.slug);
                    setActiveView(cat.slug === 'all' ? 'home' : 'listing');
                    setMobileMenuOpen(false);
                  }}
                  className={`p-2 rounded-lg text-left ${
                    selectedCategory === cat.slug ? 'bg-orange-50 text-orange-700 font-bold' : 'text-neutral-700 bg-neutral-50'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="pt-2 border-t border-neutral-100 flex flex-col gap-2 text-xs">
              <button
                onClick={() => {
                  setActiveView('orders');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-50 text-neutral-800"
              >
                <span>My Orders & GST Invoices</span>
                <ArrowRight className="w-4 h-4 text-neutral-400" />
              </button>
              <button
                onClick={() => {
                  setActiveView('stores');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-50 text-neutral-800"
              >
                <span>Store Locator & Hubs</span>
                <MapPin className="w-4 h-4 text-neutral-400" />
              </button>
              <button
                onClick={() => {
                  setActiveView('admin');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-neutral-50 text-neutral-800"
              >
                <span>Seller / Admin Dashboard</span>
                <Store className="w-4 h-4 text-emerald-600" />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
