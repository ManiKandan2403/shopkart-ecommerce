import React, { useState, useEffect } from 'react';
import { Order } from '../types.ts';
import { useShop } from '../context/ShopContext.tsx';
import { formatINR } from '../utils/currency.ts';
import { ShoppingBag, Truck, FileText, ArrowRight, Clock, ShieldCheck } from 'lucide-react';

interface OrdersPageProps {
  onTrackOrder: (order: Order) => void;
  onViewInvoice: (order: Order) => void;
}

export const OrdersPage: React.FC<OrdersPageProps> = ({ onTrackOrder, onViewInvoice }) => {
  const { userId, setActiveView } = useShop();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`/api/orders?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [userId]);

  return (
    <div className="max-w-4xl mx-auto my-8 px-4 sm:px-0 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight font-sans">
            My Orders & Tax Invoices
          </h1>
          <p className="text-xs text-neutral-500 font-medium">
            Real-time status tracking, GST invoices, and item summaries
          </p>
        </div>
        <button
          onClick={() => setActiveView('listing')}
          className="text-xs font-bold text-orange-600 hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>Continue Shopping</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {isLoading ? (
        <div className="py-20 text-center text-xs text-neutral-500">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-neutral-50 rounded-3xl border border-neutral-200 space-y-3">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-neutral-900">No orders found yet</h3>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            Explore our curated Indian products and place your first order with code WELCOME100!
          </p>
          <button
            onClick={() => setActiveView('listing')}
            className="mt-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Explore Catalog
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const formattedDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs overflow-hidden transition-all hover:border-orange-200"
              >
                {/* Order card top bar */}
                <div className="p-4 bg-neutral-50/80 border-b border-neutral-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-black text-neutral-900">
                      Order #{order.orderNumber}
                    </span>
                    <span className="text-neutral-400">•</span>
                    <span className="text-neutral-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formattedDate}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        order.orderStatus === 'delivered'
                          ? 'bg-emerald-100 text-emerald-800'
                          : order.orderStatus === 'shipped'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {order.orderStatus.replace(/_/g, ' ')}
                    </span>
                    <span className="bg-neutral-200 text-neutral-700 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase">
                      {order.paymentMethod}
                    </span>
                  </div>
                </div>

                {/* Items preview & details */}
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-neutral-500">
                      Delivering to:{' '}
                      <strong className="text-neutral-900">
                        {order.shippingCity}, {order.shippingState} ({order.shippingPincode})
                      </strong>
                    </p>
                    <p className="text-sm font-black text-neutral-900 font-sans">
                      Total: {formatINR(order.totalPaise)}{' '}
                      <span className="text-[11px] font-normal text-neutral-400">
                        (incl. ₹{((order.totalGstPaise || 0) / 100).toFixed(0)} GST)
                      </span>
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => onTrackOrder(order)}
                      className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>Track Package</span>
                    </button>
                    <button
                      onClick={() => onViewInvoice(order)}
                      className="px-3.5 py-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-neutral-600" />
                      <span>Tax Invoice</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
