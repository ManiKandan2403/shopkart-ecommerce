export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  icon: string | null;
  image: string | null;
}

export interface ProductVariant {
  id: number;
  productId: number;
  sku: string;
  size: string | null;
  color: string | null;
  colorHex: string | null;
  pricePaise: number | null;
  mrpPaise: number | null;
  stock: number;
}

export interface Product {
  id: number;
  title: string;
  slug: string;
  brand: string;
  sku?: string;
  description: string;
  categoryId: number | null;
  category?: Category;
  mrpPaise: number;
  pricePaise: number;
  gstRate: number; // e.g. 18
  rating: number;
  reviewCount: number;
  imagesJson: string; // JSON string array
  featuresJson?: string | null; // JSON string array
  isFeatured: boolean;
  isFlashSale: boolean;
  stock: number;
  variants?: ProductVariant[];
  createdAt?: string;
}

export interface CartItem {
  id: number;
  userId: string;
  productId: number;
  variantId: number | null;
  quantity: number;
  product: Product;
  variant?: ProductVariant | null;
}

export interface Address {
  id?: number;
  userId: string;
  name: string;
  phone: string;
  street: string;
  landmark?: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface Coupon {
  id: number;
  code: string;
  description: string | null;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderPaise: number;
  maxDiscountPaise: number | null;
  isActive: boolean;
}

export interface OrderItem {
  id?: number;
  orderId?: number;
  productId: number;
  variantId?: number | null;
  title?: string;
  productTitle: string;
  sku?: string;
  variantInfo?: string | null;
  unitPricePaise: number;
  pricePaise?: number;
  gstRate?: number;
  quantity: number;
  totalPricePaise: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingName?: string;
  shippingPhone?: string;
  shippingAddress: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPincode: string;
  subtotalPaise: number;
  discountPaise: number;
  gstPaise: number;
  totalGstPaise?: number;
  shippingFeePaise: number;
  totalPaise: number;
  paymentMethod: 'razorpay' | 'cod' | 'upi';
  paymentStatus: 'pending' | 'completed' | 'failed';
  orderStatus: 'placed' | 'ordered' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered';
  trackingNumber?: string | null;
  estimatedDelivery?: string | null;
  couponCode?: string | null;
  createdAt: string;
  updatedAt?: string;
  items?: OrderItem[];
}

export interface Review {
  id: number;
  productId: number;
  userId: string;
  userName: string;
  rating: number;
  title: string | null;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface GstBreakdown {
  taxableAmountPaise: number;
  gstRate: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  totalGstPaise: number;
  isInterState: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  suggestedProducts?: Product[];
  timestamp: string;
}
