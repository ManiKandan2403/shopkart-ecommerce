import React, { useState } from 'react';
import { useShop } from '../context/ShopContext.tsx';
import { formatINR, estimateDeliveryForPincode, getGSTBreakdownFromGross } from '../utils/currency.ts';
import { Order } from '../types.ts';
import {
  X,
  MapPin,
  Truck,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Smartphone,
  Banknote,
  FileText,
  Lock,
} from 'lucide-react';

interface CheckoutModalProps {
  onClose: () => void;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ onClose, onOrderSuccess }) => {
  const { cart, userId, currentUser, clearCart, triggerProductsRefresh } = useShop();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Address
  const [fullName, setFullName] = useState('Rahul Sharma');
  const [phone, setPhone] = useState('9876543210');
  const [pincode, setPincode] = useState('560001');
  const [addressLine, setAddressLine] = useState('Flat 402, Royal Palms, 12th Main Road, Indiranagar');
  const [landmark, setLandmark] = useState('Near Metro Station');
  const [city, setCity] = useState('Bengaluru');
  const [stateName, setStateName] = useState('Karnataka');

  // Step 2: Shipping
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard');

  // Step 3: Payment
  const [paymentMethod, setPaymentMethod] = useState<'razorpay_upi' | 'razorpay_card' | 'cod'>('razorpay_upi');
  const [upiApp, setUpiApp] = useState<'gpay' | 'phonepe' | 'paytm'>('gpay');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Step 4: Completed Order
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  // Financial Calculations
  const subtotalPaise = cart.reduce((sum, item) => {
    const p = item.variant?.pricePaise || item.product?.pricePaise || 0;
    return sum + p * item.quantity;
  }, 0);

  const shippingCostPaise = shippingMethod === 'express' ? 9900 : subtotalPaise >= 49900 ? 0 : 4900;
  const gstBreakdown = getGSTBreakdownFromGross(subtotalPaise, 18, stateName !== 'Karnataka');
  const grandTotalPaise = subtotalPaise + shippingCostPaise;

  const handlePincodeChange = (pin: string) => {
    setPincode(pin);
    if (pin.length === 6) {
      const info = estimateDeliveryForPincode(pin);
      setCity(info.city);
      setStateName(info.state);
    }
  };

  const handleCreateOrder = async () => {
    setIsProcessingPayment(true);
    setPaymentError(null);

    try {
      const formattedAddress = `${addressLine}${landmark ? ', ' + landmark : ''}, ${city}, ${stateName} - ${pincode}`;

      // 1. Post order to backend with fully calculated integer amounts
      const orderPayload = {
        userId,
        customerName: fullName || currentUser?.displayName || 'Valued Customer',
        customerPhone: phone || '9876543210',
        customerEmail: currentUser?.email || 'customer@shopkart.in',
        shippingAddress: formattedAddress,
        shippingPincode: pincode,
        shippingCity: city,
        shippingState: stateName,
        items: cart.map((item) => {
          const itemPrice = item.variant?.pricePaise || item.product?.pricePaise || 0;
          return {
            productId: item.productId,
            variantId: item.variantId || null,
            title: item.product?.title || 'Product Item',
            sku: item.variant?.sku || item.product?.sku || 'SK-PROD',
            pricePaise: itemPrice,
            unitPricePaise: itemPrice,
            quantity: item.quantity,
            gstRate: item.product?.gstRate || 18,
          };
        }),
        subtotalPaise: Math.round(subtotalPaise),
        discountPaise: 0,
        gstPaise: Math.round(gstBreakdown.totalGstPaise),
        shippingFeePaise: Math.round(shippingCostPaise),
        totalPaise: Math.round(grandTotalPaise),
        paymentMethod: paymentMethod === 'cod' ? 'cod' : 'razorpay',
      };

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify(orderPayload),
      });

      const orderData = await res.json();
      if (!res.ok) {
        throw new Error(orderData.error || 'Failed to place order');
      }

      const placedOrder: Order = orderData.order || orderData;

      // If Razorpay online payment, verify with simulated signature
      if (paymentMethod.startsWith('razorpay')) {
        const verifyRes = await fetch('/api/payment/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: placedOrder.id,
            razorpayPaymentId: `pay_${Math.random().toString(36).substring(2, 12)}`,
            razorpayOrderId: orderData.razorpayOrderId || `order_${Math.random().toString(36).substring(2, 10)}`,
            razorpaySignature: 'valid_simulated_hmac_signature',
          }),
        });
        if (!verifyRes.ok) {
          throw new Error('Payment verification failed');
        }
      }

      // Order Success!
      setConfirmedOrder(placedOrder);
      clearCart();
      triggerProductsRefresh();
      setStep(4);
      onOrderSuccess(placedOrder);
    } catch (err: any) {
      setPaymentError(err.message || 'Payment failed. Please try again.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs overflow-y-auto">
      <div className="relative bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/80">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-600 text-white flex items-center justify-center font-bold text-sm">
              ₹
            </div>
            <div>
              <h3 className="text-base font-black text-neutral-900 font-sans">
                {step === 4 ? 'Order Confirmed!' : 'Secure Express Checkout'}
              </h3>
              <p className="text-[11px] text-neutral-500 font-medium">
                100% Encrypted • GST-Compliant Indian Billing
              </p>
            </div>
          </div>
          {step !== 4 && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-neutral-200 text-neutral-500 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Stepper (Steps 1 to 3) */}
        {step < 4 && (
          <div className="px-6 py-3 bg-white border-b border-neutral-100 flex items-center justify-between text-xs font-bold">
            <div className={`flex items-center gap-1.5 ${step >= 1 ? 'text-orange-600' : 'text-neutral-400'}`}>
              <span className="w-5 h-5 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center text-[10px]">
                1
              </span>
              <span>Delivery Address</span>
            </div>
            <div className="h-0.5 w-12 bg-neutral-200" />
            <div className={`flex items-center gap-1.5 ${step >= 2 ? 'text-orange-600' : 'text-neutral-400'}`}>
              <span className="w-5 h-5 rounded-full bg-neutral-100 text-neutral-700 flex items-center justify-center text-[10px]">
                2
              </span>
              <span>Shipping</span>
            </div>
            <div className="h-0.5 w-12 bg-neutral-200" />
            <div className={`flex items-center gap-1.5 ${step >= 3 ? 'text-orange-600' : 'text-neutral-400'}`}>
              <span className="w-5 h-5 rounded-full bg-neutral-100 text-neutral-700 flex items-center justify-center text-[10px]">
                3
              </span>
              <span>Payment</span>
            </div>
          </div>
        )}

        {/* Body Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* STEP 1: Address */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-100">
                <h4 className="text-sm font-black text-neutral-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-orange-600" />
                  Where should we send your order?
                </h4>
                <span className="text-[11px] text-neutral-500">Pan-India Delivery</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold text-neutral-700 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-hidden focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-700 block mb-1">
                    Mobile Number (10 digits) *
                  </label>
                  <div className="flex">
                    <span className="px-3 py-2 bg-neutral-200 border border-r-0 border-neutral-300 rounded-l-xl text-xs font-mono font-bold text-neutral-700">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="9876543210"
                      className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-r-xl font-mono focus:outline-hidden focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-neutral-700 block mb-1">
                    House/Flat No., Building & Street Address *
                  </label>
                  <input
                    type="text"
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="e.g. Flat 402, Royal Palms, 12th Main Road, Indiranagar"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-hidden focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-700 block mb-1">Landmark</label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g. Near Metro Station"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-hidden focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-700 block mb-1">
                    PIN Code (6 digits) *
                  </label>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => handlePincodeChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="560001"
                    className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl font-mono focus:outline-hidden focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-700 block mb-1">City *</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-hidden focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-700 block mb-1">State *</label>
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl focus:outline-hidden focus:border-orange-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Shipping Method */}
          {step === 2 && (
            <div className="space-y-4">
              <h4 className="text-sm font-black text-neutral-900 flex items-center gap-2 pb-2 border-b border-neutral-100">
                <Truck className="w-4 h-4 text-orange-600" />
                Select Delivery Speed
              </h4>

              <div className="space-y-3">
                <label
                  onClick={() => setShippingMethod('standard')}
                  className={`p-4 rounded-2xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                    shippingMethod === 'standard'
                      ? 'border-orange-600 bg-orange-50/50'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === 'standard'}
                      onChange={() => setShippingMethod('standard')}
                      className="accent-orange-600"
                    />
                    <div>
                      <p className="text-xs font-black text-neutral-900">Standard Surface Delivery</p>
                      <p className="text-[11px] text-neutral-500">
                        Estimated 3-4 business days (Insured Pan-India)
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-neutral-900">
                    {subtotalPaise >= 49900 ? (
                      <span className="text-emerald-700 font-bold">FREE</span>
                    ) : (
                      '₹49'
                    )}
                  </span>
                </label>

                <label
                  onClick={() => setShippingMethod('express')}
                  className={`p-4 rounded-2xl border-2 flex items-center justify-between cursor-pointer transition-all ${
                    shippingMethod === 'express'
                      ? 'border-orange-600 bg-orange-50/50'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shipping"
                      checked={shippingMethod === 'express'}
                      onChange={() => setShippingMethod('express')}
                      className="accent-orange-600"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs font-black text-neutral-900">Express Priority Air Shipping</p>
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-1.5 py-0.2 rounded-sm">
                          Fastest
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500">Next-day arrival for metro cities</p>
                    </div>
                  </div>
                  <span className="text-xs font-black text-neutral-900">₹99</span>
                </label>
              </div>

              {/* Delivery destination summary */}
              <div className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-600">
                <p className="font-bold text-neutral-900">Delivering to:</p>
                <p>{fullName} ({phone})</p>
                <p className="text-neutral-500">{addressLine}, {city}, {stateName} - {pincode}</p>
              </div>
            </div>
          )}

          {/* STEP 3: Payment */}
          {step === 3 && (
            <div className="space-y-4">
              <h4 className="text-sm font-black text-neutral-900 flex items-center gap-2 pb-2 border-b border-neutral-100">
                <CreditCard className="w-4 h-4 text-orange-600" />
                Select Payment Mode (100% Secure)
              </h4>

              <div className="space-y-3">
                {/* 1. UPI (GPay, PhonePe, Paytm) */}
                <div
                  onClick={() => setPaymentMethod('razorpay_upi')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'razorpay_upi'
                      ? 'border-orange-600 bg-orange-50/40'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        checked={paymentMethod === 'razorpay_upi'}
                        onChange={() => setPaymentMethod('razorpay_upi')}
                        className="accent-orange-600"
                      />
                      <div>
                        <p className="text-xs font-black text-neutral-900 flex items-center gap-1.5">
                          <Smartphone className="w-4 h-4 text-orange-600" />
                          UPI Instant Payment (Zero Surcharge)
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          Google Pay, PhonePe, Paytm, BHIM & Any UPI ID
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md">
                      Instant Approval
                    </span>
                  </div>

                  {paymentMethod === 'razorpay_upi' && (
                    <div className="mt-3 pt-3 border-t border-orange-200/60 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setUpiApp('gpay')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                          upiApp === 'gpay'
                            ? 'bg-neutral-900 text-white border-neutral-900'
                            : 'bg-white text-neutral-700 border-neutral-300'
                        }`}
                      >
                        Google Pay
                      </button>
                      <button
                        type="button"
                        onClick={() => setUpiApp('phonepe')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                          upiApp === 'phonepe'
                            ? 'bg-neutral-900 text-white border-neutral-900'
                            : 'bg-white text-neutral-700 border-neutral-300'
                        }`}
                      >
                        PhonePe
                      </button>
                      <button
                        type="button"
                        onClick={() => setUpiApp('paytm')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                          upiApp === 'paytm'
                            ? 'bg-neutral-900 text-white border-neutral-900'
                            : 'bg-white text-neutral-700 border-neutral-300'
                        }`}
                      >
                        Paytm UPI
                      </button>
                    </div>
                  )}
                </div>

                {/* 2. Cards & NetBanking */}
                <div
                  onClick={() => setPaymentMethod('razorpay_card')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'razorpay_card'
                      ? 'border-orange-600 bg-orange-50/40'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        checked={paymentMethod === 'razorpay_card'}
                        onChange={() => setPaymentMethod('razorpay_card')}
                        className="accent-orange-600"
                      />
                      <div>
                        <p className="text-xs font-black text-neutral-900 flex items-center gap-1.5">
                          <CreditCard className="w-4 h-4 text-blue-600" />
                          Credit / Debit Card / NetBanking
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          RuPay, Visa, Mastercard & 50+ Indian NetBanking banks
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] text-neutral-500 font-mono">128-bit SSL</span>
                  </div>
                </div>

                {/* 3. Cash on Delivery (COD) */}
                <div
                  onClick={() => setPaymentMethod('cod')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    paymentMethod === 'cod'
                      ? 'border-orange-600 bg-orange-50/40'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        checked={paymentMethod === 'cod'}
                        onChange={() => setPaymentMethod('cod')}
                        className="accent-orange-600"
                      />
                      <div>
                        <p className="text-xs font-black text-neutral-900 flex items-center gap-1.5">
                          <Banknote className="w-4 h-4 text-emerald-600" />
                          Cash on Delivery (Pay at Doorstep)
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          Pay cash or scan QR when delivery agent arrives
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order total recap */}
              <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-1.5 text-xs">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal ({cart.length} items)</span>
                  <span className="font-semibold">{formatINR(subtotalPaise)}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>GST (18% included)</span>
                  <span>{formatINR(gstBreakdown.totalGstPaise)}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Shipping Fee</span>
                  <span>{shippingCostPaise === 0 ? 'FREE' : formatINR(shippingCostPaise)}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-neutral-900 pt-2 border-t border-neutral-200">
                  <span>Amount to Pay</span>
                  <span className="text-orange-600 text-base">{formatINR(grandTotalPaise)}</span>
                </div>
              </div>

              {paymentError && (
                <p className="text-xs text-rose-600 font-bold p-3 bg-rose-50 rounded-xl border border-rose-200">
                  {paymentError}
                </p>
              )}
            </div>
          )}

          {/* STEP 4: Order Confirmed Screen */}
          {step === 4 && confirmedOrder && (
            <div className="text-center py-6 space-y-5">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="text-xs font-bold text-emerald-700 uppercase tracking-widest block mb-1">
                  Order Successfully Placed!
                </span>
                <h2 className="text-2xl font-black text-neutral-900 font-sans">
                  Order #{confirmedOrder.orderNumber}
                </h2>
                <p className="text-xs text-neutral-500 mt-1">
                  A GST tax invoice has been generated and sent to your registered details.
                </p>
              </div>

              {/* Order Quick Summary Card */}
              <div className="max-w-md mx-auto p-4 rounded-2xl bg-neutral-50 border border-neutral-200 text-left space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Total Paid (INR):</span>
                  <span className="font-black text-neutral-900">{formatINR(confirmedOrder.totalPaise)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Payment Status:</span>
                  <span className="font-bold text-emerald-700 capitalize">{confirmedOrder.paymentStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Live Status:</span>
                  <span className="font-bold text-orange-600 uppercase tracking-wide">
                    {confirmedOrder.orderStatus}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Delivery Address:</span>
                  <span className="text-neutral-900 text-right truncate max-w-[200px]">
                    {confirmedOrder.shippingCity}, {confirmedOrder.shippingState} ({confirmedOrder.shippingPincode})
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  onClick={onClose}
                  className="w-full sm:w-auto px-6 py-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer controls */}
        {step < 4 && (
          <div className="px-6 py-4 border-t border-neutral-100 bg-neutral-50 flex items-center justify-between">
            {step > 1 ? (
              <button
                onClick={() => setStep((s) => (s - 1) as any)}
                className="px-4 py-2 rounded-xl border border-neutral-300 text-neutral-700 text-xs font-bold hover:bg-neutral-100 flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                onClick={() => {
                  if (!fullName || !phone || !addressLine || pincode.length !== 6) {
                    alert('Please fill out all required address fields with a valid 6-digit Pincode.');
                    return;
                  }
                  setStep((s) => (s + 1) as any);
                }}
                className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleCreateOrder}
                disabled={isProcessingPayment}
                className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>
                  {isProcessingPayment
                    ? 'Processing Payment...'
                    : `Pay ${formatINR(grandTotalPaise)} Now`}
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
