import React, { useState, useEffect } from 'react';
import { Product, ProductVariant, Review } from '../types.ts';
import { useShop } from '../context/ShopContext.tsx';
import { formatINR, estimateDeliveryForPincode, PincodeDeliveryInfo } from '../utils/currency.ts';
import {
  X,
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Heart,
  ShoppingBag,
  Zap,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Tag,
} from 'lucide-react';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({ product, onClose }) => {
  const { addToCart, toggleWishlist, isInWishlist, setIsCartDrawerOpen } = useShop();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [pincodeInput, setPincodeInput] = useState('560001');
  const [deliveryInfo, setDeliveryInfo] = useState<PincodeDeliveryInfo>(() =>
    estimateDeliveryForPincode('560001')
  );
  const [isCheckingPincode, setIsCheckingPincode] = useState(false);

  // Reviews state
  const [reviewsList, setReviewsList] = useState<Review[]>([]);
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState(false);

  // Fetch full details with variants and reviews
  useEffect(() => {
    fetch(`/api/products/${product.slug}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.variants && data.variants.length > 0) {
          setSelectedVariant(data.variants[0]);
        }
        if (data.reviews) {
          setReviewsList(data.reviews);
        }
      })
      .catch((err) => console.error('Failed to load product details:', err));
  }, [product.slug]);

  const images: string[] = (() => {
    try {
      return JSON.parse(product.imagesJson);
    } catch {
      return ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80'];
    }
  })();

  const features: string[] = (() => {
    try {
      return product.featuresJson ? JSON.parse(product.featuresJson) : [];
    } catch {
      return [];
    }
  })();

  const currentPricePaise = selectedVariant?.pricePaise || product.pricePaise;
  const currentMrpPaise = selectedVariant?.mrpPaise || product.mrpPaise;
  const discountPercent =
    currentMrpPaise > currentPricePaise
      ? Math.round(((currentMrpPaise - currentPricePaise) / currentMrpPaise) * 100)
      : 0;

  const inWishlist = isInWishlist(product.id);

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setIsCheckingPincode(true);
    setTimeout(() => {
      setDeliveryInfo(estimateDeliveryForPincode(pincodeInput));
      setIsCheckingPincode(false);
    }, 300);
  };

  const handleAddToCart = async () => {
    await addToCart(product, selectedVariant?.id || null, quantity);
  };

  const handleBuyNow = async () => {
    await addToCart(product, selectedVariant?.id || null, quantity);
    onClose();
    setIsCartDrawerOpen(true);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewComment.trim()) return;
    setIsSubmittingReview(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          userName: 'Verified Shopper',
          rating: newReviewRating,
          title: newReviewTitle || 'Great product',
          comment: newReviewComment,
        }),
      });
      if (res.ok) {
        const saved = await res.json();
        setReviewsList((prev) => [saved, ...prev]);
        setNewReviewTitle('');
        setNewReviewComment('');
        setReviewSuccessMsg(true);
        setTimeout(() => setReviewSuccessMsg(false), 4000);
      }
    } catch (err) {
      console.error('Review submit failed:', err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative bg-white w-full max-w-5xl rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col">
        {/* Header / Close button */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-neutral-100 bg-neutral-50 shrink-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-neutral-600">
            <span className="text-orange-600 font-bold uppercase">{product.brand}</span>
            <span>/</span>
            <span className="truncate max-w-[200px] sm:max-w-md">{product.title}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-neutral-200 text-neutral-600 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto p-4 sm:p-6 lg:p-8 flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Images Gallery */}
            <div className="lg:col-span-6 space-y-4">
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200/80">
                <img
                  src={images[activeImageIndex] || images[0]}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
                {discountPercent > 0 && (
                  <span className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-black px-2.5 py-1 rounded-md shadow-md">
                    {discountPercent}% OFF
                  </span>
                )}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center text-neutral-700 shadow-md transition-colors cursor-pointer"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      inWishlist ? 'fill-rose-500 text-rose-500' : 'text-neutral-600'
                    }`}
                  />
                </button>
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                        activeImageIndex === idx
                          ? 'border-orange-600 ring-2 ring-orange-200'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-neutral-100 text-center">
                <div className="p-2.5 rounded-xl bg-neutral-50 flex flex-col items-center gap-1">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span className="text-[11px] font-bold text-neutral-800">100% Original</span>
                  <span className="text-[10px] text-neutral-500">Verified Brand</span>
                </div>
                <div className="p-2.5 rounded-xl bg-neutral-50 flex flex-col items-center gap-1">
                  <Truck className="w-5 h-5 text-orange-600" />
                  <span className="text-[11px] font-bold text-neutral-800">Fast Shipping</span>
                  <span className="text-[10px] text-neutral-500">Pan-India Reach</span>
                </div>
                <div className="p-2.5 rounded-xl bg-neutral-50 flex flex-col items-center gap-1">
                  <RotateCcw className="w-5 h-5 text-blue-600" />
                  <span className="text-[11px] font-bold text-neutral-800">7 Days Return</span>
                  <span className="text-[10px] text-neutral-500">Hassle-Free Policy</span>
                </div>
              </div>
            </div>

            {/* Right: Product Details & Actions */}
            <div className="lg:col-span-6 space-y-5">
              <div>
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="text-xs font-bold text-orange-600 uppercase tracking-widest">
                    {product.brand}
                  </span>
                  {(product.brand === 'Amazon' || product.brand === 'Amazon Basics') ? (
                    <span className="bg-[#232f3e] text-white text-[11px] font-bold px-2 py-0.5 rounded-sm flex items-center gap-1 shadow-xs border-l-2 border-amber-400">
                      <span>Amazon's</span>
                      <span className="text-amber-400 font-black">Choice</span>
                    </span>
                  ) : product.reviewCount > 45000 ? (
                    <span className="bg-amber-500 text-neutral-950 text-[11px] font-black px-2 py-0.5 rounded-sm shadow-xs">
                      #1 Best Seller
                    </span>
                  ) : null}
                </div>

                <h1 className="text-xl sm:text-2xl font-black text-neutral-900 leading-snug font-sans">
                  {product.title}
                </h1>

                {/* Rating bar */}
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded-md">
                    <span>{product.rating}</span>
                    <Star className="w-3 h-3 fill-white" />
                  </div>
                  <span className="text-xs text-neutral-500">
                    {product.reviewCount} Ratings & {reviewsList.length} Reviews
                  </span>
                </div>
              </div>

              {/* Price Banner */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/60">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-black text-neutral-900 font-sans">
                    {formatINR(currentPricePaise)}
                  </span>
                  {currentMrpPaise > currentPricePaise && (
                    <span className="text-base text-neutral-400 line-through">
                      MRP {formatINR(currentMrpPaise)}
                    </span>
                  )}
                  {discountPercent > 0 && (
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                      Save {formatINR(currentMrpPaise - currentPricePaise)} ({discountPercent}% OFF)
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1.5 text-xs text-neutral-600 font-medium">
                  <Tag className="w-3.5 h-3.5 text-orange-600" />
                  <span>Inclusive of all taxes (GST {product.gstRate}% included in price)</span>
                </div>
              </div>

              {/* Variant Selector (if any) */}
              {product.variants && product.variants.length > 0 && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-800 uppercase tracking-wider block">
                    Select Option / Size:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setSelectedVariant(v)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          selectedVariant?.id === v.id
                            ? 'border-orange-600 bg-orange-50 text-orange-700 ring-2 ring-orange-200'
                            : 'border-neutral-200 text-neutral-700 hover:border-neutral-300'
                        }`}
                      >
                        {v.size || v.color || v.sku}
                        {v.stock <= 3 && (
                          <span className="ml-1 text-[10px] text-rose-600 font-bold">
                            (Only {v.stock} left)
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Pincode & Delivery Estimator */}
              <div className="p-4 rounded-2xl border border-neutral-200 bg-white space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neutral-800 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-orange-600" />
                    Delivery Details & Pincode Checker
                  </span>
                  <span className="text-[11px] text-emerald-700 font-semibold">
                    {deliveryInfo.codAvailable ? 'COD Available' : ''}
                  </span>
                </div>

                <form onSubmit={handlePincodeCheck} className="flex gap-2">
                  <input
                    type="text"
                    value={pincodeInput}
                    onChange={(e) => setPincodeInput(e.target.value)}
                    maxLength={6}
                    placeholder="Enter 6-digit Indian Pincode"
                    className="flex-1 px-3 py-1.5 text-xs bg-neutral-50 border border-neutral-300 rounded-lg focus:outline-hidden focus:border-orange-500 font-mono"
                  />
                  <button
                    type="submit"
                    disabled={isCheckingPincode}
                    className="px-4 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    {isCheckingPincode ? 'Checking...' : 'Check'}
                  </button>
                </form>

                <div className="text-xs text-neutral-600 pt-1 space-y-0.5">
                  <p className="font-semibold text-neutral-900">
                    🚚 Expected Delivery by {deliveryInfo.estimatedDateText} ({deliveryInfo.deliveryDays} {deliveryInfo.deliveryDays === 1 ? 'day' : 'days'})
                  </p>
                  <p className="text-[11px] text-neutral-500">
                    Delivering to {deliveryInfo.city}, {deliveryInfo.state} ({deliveryInfo.pincode})
                  </p>
                </div>
              </div>

              {/* Quantity Selector & CTAs */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-neutral-300 rounded-xl overflow-hidden bg-neutral-50">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-3 py-2 text-sm font-bold text-neutral-600 hover:bg-neutral-200 transition-colors cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 py-2 text-xs font-bold text-neutral-900 font-mono min-w-[28px] text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-3 py-2 text-sm font-bold text-neutral-600 hover:bg-neutral-200 transition-colors cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <span className="text-xs text-neutral-500 font-medium">
                    Stock: <strong className="text-neutral-900">{product.stock} units</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleAddToCart}
                    className="py-3.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </button>
                  <button
                    onClick={handleBuyNow}
                    className="py-3.5 px-4 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 cursor-pointer"
                  >
                    <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
                    <span>Buy Now</span>
                  </button>
                </div>
              </div>

              {/* Key Highlights */}
              {features.length > 0 && (
                <div className="pt-4 border-t border-neutral-100 space-y-2">
                  <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
                    Product Highlights
                  </h4>
                  <ul className="space-y-1.5 text-xs text-neutral-700">
                    {features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Description */}
              <div className="pt-4 border-t border-neutral-100 space-y-2">
                <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
                  Description & Specifications
                </h4>
                <p className="text-xs text-neutral-600 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>

              {/* Customer Reviews Section */}
              <div className="pt-6 border-t border-neutral-100 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-neutral-900 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-orange-600" />
                    Customer Reviews ({reviewsList.length})
                  </h4>
                </div>

                {/* Write Review Form */}
                <form onSubmit={handleReviewSubmit} className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-neutral-800">Rate this product:</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewReviewRating(star)}
                          className="p-1 cursor-pointer"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              newReviewRating >= star
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-neutral-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <input
                    type="text"
                    value={newReviewTitle}
                    onChange={(e) => setNewReviewTitle(e.target.value)}
                    placeholder="Headline (e.g., Amazing quality & fast shipping!)"
                    className="w-full px-3 py-1.5 bg-white border border-neutral-300 rounded-lg text-xs"
                  />

                  <textarea
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    rows={2}
                    placeholder="Write your honest review here..."
                    className="w-full px-3 py-1.5 bg-white border border-neutral-300 rounded-lg text-xs focus:outline-hidden focus:border-orange-500"
                  />

                  <div className="flex items-center justify-between">
                    {reviewSuccessMsg ? (
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Thank you! Review posted.
                      </span>
                    ) : (
                      <span className="text-[11px] text-neutral-500">
                        Verified Purchase Badge awarded
                      </span>
                    )}
                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="px-4 py-1.5 bg-neutral-900 hover:bg-orange-600 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      {isSubmittingReview ? 'Posting...' : 'Submit Review'}
                    </button>
                  </div>
                </form>

                {/* Reviews List */}
                <div className="space-y-3">
                  {reviewsList.map((rev) => (
                    <div key={rev.id} className="p-3 rounded-xl bg-white border border-neutral-100 space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <div className="flex items-center bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-sm">
                            <span>{rev.rating}</span>
                            <Star className="w-2.5 h-2.5 fill-white ml-0.5" />
                          </div>
                          <span className="text-xs font-bold text-neutral-900">{rev.title}</span>
                        </div>
                        <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-sm font-semibold">
                          Verified Buyer
                        </span>
                      </div>
                      <p className="text-xs text-neutral-700 leading-normal">{rev.comment}</p>
                      <p className="text-[10px] text-neutral-400">By {rev.userName}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
