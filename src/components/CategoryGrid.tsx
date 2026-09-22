import React from 'react';
import { useShop } from '../context/ShopContext.tsx';
import { Smartphone, Shirt, Home, Sparkles, ShoppingBag, ArrowRight } from 'lucide-react';

export const CategoryGrid: React.FC = () => {
  const { setSelectedCategory, setActiveView } = useShop();

  const categories = [
    {
      slug: 'electronics',
      name: 'Mobiles & Tech',
      subtitle: 'Smartwatches, ANC Audio & 5G',
      icon: Smartphone,
      accent: 'from-blue-600 to-indigo-700',
      bgLight: 'bg-blue-50/70 border-blue-200/60',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80',
    },
    {
      slug: 'fashion',
      name: 'Ethnic & Fashion',
      subtitle: 'Chanderi Silk, Kurtas & Jackets',
      icon: Shirt,
      accent: 'from-amber-600 to-orange-700',
      bgLight: 'bg-amber-50/70 border-amber-200/60',
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=500&auto=format&fit=crop&q=80',
    },
    {
      slug: 'home-kitchen',
      name: 'Home & Cookware',
      subtitle: 'Tri-Ply Steel, Cast Iron & Brass',
      icon: Home,
      accent: 'from-stone-700 to-neutral-800',
      bgLight: 'bg-stone-50/70 border-stone-200/60',
      image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&auto=format&fit=crop&q=80',
    },
    {
      slug: 'beauty-wellness',
      name: 'Ayurveda & Glow',
      subtitle: 'Kumkumadi & Herbal Haircare',
      icon: Sparkles,
      accent: 'from-rose-600 to-pink-700',
      bgLight: 'bg-rose-50/70 border-rose-200/60',
      image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500&auto=format&fit=crop&q=80',
    },
    {
      slug: 'spices-gourmet',
      name: 'Spices & Artisanal',
      subtitle: 'Kashmiri Kesar & A2 Gir Ghee',
      icon: ShoppingBag,
      accent: 'from-emerald-600 to-teal-700',
      bgLight: 'bg-emerald-50/70 border-emerald-200/60',
      image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500&auto=format&fit=crop&q=80',
    },
  ];

  return (
    <section className="my-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-neutral-900 tracking-tight font-sans">
            Shop by Category
          </h2>
          <p className="text-xs text-neutral-500 font-medium">
            Authentic collections curated for the Indian household
          </p>
        </div>
        <button
          onClick={() => {
            setSelectedCategory('all');
            setActiveView('listing');
          }}
          className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {categories.map((cat) => {
          const IconComp = cat.icon;
          return (
            <button
              key={cat.slug}
              onClick={() => {
                setSelectedCategory(cat.slug);
                setActiveView('listing');
              }}
              className={`group relative p-3 sm:p-4 rounded-2xl border ${cat.bgLight} hover:shadow-lg transition-all duration-300 text-left flex flex-col justify-between overflow-hidden cursor-pointer`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${cat.accent} text-white flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform`}>
                  <IconComp className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold text-neutral-500 group-hover:text-orange-600 transition-colors">
                  Explore →
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-neutral-900 group-hover:text-orange-700 transition-colors line-clamp-1">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-neutral-500 line-clamp-1 mt-0.5">
                  {cat.subtitle}
                </p>
              </div>

              <div className="mt-3 aspect-video w-full rounded-xl overflow-hidden bg-neutral-200">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
