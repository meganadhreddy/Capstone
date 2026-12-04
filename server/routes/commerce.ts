import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { db, genId } from '../config/db.ts';
import { AuthenticatedRequest, requireAdmin, requireAuth } from '../middleware/auth.ts';

const router = Router();

const FREE_SHIPPING_THRESHOLD = 999;
const STANDARD_SHIPPING_FEE = 79;

async function hydrateCart(userId: string) {
  const cart = await db.getCart(userId);
  const allProducts = await db.listProducts();
  const productMap = new Map(allProducts.map((p) => [p._id, p]));

  const items = cart.items
    .map((item) => {
      const prod = productMap.get(item.product);
      if (!prod) return null;
      const sizeObj = prod.sizes.find((s) => s.label === item.size) || prod.sizes[0];
      const basePrice = prod.discountPrice ?? prod.price;
      const unitPrice = basePrice + (sizeObj?.priceDelta || 0);
      return {
        _id: item._id,
        product: prod._id,
        name: prod.name,
        slug: prod.slug,
        image: prod.images[0] || '',
        size: sizeObj?.label || item.size || 'Standard',
        quantity: item.quantity,
        unitPrice,
        stock: prod.stock,
      };
    })
    .filter(Boolean);

  return { items };
}

/* ---------- Cart ---------- */

router.get('/cart', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const data = await hydrateCart(req.user!._id);
  res.json(data);
});

router.post('/cart', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { productId, size, quantity = 1 } = req.body || {};
    const product = await db.findProductByIdOrSlug(String(productId || ''));
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    const qty = Math.max(1, Math.min(50, Number(quantity) || 1));
    const chosenSize = typeof size === 'string' && size.trim() ? size.trim() : product.sizes[0]?.label || 'Standard';

    const cart = await db.getCart(req.user!._id);
    const items = [...cart.items];
    const idx = items.findIndex((i) => i.product === product._id && i.size === chosenSize);
    if (idx >= 0) {
      items[idx] = { ...items[idx], quantity: Math.min(50, items[idx].quantity + qty) };
    } else {
      items.push({ _id: genId(), product: product._id, size: chosenSize, quantity: qty });
    }
    await db.saveCart(req.user!._id, items);
    res.json(await hydrateCart(req.user!._id));
  } catch {
    res.status(500).json({ message: 'Could not add item to cart.' });
  }
});

router.post('/cart/merge', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const guestItems = Array.isArray(req.body?.items) ? req.body.items : [];
    const cart = await db.getCart(req.user!._id);
    const items = [...cart.items];
    for (const g of guestItems) {
      if (!g?.productId) continue;
      const product = await db.findProductByIdOrSlug(String(g.productId));
      if (!product) continue;
      const chosenSize = typeof g.size === 'string' && g.size.trim() ? g.size.trim() : product.sizes[0]?.label || 'Standard';
      const qty = Math.max(1, Math.min(50, Number(g.quantity) || 1));
      const idx = items.findIndex((i) => i.product === product._id && i.size === chosenSize);
      if (idx >= 0) {
        items[idx] = { ...items[idx], quantity: Math.min(50, items[idx].quantity + qty) };
      } else {
        items.push({ _id: genId(), product: product._id, size: chosenSize, quantity: qty });
      }
    }
    await db.saveCart(req.user!._id, items);
    res.json(await hydrateCart(req.user!._id));
  } catch {
    res.status(500).json({ message: 'Could not merge guest cart.' });
  }
});

router.put('/cart/:itemId', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const quantity = Number(req.body?.quantity);
    const cart = await db.getCart(req.user!._id);
    let items = [...cart.items];
    const idx = items.findIndex((i) => i._id === req.params.itemId);
    if (idx === -1) return res.status(404).json({ message: 'Cart item not found.' });
    if (Number.isNaN(quantity) || quantity <= 0) {
      items = items.filter((i) => i._id !== req.params.itemId);
    } else {
      items[idx] = { ...items[idx], quantity: Math.min(50, Math.floor(quantity)) };
    }
    await db.saveCart(req.user!._id, items);
    res.json(await hydrateCart(req.user!._id));
  } catch {
    res.status(500).json({ message: 'Could not update cart.' });
  }
});

router.delete('/cart/:itemId', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const cart = await db.getCart(req.user!._id);
  const items = cart.items.filter((i) => i._id !== req.params.itemId);
  await db.saveCart(req.user!._id, items);
  res.json(await hydrateCart(req.user!._id));
});

router.delete('/cart', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  await db.saveCart(req.user!._id, []);
  res.json({ items: [] });
});

/* ---------- Wishlist ---------- */

router.get('/wishlist', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const ids = await db.getWishlist(req.user!._id);
  const products = await db.listProducts();
  const items = products.filter((p) => ids.includes(p._id));
  res.json({ productIds: ids, products: items });
});

