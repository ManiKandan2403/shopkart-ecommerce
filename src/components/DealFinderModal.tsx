import React, { useState } from 'react';
import { useShop } from '../context/ShopContext.tsx';
import { formatINR } from '../utils/currency.ts';
import { Product } from '../types.ts';
import { X, Zap, Sparkles, Check, ShoppingBag, ArrowRight } from 'lucide-react';

interface DealFinderModalProps {
  products: Product[];
}

export const DealFinderModal: React.FC<DealFinderModalProps> = ({ products }) => {
  const { isDealFinderOpen, setIsDealFinderOpen, addToCart, setIsCartDrawerOpen } = useShop();

  const [budgetINR, setBudgetINR] = useState(5000);
  const [occasion, setOccasion] = useState('Festive & Diwali Gifting');
  const [isSearching, setIsSearching] = useState(false);
  const [generatedDeal, setGeneratedDeal] = useState<any>(null);

  if (!isDealFinderOpen) return null;

  const occasionsList = [
    'Festive & Diwali Gifting',
    'Kitchen & Cookware Upgrade',
    'Tech & Smart Audio Bundle',
    'Ayurvedic Daily Wellness',
  ];

  const handleFindDeals = async () => {
    setIsSearching(true);
    try {
      const res = await fetch('/api/ai/deal-finder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          budgetINR,
          occasion,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedDeal(data);
      }
    } catch (err) {
      console.error('Deal finder error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddBundleToCart = async () => {
    if (!generatedDeal?.recommendedItems) return;
    for (const item of generatedDeal.recommendedItems) {
      const fullProd = products.find((p) => p.id === item.productId);
      if (fullProd) {
        await addToCart(fullProd, null, 1);
      }
    }
    setIsDealFinderOpen(false);
    setIsCartDrawerOpen(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-amber-600 via-orange-600 to-rose-600 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-xs">
              <Zap className="w-5 h-5 text-yellow-300 fill-yellow-300" />
            </div>
            <div>
              <h3 className="text-base font-black font-sans">
                AI Autonomous Deal & Bundle Finder
              </h3>
              <p className="text-[11px] text-amber-100">
                Optimizes your budget across real-time Cloud SQL inventory
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsDealFinderOpen(false)}
            className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Controls */}
          <div className="space-y-4 p-4 rounded-2xl bg-neutral-50 border border-neutral-200">
            <div>
              <div className="flex justify-between items-center text-xs font-bold text-neutral-800 mb-1">
                <span>Your Target Budget:</span>
                <span className="font-mono text-orange-600 text-sm font-black">
                  ₹{budgetINR.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                type="range"
                min={1000}
                max={25000}
                step={500}
                value={budgetINR}
                onChange={(e) => setBudgetINR(Number(e.target.value))}
                className="w-full accent-orange-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-neutral-400">
                <span>₹1,000</span>
                <span>₹12,000</span>
                <span>₹25,000</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-800 block mb-1.5">
                Shopping Goal / Occasion:
              </label>
              <div className="grid grid-cols-2 gap-2">
                {occasionsList.map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    onClick={() => setOccasion(occ)}
                    className={`p-2 rounded-xl text-xs font-medium border text-left transition-colors cursor-pointer ${
                      occasion === occ
                        ? 'bg-orange-50 border-orange-600 text-orange-800 font-bold'
                        : 'bg-white border-neutral-300 text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleFindDeals}
              disabled={isSearching}
              className="w-full py-3 bg-neutral-900 hover:bg-orange-600 text-white rounded-xl text-xs font-bold shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>
                {isSearching
                  ? 'Analyzing Indian Inventory with Gemini...'
                  : `Find Best Bundle Under ₹${budgetINR.toLocaleString('en-IN')}`}
              </span>
            </button>
          </div>

          {/* Generated Result */}
          {generatedDeal && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                  AI Recommendation Strategy
                </span>
                <h4 className="text-base font-black text-neutral-900 mt-0.5">
                  {generatedDeal.bundleName || 'Smart Indian Value Bundle'}
                </h4>
                <p className="text-xs text-neutral-700 mt-1">
                  {generatedDeal.rationale}
                </p>
              </div>

              {/* Items in bundle */}
              <div className="space-y-2">
                <h5 className="text-xs font-bold text-neutral-800 uppercase tracking-wider">
                  Recommended Items ({generatedDeal.recommendedItems?.length || 0})
                </h5>
                <div className="space-y-2">
                  {generatedDeal.recommendedItems?.map((item: any, idx: number) => {
                    const matchedProd = products.find((p) => p.id === item.productId);
                    const prodImage = (() => {
                      try {
                        return matchedProd ? JSON.parse(matchedProd.imagesJson)[0] : null;
                      } catch {
                        return null;
                      }
                    })();

                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-xl border border-neutral-200 bg-white flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          {prodImage && (
                            <img
                              src={prodImage}
                              alt=""
                              className="w-12 h-12 rounded-lg object-cover bg-neutral-100"
                            />
                          )}
                          <div>
                            <p className="font-bold text-neutral-900">{item.title}</p>
                            <p className="text-[11px] text-neutral-500 italic">{item.reason}</p>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-neutral-900 shrink-0">
                          {formatINR(item.pricePaise)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bundle summary & 1-click add */}
              <div className="p-4 rounded-2xl bg-neutral-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] text-neutral-400 block">Total Bundle Value (INR):</span>
                  <span className="text-xl font-black text-amber-400 font-mono">
                    {formatINR(generatedDeal.totalPaise || 0)}
                  </span>
                  <span className="text-[11px] text-emerald-400 ml-2 font-semibold">
                    (Within your ₹{budgetINR.toLocaleString('en-IN')} budget!)
                  </span>
                </div>

                <button
                  onClick={handleAddBundleToCart}
                  className="w-full sm:w-auto px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add Entire Bundle to Bag</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
