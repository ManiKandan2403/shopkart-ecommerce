import React from 'react';
import { Product } from '../types.ts';
import { useShop } from '../context/ShopContext.tsx';
import { ProductCard } from './ProductCard.tsx';
import { Heart, ArrowRight } from 'lucide-react';

interface WishlistPageProps {
  products: Product[];
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ products }) => {
  const { wishlist, setActiveView } = useShop();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto my-8 px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight font-sans flex items-center gap-2">
            <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
            My Saved Wishlist ({savedProducts.length})
          </h1>
          <p className="text-xs text-neutral-500 font-medium">
            Items you loved. Move them to your bag anytime before prices change!
          </p>
        </div>
        <button
          onClick={() => setActiveView('listing')}
          className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>Explore More</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {savedProducts.length === 0 ? (
        <div className="text-center py-20 bg-neutral-50 rounded-3xl border border-neutral-200 space-y-3">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500">
            <Heart className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-neutral-900">Your wishlist is empty</h3>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            Click the heart icon on any product to save it here for later.
          </p>
          <button
            onClick={() => setActiveView('listing')}
            className="mt-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Browse Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {savedProducts.map((prod) => (
            <ProductCard key={prod.id} product={prod} />
          ))}
        </div>
      )}
    </div>
  );
};