router.post('/wishlist', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const { productId } = req.body || {};
  const product = await db.findProductByIdOrSlug(String(productId || ''));
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  const ids = await db.getWishlist(req.user!._id);
  const next = ids.includes(product._id) ? ids : [...ids, product._id];
  await db.saveWishlist(req.user!._id, next);
  const products = await db.listProducts();
  res.json({ productIds: next, products: products.filter((p) => next.includes(p._id)) });
});

router.delete('/wishlist/:productId', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const ids = await db.getWishlist(req.user!._id);
  const next = ids.filter((id) => id !== req.params.productId);
  await db.saveWishlist(req.user!._id, next);
  const products = await db.listProducts();
  res.json({ productIds: next, products: products.filter((p) => next.includes(p._id)) });
});

/* ---------- Addresses ---------- */

router.get('/addresses', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const addresses = await db.listAddresses(req.user!._id);
  res.json({ addresses });
});

router.post('/addresses', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { fullName, phone, street, landmark, city, state, pinCode, isDefault } = req.body || {};
    if (!fullName?.trim() || !phone?.trim() || !street?.trim() || !city?.trim() || !state?.trim() || !pinCode?.trim()) {
      return res.status(400).json({ message: 'Please complete all required address fields.' });
    }
    const address = await db.createAddress({
      user: req.user!._id,
      fullName: fullName.trim(),
      phone: phone.trim(),
      street: street.trim(),
      landmark: typeof landmark === 'string' ? landmark.trim() : '',
      city: city.trim(),
      state: state.trim(),
      pinCode: pinCode.trim(),
      isDefault: Boolean(isDefault),
    });
    res.status(201).json({ address });
  } catch {
    res.status(500).json({ message: 'Could not save address.' });
  }
});

router.put('/addresses/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const updated = await db.updateAddress(String(req.params.id), req.user!._id, req.body || {});
  if (!updated) return res.status(404).json({ message: 'Address not found.' });
  res.json({ address: updated });
});

router.delete('/addresses/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const ok = await db.deleteAddress(String(req.params.id), req.user!._id);
  if (!ok) return res.status(404).json({ message: 'Address not found.' });
  res.json({ message: 'Address removed.' });
});

/* ---------- Coupons ---------- */

router.post('/coupons/validate', async (req: Request, res: Response) => {
  try {
    const { code, subtotal } = req.body || {};
    if (typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ message: 'Please enter a coupon code.' });
    }
    const coupon = await db.findCouponByCode(code);
    if (!coupon) {
      return res.status(404).json({ message: 'Coupon code is invalid or expired.' });
    }
    const sub = Number(subtotal) || 0;
    if (sub < coupon.minOrderAmount) {
      return res.status(400).json({
        message: `Minimum order of ₹${coupon.minOrderAmount} required for ${coupon.code}.`,
      });
    }
    let discount =
      coupon.discountType === 'percentage'
        ? Math.round((sub * coupon.discountValue) / 100)
        : coupon.discountValue;
    if (coupon.maxDiscount && discount > coupon.maxDiscount) discount = coupon.maxDiscount;
    discount = Math.min(discount, sub);
    res.json({ coupon, discount });
  } catch {
    res.status(500).json({ message: 'Could not validate coupon.' });
  }
});

router.get('/coupons', requireAdmin, async (_req: Request, res: Response) => {
  res.json({ coupons: await db.listCoupons() });
});

router.post('/coupons', requireAdmin, async (req: Request, res: Response) => {
  const { code, discountType, discountValue, minOrderAmount, maxDiscount } = req.body || {};
  if (typeof code !== 'string' || !code.trim() || !['percentage', 'flat'].includes(discountType) || Number(discountValue) <= 0) {
    return res.status(400).json({ message: 'Valid code, discount type, and value are required.' });
  }
  const coupon = await db.createCoupon({
    code: code.trim().toUpperCase(),
    discountType,
    discountValue: Number(discountValue),
    minOrderAmount: Number(minOrderAmount) || 0,
    maxDiscount: maxDiscount ? Number(maxDiscount) : undefined,
    active: true,
  });
  res.status(201).json({ coupon });
});

router.delete('/coupons/:id', requireAdmin, async (req: Request, res: Response) => {
  const ok = await db.deleteCoupon(String(req.params.id));
  if (!ok) return res.status(404).json({ message: 'Coupon not found.' });
  res.json({ message: 'Coupon deleted.' });
});

/* ---------- Server-Side Price Calculation Helper ---------- */

