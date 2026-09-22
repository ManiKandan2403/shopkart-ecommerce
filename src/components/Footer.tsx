import React from 'react';
import { useShop } from '../context/ShopContext.tsx';
import { ShieldCheck, Truck, RotateCcw, CreditCard, Heart, MapPin, Store, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  const { setActiveView, setSelectedCategory } = useShop();

  return (
    <footer className="bg-neutral-950 text-neutral-300 pt-12 pb-8 border-t border-neutral-800 text-xs">
      {/* 1. Trust Feature Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-neutral-800">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-orange-500 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-neutral-100 text-sm">100% Genuine Guarantee</p>
              <p className="text-[11px] text-neutral-400">Direct from certified brands & master weavers</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-emerald-500 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-neutral-100 text-sm">Fast Pan-India Delivery</p>
              <p className="text-[11px] text-neutral-400">Free express shipping on all orders above ₹499</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-blue-500 shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-neutral-100 text-sm">7-Day Easy Returns</p>
              <p className="text-[11px] text-neutral-400">Hassle-free doorstep pickup & instant refund</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-amber-500 shrink-0">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-neutral-100 text-sm">100% GST Invoicing</p>
              <p className="text-[11px] text-neutral-400">Valid tax invoices with HSN codes & ITC input</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Directory & Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-600 text-white font-bold flex items-center justify-center text-lg">
              ₹
            </div>
            <span className="text-xl font-black text-white tracking-tight font-sans">
              Shop<span className="text-orange-500">Kart</span>
            </span>
          </div>
          <p className="text-neutral-400 leading-relaxed max-w-sm">
            India's most trusted online shopping destination for modern tech, royal handlooms, premium cookware, and organic Ayurveda. Priced transparently in ₹ with full GST compliance.
          </p>
          <p className="text-[11px] text-neutral-500">
            Registered Office: Plot 42, Outer Ring Road, Bellandur, Bengaluru, Karnataka 560103. CIN: U51909KA2024PTC123456
          </p>
        </div>

        <div className="space-y-2">
          <p className="font-bold text-neutral-100 uppercase tracking-wider text-[11px]">
            Categories
          </p>
          <ul className="space-y-1.5 text-neutral-400">
            <li>
              <button
                onClick={() => {
                  setSelectedCategory('electronics');
                  setActiveView('listing');
                }}
                className="hover:text-orange-400 cursor-pointer"
              >
                Mobiles & Wearables
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  setSelectedCategory('fashion');
                  setActiveView('listing');
                }}
                className="hover:text-orange-400 cursor-pointer"
              >
                Ethnic Silk & Kurtas
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  setSelectedCategory('home-kitchen');
                  setActiveView('listing');
                }}
                className="hover:text-orange-400 cursor-pointer"
              >
                Tri-Ply Cookware & Tawas
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  setSelectedCategory('beauty-wellness');
                  setActiveView('listing');
                }}
                className="hover:text-orange-400 cursor-pointer"
              >
                Ayurveda & Kumkumadi
              </button>
            </li>
            <li>
              <button
                onClick={() => {
                  setSelectedCategory('spices-gourmet');
                  setActiveView('listing');
                }}
                className="hover:text-orange-400 cursor-pointer"
              >
                GI Saffron & A2 Ghee
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-bold text-neutral-100 uppercase tracking-wider text-[11px]">
            Customer Care
          </p>
          <ul className="space-y-1.5 text-neutral-400">
            <li>
              <button onClick={() => setActiveView('orders')} className="hover:text-orange-400 cursor-pointer">
                Track My Order
              </button>
            </li>
            <li>
              <button onClick={() => setActiveView('orders')} className="hover:text-orange-400 cursor-pointer">
                Download GST Invoice
              </button>
            </li>
            <li>
              <button onClick={() => setActiveView('stores')} className="hover:text-orange-400 cursor-pointer">
                Store Locator & Hubs
              </button>
            </li>
            <li>
              <button onClick={() => setActiveView('wishlist')} className="hover:text-orange-400 cursor-pointer">
                Saved Wishlist
              </button>
            </li>
            <li>
              <span className="text-neutral-500">Toll-Free: 1800-202-8000</span>
            </li>
          </ul>
        </div>

        <div className="space-y-2">
          <p className="font-bold text-neutral-100 uppercase tracking-wider text-[11px]">
            Seller & Platform
          </p>
          <ul className="space-y-1.5 text-neutral-400">
            <li>
              <button onClick={() => setActiveView('admin')} className="hover:text-orange-400 cursor-pointer">
                Seller Dashboard
              </button>
            </li>
            <li>
              <button onClick={() => setActiveView('admin')} className="hover:text-orange-400 cursor-pointer">
                Export Sales to Google Sheets
              </button>
            </li>
            <li>
              <span className="text-emerald-400 font-semibold">GSTIN: 29AAAAA0000A1Z5</span>
            </li>
            <li>
              <span className="text-neutral-500">Razorpay & UPI Verified</span>
            </li>
          </ul>
        </div>
      </div>

      {/* 3. Bottom Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-neutral-500">
        <p>© 2026 ShopKart India Pvt Ltd. All rights reserved. Made with ❤️ for Indian Shoppers.</p>
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded-sm bg-neutral-900 border border-neutral-800 font-mono text-[10px] text-neutral-300">
            UPI • RuPay • NetBanking • COD
          </span>
          <span>100% Secure Checkout</span>
        </div>
      </div>
    </footer>
  );
};
