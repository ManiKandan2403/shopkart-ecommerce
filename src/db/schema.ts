import { relations } from 'drizzle-orm';
import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  real,
  timestamp,
} from 'drizzle-orm/pg-core';

// 1. Users table (synced with Firebase Auth)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  displayName: text('display_name'),
  phone: text('phone'),
  role: text('role').notNull().default('customer'), // 'customer' | 'seller' | 'admin'
  createdAt: timestamp('created_at').defaultNow(),
});

// 2. Categories
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description'),
  icon: text('icon'),
  image: text('image'),
});

// 3. Products
export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  brand: text('brand').notNull(),
  description: text('description').notNull(),
  categoryId: integer('category_id').references(() => categories.id),
  mrpPaise: integer('mrp_paise').notNull(), // MRP in paise
  pricePaise: integer('price_paise').notNull(), // Selling price in paise
  gstRate: integer('gst_rate').notNull().default(18), // 5, 12, 18, or 28 %
  rating: real('rating').default(4.5),
  reviewCount: integer('review_count').default(0),
  imagesJson: text('images_json').notNull(), // JSON array of image URLs
  featuresJson: text('features_json'), // JSON array of key highlights
  isFeatured: boolean('is_featured').default(false),
  isFlashSale: boolean('is_flash_sale').default(false),
  stock: integer('stock').notNull().default(25),
  createdAt: timestamp('created_at').defaultNow(),
});

// 4. Product Variants (sizes, colors, skus)
export const variants = pgTable('variants', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').references(() => products.id).notNull(),
  sku: text('sku').notNull().unique(),
  size: text('size'),
  color: text('color'),
  colorHex: text('color_hex'),
  pricePaise: integer('price_paise'), // optional override
  mrpPaise: integer('mrp_paise'),
  stock: integer('stock').notNull().default(10),
});

// 5. Customer Addresses
export const addresses = pgTable('addresses', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // Firebase UID
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  street: text('street').notNull(),
  landmark: text('landmark'),
  city: text('city').notNull(),
  state: text('state').notNull(),
  pincode: text('pincode').notNull(),
  isDefault: boolean('is_default').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

// 6. Coupons
export const coupons = pgTable('coupons', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  description: text('description'),
  discountType: text('discount_type').notNull(), // 'percentage' | 'flat'
  discountValue: integer('discount_value').notNull(), // % (e.g. 15) or paise (e.g. 20000 = ₹200)
  minOrderPaise: integer('min_order_paise').default(0),
  maxDiscountPaise: integer('max_discount_paise'),
  isActive: boolean('is_active').default(true),
});

// 7. Cart
export const cart = pgTable('cart', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(), // Firebase UID or guest session token
  productId: integer('product_id').references(() => products.id).notNull(),
  variantId: integer('variant_id').references(() => variants.id),
  quantity: integer('quantity').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow(),
});

// 8. Orders
export const orders = pgTable('orders', {
  id: serial('id').primaryKey(),
  orderNumber: text('order_number').notNull().unique(), // e.g. SK-2026-8941
  userId: text('user_id').notNull(), // Firebase UID
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone').notNull(),
  shippingAddress: text('shipping_address').notNull(),
  shippingPincode: text('shipping_pincode').notNull(),
  subtotalPaise: integer('subtotal_paise').notNull(),
  discountPaise: integer('discount_paise').notNull().default(0),
  gstPaise: integer('gst_paise').notNull(),
  shippingFeePaise: integer('shipping_fee_paise').notNull().default(0),
  totalPaise: integer('total_paise').notNull(),
  paymentMethod: text('payment_method').notNull(), // 'razorpay' | 'cod' | 'upi'
  paymentStatus: text('payment_status').notNull().default('pending'), // 'pending' | 'completed' | 'failed'
  orderStatus: text('order_status').notNull().default('ordered'), // 'ordered' | 'packed' | 'shipped' | 'out_for_delivery' | 'delivered'
  trackingNumber: text('tracking_number'),
  estimatedDelivery: text('estimated_delivery'),
  couponCode: text('coupon_code'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 9. Order Items
export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').references(() => orders.id).notNull(),
  productId: integer('product_id').references(() => products.id).notNull(),
  variantId: integer('variant_id').references(() => variants.id),
  productTitle: text('product_title').notNull(),
  variantInfo: text('variant_info'),
  unitPricePaise: integer('unit_price_paise').notNull(),
  quantity: integer('quantity').notNull(),
  totalPricePaise: integer('total_price_paise').notNull(),
});

// 10. Payments
export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),
  orderId: integer('order_id').references(() => orders.id).notNull(),
  paymentMethod: text('payment_method').notNull(),
  razorpayOrderId: text('razorpay_order_id'),
  razorpayPaymentId: text('razorpay_payment_id'),
  razorpaySignature: text('razorpay_signature'),
  amountPaise: integer('amount_paise').notNull(),
  status: text('status').notNull().default('pending'),
  paidAt: timestamp('paid_at'),
});

// 11. Reviews
export const reviews = pgTable('reviews', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').references(() => products.id).notNull(),
  userId: text('user_id').notNull(),
  userName: text('user_name').notNull(),
  rating: integer('rating').notNull(),
  title: text('title'),
  comment: text('comment').notNull(),
  verifiedPurchase: boolean('verified_purchase').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// 12. Wishlists
export const wishlists = pgTable('wishlists', {
  id: serial('id').primaryKey(),
  userId: text('user_id').notNull(),
  productId: integer('product_id').references(() => products.id).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relations
export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  variants: many(variants),
  reviews: many(reviews),
}));

export const variantsRelations = relations(variants, ({ one }) => ({
  product: one(products, {
    fields: [variants.productId],
    references: [products.id],
  }),
}));

export const ordersRelations = relations(orders, ({ many, one }) => ({
  items: many(orderItems),
  payment: one(payments, {
    fields: [orders.id],
    references: [payments.orderId],
  }),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));
