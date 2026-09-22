import React, { useState, useEffect } from 'react';
import { Product, Order, Category } from '../types.ts';
import { formatINR } from '../utils/currency.ts';
import { useShop } from '../context/ShopContext.tsx';
import {
  Store,
  DollarSign,
  Package,
  ShoppingBag,
  TrendingUp,
  Download,
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { triggerProductsRefresh } = useShop();

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'new_product'>('orders');

  // Form for new product
  const [newTitle, setNewTitle] = useState('');
  const [newBrand, setNewBrand] = useState('');
  const [newCategoryId, setNewCategoryId] = useState<number>(1);
  const [newPriceINR, setNewPriceINR] = useState<number>(2499);
  const [newMrpINR, setNewMrpINR] = useState<number>(4999);
  const [newStock, setNewStock] = useState<number>(25);
  const [newGstRate, setNewGstRate] = useState<number>(18);
  const [newDescription, setNewDescription] = useState('');
  const [newFeatures, setNewFeatures] = useState('');
  const [newImageUrl, setNewImageUrl] = useState(
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800'
  );

  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [adminNotification, setAdminNotification] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [ordersRes, prodsRes, catsRes] = await Promise.all([
        fetch('/api/orders'),
        fetch('/api/products'),
        fetch('/api/categories'),
      ]);

      if (ordersRes.ok) setOrders(await ordersRes.json());
      if (prodsRes.ok) setProducts(await prodsRes.json());
      if (catsRes.ok) setCategories(await catsRes.json());
    } catch (err) {
      console.error('Failed to load admin data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalRevenuePaise = orders.reduce((sum, o) => sum + (o.totalPaise || 0), 0);
  const totalStockUnits = products.reduce((sum, p) => sum + (p.stock || 0), 0);

  // Handle Order Status Update (Emits Real-time SSE!)
  const handleUpdateOrderStatus = async (orderId: number, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setAdminNotification(`Order status updated to ${status.toUpperCase()} & broadcasted via SSE!`);
        loadData();
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  // Generate AI SEO Description using Gemini API
  const handleGenerateAiDescription = async () => {
    if (!newTitle.trim()) {
      alert('Please enter a product title first (e.g., Pure Mulberry Silk Kurta or Tri-Ply Kadhai).');
      return;
    }
    setIsGeneratingAi(true);
    try {
      const selectedCat = categories.find((c) => c.id === newCategoryId)?.name || 'General';
      const res = await fetch('/api/ai/generate-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle,
          category: selectedCat,
          keyFeatures: newFeatures ? newFeatures.split('\n') : ['Authentic craftsmanship', 'GST certified', 'Pan-India reach'],
          targetAudience: 'Indian festive and daily e-commerce shoppers',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setNewDescription(data.description || '');
        if (data.features && Array.isArray(data.features)) {
          setNewFeatures(data.features.join('\n'));
        }
        setAdminNotification('Gemini AI generated description & SEO features!');
      }
    } catch (err) {
      console.error('AI generation failed:', err);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // Create Product in Cloud SQL
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProduct(true);
    try {
      const slug = newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50);
      const sku = `SK-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      const payload = {
        title: newTitle,
        slug: `${slug}-${Date.now().toString().slice(-4)}`,
        brand: newBrand || 'ShopKart Select',
        categoryId: newCategoryId,
        sku,
        description: newDescription || `${newTitle} curated for Indian homes.`,
        pricePaise: newPriceINR * 100,
        mrpPaise: newMrpINR * 100,
        stock: newStock,
        gstRate: newGstRate,
        isFeatured: true,
        isFlashSale: false,
        images: [newImageUrl],
        features: newFeatures ? newFeatures.split('\n').filter(Boolean) : ['Original Guarantee', 'GST Included'],
      };

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setAdminNotification(`Product "${newTitle}" created successfully in Cloud SQL!`);
        triggerProductsRefresh();
        loadData();
        setActiveTab('products');
        setNewTitle('');
        setNewBrand('');
        setNewDescription('');
        setNewFeatures('');
      }
    } catch (err) {
      console.error('Failed to create product:', err);
    } finally {
      setIsSavingProduct(false);
    }
  };

  // Google Sheets Sales Export
  const handleExportSalesReport = () => {
    window.location.href = '/api/workspace/export-sales';
  };

  return (
    <div className="max-w-7xl mx-auto my-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold">
              <Store className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-black text-neutral-900 tracking-tight font-sans">
              ShopKart Seller & Operations Hub
            </h1>
          </div>
          <p className="text-xs text-neutral-500 font-medium mt-0.5">
            Cloud SQL PostgreSQL real-time control center • GST reporting & instant SSE dispatch
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportSalesReport}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export to Google Sheets (CSV)</span>
          </button>
          <button
            onClick={loadData}
            className="p-2 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl transition-colors cursor-pointer"
            title="Refresh data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {adminNotification && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{adminNotification}</span>
          </div>
          <button onClick={() => setAdminNotification(null)} className="text-emerald-900 hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
            Total Revenue (INR)
          </span>
          <p className="text-2xl font-black text-neutral-900 font-sans">
            {formatINR(totalRevenuePaise)}
          </p>
          <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            +18.4% this festive week
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
            Total Orders Logged
          </span>
          <p className="text-2xl font-black text-neutral-900 font-sans">{orders.length}</p>
          <span className="text-[10px] text-neutral-500">Pan-India shipments</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
            Active Catalog Items
          </span>
          <p className="text-2xl font-black text-neutral-900 font-sans">{products.length}</p>
          <span className="text-[10px] text-neutral-500">{totalStockUnits} units in warehouse</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-neutral-200 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">
            Database Status
          </span>
          <p className="text-base font-black text-emerald-700 flex items-center gap-1.5 font-sans">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Cloud SQL Active
          </p>
          <span className="text-[10px] text-neutral-500">PostgreSQL (asia-southeast1)</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-200 text-xs font-bold">
        <button
          onClick={() => setActiveTab('orders')}
          className={`pb-3 px-3 transition-colors cursor-pointer ${
            activeTab === 'orders'
              ? 'border-b-2 border-orange-600 text-orange-600'
              : 'text-neutral-500 hover:text-neutral-800'
          }`}
        >
          Customer Orders & Dispatch ({orders.length})
        </button>
        <button
          onClick={() => setActiveTab('products')}
          className={`pb-3 px-3 transition-colors cursor-pointer ${
            activeTab === 'products'
              ? 'border-b-2 border-orange-600 text-orange-600'
              : 'text-neutral-500 hover:text-neutral-800'
          }`}
        >
          Inventory Catalog ({products.length})
        </button>
        <button
          onClick={() => setActiveTab('new_product')}
          className={`pb-3 px-3 transition-colors cursor-pointer flex items-center gap-1 ${
            activeTab === 'new_product'
              ? 'border-b-2 border-orange-600 text-orange-600'
              : 'text-neutral-500 hover:text-neutral-800'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Product with Gemini AI</span>
        </button>
      </div>

      {/* TAB 1: Real-time Orders Management */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs overflow-hidden">
          <div className="p-4 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-neutral-800">
              Live Fulfillment Orders
            </span>
            <span className="text-[11px] text-neutral-500">
              Updating status will broadcast an SSE event to the customer
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-neutral-100 text-neutral-700 font-bold border-b border-neutral-200">
                  <th className="p-3">Order Number</th>
                  <th className="p-3">Customer & Location</th>
                  <th className="p-3">Total Amount</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3">Dispatch Status (SSE Action)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-neutral-400">
                      No orders placed yet
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id} className="hover:bg-neutral-50/80">
                      <td className="p-3 font-mono font-bold text-neutral-900">
                        {o.orderNumber}
                      </td>
                      <td className="p-3">
                        <p className="font-semibold text-neutral-900">{o.shippingName}</p>
                        <p className="text-[11px] text-neutral-500">
                          {o.shippingCity}, {o.shippingState} - {o.shippingPincode}
                        </p>
                      </td>
                      <td className="p-3 font-mono font-bold text-neutral-900">
                        {formatINR(o.totalPaise)}
                      </td>
                      <td className="p-3">
                        <span className="capitalize text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-sm font-semibold">
                          {o.paymentStatus} ({o.paymentMethod})
                        </span>
                      </td>
                      <td className="p-3">
                        <select
                          value={o.orderStatus}
                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                          className="bg-white border border-neutral-300 rounded-lg px-2.5 py-1 text-xs font-bold text-neutral-800 cursor-pointer focus:border-orange-500"
                        >
                          <option value="placed">Placed</option>
                          <option value="packed">Packed (BLR-01 Hub)</option>
                          <option value="shipped">Shipped (BlueDart Air)</option>
                          <option value="out_for_delivery">Out for Delivery</option>
                          <option value="delivered">Delivered ✅</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Catalog Management */}
      {activeTab === 'products' && (
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs overflow-hidden">
          <div className="p-4 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-neutral-800">
              Live Cloud SQL Products ({products.length})
            </span>
            <button
              onClick={() => setActiveTab('new_product')}
              className="px-3 py-1.5 bg-orange-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-neutral-100 text-neutral-700 font-bold border-b border-neutral-200">
                  <th className="p-3">Item</th>
                  <th className="p-3">Brand</th>
                  <th className="p-3">Price (₹)</th>
                  <th className="p-3">MRP (₹)</th>
                  <th className="p-3">Stock Units</th>
                  <th className="p-3">GST Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50">
                    <td className="p-3 font-semibold text-neutral-900 max-w-xs truncate">
                      {p.title}
                    </td>
                    <td className="p-3 uppercase text-neutral-600 font-semibold">{p.brand}</td>
                    <td className="p-3 font-mono font-bold text-neutral-900">{formatINR(p.pricePaise)}</td>
                    <td className="p-3 font-mono text-neutral-400 line-through">{formatINR(p.mrpPaise)}</td>
                    <td className="p-3">
                      <span className={`font-mono font-bold ${p.stock <= 5 ? 'text-rose-600' : 'text-neutral-800'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="p-3 font-mono">{p.gstRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Add Product with Gemini AI */}
      {activeTab === 'new_product' && (
        <div className="max-w-3xl bg-white rounded-3xl border border-neutral-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-orange-600" />
              <h2 className="text-xl font-black text-neutral-900 font-sans">
                Add New Product with Gemini AI
              </h2>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              Provide basic info and let Gemini generate SEO-optimized product copy and features!
            </p>
          </div>

          <form onSubmit={handleCreateProduct} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-neutral-800 block mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Kashmiri Pure Pashmina Shawl (Hand-Spun)"
                  required
                  className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl focus:border-orange-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-800 block mb-1">Brand Name *</label>
                <input
                  type="text"
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                  placeholder="e.g. Kashmir Artisanal Guild"
                  required
                  className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-800 block mb-1">Category *</label>
                <select
                  value={newCategoryId}
                  onChange={(e) => setNewCategoryId(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl font-medium"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-800 block mb-1">
                  Price in Rupees (₹) *
                </label>
                <input
                  type="number"
                  value={newPriceINR}
                  onChange={(e) => setNewPriceINR(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-800 block mb-1">
                  MRP in Rupees (₹) *
                </label>
                <input
                  type="number"
                  value={newMrpINR}
                  onChange={(e) => setNewMrpINR(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-800 block mb-1">Stock Quantity</label>
                <input
                  type="number"
                  value={newStock}
                  onChange={(e) => setNewStock(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-800 block mb-1">GST Rate (%)</label>
                <select
                  value={newGstRate}
                  onChange={(e) => setNewGstRate(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl"
                >
                  <option value={5}>5% (Apparel under ₹1000, Spices)</option>
                  <option value={12}>12% (Apparel above ₹1000, Ghee)</option>
                  <option value={18}>18% (Electronics, Cookware, Standard)</option>
                  <option value={28}>28% (Luxury, Premium Tech)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-neutral-800 block mb-1">Image URL</label>
                <input
                  type="url"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl font-mono"
                />
              </div>
            </div>

            {/* AI Action button */}
            <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-between">
              <div>
                <span className="text-xs font-black text-orange-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-orange-600 animate-pulse" />
                  Auto-generate Description & Features with Gemini AI
                </span>
                <p className="text-[11px] text-orange-800">
                  Crafts compelling Indian e-commerce descriptions with SEO tags
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateAiDescription}
                disabled={isGeneratingAi}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {isGeneratingAi ? 'Generating...' : 'Generate with AI'}
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-800 block mb-1">
                Description
              </label>
              <textarea
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl focus:border-orange-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-800 block mb-1">
                Key Features (one per line)
              </label>
              <textarea
                value={newFeatures}
                onChange={(e) => setNewFeatures(e.target.value)}
                rows={3}
                placeholder="GI tagged authenticity&#10;100% pure virgin silk&#10;Includes certificate of origin"
                className="w-full px-3 py-2 text-xs bg-neutral-50 border border-neutral-300 rounded-xl focus:border-orange-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingProduct}
              className="w-full py-3.5 bg-neutral-900 hover:bg-orange-600 text-white rounded-xl text-xs font-bold shadow-md transition-colors cursor-pointer"
            >
              {isSavingProduct ? 'Saving to Cloud SQL...' : 'Publish Product to ShopKart Catalog'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
