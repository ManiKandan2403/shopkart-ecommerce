import React from 'react';
import { Order, OrderItem } from '../types.ts';
import { formatINR, numberToINRWords, getGSTBreakdownFromGross } from '../utils/currency.ts';
import { X, Printer, Download, ShieldCheck } from 'lucide-react';

interface GstInvoiceModalProps {
  order: Order;
  onClose: () => void;
}

export const GstInvoiceModal: React.FC<GstInvoiceModalProps> = ({ order, onClose }) => {
  const isInterState = order.shippingState?.toLowerCase() !== 'karnataka';
  const gstBreakdown = getGSTBreakdownFromGross(order.subtotalPaise, 18, isInterState);

  const handlePrint = () => {
    window.print();
  };

  const invoiceNumber = `INV-2026-${order.orderNumber.replace('SK-', '')}`;
  const orderDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white">
      <div className="relative bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[94vh] flex flex-col print:max-h-none print:shadow-none print:rounded-none">
        {/* Modal Action Bar (Hidden on print) */}
        <div className="px-6 py-3 border-b border-neutral-200 bg-neutral-50 flex items-center justify-between print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-neutral-800">
              Tax Invoice for Order #{order.orderNumber}
            </span>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
              GST Compliant
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-neutral-200 text-neutral-600 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Printable Document */}
        <div className="p-8 overflow-y-auto flex-1 font-sans text-neutral-800 text-xs leading-relaxed print:p-4">
          {/* Top Header */}
          <div className="flex justify-between items-start border-b-2 border-orange-600 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-orange-600 text-white font-black text-lg flex items-center justify-center">
                  ₹
                </div>
                <span className="text-2xl font-black tracking-tight text-neutral-900">
                  Shop<span className="text-orange-600">Kart</span> India
                </span>
              </div>
              <p className="text-neutral-500 text-[11px] mt-1">
                ShopKart E-Commerce Solutions Private Limited
              </p>
              <p className="text-neutral-500 text-[11px]">
                Plot 42, Outer Ring Road, Bellandur, Bengaluru, Karnataka - 560103
              </p>
              <p className="text-neutral-900 font-bold text-[11px] mt-0.5">
                GSTIN: 29AAAAA0000A1Z5 (Karnataka) | CIN: U51909KA2024PTC123456
              </p>
            </div>

            <div className="text-right">
              <span className="inline-block bg-orange-50 text-orange-800 border border-orange-200 px-3 py-1 rounded-md font-black text-xs uppercase tracking-wider mb-2">
                TAX INVOICE
              </span>
              <p className="text-neutral-500">Invoice No: <strong className="text-neutral-900">{invoiceNumber}</strong></p>
              <p className="text-neutral-500">Order Ref: <strong className="text-neutral-900">{order.orderNumber}</strong></p>
              <p className="text-neutral-500">Invoice Date: <strong className="text-neutral-900">{orderDate}</strong></p>
              <p className="text-neutral-500">Place of Supply: <strong className="text-neutral-900">{order.shippingState || 'Karnataka'}</strong></p>
            </div>
          </div>

          {/* Billing & Shipping Addresses */}
          <div className="grid grid-cols-2 gap-6 my-5 p-4 rounded-xl bg-neutral-50 border border-neutral-200">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-orange-700 block mb-1">
                Billed To & Shipped To:
              </span>
              <p className="font-bold text-neutral-900 text-sm">{order.shippingName}</p>
              <p className="text-neutral-600">{order.shippingAddress}</p>
              <p className="text-neutral-600">
                {order.shippingCity}, {order.shippingState} - {order.shippingPincode}
              </p>
              <p className="text-neutral-600 mt-0.5">Phone: +91 {order.shippingPhone}</p>
              <p className="text-neutral-400 text-[10px] mt-1">Customer Type: Consumer (B2C)</p>
            </div>

            <div className="border-l border-neutral-200 pl-6">
              <span className="text-[10px] font-black uppercase tracking-wider text-orange-700 block mb-1">
                Dispatch & Transport:
              </span>
              <p className="text-neutral-700">Dispatch Hub: <strong>ShopKart Central Fulfilment (BLR-01)</strong></p>
              <p className="text-neutral-700">Carrier: <strong>BlueDart Express Logistics</strong></p>
              <p className="text-neutral-700">Payment Status: <strong className="uppercase text-emerald-700">{order.paymentStatus}</strong> ({order.paymentMethod.toUpperCase()})</p>
              <p className="text-neutral-700">Reverse Charge Applicable: <strong>No</strong></p>
            </div>
          </div>

          {/* Items Table */}
          <div className="border border-neutral-300 rounded-xl overflow-hidden my-4">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-100 text-neutral-900 font-bold text-[11px] border-b border-neutral-300">
                  <th className="p-2.5 w-10 text-center">#</th>
                  <th className="p-2.5">Item Description</th>
                  <th className="p-2.5 text-center">HSN Code</th>
                  <th className="p-2.5 text-center">Qty</th>
                  <th className="p-2.5 text-right">Unit Price (₹)</th>
                  <th className="p-2.5 text-right">Taxable Value (₹)</th>
                  <th className="p-2.5 text-center">GST %</th>
                  <th className="p-2.5 text-right">Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-[11px]">
                {order.items && order.items.length > 0 ? (
                  order.items.map((item, idx) => {
                    const itemPrice = item.pricePaise ?? item.unitPricePaise ?? 0;
                    const itemGst = item.gstRate ?? 18;
                    const itemTitle = item.title ?? item.productTitle ?? 'Product Item';
                    const lineGrossPaise = itemPrice * item.quantity;
                    const lineTaxablePaise = Math.round((lineGrossPaise * 100) / (100 + itemGst));
                    const hsn = item.sku?.startsWith('TECH')
                      ? '8517'
                      : item.sku?.startsWith('ETH')
                      ? '6205'
                      : item.sku?.startsWith('COOK')
                      ? '7323'
                      : item.sku?.startsWith('AYUR')
                      ? '3304'
                      : '0910';

                    return (
                      <tr key={item.id || idx}>
                        <td className="p-2.5 text-center text-neutral-500">{idx + 1}</td>
                        <td className="p-2.5 font-medium text-neutral-900">
                          {itemTitle}
                          {item.sku && (
                            <span className="block text-[10px] text-neutral-400 font-mono">
                              SKU: {item.sku}
                            </span>
                          )}
                        </td>
                        <td className="p-2.5 text-center font-mono">{hsn}</td>
                        <td className="p-2.5 text-center font-bold">{item.quantity}</td>
                        <td className="p-2.5 text-right font-mono">{formatINR(itemPrice)}</td>
                        <td className="p-2.5 text-right font-mono">{formatINR(lineTaxablePaise)}</td>
                        <td className="p-2.5 text-center">{itemGst}%</td>
                        <td className="p-2.5 text-right font-bold font-mono">{formatINR(lineGrossPaise)}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="p-4 text-center text-neutral-400">
                      Product details recorded on database
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Tax Breakdown & Totals */}
          <div className="grid grid-cols-12 gap-6 mt-4">
            <div className="col-span-7 space-y-2">
              <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-[11px] space-y-1">
                <p className="font-bold text-neutral-900">Amount in Words:</p>
                <p className="text-orange-950 font-serif italic text-xs capitalize">
                  {numberToINRWords(order.totalPaise)}
                </p>
              </div>

              <div className="p-3 rounded-xl border border-neutral-200 text-[10px] text-neutral-500 space-y-1">
                <p className="font-bold text-neutral-800">Terms & Conditions:</p>
                <p>1. Goods once sold are covered under ShopKart 7-Day Hassle-Free Replacement Policy.</p>
                <p>2. This is a computer-generated tax invoice and requires no physical signature under Indian Information Technology Act, 2000.</p>
              </div>
            </div>

            <div className="col-span-5 space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Total Taxable Amount:</span>
                <span className="font-mono font-semibold">{formatINR(gstBreakdown.taxableAmountPaise)}</span>
              </div>

              {isInterState ? (
                <div className="flex justify-between py-1 border-b border-neutral-100">
                  <span className="text-neutral-500">Integrated GST (IGST 18%):</span>
                  <span className="font-mono font-semibold">{formatINR(gstBreakdown.igstPaise)}</span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between py-1 border-b border-neutral-100">
                    <span className="text-neutral-500">Central GST (CGST 9%):</span>
                    <span className="font-mono font-semibold">{formatINR(gstBreakdown.cgstPaise)}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-neutral-100">
                    <span className="text-neutral-500">State GST (SGST 9%):</span>
                    <span className="font-mono font-semibold">{formatINR(gstBreakdown.sgstPaise)}</span>
                  </div>
                </>
              )}

              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Total Tax (GST):</span>
                <span className="font-mono font-semibold">{formatINR(gstBreakdown.totalGstPaise)}</span>
              </div>

              <div className="flex justify-between py-1 border-b border-neutral-100">
                <span className="text-neutral-500">Shipping & Handling:</span>
                <span className="font-mono font-semibold">
                  {order.shippingFeePaise === 0 ? 'FREE' : formatINR(order.shippingFeePaise)}
                </span>
              </div>

              <div className="flex justify-between py-2 border-t-2 border-neutral-900 text-sm font-black text-neutral-900">
                <span>Grand Total (INR):</span>
                <span className="text-orange-600 text-base">{formatINR(order.totalPaise)}</span>
              </div>
            </div>
          </div>

          {/* Authorized signatory footer */}
          <div className="mt-8 pt-4 border-t border-neutral-200 flex justify-between items-end">
            <div className="text-[10px] text-neutral-400">
              <p>Generated on ShopKart India Cloud Platform</p>
              <p>Certified 100% Tax Compliant System</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-bold text-neutral-900">For ShopKart India Pvt Ltd</p>
              <div className="w-32 h-10 border-b border-neutral-400 my-1 mx-auto" />
              <p className="text-[10px] text-neutral-500">Authorized Signatory</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
