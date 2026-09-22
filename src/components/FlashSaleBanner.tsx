import React, { useState, useEffect } from 'react';
import { Product } from '../types.ts';
import { ProductCard } from './ProductCard.tsx';
import { Zap, Clock, Sparkles } from 'lucide-react';

interface FlashSaleBannerProps {
  products: Product[];
}

export const FlashSaleBanner: React.FC<FlashSaleBannerProps> = ({ products }) => {
  const [timeLeft, setTimeLeft] = useState({
    hours: 5,
    minutes: 42,
    seconds: 19,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const flashProducts = products.filter((p) => p.isFlashSale).slice(0, 4);
  if (flashProducts.length === 0) return null;

  return (
    <section className="my-10 p-5 sm:p-7 rounded-3xl bg-gradient-to-r from-orange-600 via-amber-600 to-rose-600 text-white shadow-xl relative overflow-hidden">
      {/* Decorative background element */}
      <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-b border-white/20 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/25 text-yellow-300 text-xs font-black uppercase tracking-wider backdrop-blur-xs">
            <Zap className="w-3.5 h-3.5 fill-yellow-300" />
            Limited Stock Flash Sale
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white font-sans">
            Lightning Deals of the Day
          </h2>
          <p className="text-xs sm:text-sm text-amber-100 font-medium">
            Live prices update automatically across all shoppers. Grab before sold out!
          </p>
        </div>

        {/* Live Countdown Timer */}
        <div className="flex items-center gap-2 bg-black/30 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 shrink-0">
          <Clock className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
          <span className="text-xs font-bold text-amber-200 uppercase tracking-wider mr-1">
            Ends In:
          </span>
          <div className="flex items-center gap-1 text-sm font-black font-mono">
            <span className="bg-white/20 px-2 py-1 rounded-md min-w-[32px] text-center">
              {String(timeLeft.hours).padStart(2, '0')}h
            </span>
            <span>:</span>
            <span className="bg-white/20 px-2 py-1 rounded-md min-w-[32px] text-center">
              {String(timeLeft.minutes).padStart(2, '0')}m
            </span>
            <span>:</span>
            <span className="bg-yellow-400 text-black px-2 py-1 rounded-md min-w-[32px] text-center">
              {String(timeLeft.seconds).padStart(2, '0')}s
            </span>
          </div>
        </div>
      </div>

      {/* Flash products grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-neutral-900">
        {flashProducts.map((prod) => (
          <ProductCard key={prod.id} product={prod} />
        ))}
      </div>
    </section>
  );
};
