import React, { useState, useEffect } from 'react';
import { useShop } from '../context/ShopContext.tsx';
import { Sparkles, ArrowRight, ChevronLeft, ChevronRight, Zap, ShieldCheck } from 'lucide-react';

interface Slide {
  id: number;
  tag: string;
  headline: string;
  subheadline: string;
  ctaText: string;
  categorySlug: string;
  badge: string;
  bgGradient: string;
  image: string;
}

export const HeroCarousel: React.FC = () => {
  const { setActiveView, setSelectedCategory, setIsDealFinderOpen } = useShop();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides: Slide[] = [
    {
      id: 1,
      tag: '⚡ AMAZON OG FESTIVAL',
      headline: 'Echo Dot, Fire TV Stick 4K & Kindle Paperwhite',
      subheadline: 'Up to 50% off on authentic Amazon smart home devices, Alexa Voice Remotes, and Amazon Basics 100W fast chargers. Next-day Prime delivery.',
      ctaText: 'Shop Amazon Devices',
      categorySlug: 'amazon-devices',
      badge: 'Starts at ₹399',
      bgGradient: 'from-[#0f172a] via-[#1e293b] to-[#0f172a]',
      image: 'https://images.unsplash.com/photo-1543512214-318c7553f230?w=1000&auto=format&fit=crop&q=80',
    },
    {
      id: 2,
      tag: '✨ ROYAL INDIAN HERITAGE',
      headline: 'Handcrafted Chanderi Silk & Festive Kurtas',
      subheadline: 'Woven by master artisans across Madhya Pradesh & Varanasi. Pure zari borders and breathable mulmul linings.',
      ctaText: 'Shop Ethnic Wear',
      categorySlug: 'fashion',
      badge: 'New Festive Drop',
      bgGradient: 'from-emerald-950 via-teal-950 to-neutral-900',
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1000&auto=format&fit=crop&q=80',
    },
    {
      id: 3,
      tag: '🍳 TRADITIONAL HEALTHY COOKING',
      headline: 'Tri-Ply Stainless Steel & Pure Cast Iron Tawas',
      subheadline: 'No harmful Teflon. Natural pre-seasoned cookware enriched with dietary iron for crispy restaurant-style dosas.',
      ctaText: 'Shop Kitchen Essentials',
      categorySlug: 'home-kitchen',
      badge: '10-Yr Warranty',
      bgGradient: 'from-stone-900 via-amber-950 to-neutral-950',
      image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1000&auto=format&fit=crop&q=80',
    },
    {
      id: 4,
      tag: '🌿 PURE KASHMIRI AYURVEDA',
      headline: 'Grade-A Pampore Saffron & Kumkumadi Oils',
      subheadline: 'Directly sourced with GI-tag batch purity certificates. Ancient formulations for an authentic festive golden glow.',
      ctaText: 'Explore Wellness & Spices',
      categorySlug: 'spices-gourmet',
      badge: '100% Certified Pure',
      bgGradient: 'from-rose-950 via-amber-950 to-stone-950',
      image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=1000&auto=format&fit=crop&q=80',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const slide = slides[currentSlide];

  return (
    <div className="relative overflow-hidden rounded-2xl md:rounded-3xl shadow-lg border border-amber-900/20 my-4">
      <div className={`relative min-h-[380px] md:min-h-[460px] bg-gradient-to-r ${slide.bgGradient} flex items-center transition-all duration-700`}>
        {/* Background visual image with subtle dark overlay */}
        <div className="absolute inset-0 opacity-25 mix-blend-overlay">
          <img
            src={slide.image}
            alt={slide.headline}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-6 sm:px-10 py-12 w-full grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 text-white space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-orange-500/30 text-amber-300 border border-orange-400/40 backdrop-blur-md">
                {slide.tag}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                {slide.badge}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight font-serif text-amber-50">
              {slide.headline}
            </h1>

            <p className="text-neutral-200 text-sm sm:text-base max-w-xl font-normal leading-relaxed">
              {slide.subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => {
                  setSelectedCategory(slide.categorySlug);
                  setActiveView('listing');
                }}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg shadow-orange-950/40 hover:scale-102 transition-all cursor-pointer"
              >
                <span>{slide.ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsDealFinderOpen(true)}
                className="px-5 py-3 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-xl font-semibold text-sm flex items-center gap-2 backdrop-blur-sm transition-colors cursor-pointer"
              >
                <Zap className="w-4 h-4 text-yellow-300 fill-yellow-300" />
                <span>AI Deal Bundles</span>
              </button>
            </div>
          </div>

          {/* Right Floating Product Hero Image Preview */}
          <div className="md:col-span-5 hidden md:flex justify-center relative">
            <div className="relative w-72 h-80 lg:w-80 lg:h-96 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 transform rotate-1 hover:rotate-0 transition-transform duration-500 group">
              <img
                src={slide.image}
                alt={slide.headline}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-5">
                <div className="text-white">
                  <span className="text-[11px] font-bold text-amber-300 uppercase tracking-widest block">
                    Featured Collection
                  </span>
                  <p className="text-sm font-bold text-neutral-100 line-clamp-1">
                    Authentic Indian Craftsmanship
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Carousel controls */}
        <button
          onClick={() => setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))}
          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
          aria-label="Previous slide"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center backdrop-blur-xs transition-colors cursor-pointer"
          aria-label="Next slide"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Indicator dots */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                currentSlide === idx ? 'w-8 bg-amber-400' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
