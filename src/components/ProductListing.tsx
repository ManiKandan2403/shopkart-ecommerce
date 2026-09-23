import React, { useState, useMemo } from 'react';
import { Product } from '../types.ts';
import { useShop } from '../context/ShopContext.tsx';
import { ProductCard } from './ProductCard.tsx';
import { formatINR } from '../utils/currency.ts';
import { SlidersHorizontal, ArrowUpDown, X, Star, Filter } from 'lucide-react';

interface ProductListingProps {
  products: Product[];
}

export const ProductListing: React.FC<ProductListingProps> = ({ products }) => {
  const {
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
  } = useShop();

  const [maxPricePaise, setMaxPricePaise] = useState<number>(3000000); // ₹30,000
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyFlashSale, setOnlyFlashSale] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating'>('featured');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Extract all unique brands
  const allBrands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).sort();
  }, [products]);

  // Categories list
  const categoryTabs = [
    { slug: 'all', name: 'All Products' },
    { slug: 'amazon-devices', name: 'Echo & Fire TV' },
    { slug: 'amazon-basics', name: 'Amazon Basics' },
    { slug: 'electronics', name: 'Mobiles & Audio' },
    { slug: 'home-kitchen', name: 'Home & Kitchen' },
    { slug: 'fashion', name: 'Bedsheets & Bags' },
    { slug: 'beauty-wellness', name: 'Daily Care & Wellness' },
  ];

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedBrands([]);
    setMaxPricePaise(3000000);
    setMinRating(0);
    setOnlyFlashSale(false);
    setSearchQuery('');
  };

  // Filtered & Sorted products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category filter
      if (selectedCategory !== 'all') {
        const catMap: Record<string, number> = {
          electronics: 1,
          fashion: 2,
          'home-kitchen': 3,
          'beauty-wellness': 4,
          'spices-gourmet': 5,
          'amazon-devices': 6,
          'amazon-basics': 7,
        };
        if (p.categoryId !== catMap[selectedCategory]) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = p.title.toLowerCase().includes(q);
        const matchBrand = p.brand.toLowerCase().includes(q);
        const matchDesc = p.description.toLowerCase().includes(q);
        if (!matchTitle && !matchBrand && !matchDesc) return false;
      }

      // Price filter
      if (p.pricePaise > maxPricePaise) return false;

      // Brand filter
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand)) {
        return false;
      }

      // Rating filter
      if (minRating > 0 && p.rating < minRating) return false;

      // Flash sale toggle
      if (onlyFlashSale && !p.isFlashSale) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_asc') return a.pricePaise - b.pricePaise;
      if (sortBy === 'price_desc') return b.pricePaise - a.pricePaise;
      if (sortBy === 'rating') return b.rating - a.rating;
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    });
  }, [products, selectedCategory, searchQuery, maxPricePaise, selectedBrands, minRating, onlyFlashSale, sortBy]);

  return (
    <div className="my-6">
      {/* Search Header Banner (if search query is active) */}
      {searchQuery && (
        <div className="mb-6 p-4 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-neutral-800">
            <span>Results for query:</span>
            <strong className="text-orange-700">"{searchQuery}"</strong>
            <span className="text-neutral-500">({filteredProducts.length} items found)</span>
          </div>
          <button
            onClick={() => setSearchQuery('')}
            className="text-xs text-rose-600 font-bold hover:underline flex items-center gap-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            Clear Search
          </button>
        </div>
      )}

      {/* Main Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight font-sans">
            {categoryTabs.find((c) => c.slug === selectedCategory)?.name || 'All Collections'}
          </h1>
          <p className="text-xs text-neutral-500 font-medium">
            Showing {filteredProducts.length} authentic Indian products priced in ₹ INR (incl. GST)
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Mobile Filter Button */}
          <button
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden px-3.5 py-2 rounded-xl border border-neutral-300 text-xs font-bold text-neutral-700 flex items-center gap-1.5 bg-white shadow-2xs cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5 text-orange-600" />
            <span>Filters</span>
          </button>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 bg-neutral-50 border border-neutral-300 rounded-xl px-3 py-1.5 text-xs font-semibold text-neutral-700">
            <ArrowUpDown className="w-3.5 h-3.5 text-neutral-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent focus:outline-hidden font-medium cursor-pointer"
            >
              <option value="featured">Sort by: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Customer Rating</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
        {/* Filters Sidebar (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6">
          <div className="p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-2xs space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
              <span className="text-xs font-black uppercase tracking-wider text-neutral-900 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-orange-600" />
                Refine Search
              </span>
              <button
                onClick={resetFilters}
                className="text-[11px] text-orange-600 font-bold hover:underline cursor-pointer"
              >
                Reset All
              </button>
            </div>

            {/* Category Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-900 block">Category</label>
              <div className="space-y-1">
                {categoryTabs.map((cat) => (
                  <button
                    key={cat.slug}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                      selectedCategory === cat.slug
                        ? 'bg-orange-50 text-orange-700 font-bold'
                        : 'text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range Slider */}
            <div className="space-y-2.5 pt-3 border-t border-neutral-100">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-neutral-900">Max Price</label>
                <span className="text-xs font-black text-orange-600 font-mono">
                  {formatINR(maxPricePaise)}
                </span>
              </div>
              <input
                type="range"
                min={50000} // ₹500
                max={3000000} // ₹30,000
                step={50000}
                value={maxPricePaise}
                onChange={(e) => setMaxPricePaise(Number(e.target.value))}
                className="w-full accent-orange-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-neutral-400">
                <span>₹500</span>
                <span>₹15,000</span>
                <span>₹30,000</span>
              </div>
            </div>

            {/* Brands Checkboxes */}
            <div className="space-y-2.5 pt-3 border-t border-neutral-100">
              <label className="text-xs font-bold text-neutral-900 block">Brand</label>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {allBrands.map((brand) => (
                  <label
                    key={brand}
                    className="flex items-center gap-2 text-xs text-neutral-700 hover:text-neutral-900 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      className="rounded-sm accent-orange-600"
                    />
                    <span>{brand}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Minimum Rating */}
            <div className="space-y-2 pt-3 border-t border-neutral-100">
              <label className="text-xs font-bold text-neutral-900 block">Customer Rating</label>
              <div className="space-y-1 text-xs">
                {[4, 3].map((r) => (
                  <button
                    key={r}
                    onClick={() => setMinRating(minRating === r ? 0 : r)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer ${
                      minRating === r ? 'bg-amber-50 text-amber-900 font-bold' : 'text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    <span>{r}★ & above</span>
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  </button>
                ))}
              </div>
            </div>

            {/* Special Deals toggle */}
            <div className="pt-3 border-t border-neutral-100">
              <label className="flex items-center gap-2 text-xs font-semibold text-neutral-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyFlashSale}
                  onChange={(e) => setOnlyFlashSale(e.target.checked)}
                  className="accent-orange-600 rounded-sm"
                />
                <span>Flash Deals Only</span>
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <main className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 px-4 rounded-3xl bg-neutral-50 border border-neutral-200">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600">
                <Filter className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-neutral-900">No products match your criteria</h3>
              <p className="text-xs text-neutral-500 mt-1 max-w-sm mx-auto">
                Try expanding your price range or selecting different brands and categories.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 px-5 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold hover:bg-orange-700 transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden bg-black/50 backdrop-blur-xs">
          <div className="w-4/5 max-w-sm bg-white h-full p-6 overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
              <h3 className="text-sm font-black text-neutral-900">Filter Products</h3>
              <button onClick={() => setMobileFilterOpen(false)} className="p-1 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Category Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-900">Category</label>
              <div className="space-y-1">
                {categoryTabs.map((cat) => (
                  <button
                    key={cat.slug}
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs ${
                      selectedCategory === cat.slug ? 'bg-orange-50 text-orange-700 font-bold' : 'text-neutral-600'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price slider */}
            <div className="space-y-2 pt-3 border-t border-neutral-100">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold">Max Price</span>
                <span className="font-mono text-orange-600 font-bold">{formatINR(maxPricePaise)}</span>
              </div>
              <input
                type="range"
                min={50000}
                max={3000000}
                step={50000}
                value={maxPricePaise}
                onChange={(e) => setMaxPricePaise(Number(e.target.value))}
                className="w-full accent-orange-600"
              />
            </div>

            <button
              onClick={() => setMobileFilterOpen(false)}
              className="w-full py-3 bg-neutral-900 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Apply Filters ({filteredProducts.length} items)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
