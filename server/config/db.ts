import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import {
  UserModel,
  CategoryModel,
  ProductModel,
  CartModel,
  AddressModel,
  OrderModel,
  ReviewModel,
  WishlistModel,
  CouponModel,
  ContactMessageModel,
  NewsletterModel,
  AppConfigModel,
} from '../models/index.ts';
import { SEED_CATEGORIES, SEED_PRODUCTS, SEED_COUPONS, SEED_REVIEWS } from '../seed/seedData.ts';

export interface StoreUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'customer' | 'admin';
  authProvider: 'local';
  resetToken?: string;
  resetTokenExpiry?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoreCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  order: number;
  createdAt: string;
}

export interface StoreProduct {
  _id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: string;
  categorySlug: string;
  price: number;
  discountPrice?: number;
  images: string[];
  stock: number;
  sizes: { label: string; priceDelta: number; weightGrams?: number }[];
  ingredients: string[];
  rating: number;
  reviewCount: number;
  featured: boolean;
  bestSeller: boolean;
  newArrival: boolean;
  model3DType: 'honey-jar' | 'spread-jar' | 'chocolate-bar' | 'nut-crunch' | 'gift-box';
  popularity: number;
  createdAt: string;
  updatedAt: string;
}

export interface StoreCartItem {
  _id: string;
  product: string;
  size: string;
  quantity: number;
}

export interface StoreCart {
  _id: string;
  user: string;
  items: StoreCartItem[];
  updatedAt: string;
}

export interface StoreAddress {
  _id: string;
  user: string;
  fullName: string;
  phone: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
  createdAt: string;
}

export interface StoreOrder {
  _id: string;
  orderNumber: string;
  user: string;
  items: {
    product: string;
    name: string;
    image: string;
    size: string;
    quantity: number;
    unitPrice: number;
  }[];
  shippingAddress: {
    fullName: string;
    phone: string;
    street: string;
    landmark?: string;
    city: string;
    state: string;
    pinCode: string;
    deliveryInstructions?: string;
  };
  subtotal: number;
  discount: number;
  couponCode?: string;
  shippingCharge: number;
  totalAmount: number;
  paymentMethod: 'cod';
  paymentStatus: 'pending' | 'paid' | 'failed';
  orderStatus: 'placed' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
  estimatedDelivery: string;
  createdAt: string;
}

export interface StoreReview {
  _id: string;
  user?: string;
  userName: string;
  product: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface StoreWishlist {
  _id: string;
  user: string;
  products: string[];
}

export interface StoreCoupon {
  _id: string;
  code: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  active: boolean;
}

export interface StoreContactMessage {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: string;
}

export interface StoreNewsletter {
  _id: string;
  email: string;
  createdAt: string;
}

interface LocalDbShape {
  users: StoreUser[];
  categories: StoreCategory[];
  products: StoreProduct[];
  carts: StoreCart[];
  addresses: StoreAddress[];
  orders: StoreOrder[];
  reviews: StoreReview[];
  wishlists: StoreWishlist[];
  coupons: StoreCoupon[];
  contactMessages: StoreContactMessage[];
  newsletter: StoreNewsletter[];
  configs: Record<string, string>;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'hiven-db.json');

export let useMongo = false;

export function genId(): string {
  return crypto.randomBytes(12).toString('hex');
}

function defaultDb(): LocalDbShape {
  return {
    users: [],
    categories: [],
    products: [],
    carts: [],
    addresses: [],
    orders: [],
    reviews: [],
    wishlists: [],
    coupons: [],
    contactMessages: [],
    newsletter: [],
    configs: {},
  };
}

let localDb: LocalDbShape = defaultDb();

function loadLocalDb(): LocalDbShape {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      return { ...defaultDb(), ...parsed };
    }
  } catch (err) {
    console.warn('Could not read local DB file, initializing fresh store:', err);
  }
  return defaultDb();
}

export function saveLocalDb() {
  if (useMongo) return;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(localDb, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist local DB:', err);
  }
}

