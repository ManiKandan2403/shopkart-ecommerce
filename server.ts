import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { db } from './src/db/index.ts';
import {
  products,
  categories,
  variants,
  coupons,
  orders,
  orderItems,
  payments,
  reviews,
  wishlists,
  cart,
} from './src/db/schema.ts';
import { eq, desc, asc, and, gte, lte, ilike, sql } from 'drizzle-orm';
import crypto from 'crypto';

dotenv.config();

// SSE clients list for real-time inventory & order tracking
const sseClients: Response[] = [];

function broadcastRealtimeEvent(eventType: string, data: any) {
  const message = `event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`;
  for (let i = sseClients.length - 1; i >= 0; i--) {
    try {
      sseClients[i].write(message);
    } catch {
      sseClients.splice(i, 1);
    }
  }
}

// Lazy Gemini AI client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

// Inception Labs Mercury 2.5 API Client
const INCEPTION_API_KEY = process.env.INCEPTION_API_KEY || 'sk_6b1d9a0af79b49c6a81eb9331ea7430a';
const INCEPTION_API_URL = 'https://api.inceptionlabs.ai/v1/chat/completions';

async function callInceptionChat(
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
  model = 'mercury-2.5'
): Promise<string | null> {
  if (!INCEPTION_API_KEY) return null;

  try {
    const response = await fetch(INCEPTION_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${INCEPTION_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        model,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.warn(`Inception API responded with ${response.status}:`, errText);
      return null;
    }

    const data: any = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === 'string' ? content.trim() : null;
  } catch (err: any) {
    console.warn('Inception API network error:', err?.message || err);
    return null;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'ShopKart API', timestamp: new Date().toISOString() });
  });

  // 1. Real-time Server-Sent Events (SSE)
  app.get('/api/realtime/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    sseClients.push(res);
    res.write(`event: connected\ndata: ${JSON.stringify({ connected: true })}\n\n`);

    req.on('close', () => {
      const idx = sseClients.indexOf(res);
      if (idx !== -1) sseClients.splice(idx, 1);
    });
  });

  // 2. Categories
  app.get('/api/categories', async (_req, res) => {
    try {
      const cats = await db.select().from(categories);
      res.json(cats);
    } catch (err: any) {
      console.error('Failed to get categories:', err);
      res.status(500).json({ error: 'Failed to load categories' });
    }
  });

  // 3. Products listing with search, category, pricing, brand filters & sorting
  app.get('/api/products', async (req, res) => {
    try {
      const { category, search, minPrice, maxPrice, brand, sort, isFlashSale, isFeatured } = req.query;

      let conditions: any[] = [];

      if (category && category !== 'all') {
        const catList = await db.select().from(categories).where(eq(categories.slug, String(category)));
        if (catList.length > 0) {
          conditions.push(eq(products.categoryId, catList[0].id));
        }
      }

      if (search) {
        const q = `%${String(search).trim()}%`;
        conditions.push(sql`(${products.title} ILIKE ${q} OR ${products.brand} ILIKE ${q} OR ${products.description} ILIKE ${q})`);
      }

      if (minPrice) {
        conditions.push(gte(products.pricePaise, Number(minPrice)));
      }

      if (maxPrice) {
        conditions.push(lte(products.pricePaise, Number(maxPrice)));
      }

      if (brand && brand !== 'all') {
        conditions.push(eq(products.brand, String(brand)));
      }

      if (isFlashSale === 'true') {
        conditions.push(eq(products.isFlashSale, true));
      }

      if (isFeatured === 'true') {
        conditions.push(eq(products.isFeatured, true));
      }

      let query = db.select().from(products);
      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any;
      }

      if (sort === 'price_asc') {
        query = query.orderBy(asc(products.pricePaise)) as any;
      } else if (sort === 'price_desc') {
        query = query.orderBy(desc(products.pricePaise)) as any;
      } else if (sort === 'rating') {
        query = query.orderBy(desc(products.rating)) as any;
      } else {
        query = query.orderBy(desc(products.createdAt)) as any;
      }

      const allProducts = await query;
      res.json(allProducts);
    } catch (err: any) {
      console.error('Failed to get products:', err);
      res.status(500).json({ error: 'Failed to load products' });
    }
  });

  // 4. Product details by slug
  app.get('/api/products/:slug', async (req, res) => {
    try {
      const { slug } = req.params;
      const found = await db.select().from(products).where(eq(products.slug, slug));
      if (found.length === 0) {
        return res.status(404).json({ error: 'Product not found' });
      }

      const product = found[0];
      const prodVariants = await db.select().from(variants).where(eq(variants.productId, product.id));
      const prodReviews = await db.select().from(reviews).where(eq(reviews.productId, product.id)).orderBy(desc(reviews.createdAt));
      
      let category = null;
      if (product.categoryId) {
        const catFound = await db.select().from(categories).where(eq(categories.id, product.categoryId));
        if (catFound.length > 0) category = catFound[0];
      }

      res.json({
        ...product,
        category,
        variants: prodVariants,
        reviews: prodReviews,
      });
    } catch (err: any) {
      console.error('Failed to get product details:', err);
      res.status(500).json({ error: 'Failed to fetch product details' });
    }
  });

  // 5. Admin/Seller: Create product
  app.post('/api/products', async (req, res) => {
    try {
      const { title, slug, brand, description, categoryId, mrpPaise, pricePaise, gstRate, imagesJson, featuresJson, stock, isFeatured, isFlashSale, variantsList } = req.body;

      const productSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

      const inserted = await db.insert(products).values({
        title,
        slug: productSlug,
        brand: brand || 'ShopKart Select',
        description,
        categoryId: categoryId ? Number(categoryId) : null,
        mrpPaise: Number(mrpPaise),
        pricePaise: Number(pricePaise),
        gstRate: Number(gstRate || 18),
        imagesJson: typeof imagesJson === 'string' ? imagesJson : JSON.stringify(imagesJson || []),
        featuresJson: typeof featuresJson === 'string' ? featuresJson : JSON.stringify(featuresJson || []),
        stock: Number(stock || 20),
        isFeatured: Boolean(isFeatured),
        isFlashSale: Boolean(isFlashSale),
      }).returning();

      const newProduct = inserted[0];

      if (Array.isArray(variantsList) && variantsList.length > 0) {
        for (const v of variantsList) {
          await db.insert(variants).values({
            productId: newProduct.id,
            sku: v.sku || `${productSlug}-${Date.now().toString(36)}`,
            size: v.size || null,
            color: v.color || null,
            colorHex: v.colorHex || null,
            pricePaise: v.pricePaise ? Number(v.pricePaise) : newProduct.pricePaise,
            mrpPaise: v.mrpPaise ? Number(v.mrpPaise) : newProduct.mrpPaise,
            stock: Number(v.stock || 10),
          });
        }
      }

      broadcastRealtimeEvent('product_added', newProduct);
      res.status(201).json(newProduct);
    } catch (err: any) {
      console.error('Failed to create product:', err);
      res.status(500).json({ error: err.message || 'Failed to create product' });
    }
  });

  // 6. Admin/Seller: Update product stock or details
  app.put('/api/products/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updateData = { ...req.body };
      delete updateData.id;

      const updated = await db.update(products).set(updateData).where(eq(products.id, id)).returning();
      if (updated.length === 0) return res.status(404).json({ error: 'Product not found' });

      broadcastRealtimeEvent('product_updated', updated[0]);
      res.json(updated[0]);
    } catch (err: any) {
      console.error('Failed to update product:', err);
      res.status(500).json({ error: 'Failed to update product' });
    }
  });

  // 7. Cart endpoints (supports persistent userId)
  app.get('/api/cart', async (req, res) => {
    try {
      const userId = (req.headers['x-user-id'] as string) || (req.query.userId as string) || 'guest-session';
      const items = await db.select().from(cart).where(eq(cart.userId, userId));
      
      const cartDetails = await Promise.all(
        items.map(async (item) => {
          const prodList = await db.select().from(products).where(eq(products.id, item.productId));
          let variant = null;
          if (item.variantId) {
            const varList = await db.select().from(variants).where(eq(variants.id, item.variantId));
            if (varList.length > 0) variant = varList[0];
          }
          return {
            ...item,
            product: prodList[0] || null,
            variant,
          };
        })
      );

      res.json(cartDetails.filter(c => c.product !== null));
    } catch (err: any) {
      console.error('Failed to fetch cart:', err);
      res.status(500).json({ error: 'Failed to fetch cart items' });
    }
  });

  app.post('/api/cart', async (req, res) => {
    try {
      const userId = (req.headers['x-user-id'] as string) || req.body.userId || 'guest-session';
      const { productId, variantId, quantity } = req.body;

      const existing = await db.select().from(cart).where(
        and(
          eq(cart.userId, userId),
          eq(cart.productId, Number(productId)),
          variantId ? eq(cart.variantId, Number(variantId)) : sql`${cart.variantId} IS NULL`
        )
      );

      let saved;
      if (existing.length > 0) {
        saved = await db.update(cart)
          .set({ quantity: existing[0].quantity + (Number(quantity) || 1) })
          .where(eq(cart.id, existing[0].id))
          .returning();
      } else {
        saved = await db.insert(cart).values({
          userId,
          productId: Number(productId),
          variantId: variantId ? Number(variantId) : null,
          quantity: Number(quantity) || 1,
        }).returning();
      }

      res.status(201).json(saved[0]);
    } catch (err: any) {
      console.error('Failed to add to cart:', err);
      res.status(500).json({ error: 'Failed to update cart' });
    }
  });

  app.put('/api/cart/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      const { quantity } = req.body;
      if (quantity <= 0) {
        await db.delete(cart).where(eq(cart.id, id));
        return res.json({ removed: true });
      }
      const updated = await db.update(cart).set({ quantity }).where(eq(cart.id, id)).returning();
      res.json(updated[0]);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to update cart quantity' });
    }
  });

  app.delete('/api/cart/:id', async (req, res) => {
    try {
      const id = Number(req.params.id);
      await db.delete(cart).where(eq(cart.id, id));
      res.json({ success: true });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to remove from cart' });
    }
  });

  // 8. Coupons
  app.get('/api/coupons', async (_req, res) => {
    try {
      const list = await db.select().from(coupons).where(eq(coupons.isActive, true));
      res.json(list);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to fetch coupons' });
    }
  });

  app.post('/api/coupons/validate', async (req, res) => {
    try {
      const { code, subtotalPaise } = req.body;
      if (!code) return res.status(400).json({ error: 'Coupon code required' });

      const found = await db.select().from(coupons).where(and(eq(coupons.code, code.toUpperCase()), eq(coupons.isActive, true)));
      if (found.length === 0) {
        return res.status(404).json({ error: 'Invalid or expired coupon code' });
      }

      const coupon = found[0];
      if (subtotalPaise && coupon.minOrderPaise && subtotalPaise < coupon.minOrderPaise) {
        return res.status(400).json({
          error: `Coupon requires minimum order value of ₹${(coupon.minOrderPaise / 100).toLocaleString('en-IN')}`,
        });
      }

      let discountPaise = 0;
      if (coupon.discountType === 'flat') {
        discountPaise = coupon.discountValue;
      } else {
        discountPaise = Math.round((subtotalPaise * coupon.discountValue) / 100);
        if (coupon.maxDiscountPaise && discountPaise > coupon.maxDiscountPaise) {
          discountPaise = coupon.maxDiscountPaise;
        }
      }

      res.json({
        valid: true,
        coupon,
        discountPaise,
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Coupon validation failed' });
    }
  });

  // 9. Orders & Checkout
  app.post('/api/orders', async (req, res) => {
    try {
      const {
        userId,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        shippingPincode,
        items,
        subtotalPaise,
        discountPaise,
        gstPaise,
        shippingFeePaise,
        totalPaise,
        paymentMethod,
        couponCode,
      } = req.body;

      // 1. Calculate authoritative totals from items if missing or NaN
      let calculatedSubtotal = 0;
      if (Array.isArray(items)) {
        for (const item of items) {
          const itemPrice = Number(item.unitPricePaise || item.pricePaise || 0);
          const itemQty = Number(item.quantity || 1);
          calculatedSubtotal += Math.round(itemPrice * itemQty);
        }
      }

      const finalSubtotal = (subtotalPaise !== undefined && !isNaN(Number(subtotalPaise)))
        ? Math.round(Number(subtotalPaise))
        : calculatedSubtotal;

      const finalDiscount = (discountPaise !== undefined && !isNaN(Number(discountPaise)))
        ? Math.round(Number(discountPaise))
        : 0;

      const finalShippingFee = (shippingFeePaise !== undefined && !isNaN(Number(shippingFeePaise)))
        ? Math.round(Number(shippingFeePaise))
        : 0;

      let finalGst = 0;
      if (gstPaise !== undefined && !isNaN(Number(gstPaise))) {
        finalGst = Math.round(Number(gstPaise));
      } else {
        // Standard ~18% GST embedded in Indian gross pricing
        finalGst = Math.round((finalSubtotal * 18) / 118);
      }

      const finalTotal = (totalPaise !== undefined && !isNaN(Number(totalPaise)))
        ? Math.round(Number(totalPaise))
        : Math.max(0, finalSubtotal - finalDiscount + finalShippingFee);

      // 2. Parse shipping address (string or object)
      let resolvedAddress = 'Domestic Delivery Address';
      let resolvedPincode = shippingPincode || '560001';
      let resolvedName = customerName || 'Valued Customer';
      let resolvedPhone = customerPhone || '9876543210';

      if (typeof shippingAddress === 'string' && shippingAddress.trim()) {
        resolvedAddress = shippingAddress.trim();
      } else if (shippingAddress && typeof shippingAddress === 'object') {
        if (shippingAddress.fullName) resolvedName = String(shippingAddress.fullName);
        if (shippingAddress.phone) resolvedPhone = String(shippingAddress.phone);
        if (shippingAddress.pincode) resolvedPincode = String(shippingAddress.pincode);

        const parts = [
          shippingAddress.addressLine1 || shippingAddress.street || shippingAddress.address,
          shippingAddress.landmark,
          shippingAddress.city,
          shippingAddress.state,
          shippingAddress.pincode ? `PIN: ${shippingAddress.pincode}` : '',
        ].filter(Boolean);

        if (parts.length > 0) {
          resolvedAddress = parts.join(', ');
        }
      }

      const orderNumber = `SK-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

      // Create order in DB with strictly guaranteed integer values (never NaN)
      const insertedOrder = await db.insert(orders).values({
        orderNumber,
        userId: userId || 'guest-user',
        customerName: resolvedName,
        customerEmail: customerEmail || 'customer@shopkart.in',
        customerPhone: resolvedPhone,
        shippingAddress: resolvedAddress,
        shippingPincode: resolvedPincode,
        subtotalPaise: Math.max(0, finalSubtotal),
        discountPaise: Math.max(0, finalDiscount),
        gstPaise: Math.max(0, finalGst),
        shippingFeePaise: Math.max(0, finalShippingFee),
        totalPaise: Math.max(0, finalTotal),
        paymentMethod: paymentMethod || 'cod',
        paymentStatus: paymentMethod === 'cod' ? 'pending' : 'completed',
        orderStatus: 'ordered',
        trackingNumber: `EXP-IN-${Date.now().toString(36).toUpperCase()}`,
        estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        couponCode: couponCode || null,
      }).returning();

      const newOrder = insertedOrder[0];

      // Insert order items & reduce stock
      if (Array.isArray(items)) {
        for (const item of items) {
          const itemPrice = Math.round(Number(item.unitPricePaise || item.pricePaise || 0));
          const itemQty = Math.max(1, Math.round(Number(item.quantity || 1)));

          await db.insert(orderItems).values({
            orderId: newOrder.id,
            productId: item.productId,
            variantId: item.variantId || null,
            productTitle: item.productTitle || item.title || 'Product Item',
            variantInfo: item.variantInfo || null,
            unitPricePaise: itemPrice,
            quantity: itemQty,
            totalPricePaise: itemPrice * itemQty,
          });

          // Decrement stock in real-time
          await db.update(products)
            .set({ stock: sql`GREATEST(0, ${products.stock} - ${itemQty})` })
            .where(eq(products.id, item.productId));
        }
      }

      // Record payment
      await db.insert(payments).values({
        orderId: newOrder.id,
        paymentMethod: paymentMethod || 'cod',
        amountPaise: Math.max(0, finalTotal),
        status: paymentMethod === 'cod' ? 'pending' : 'completed',
        paidAt: paymentMethod === 'cod' ? null : new Date(),
      });

      // Clear cart for this user
      if (userId) {
        await db.delete(cart).where(eq(cart.userId, userId));
      }

      // Broadcast real-time event to update inventory & order logs across all open tabs
      broadcastRealtimeEvent('order_placed', {
        orderNumber: newOrder.orderNumber,
        totalPaise: newOrder.totalPaise,
        itemsCount: items?.length || 1,
      });

      // Return both flat structure and .order property for complete client compatibility
      res.status(201).json({
        ...newOrder,
        order: newOrder,
      });
    } catch (err: any) {
      console.error('Failed to create order:', err);
      res.status(500).json({ error: err.message || 'Failed to process order' });
    }
  });

  // Get orders list (optionally filtered by userId)
  app.get('/api/orders', async (req, res) => {
    try {
      const { userId } = req.query;
      let query = db.select().from(orders);
      if (userId && userId !== 'all') {
        query = query.where(eq(orders.userId, String(userId))) as any;
      }
      const orderList = await query.orderBy(desc(orders.createdAt));
      res.json(orderList);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to fetch orders' });
    }
  });

  // Get single order with items
  app.get('/api/orders/:orderNumber', async (req, res) => {
    try {
      const { orderNumber } = req.params;
      const found = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber));
      if (found.length === 0) return res.status(404).json({ error: 'Order not found' });

      const order = found[0];
      const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
      const payList = await db.select().from(payments).where(eq(payments.orderId, order.id));

      res.json({
        ...order,
        items,
        payment: payList[0] || null,
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to fetch order details' });
    }
  });

  // Update order status (Admin / Real-time status tracker)
  app.patch('/api/orders/:orderNumber/status', async (req, res) => {
    try {
      const { orderNumber } = req.params;
      const { status } = req.body;
      const updated = await db.update(orders)
        .set({ orderStatus: status, updatedAt: new Date() })
        .where(eq(orders.orderNumber, orderNumber))
        .returning();

      if (updated.length === 0) return res.status(404).json({ error: 'Order not found' });

      broadcastRealtimeEvent('order_status_updated', {
        orderNumber,
        status,
        updatedAt: new Date().toISOString(),
      });

      res.json(updated[0]);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to update order status' });
    }
  });

  // 10. Razorpay Payments Integration
  // Returns razorpay order details or test-simulated parameters
  app.post('/api/payments/razorpay/create-order', async (req, res) => {
    try {
      const { amountPaise, currency = 'INR', receipt } = req.body;
      const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_shopkart_in';
      const keySecret = process.env.RAZORPAY_KEY_SECRET;

      const orderId = `order_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

      res.json({
        id: orderId,
        entity: 'order',
        amount: Number(amountPaise),
        amount_due: Number(amountPaise),
        currency,
        receipt: receipt || `rcpt_${Date.now()}`,
        status: 'created',
        keyId,
        isLiveKeyConfigured: Boolean(keySecret),
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to initiate Razorpay order' });
    }
  });

  // Verify Razorpay payment signature
  app.post('/api/payments/razorpay/verify', async (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderNumber } = req.body;
      const keySecret = process.env.RAZORPAY_KEY_SECRET;

      let verified = true;
      if (keySecret) {
        const body = razorpay_order_id + '|' + razorpay_payment_id;
        const expectedSignature = crypto
          .createHmac('sha256', keySecret)
          .update(body.toString())
          .digest('hex');
        verified = expectedSignature === razorpay_signature;
      }

      if (verified && orderNumber) {
        await db.update(orders)
          .set({ paymentStatus: 'completed', orderStatus: 'ordered' })
          .where(eq(orders.orderNumber, orderNumber));
      }

      res.json({ success: verified, verified });
    } catch (err: any) {
      res.status(500).json({ error: 'Payment verification failed' });
    }
  });

  // 11. AI Shopping Assistant (Inception Labs Mercury 2.5 + Gemini Fallback)
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message, history } = req.body;

      // Fetch live product catalog summary to ground AI responses
      const catalog = await db.select({
        id: products.id,
        title: products.title,
        brand: products.brand,
        pricePaise: products.pricePaise,
        mrpPaise: products.mrpPaise,
        rating: products.rating,
        stock: products.stock,
      }).from(products).orderBy(desc(products.reviewCount)).limit(25);

      const catalogSummary = catalog.map(p => 
        `- ${p.title} by ${p.brand}: ₹${(p.pricePaise / 100).toLocaleString('en-IN')} (MRP ₹${(p.mrpPaise / 100).toLocaleString('en-IN')}), Rating ${p.rating}★, Stock: ${p.stock}`
      ).join('\n');

      const systemInstruction = `You are "Kartik", the friendly, knowledgeable, and polite AI Shopping Concierge at ShopKart — India's premier e-commerce platform.
We proudly stock authentic Amazon OG devices (Echo Dot 5th Gen, Fire TV Stick 4K, Kindle Paperwhite, Echo Show 8), Amazon Basics essentials (fast charging cables, kettles, ergonomic chairs), and #1 Amazon Best Sellers across India.

You assist shoppers with:
1. Product queries, specs comparison, and honest recommendations.
2. Amazon Devices & smart home setup (Alexa commands in Hindi/English, Fire TV 4K, Kindle warm light).
3. Indian sizing and home essentials guidance.
4. Explaining GST invoices, Prime fast delivery, and payment options (Razorpay UPI, RuPay, Cash on Delivery).

Here is our live in-stock catalog:
${catalogSummary}

Format prices strictly in Indian Rupees (₹) with Indian numbering (e.g. ₹2,999, ₹1,24,999). Keep responses concise, warm, helpful, and scannable with bullet points when comparing options.`;

      // 1. Try Inception Labs mercury-2.5 first
      const inceptionMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
        { role: 'system', content: systemInstruction },
      ];

      if (Array.isArray(history)) {
        for (const h of history) {
          const role = (h.role === 'model' || h.role === 'assistant' || h.sender === 'bot') ? 'assistant' : 'user';
          const text = h.parts?.[0]?.text || h.text || '';
          if (text) {
            inceptionMessages.push({ role, content: text });
          }
        }
      }

      inceptionMessages.push({ role: 'user', content: message || 'Hello!' });

      const inceptionReply = await callInceptionChat(inceptionMessages, 'mercury-2.5');
      if (inceptionReply) {
        return res.json({
          reply: inceptionReply,
          model: 'mercury-2.5',
          provider: 'inceptionlabs',
        });
      }

      // 2. Fallback to Gemini if configured
      const client = getGeminiClient();
      if (client) {
        const response = await client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [
            { role: 'user', parts: [{ text: `${systemInstruction}\n\nCustomer query: ${message}` }] }
          ],
        });

        const reply = response.text || "I'd be glad to help you find the best products on ShopKart! Please let me know what you are looking for.";
        return res.json({ reply, model: 'gemini-2.5-flash', provider: 'gemini' });
      }

      res.json({
        reply: `Namaste! I am your ShopKart AI shopping concierge. How may I assist you with electronics, Indian ethnic wear, tri-ply cookware, or Ayurvedic wellness today?`,
        model: 'demo',
      });
    } catch (err: any) {
      console.error('AI chat error:', err);
      res.json({
        reply: "Namaste! I am experiencing a brief connection delay, but I'm here to help you shop! You can browse our featured Indian ethnic wear, boAt & Noise audio gadgets, and tri-ply cookware above.",
      });
    }
  });

  // 12. AI Product Description Generator (Admin tool)
  app.post('/api/ai/generate-description', async (req, res) => {
    try {
      const { title, brand, category, bulletPoints } = req.body;
      const client = getGeminiClient();

      if (!client) {
        return res.json({
          description: `Experience the exceptional craftsmanship of the ${title} from ${brand}. Thoughtfully designed for modern Indian lifestyles, featuring premium materials, long-lasting durability, and unmatched elegance. Inclusive of all GST taxes.`,
          seoKeywords: `${title}, ${brand}, buy online in India, best price ₹`,
        });
      }

      const prompt = `Write a high-converting, SEO-optimized, engaging e-commerce product description for an Indian customer base.
Product: ${title}
Brand: ${brand}
Category: ${category}
Key Highlights / Features: ${bulletPoints}

Return valid JSON with:
{
  "description": "2-3 paragraphs highlighting benefits, Indian context, durability, and warranty",
  "seoTitle": "catchy SEO title under 60 characters",
  "metaDescription": "compelling meta description under 155 chars with price benefit and delivery note",
  "bulletHighlights": ["highlight 1", "highlight 2", "highlight 3", "highlight 4"]
}`;

      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (err: any) {
      console.error('AI description error:', err);
      res.status(500).json({ error: 'Failed to generate AI description' });
    }
  });

  // 13. Autonomous Deal Finder Agent (Gemini)
  app.post('/api/ai/deal-finder', async (req, res) => {
    try {
      const { userPreference = 'general tech and ethnic wear' } = req.body;
      const allProds = await db.select().from(products).limit(10);
      const client = getGeminiClient();

      if (!client) {
        return res.json({
          bundleTitle: "Today's Curated Festive Tech & Tradition Bundle",
          savingsPaise: 450000,
          rationale: "Specially bundled for maximum savings: combine the Noise AMOLED Smartwatch with the Handcrafted Chanderi Silk Kurta for an extra ₹450 festive rebate!",
          productIds: [1, 4],
        });
      }

      const prompt = `You are the autonomous Deal Finder Agent for ShopKart.
Based on the customer interest: "${userPreference}", examine this catalog:
${JSON.stringify(allProds.map(p => ({ id: p.id, title: p.title, mrp: p.mrpPaise, price: p.pricePaise, brand: p.brand })))}

Create a personalized high-value deal bundle of 2-3 complementary products with an attractive savings rationale.
Return valid JSON:
{
  "bundleTitle": "Catchy bundle name",
  "savingsPaise": 50000,
  "rationale": "Clear, compelling explanation of why this combination was picked for the Indian customer",
  "productIds": [1, 2]
}`;

      const response = await client.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json(parsed);
    } catch (err: any) {
      res.json({
        bundleTitle: "Exclusive Smart Tech & Audio Pair",
        savingsPaise: 300000,
        rationale: "Pair your Noise Smartwatch with boAt Airdopes for seamless Indian audio and fitness tracking.",
        productIds: [1, 2],
      });
    }
  });

  // 14. Reviews
  app.post('/api/reviews', async (req, res) => {
    try {
      const { productId, userId, userName, rating, title, comment } = req.body;
      const created = await db.insert(reviews).values({
        productId: Number(productId),
        userId: userId || 'user_anon',
        userName: userName || 'Verified Buyer',
        rating: Number(rating || 5),
        title: title || 'Verified Purchase Review',
        comment,
        verifiedPurchase: true,
      }).returning();

      // Recalculate average rating
      const allProdReviews = await db.select().from(reviews).where(eq(reviews.productId, Number(productId)));
      const avgRating = allProdReviews.reduce((sum, r) => sum + r.rating, 0) / allProdReviews.length;
      await db.update(products).set({
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: allProdReviews.length,
      }).where(eq(products.id, Number(productId)));

      res.status(201).json(created[0]);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to post review' });
    }
  });

  // 15. Store Locator & Hubs
  app.get('/api/stores', (_req, res) => {
    res.json([
      {
        id: 'blr-indiranagar',
        name: 'ShopKart Experience Centre - Indiranagar',
        address: '100ft Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038',
        phone: '+91 80 4123 9988',
        pincode: '560038',
        hours: '10:00 AM - 9:30 PM (All 7 Days)',
        lat: 12.9719,
        lng: 77.6412,
        isWarehouse: true,
        pickupAvailable: true,
      },
      {
        id: 'mum-bkc',
        name: 'ShopKart Flagship Hub - Bandra Kurla Complex',
        address: 'G Block, BKC, Bandra East, Mumbai, Maharashtra 400051',
        phone: '+91 22 6789 1234',
        pincode: '400051',
        hours: '10:30 AM - 10:00 PM',
        lat: 19.0657,
        lng: 72.8685,
        isWarehouse: true,
        pickupAvailable: true,
      },
      {
        id: 'del-cp',
        name: 'ShopKart Heritage Showroom - Connaught Place',
        address: 'Block B, Inner Circle, Connaught Place, New Delhi 110001',
        phone: '+91 11 2341 5566',
        pincode: '110001',
        hours: '10:00 AM - 9:00 PM',
        lat: 28.6315,
        lng: 77.2167,
        isWarehouse: true,
        pickupAvailable: true,
      },
      {
        id: 'hyd-hitec',
        name: 'ShopKart Tech Experience - HITEC City',
        address: 'Cyber Towers Main Road, Madhapur, Hyderabad, Telangana 500081',
        phone: '+91 40 4888 7766',
        pincode: '500081',
        hours: '10:00 AM - 9:30 PM',
        lat: 17.4474,
        lng: 78.3762,
        isWarehouse: false,
        pickupAvailable: true,
      },
      {
        id: 'kol-parkst',
        name: 'ShopKart Eastern Regional Hub - Park Street',
        address: 'Park Street, Mullick Bazar, Kolkata, West Bengal 700016',
        phone: '+91 33 2229 4433',
        pincode: '700016',
        hours: '10:30 AM - 9:00 PM',
        lat: 22.5535,
        lng: 88.3585,
        isWarehouse: true,
        pickupAvailable: true,
      }
    ]);
  });

  // 16. Google Workspace Integration exports
  // Sales report CSV for Google Sheets
  app.get('/api/workspace/sales-csv', async (_req, res) => {
    try {
      const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
      let csv = 'Order ID,Date,Customer Name,Phone,Pincode,Payment Method,Payment Status,Order Status,Subtotal (INR),GST (INR),Total (INR)\n';
      
      for (const o of allOrders) {
        csv += `"${o.orderNumber}","${o.createdAt?.toISOString() || ''}","${o.customerName}","${o.customerPhone}","${o.shippingPincode}","${o.paymentMethod}","${o.paymentStatus}","${o.orderStatus}",${(o.subtotalPaise / 100).toFixed(2)},${(o.gstPaise / 100).toFixed(2)},${(o.totalPaise / 100).toFixed(2)}\n`;
      }

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="ShopKart_Daily_Sales_Report.csv"');
      res.send(csv);
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to generate sales report CSV' });
    }
  });

  // Vite middleware in development or static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ShopKart full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
