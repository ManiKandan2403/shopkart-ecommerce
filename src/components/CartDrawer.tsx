import React, { useState } from 'react';
import { useShop } from '../context/ShopContext.tsx';
import { formatINR, getGSTBreakdownFromGross } from '../utils/currency.ts';
import { Coupon } from '../types.ts';
import { X, ShoppingBag, ArrowRight, Trash2, Tag, ShieldCheck, Check } from 'lucide-react';

interface CartDrawerProps {
  onOpenCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onOpenCheckout }) => {
  const {
    cart,
    isCartDrawerOpen,
    setIsCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    setActiveView,
  } = useShop();

  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponDiscountPaise, setCouponDiscountPaise] = useState(0);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  if (!isCartDrawerOpen) return null;

  // Subtotal in paise
  const subtotalPaise = cart.reduce((sum, item) => {
    const itemPrice = item.variant?.pricePaise || item.product?.pricePaise || 0;
    return sum + itemPrice * item.quantity;
  }, 0);

  // Delivery fee: Free if subtotal >= ₹499 (49900 paise), else ₹49 (4900 paise)
  const shippingFeePaise = subtotalPaise >= 49900 || subtotalPaise === 0 ? 0 : 4900;

  // Total after discount
  const discountedSubtotal = Math.max(0, subtotalPaise - couponDiscountPaise);
  const gstDetails = getGSTBreakdownFromGross(discountedSubtotal, 18, false);
  const grandTotalPaise = discountedSubtotal + shippingFeePaise;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCodeInput.trim()) return;
    setIsApplyingCoupon(true);
    setCouponError(null);

    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: couponCodeInput.trim(),
          subtotalPaise,
        }),
      });

      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon(data.coupon);
        setCouponDiscountPaise(data.discountPaise);
        setCouponError(null);
      } else {
        setCouponError(data.error || 'Invalid coupon code');
        setAppliedCoupon(null);
        setCouponDiscountPaise(0);
      }
    } catch {
      setCouponError('Could not validate coupon');
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponDiscountPaise(0);
    setCouponCodeInput('');
    setCouponError(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartDrawerOpen(false)}
        className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Drawer Header */}
          <div className="p-4 sm:p-5 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/80">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-orange-600" />
              <h2 className="text-base font-black text-neutral-900 font-sans">
                Your Shopping Bag ({cart.reduce((a, b) => a + b.quantity, 0)})
              </h2>
            </div>
            <button
              onClick={() => setIsCartDrawerOpen(false)}
              className="p-1.5 rounded-full text-neutral-500 hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500">
                  <ShoppingBag className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-neutral-900">Your bag is empty</h3>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto">
                  Explore our festive discounts, authentic ethnic kurtas, and latest tech gadgets!
                </p>
                <button
                  onClick={() => {
                    setIsCartDrawerOpen(false);
                    setActiveView('listing');
                  }}
                  className="mt-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              cart.map((item) => {
                const itemImages: string[] = (() => {
                  try {
                    return JSON.parse(item.product.imagesJson);
                  } catch {
                    return ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'];
                  }
                })();
                const unitPricePaise = item.variant?.pricePaise || item.product?.pricePaise || 0;

                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl border border-neutral-200/80 bg-white flex gap-3 relative group"
                  >
                    {/* Product Image */}
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-neutral-100 shrink-0 border border-neutral-100">
                      <img
                        src={itemImages[0]}
                        alt={item.product.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-orange-600 uppercase">
                          {item.product.brand}
                        </span>
                        <h4 className="text-xs font-bold text-neutral-900 line-clamp-1">
                          {item.product.title}
                        </h4>
                        {item.variant && (
                          <span className="inline-block text-[10px] text-neutral-500 font-medium bg-neutral-100 px-1.5 py-0.5 rounded-sm mt-0.5">
                            {item.variant.size || item.variant.color || item.variant.sku}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-sm font-black text-neutral-900 font-sans">
                          {formatINR(unitPricePaise * item.quantity)}
                        </span>

                        {/* Quantity Stepper */}
                        <div className="flex items-center border border-neutral-300 rounded-lg overflow-hidden bg-neutral-50">
                          <button
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            className="px-2 py-0.5 text-xs text-neutral-600 hover:bg-neutral-200 cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-2 py-0.5 text-xs font-bold text-neutral-900 min-w-[20px] text-center font-mono">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            className="px-2 py-0.5 text-xs text-neutral-600 hover:bg-neutral-200 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="absolute top-2 right-2 text-neutral-400 hover:text-rose-600 p-1 transition-colors cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Summary & Checkout */}
          {cart.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-neutral-200 bg-neutral-50/90 space-y-4">
              {/* Coupon Section */}
              <div>
                {appliedCoupon ? (
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-800">
                    <div className="flex items-center gap-1.5">
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>
                        Code <strong>{appliedCoupon.code}</strong> applied (-{formatINR(couponDiscountPaise)})
                      </span>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-rose-600 font-bold hover:underline cursor-pointer text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={couponCodeInput}
                        onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                        placeholder="Coupon (e.g. WELCOME100, FESTIVE20)"
                        className="w-full pl-8 pr-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs uppercase font-mono tracking-wider focus:outline-hidden focus:border-orange-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isApplyingCoupon}
                      className="px-4 py-2 bg-neutral-900 hover:bg-orange-600 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                    >
                      {isApplyingCoupon ? '...' : 'Apply'}
                    </button>
                  </form>
                )}
                {couponError && (
                  <p className="text-[11px] text-rose-600 mt-1 font-medium">{couponError}</p>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-neutral-600 pt-1 border-t border-neutral-200">
                <div className="flex justify-between">
                  <span>Bag Subtotal</span>
                  <span className="font-semibold text-neutral-900">{formatINR(subtotalPaise)}</span>
                </div>
                {couponDiscountPaise > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Coupon Discount</span>
                    <span>-{formatINR(couponDiscountPaise)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="flex items-center gap-1">
                    <span>GST (18% included)</span>
                    <span className="text-[10px] text-neutral-400">
                      (CGST {formatINR(gstDetails.cgstPaise)} + SGST {formatINR(gstDetails.sgstPaise)})
                    </span>
                  </span>
                  <span>{formatINR(gstDetails.totalGstPaise)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Standard Express Shipping</span>
                  <span>
                    {shippingFeePaise === 0 ? (
                      <strong className="text-emerald-700">FREE</strong>
                    ) : (
                      formatINR(shippingFeePaise)
                    )}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-black text-neutral-900 pt-2 border-t border-neutral-200">
                  <span>Grand Total</span>
                  <span className="text-orange-600 text-base">{formatINR(grandTotalPaise)}</span>
                </div>
              </div>

              {/* Trust Tag */}
              <div className="flex items-center justify-center gap-2 text-[11px] text-neutral-500">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>UPI, RuPay, Visa, Mastercard & COD Accepted</span>
              </div>

              {/* Checkout Button */}
              <button
                onClick={() => {
                  setIsCartDrawerOpen(false);
                  onOpenCheckout();
                }}
                className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-700/25 transition-all cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