export async function connectAndSeedDatabase() {
  const uri = process.env.MONGODB_URI?.trim();
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      useMongo = true;
      console.log('Connected to MongoDB Atlas');
      await seedMongoIfNeeded();
      return;
    } catch (err) {
      console.warn('MongoDB Atlas connection failed; falling back to local persistent JSON store:', (err as Error).message);
      useMongo = false;
    }
  } else {
    console.log('MONGODB_URI not configured; running with persistent local JSON store (data/hiven-db.json).');
  }

  localDb = loadLocalDb();
  await seedLocalIfNeeded();
}

async function seedMongoIfNeeded() {
  const catCount = await CategoryModel.countDocuments();
  if (catCount === 0) {
    await CategoryModel.insertMany(SEED_CATEGORIES);
  }
  const prodCount = await ProductModel.countDocuments();
  if (prodCount === 0) {
    const inserted = await ProductModel.insertMany(SEED_PRODUCTS);
    const bySlug = new Map(inserted.map((p) => [p.slug, p._id]));
    const reviewDocs = SEED_REVIEWS.map((r) => ({
      userName: r.userName,
      product: bySlug.get(r.productSlug) || inserted[0]._id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      verifiedPurchase: r.verifiedPurchase,
    }));
    if (reviewDocs.length) await ReviewModel.insertMany(reviewDocs);
  }
  const couponCount = await CouponModel.countDocuments();
  if (couponCount === 0) {
    await CouponModel.insertMany(SEED_COUPONS);
  }
  await CategoryModel.updateOne(
    { slug: 'pure-honey', image: '/src/assets/images/product_raw_honey_jar_1796375799574.jpg' },
    { $set: { image: '/src/assets/images/hero_honey_jar_studio.jpg' } }
  );
  await ProductModel.updateMany(
    {
      slug: {
        $in: [
          'hiven-pure-raw-honey-250g',
          'hiven-premium-forest-honey-500g',
          'premium-honey-gift-pack',
          'lavender-infused-raw-honey-250g',
        ],
      },
      'images.0': {
        $in: [
          '/src/assets/images/product_raw_honey_jar_1796375799574.jpg',
          '/src/assets/images/product_forest_honey_1796375802072.jpg',
        ],
      },
    },
    { $set: { 'images.0': '/src/assets/images/hero_honey_jar_studio.jpg' } }
  );
}

async function seedLocalIfNeeded() {
  const now = new Date().toISOString();
  if (localDb.categories.length === 0) {
    localDb.categories = SEED_CATEGORIES.map((c) => ({ ...c, _id: genId(), createdAt: now }));
  } else {
    localDb.categories = localDb.categories.map((c) =>
      c.slug === 'pure-honey' && c.image === '/src/assets/images/product_raw_honey_jar_1796375799574.jpg'
        ? { ...c, image: '/src/assets/images/hero_honey_jar_studio.jpg' }
        : c
    );
  }
  if (localDb.products.length === 0) {
    localDb.products = SEED_PRODUCTS.map((p) => ({
      ...p,
      _id: genId(),
      createdAt: now,
      updatedAt: now,
    }));
    const bySlug = new Map(localDb.products.map((p) => [p.slug, p._id]));
    localDb.reviews = SEED_REVIEWS.map((r) => ({
      _id: genId(),
      userName: r.userName,
      product: bySlug.get(r.productSlug) || localDb.products[0]._id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      verifiedPurchase: r.verifiedPurchase,
      createdAt: now,
    }));
  } else {
    const honeySlugs = new Set([
      'hiven-pure-raw-honey-250g',
      'hiven-premium-forest-honey-500g',
      'premium-honey-gift-pack',
      'lavender-infused-raw-honey-250g',
    ]);
    localDb.products = localDb.products.map((p) => {
      if (
        honeySlugs.has(p.slug) &&
        (p.images[0] === '/src/assets/images/product_raw_honey_jar_1796375799574.jpg' ||
          p.images[0] === '/src/assets/images/product_forest_honey_1796375802072.jpg')
      ) {
        const rest = p.images.filter((img) => img !== '/src/assets/images/hero_honey_jar_studio.jpg');
        return { ...p, images: ['/src/assets/images/hero_honey_jar_studio.jpg', ...rest] };
      }
      return p;
    });
  }
  if (localDb.coupons.length === 0) {
    localDb.coupons = SEED_COUPONS.map((c) => ({ ...c, _id: genId() }));
  }
  saveLocalDb();
}

