import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { db } from '../config/db.ts';
import { AuthenticatedRequest, requireAdmin, requireAuth } from '../middleware/auth.ts';

const router = Router();

/* ---------- Reviews ---------- */

router.get('/reviews', async (_req: Request, res: Response) => {
  const reviews = await db.listReviews();
  res.json({ reviews });
});

router.get('/reviews/:productId', async (req: Request, res: Response) => {
  const reviews = await db.listReviews(String(req.params.productId));
  res.json({ reviews });
});

router.post('/reviews', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { productId, rating, title, comment } = req.body || {};
    const product = await db.findProductByIdOrSlug(String(productId || ''));
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    const numRating = Math.max(1, Math.min(5, Math.round(Number(rating) || 5)));
    if (typeof comment !== 'string' || comment.trim().length < 5) {
      return res.status(400).json({ message: 'Please write a short review (at least 5 characters).' });
    }
    const orders = await db.listOrdersByUser(req.user!._id);
    const verifiedPurchase = orders.some((o) => o.items.some((i) => i.product === product._id));

    const review = await db.createReview({
      user: req.user!._id,
      userName: req.user!.name,
      product: product._id,
      rating: numRating,
      title: typeof title === 'string' ? title.trim() : '',
      comment: comment.trim(),
      verifiedPurchase,
    });

    const allReviews = await db.listReviews(product._id);
    const avg =
      allReviews.length > 0
        ? Number((allReviews.reduce((acc, r) => acc + r.rating, 0) / allReviews.length).toFixed(1))
        : product.rating;
    await db.updateProduct(product._id, { rating: avg, reviewCount: allReviews.length });

    res.status(201).json({ review });
  } catch {
    res.status(500).json({ message: 'Could not submit review.' });
  }
});

router.delete('/reviews/:id', requireAdmin, async (req: Request, res: Response) => {
  const ok = await db.deleteReview(String(req.params.id));
  if (!ok) return res.status(404).json({ message: 'Review not found.' });
  res.json({ message: 'Review removed.' });
});

/* ---------- Contact & Newsletter ---------- */

router.post('/contact', async (req: Request, res: Response) => {
  try {
    const { name, email, subject, message } = req.body || {};
    if (
      typeof name !== 'string' ||
      name.trim().length < 2 ||
      typeof email !== 'string' ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof subject !== 'string' ||
      subject.trim().length < 2 ||
      typeof message !== 'string' ||
      message.trim().length < 5
    ) {
      return res.status(400).json({ message: 'Please fill out all contact fields accurately.' });
    }
    const saved = await db.createContactMessage({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    });
    res.status(201).json({ message: 'Thank you for reaching out. Our concierge will respond shortly.', entry: saved });
  } catch {
    res.status(500).json({ message: 'Could not submit inquiry.' });
  }
});

router.post('/newsletter', async (req: Request, res: Response) => {
  try {
    const { email } = req.body || {};
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: 'Please enter a valid email address.' });
    }
    const result = await db.subscribeNewsletter(email);
    res.status(result.alreadySubscribed ? 200 : 201).json({
      message: result.alreadySubscribed
        ? 'You are already part of the HIVEN collector circle.'
        : 'Welcome to HIVEN. You are subscribed to seasonal harvest releases.',
    });
  } catch {
    res.status(500).json({ message: 'Subscription failed.' });
  }
});

/* ---------- Admin Dashboard Endpoints ---------- */

router.get('/admin/overview', requireAdmin, async (_req: Request, res: Response) => {
  const [products, orders, users, categories, messages, reviews, coupons] = await Promise.all([
    db.listProducts(),
    db.listAllOrders(),
    db.listUsers(),
    db.listCategories(),
    db.listContactMessages(),
    db.listReviews(),
    db.listCoupons(),
  ]);

  const totalSales = orders
    .filter((o) => o.orderStatus !== 'cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  res.json({
    stats: {
      totalSales,
      totalOrders: orders.length,
      totalCustomers: users.filter((u) => u.role === 'customer').length,
      totalProducts: products.length,
      unreadMessages: messages.length,
    },
    orders,
    customers: users,
    categories,
    messages,
    reviews,
    coupons,
  });
});

router.put('/admin/orders/:id/status', requireAdmin, async (req: Request, res: Response) => {
  const { orderStatus, paymentStatus } = req.body || {};
  const validStatuses = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(orderStatus)) {
    return res.status(400).json({ message: 'Invalid order status.' });
  }
  const updated = await db.updateOrderStatus(String(req.params.id), orderStatus, paymentStatus);
  if (!updated) return res.status(404).json({ message: 'Order not found.' });
  res.json({ order: updated });
});

router.post('/admin/upload', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { dataUrl, filename } = req.body || {};
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return res.status(400).json({ message: 'Invalid image payload.' });
    }
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/.exec(dataUrl);
    if (!match) {
      return res.status(400).json({ message: 'Only PNG, JPEG, or WebP images are supported.' });
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ message: 'Image must be smaller than 5 MB.' });
    }
    const uploadDir = path.resolve(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    const safeStem = String(filename || 'product')
      .replace(/[^a-z0-9_-]/gi, '')
      .slice(0, 32) || 'product';
    const outName = `${safeStem}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    const resolved = path.resolve(uploadDir, outName);
    if (!resolved.startsWith(uploadDir + path.sep)) {
      return res.status(400).json({ message: 'Invalid path.' });
    }
    fs.writeFileSync(resolved, buffer);
    res.status(201).json({ url: `/uploads/${outName}` });
  } catch {
    res.status(500).json({ message: 'Image upload failed.' });
  }
});

export default router;
