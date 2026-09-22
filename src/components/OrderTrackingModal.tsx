import React from 'react';
import { Order } from '../types.ts';
import { formatINR } from '../utils/currency.ts';
import {
  X,
  CheckCircle2,
  Package,
  Truck,
  MapPin,
  Clock,
  ShieldCheck,
  FileText,
} from 'lucide-react';

interface OrderTrackingModalProps {
  order: Order;
  onClose: () => void;
  onViewInvoice: () => void;
}

export const OrderTrackingModal: React.FC<OrderTrackingModalProps> = ({
  order,
  onClose,
  onViewInvoice,
}) => {
  const steps = [
    { key: 'placed', label: 'Order Placed', desc: 'Received & verified', icon: Clock },
    { key: 'packed', label: 'Packed & Quality Checked', desc: 'BLR-01 Fulfillment Hub', icon: Package },
    { key: 'shipped', label: 'Shipped', desc: 'In transit via BlueDart Air', icon: Truck },
    { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'With local courier hero', icon: MapPin },
    { key: 'delivered', label: 'Delivered', desc: 'Delivered to doorstep', icon: CheckCircle2 },
  ];

  const currentStatusIndex = (() => {
    switch (order.orderStatus) {
      case 'placed':
        return 0;
      case 'packed':
        return 1;
      case 'shipped':
        return 2;
      case 'out_for_delivery':
        return 3;
      case 'delivered':
        return 4;
      default:
        return 0;
    }
  })();

  const trackingAwb = `BD-IN-${order.orderNumber.replace('SK-', '8472-')}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-neutral-900 font-sans">
                Live Package Tracking
              </h3>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                Live SSE Synced
              </span>
            </div>
            <p className="text-xs text-neutral-500 font-mono">
              AWB: {trackingAwb} • Order #{order.orderNumber}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-neutral-200 text-neutral-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Status banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-600 text-white flex items-center justify-between shadow-md">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-200 block">
                Current Delivery Stage
              </span>
              <h4 className="text-lg font-black capitalize font-sans">
                {order.orderStatus.replace(/_/g, ' ')}
              </h4>
              <p className="text-xs text-amber-100 mt-0.5">
                Estimated arrival in {order.shippingCity}, {order.shippingState} by tomorrow evening
              </p>
            </div>
            <Truck className="w-10 h-10 text-white/80" />
          </div>

          {/* Stepper */}
          <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-neutral-200">
            {steps.map((step, idx) => {
              const isCompleted = idx <= currentStatusIndex;
              const isCurrent = idx === currentStatusIndex;
              const IconComp = step.icon;

              return (
                <div key={step.key} className="relative flex items-start gap-4">
                  {/* Step indicator dot */}
                  <div
                    className={`absolute -left-6 sm:-left-8 w-6 sm:w-7 h-6 sm:h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-xs ${
                      isCurrent
                        ? 'bg-orange-600 text-white ring-4 ring-orange-100 scale-110'
                        : isCompleted
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white border-2 border-neutral-300 text-neutral-400'
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5" />
                  </div>

                  {/* Step text */}
                  <div className="pt-0.5">
                    <p
                      className={`text-xs font-bold leading-none ${
                        isCurrent
                          ? 'text-orange-600 text-sm'
                          : isCompleted
                          ? 'text-neutral-900'
                          : 'text-neutral-400'
                      }`}
                    >
                      {step.label}
                    </p>
                    <p className="text-[11px] text-neutral-500 mt-1">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Delivery & Items Summary */}
          <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-neutral-500">Destination:</span>
              <span className="font-semibold text-neutral-900 text-right">
                {order.shippingAddress}, {order.shippingCity} - {order.shippingPincode}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Contact:</span>
              <span className="font-semibold text-neutral-900">{order.shippingName} (+91 {order.shippingPhone})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Total Value:</span>
              <span className="font-black text-neutral-900">{formatINR(order.totalPaise)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-neutral-100 bg-neutral-50 flex items-center justify-between">
          <button
            onClick={onViewInvoice}
            className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 text-orange-400" />
            <span>Download GST Invoice</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-neutral-600 hover:text-neutral-900 cursor-pointer"
          >
            Close Tracker
          </button>
        </div>
      </div>
    </div>
  );
};