function serialize<T>(doc: any): T {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return JSON.parse(JSON.stringify(obj)) as T;
}

/* ---------- Unified Repository Operations ---------- */

export const db = {
  // Config
  async getConfig(key: string): Promise<string | null> {
    if (useMongo) {
      const doc = await AppConfigModel.findOne({ key }).lean();
      return doc?.value ?? null;
    }
    return localDb.configs[key] ?? null;
  },
  async setConfig(key: string, value: string): Promise<void> {
    if (useMongo) {
      await AppConfigModel.findOneAndUpdate({ key }, { value }, { upsert: true });
      return;
    }
    localDb.configs[key] = value;
    saveLocalDb();
  },

  // Users
  async findUserByEmail(email: string): Promise<StoreUser | null> {
    const clean = email.trim().toLowerCase();
    if (useMongo) return serialize<StoreUser | null>(await UserModel.findOne({ email: clean }).lean());
    return localDb.users.find((u) => u.email.toLowerCase() === clean) || null;
  },
  async findUserById(id: string): Promise<StoreUser | null> {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      return serialize<StoreUser | null>(await UserModel.findById(id).lean());
    }
    return localDb.users.find((u) => u._id === id) || null;
  },
  async hasAnyAdmin(): Promise<boolean> {
    if (useMongo) return (await UserModel.countDocuments({ role: 'admin' })) > 0;
    return localDb.users.some((u) => u.role === 'admin');
  },
  async createUser(data: Omit<StoreUser, '_id' | 'createdAt' | 'updatedAt'>): Promise<StoreUser> {
    if (useMongo) {
      const created = await UserModel.create(data);
      return serialize<StoreUser>(created);
    }
    const now = new Date().toISOString();
    const user: StoreUser = { ...data, _id: genId(), createdAt: now, updatedAt: now };
    localDb.users.push(user);
    saveLocalDb();
    return user;
  },
  async updateUser(id: string, patch: Partial<StoreUser>): Promise<StoreUser | null> {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      const updated = await UserModel.findByIdAndUpdate(id, patch, { new: true }).lean();
      return serialize<StoreUser | null>(updated);
    }
    const idx = localDb.users.findIndex((u) => u._id === id);
    if (idx === -1) return null;
    localDb.users[idx] = { ...localDb.users[idx], ...patch, updatedAt: new Date().toISOString() };
    saveLocalDb();
    return localDb.users[idx];
  },
  async listUsers(): Promise<Omit<StoreUser, 'password'>[]> {
    if (useMongo) {
      const docs = await UserModel.find().select('-password').sort({ createdAt: -1 }).lean();
      return serialize<Omit<StoreUser, 'password'>[]>(docs);
    }
    return [...localDb.users]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(({ password: _p, resetToken: _rt, ...rest }) => rest);
  },

  // Categories
  async listCategories(): Promise<StoreCategory[]> {
    if (useMongo) {
      return serialize<StoreCategory[]>(await CategoryModel.find().sort({ order: 1, name: 1 }).lean());
    }
    return [...localDb.categories].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
  },
  async createCategory(data: Omit<StoreCategory, '_id' | 'createdAt'>): Promise<StoreCategory> {
    if (useMongo) {
      return serialize<StoreCategory>(await CategoryModel.create(data));
    }
    const cat: StoreCategory = { ...data, _id: genId(), createdAt: new Date().toISOString() };
    localDb.categories.push(cat);
    saveLocalDb();
    return cat;
  },
  async deleteCategory(id: string): Promise<boolean> {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) return false;
      const res = await CategoryModel.findByIdAndDelete(id);
      return !!res;
    }
    const before = localDb.categories.length;
    localDb.categories = localDb.categories.filter((c) => c._id !== id);
    saveLocalDb();
    return localDb.categories.length < before;
  },

  // Products
  async listProducts(): Promise<StoreProduct[]> {
    if (useMongo) {
      return serialize<StoreProduct[]>(await ProductModel.find().sort({ createdAt: -1 }).lean());
    }
    return [...localDb.products];
  },
  async findProductByIdOrSlug(idOrSlug: string): Promise<StoreProduct | null> {
    if (useMongo) {
      if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
        const byId = await ProductModel.findById(idOrSlug).lean();
        if (byId) return serialize<StoreProduct>(byId);
      }
      return serialize<StoreProduct | null>(await ProductModel.findOne({ slug: idOrSlug }).lean());
    }
    return localDb.products.find((p) => p._id === idOrSlug || p.slug === idOrSlug) || null;
  },
  async createProduct(data: Omit<StoreProduct, '_id' | 'createdAt' | 'updatedAt'>): Promise<StoreProduct> {
    if (useMongo) {
      return serialize<StoreProduct>(await ProductModel.create(data));
    }
    const now = new Date().toISOString();
    const prod: StoreProduct = { ...data, _id: genId(), createdAt: now, updatedAt: now };
    localDb.products.unshift(prod);
    saveLocalDb();
    return prod;
  },
  async updateProduct(id: string, patch: Partial<StoreProduct>): Promise<StoreProduct | null> {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      return serialize<StoreProduct | null>(await ProductModel.findByIdAndUpdate(id, patch, { new: true }).lean());
    }
    const idx = localDb.products.findIndex((p) => p._id === id);
    if (idx === -1) return null;
    localDb.products[idx] = { ...localDb.products[idx], ...patch, updatedAt: new Date().toISOString() };
    saveLocalDb();
    return localDb.products[idx];
  },
  async deleteProduct(id: string): Promise<boolean> {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) return false;
      const res = await ProductModel.findByIdAndDelete(id);
      return !!res;
    }
    const before = localDb.products.length;
    localDb.products = localDb.products.filter((p) => p._id !== id);
    saveLocalDb();
    return localDb.products.length < before;
  },

  // Cart
  async getCart(userId: string): Promise<StoreCart> {
    if (useMongo) {
      let cart = await CartModel.findOne({ user: userId }).lean();
      if (!cart) {
        const created = await CartModel.create({ user: userId, items: [] });
        cart = created.toObject();
      }
      return serialize<StoreCart>(cart);
    }
    let cart = localDb.carts.find((c) => c.user === userId);
    if (!cart) {
      cart = { _id: genId(), user: userId, items: [], updatedAt: new Date().toISOString() };
      localDb.carts.push(cart);
      saveLocalDb();
    }
    return cart;
  },
  async saveCart(userId: string, items: StoreCartItem[]): Promise<StoreCart> {
    if (useMongo) {
      const updated = await CartModel.findOneAndUpdate(
        { user: userId },
        { items: items.map((i) => ({ product: i.product, size: i.size, quantity: i.quantity })) },
        { new: true, upsert: true }
      ).lean();
      return serialize<StoreCart>(updated);
    }
    let cart = localDb.carts.find((c) => c.user === userId);
    if (!cart) {
      cart = { _id: genId(), user: userId, items, updatedAt: new Date().toISOString() };
      localDb.carts.push(cart);
    } else {
      cart.items = items;
      cart.updatedAt = new Date().toISOString();
    }
    saveLocalDb();
    return cart;
  },

  // Wishlist
  async getWishlist(userId: string): Promise<string[]> {
    if (useMongo) {
      const wl = await WishlistModel.findOne({ user: userId }).lean();
      return wl ? wl.products.map((p) => String(p)) : [];
    }
    const wl = localDb.wishlists.find((w) => w.user === userId);
    return wl ? wl.products : [];
  },
  async saveWishlist(userId: string, productIds: string[]): Promise<string[]> {
    if (useMongo) {
      const wl = await WishlistModel.findOneAndUpdate(
        { user: userId },
        { products: productIds },
        { new: true, upsert: true }
      ).lean();
      return wl ? wl.products.map((p) => String(p)) : [];
    }
    let wl = localDb.wishlists.find((w) => w.user === userId);
    if (!wl) {
      wl = { _id: genId(), user: userId, products: productIds };
      localDb.wishlists.push(wl);
    } else {
      wl.products = productIds;
    }
    saveLocalDb();
    return wl.products;
  },

  // Addresses
  async listAddresses(userId: string): Promise<StoreAddress[]> {
    if (useMongo) {
      return serialize<StoreAddress[]>(await AddressModel.find({ user: userId }).sort({ isDefault: -1, createdAt: -1 }).lean());
    }
    return localDb.addresses.filter((a) => a.user === userId);
  },
  async createAddress(data: Omit<StoreAddress, '_id' | 'createdAt'>): Promise<StoreAddress> {
    if (data.isDefault) {
      if (useMongo) await AddressModel.updateMany({ user: data.user }, { isDefault: false });
      else localDb.addresses.forEach((a) => { if (a.user === data.user) a.isDefault = false; });
    }
    if (useMongo) {
      return serialize<StoreAddress>(await AddressModel.create(data));
    }
    const addr: StoreAddress = { ...data, _id: genId(), createdAt: new Date().toISOString() };
    localDb.addresses.unshift(addr);
    saveLocalDb();
    return addr;
  },
  async updateAddress(id: string, userId: string, patch: Partial<StoreAddress>): Promise<StoreAddress | null> {
    if (patch.isDefault) {
      if (useMongo) await AddressModel.updateMany({ user: userId }, { isDefault: false });
      else localDb.addresses.forEach((a) => { if (a.user === userId) a.isDefault = false; });
    }
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      return serialize<StoreAddress | null>(
        await AddressModel.findOneAndUpdate({ _id: id, user: userId }, patch, { new: true }).lean()
      );
    }
    const idx = localDb.addresses.findIndex((a) => a._id === id && a.user === userId);
    if (idx === -1) return null;
    localDb.addresses[idx] = { ...localDb.addresses[idx], ...patch };
    saveLocalDb();
    return localDb.addresses[idx];
  },
  async deleteAddress(id: string, userId: string): Promise<boolean> {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) return false;
      const res = await AddressModel.findOneAndDelete({ _id: id, user: userId });
      return !!res;
    }
    const before = localDb.addresses.length;
    localDb.addresses = localDb.addresses.filter((a) => !(a._id === id && a.user === userId));
    saveLocalDb();
    return localDb.addresses.length < before;
  },

  // Coupons
  async findCouponByCode(code: string): Promise<StoreCoupon | null> {
    const clean = code.trim().toUpperCase();
    if (useMongo) return serialize<StoreCoupon | null>(await CouponModel.findOne({ code: clean, active: true }).lean());
    return localDb.coupons.find((c) => c.code === clean && c.active) || null;
  },
  async listCoupons(): Promise<StoreCoupon[]> {
    if (useMongo) return serialize<StoreCoupon[]>(await CouponModel.find().sort({ createdAt: -1 }).lean());
    return [...localDb.coupons];
  },
  async createCoupon(data: Omit<StoreCoupon, '_id'>): Promise<StoreCoupon> {
    if (useMongo) return serialize<StoreCoupon>(await CouponModel.create(data));
    const coupon: StoreCoupon = { ...data, _id: genId() };
    localDb.coupons.unshift(coupon);
    saveLocalDb();
    return coupon;
  },
  async deleteCoupon(id: string): Promise<boolean> {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) return false;
      const res = await CouponModel.findByIdAndDelete(id);
      return !!res;
    }
    const before = localDb.coupons.length;
    localDb.coupons = localDb.coupons.filter((c) => c._id !== id);
    saveLocalDb();
    return localDb.coupons.length < before;
  },

  // Orders
  async createOrder(data: Omit<StoreOrder, '_id' | 'createdAt'>): Promise<StoreOrder> {
    if (useMongo) {
      return serialize<StoreOrder>(await OrderModel.create(data));
    }
    const order: StoreOrder = { ...data, _id: genId(), createdAt: new Date().toISOString() };
    localDb.orders.unshift(order);
    saveLocalDb();
    return order;
  },
  async listOrdersByUser(userId: string): Promise<StoreOrder[]> {
    if (useMongo) {
      return serialize<StoreOrder[]>(await OrderModel.find({ user: userId }).sort({ createdAt: -1 }).lean());
    }
    return localDb.orders.filter((o) => o.user === userId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async listAllOrders(): Promise<StoreOrder[]> {
    if (useMongo) {
      return serialize<StoreOrder[]>(await OrderModel.find().sort({ createdAt: -1 }).lean());
    }
    return [...localDb.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async findOrderById(id: string): Promise<StoreOrder | null> {
    if (useMongo) {
      if (mongoose.Types.ObjectId.isValid(id)) {
        const byId = await OrderModel.findById(id).lean();
        if (byId) return serialize<StoreOrder>(byId);
      }
      return serialize<StoreOrder | null>(await OrderModel.findOne({ orderNumber: id }).lean());
    }
    return localDb.orders.find((o) => o._id === id || o.orderNumber === id) || null;
  },
  async updateOrderStatus(id: string, orderStatus: StoreOrder['orderStatus'], paymentStatus?: StoreOrder['paymentStatus']): Promise<StoreOrder | null> {
    const patch: Partial<StoreOrder> = { orderStatus };
    if (paymentStatus) patch.paymentStatus = paymentStatus;
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) return null;
      return serialize<StoreOrder | null>(await OrderModel.findByIdAndUpdate(id, patch, { new: true }).lean());
    }
    const idx = localDb.orders.findIndex((o) => o._id === id);
    if (idx === -1) return null;
    localDb.orders[idx] = { ...localDb.orders[idx], ...patch };
    saveLocalDb();
    return localDb.orders[idx];
  },

  // Reviews
  async listReviews(productId?: string): Promise<StoreReview[]> {
    if (useMongo) {
      const q = productId && mongoose.Types.ObjectId.isValid(productId) ? { product: productId } : {};
      return serialize<StoreReview[]>(await ReviewModel.find(q).sort({ createdAt: -1 }).lean());
    }
    const list = productId ? localDb.reviews.filter((r) => r.product === productId) : localDb.reviews;
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async createReview(data: Omit<StoreReview, '_id' | 'createdAt'>): Promise<StoreReview> {
    if (useMongo) {
      return serialize<StoreReview>(await ReviewModel.create(data));
    }
    const rev: StoreReview = { ...data, _id: genId(), createdAt: new Date().toISOString() };
    localDb.reviews.unshift(rev);
    saveLocalDb();
    return rev;
  },
  async deleteReview(id: string): Promise<boolean> {
    if (useMongo) {
      if (!mongoose.Types.ObjectId.isValid(id)) return false;
      const res = await ReviewModel.findByIdAndDelete(id);
      return !!res;
    }
    const before = localDb.reviews.length;
    localDb.reviews = localDb.reviews.filter((r) => r._id !== id);
    saveLocalDb();
    return localDb.reviews.length < before;
  },

  // Contact & Newsletter
  async createContactMessage(data: Omit<StoreContactMessage, '_id' | 'status' | 'createdAt'>): Promise<StoreContactMessage> {
    if (useMongo) {
      return serialize<StoreContactMessage>(await ContactMessageModel.create({ ...data, status: 'unread' }));
    }
    const msg: StoreContactMessage = { ...data, _id: genId(), status: 'unread', createdAt: new Date().toISOString() };
    localDb.contactMessages.unshift(msg);
    saveLocalDb();
    return msg;
  },
  async listContactMessages(): Promise<StoreContactMessage[]> {
    if (useMongo) return serialize<StoreContactMessage[]>(await ContactMessageModel.find().sort({ createdAt: -1 }).lean());
    return [...localDb.contactMessages].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async subscribeNewsletter(email: string): Promise<{ alreadySubscribed: boolean }> {
    const clean = email.trim().toLowerCase();
    if (useMongo) {
      const exists = await NewsletterModel.findOne({ email: clean }).lean();
      if (exists) return { alreadySubscribed: true };
      await NewsletterModel.create({ email: clean });
      return { alreadySubscribed: false };
    }
    if (localDb.newsletter.some((n) => n.email === clean)) return { alreadySubscribed: true };
    localDb.newsletter.push({ _id: genId(), email: clean, createdAt: new Date().toISOString() });
    saveLocalDb();
    return { alreadySubscribed: false };
  },
};