async function computeOrderTotals(rawItems: { productId: string; size: string; quantity: number }[], couponCode?: string) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    throw new Error('Your cart is empty.');
  }
  const allProducts = await db.listProducts();
  const productMap = new Map(allProducts.map((p) => [p._id, p]));

  const verifiedItems: {
    product: string;
    name: string;
    image: string;
    size: string;
    quantity: number;
    unitPrice: number;
  }[] = [];

  let subtotal = 0;

  for (const reqItem of rawItems) {
    const prod = productMap.get(String(reqItem.productId));
    if (!prod) throw new Error('One or more items are no longer available.');
    const qty = Math.max(1, Math.min(50, Math.floor(Number(reqItem.quantity) || 1)));
    if (prod.stock < qty) throw new Error(`Insufficient stock for ${prod.name}.`);
    const sizeObj = prod.sizes.find((s) => s.label === reqItem.size) || prod.sizes[0];
    const basePrice = prod.discountPrice ?? prod.price;
    const unitPrice = basePrice + (sizeObj?.priceDelta || 0);
    subtotal += unitPrice * qty;
    verifiedItems.push({
      product: prod._id,
      name: prod.name,
      image: prod.images[0] || '',
      size: sizeObj?.label || 'Standard',
      quantity: qty,
      unitPrice,
    });
  }

  let discount = 0;
  let appliedCode: string | undefined;
  if (couponCode && typeof couponCode === 'string' && couponCode.trim()) {
    const coupon = await db.findCouponByCode(couponCode);
    if (coupon && subtotal >= coupon.minOrderAmount) {
      discount =
        coupon.discountType === 'percentage'
          ? Math.round((subtotal * coupon.discountValue) / 100)
          : coupon.discountValue;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) discount = coupon.maxDiscount;
      discount = Math.min(discount, subtotal);
      appliedCode = coupon.code;
    }
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const shippingCharge = afterDiscount >= FREE_SHIPPING_THRESHOLD || afterDiscount === 0 ? 0 : STANDARD_SHIPPING_FEE;
  const totalAmount = afterDiscount + shippingCharge;

  return { verifiedItems, subtotal, discount, appliedCode, shippingCharge, totalAmount };
}

/* ---------- Orders ---------- */

router.post('/orders', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      items,
      shippingAddress,
      couponCode,
      paymentMethod = 'cod',
    } = req.body || {};

    if (
      !shippingAddress?.fullName?.trim() ||
      !shippingAddress?.phone?.trim() ||
      !shippingAddress?.street?.trim() ||
      !shippingAddress?.city?.trim() ||
      !shippingAddress?.state?.trim() ||
      !shippingAddress?.pinCode?.trim()
    ) {
      return res.status(400).json({ message: 'Complete shipping address is required.' });
    }

    if (paymentMethod !== 'cod') {
      return res.status(400).json({ message: 'Invalid payment method.' });
    }

    // Never trust frontend prices: compute strictly from DB
    const { verifiedItems, subtotal, discount, appliedCode, shippingCharge, totalAmount } = await computeOrderTotals(
      items,
      couponCode
    );

    const paymentStatus: 'pending' | 'paid' | 'failed' = 'pending';

    // Decrement product stock
    for (const item of verifiedItems) {
      const prod = await db.findProductByIdOrSlug(item.product);
      if (prod) {
        await db.updateProduct(prod._id, {
          stock: Math.max(0, prod.stock - item.quantity),
          popularity: prod.popularity + item.quantity * 5,
        });
      }
    }

    const orderNumber = `HVN-${Date.now().toString().slice(-6)}-${crypto.randomInt(100, 999)}`;
    const order = await db.createOrder({
      orderNumber,
      user: req.user!._id,
      items: verifiedItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        phone: shippingAddress.phone.trim(),
        street: shippingAddress.street.trim(),
        landmark: shippingAddress.landmark?.trim() || '',
        city: shippingAddress.city.trim(),
        state: shippingAddress.state.trim(),
        pinCode: shippingAddress.pinCode.trim(),
        deliveryInstructions: shippingAddress.deliveryInstructions?.trim() || '',
      },
      subtotal,
      discount,
      couponCode: appliedCode,
      shippingCharge,
      totalAmount,
      paymentMethod: 'cod',
      paymentStatus,
      orderStatus: 'placed',
      estimatedDelivery: '3–5 Business Days',
    });

    // Clear user's cart
    await db.saveCart(req.user!._id, []);

    res.status(201).json({ order });
  } catch (err) {
    res.status(400).json({ message: (err as Error).message || 'Could not place order.' });
  }
});

router.get('/orders', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const orders = await db.listOrdersByUser(req.user!._id);
  res.json({ orders });
});

router.get('/orders/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const order = await db.findOrderById(String(req.params.id));
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  if (order.user !== req.user!._id && req.user!.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied.' });
  }
  res.json({ order });
});

export default router;
