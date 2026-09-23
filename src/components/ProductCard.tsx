import React, { useState } from 'react';
import { Product } from '../types.ts';
import { useShop } from '../context/ShopContext.tsx';
import { formatINR } from '../utils/currency.ts';
import { Heart, Star, ShoppingBag, Zap } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist, setSelectedProduct } = useShop();
  const [isAdding, setIsAdding] = useState(false);

  const images: string[] = (() => {
    try {
      return JSON.parse(product.imagesJson);
    } catch {
      return [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
      ];
    }
  })();

  const mainImage = images[0];
  const discountPercent =
    product.mrpPaise > product.pricePaise
      ? Math.round(((product.mrpPaise - product.pricePaise) / product.mrpPaise) * 100)
      : 0;

  const inWishlist = isInWishlist(product.id);

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsAdding(true);
    await addToCart(product, null, 1);
    setIsAdding(false);
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <div
      onClick={() => setSelectedProduct(product)}
      className="group relative bg-white border border-neutral-200/90 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 hover:shadow-xl hover:border-orange-300 cursor-pointer"
    >
      {/* Top badges & Wishlist heart */}
      <div className="relative aspect-square w-full bg-neutral-100 overflow-hidden">
        <img
          src={mainImage}
          alt={product.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start z-10">
          {(product.brand === 'Amazon' || product.brand === 'Amazon Basics') ? (
            <span className="bg-[#232f3e] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm flex items-center gap-1 shadow-xs border-l-2 border-amber-400 tracking-wide">
              <span>Amazon's</span>
              <span className="text-amber-400 font-black">Choice</span>
            </span>
          ) : product.reviewCount > 45000 ? (
            <span className="bg-amber-500 text-neutral-950 text-[10px] font-black px-2 py-0.5 rounded-sm shadow-xs">
              #1 Best Seller
            </span>
          ) : null}

          {discountPercent > 0 && (
            <span className="bg-rose-600 text-white text-[11px] font-black px-2 py-0.5 rounded-md shadow-xs">
              {discountPercent}% OFF
            </span>
          )}
          {product.isFlashSale && (
            <span className="bg-amber-400 text-neutral-950 text-[10px] font-black px-2 py-0.5 rounded-md flex items-center gap-0.5 shadow-xs">
              <Zap className="w-3 h-3 fill-neutral-950" />
              LIMITED TIME DEAL
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistToggle}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all z-10 cursor-pointer ${
            inWishlist
              ? 'bg-rose-50 text-rose-600 shadow-md'
              : 'bg-white/80 hover:bg-white text-neutral-600 shadow-xs hover:text-rose-600'
          }`}
          aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart className={`w-4 h-4 ${inWishlist ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {/* Stock urgency tag if stock is low */}
        {product.stock <= 5 && product.stock > 0 && (
          <div className="absolute bottom-2 left-2 right-2 bg-orange-950/80 backdrop-blur-xs text-amber-200 text-[10px] font-bold px-2 py-1 rounded-md text-center">
            🔥 Hurry, only {product.stock} left in stock!
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
        <div>
          {/* Brand & Rating */}
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-1">
            <span className="font-semibold uppercase tracking-wider text-orange-700">
              {product.brand}
            </span>
            <div className="flex items-center gap-1 bg-emerald-50 px-1.5 py-0.5 rounded-sm text-emerald-800 font-bold text-[11px]">
              <span>{product.rating}</span>
              <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
              <span className="text-neutral-400 font-normal">({product.reviewCount})</span>
            </div>
          </div>

          {/* Title */}
          <h3 className="text-sm font-semibold text-neutral-900 line-clamp-2 group-hover:text-orange-600 transition-colors leading-snug">
            {product.title}
          </h3>
        </div>

        {/* Pricing Section in ₹ */}
        <div className="pt-1 border-t border-neutral-100">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-black text-neutral-900 font-sans">
              {formatINR(product.pricePaise)}
            </span>
            {product.mrpPaise > product.pricePaise && (
              <span className="text-xs text-neutral-400 line-through">
                {formatINR(product.mrpPaise)}
              </span>
            )}
          </div>
          <p className="text-[10px] text-neutral-500">Inclusive of all taxes (GST {product.gstRate}%)</p>

          {/* Prime & Next-Day Delivery Tag */}
          <div className="flex items-center gap-1.5 mt-1 text-[11px]">
            <span className="font-black italic text-sky-600 tracking-tight text-xs">prime</span>
            <span className="text-neutral-600 text-[11px]">
              FREE delivery <strong className="text-neutral-900 font-semibold">Tomorrow</strong>
            </span>
          </div>

          {/* Quick Add Button */}
          <button
            onClick={handleQuickAdd}
            disabled={isAdding || product.stock <= 0}
            className="mt-3 w-full py-2 bg-neutral-900 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 shadow-2xs active:scale-98 disabled:opacity-50 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{isAdding ? 'Adding...' : product.stock <= 0 ? 'Out of Stock' : 'Add to Bag'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
