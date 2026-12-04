import React, { useEffect, useState } from 'react';
import { Shield, Plus, Trash2, Edit2, Upload, Package, Users, ShoppingBag, MessageSquare, Tag, Layers } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { apiRequest, formatINR } from '../services/api.ts';
import { Category, Coupon, Model3DType, Order, Product, Review, User } from '../types/index.ts';

interface AdminStats {
  totalSales: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  unreadMessages: number;
}

interface ContactMsg {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export const AdminPage: React.FC = () => {
  const { user, loginWithToken } = useAuth();
  const { showToast } = useToast();

  const [adminStatus, setAdminStatus] = useState<{ adminClaimed: boolean } | null>(null);
  const [setupForm, setSetupForm] = useState({ name: '', email: '', password: '' });
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  const [tab, setTab] = useState<'overview' | 'products' | 'categories' | 'orders' | 'coupons' | 'customers' | 'messages' | 'reviews'>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [messages, setMessages] = useState<ContactMsg[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  // Product Form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    category: 'Pure Honey',
    price: 695,
    discountPrice: 595,
    stock: 25,
    shortDescription: '',
    description: '',
    ingredients: '100% Pure Raw Honey',
    image: '/src/assets/images/hero_honey_jar_studio.jpg',
    model3DType: 'honey-jar' as Model3DType,
    featured: true,
    bestSeller: false,
    newArrival: true,
  });

  const [catForm, setCatForm] = useState({ name: '', description: '' });
  const [couponForm, setCouponForm] = useState({
    code: '',
    discountType: 'percentage' as 'percentage' | 'flat',
    discountValue: 10,
    minOrderAmount: 500,
  });

  const loadDashboard = async () => {
    try {
      const [ov, prodRes] = await Promise.all([
        apiRequest<{
          stats: AdminStats;
          orders: Order[];
          customers: User[];
          categories: Category[];
          messages: ContactMsg[];
          reviews: Review[];
          coupons: Coupon[];
        }>('/admin/overview'),
        apiRequest<{ products: Product[] }>('/products?limit=50'),
      ]);
      setStats(ov.stats);
      setOrders(ov.orders);
      setCustomers(ov.customers);
      setCategories(ov.categories);
      setMessages(ov.messages);
      setReviews(ov.reviews);
      setCoupons(ov.coupons);
      setProducts(prodRes.products);
    } catch {
      // ignore if not yet authorized
    }
  };

  useEffect(() => {
    apiRequest<{ adminClaimed: boolean }>('/auth/admin-status')
      .then((d) => setAdminStatus(d))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadDashboard();
    }
  }, [user]);

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ token: string; user: User }>('/auth/claim-admin', {
        method: 'POST',
        body: JSON.stringify(setupForm),
      });
      loginWithToken(res.token, res.user);
      showToast('Administrator access activated');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginForm),
      });
      if (res.user.role !== 'admin') {
        return showToast('This account does not have administrator privileges.', 'error');
      }
      loginWithToken(res.token, res.user);
      showToast('Signed in to HIVEN Admin');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await apiRequest<{ url: string }>('/admin/upload', {
          method: 'POST',
          body: JSON.stringify({ dataUrl: reader.result, filename: file.name }),
        });
        setProdForm((f) => ({ ...f, image: res.url }));
        showToast('Product image uploaded');
      } catch (err) {
        showToast((err as Error).message, 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: prodForm.name,
      category: prodForm.category,
      price: Number(prodForm.price),
      discountPrice: prodForm.discountPrice ? Number(prodForm.discountPrice) : undefined,
      stock: Number(prodForm.stock),
      shortDescription: prodForm.shortDescription,
      description: prodForm.description || prodForm.shortDescription,
      ingredients: prodForm.ingredients
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      images: [prodForm.image],
      model3DType: prodForm.model3DType,
      featured: prodForm.featured,
      bestSeller: prodForm.bestSeller,
      newArrival: prodForm.newArrival,
    };

    try {
      if (editingId) {
        await apiRequest(`/products/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('Product updated');
      } else {
        await apiRequest('/products', { method: 'POST', body: JSON.stringify(payload) });
        showToast('Product created');
      }
      setEditingId(null);
      setProdForm({
        name: '',
        category: categories[0]?.name || 'Pure Honey',
        price: 695,
        discountPrice: 595,
        stock: 25,
        shortDescription: '',
        description: '',
        ingredients: '100% Pure Raw Honey',
        image: '/src/assets/images/hero_honey_jar_studio.jpg',
        model3DType: 'honey-jar',
        featured: true,
        bestSeller: false,
        newArrival: true,
      });
      loadDashboard();
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    await apiRequest(`/products/${id}`, { method: 'DELETE' });
    setProducts((prev) => prev.filter((p) => p._id !== id));
    showToast('Product deleted', 'info');
  };

  const handleOrderStatus = async (orderId: string, orderStatus: Order['orderStatus']) => {
    const res = await apiRequest<{ order: Order }>(`/admin/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ orderStatus }),
    });
    setOrders((prev) => prev.map((o) => (o._id === orderId ? res.order : o)));
    showToast(`Order updated to ${orderStatus}`);
  };

  if (!user || user.role !== 'admin') {
    const needsSetup = adminStatus && !adminStatus.adminClaimed;
    return (
      <div className="bg-[#FAF4EC] min-h-[80vh] py-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full p-8 rounded-2xl bg-[#F2E6D3]/65 border border-[#2A2118]/12 space-y-5">
          <div className="flex items-center gap-2 text-[#8A5F33]">
            <Shield className="w-5 h-5" />
            <span className="text-xs uppercase tracking-[0.18em] font-medium">HIVEN Admin Portal</span>
          </div>

          {needsSetup ? (
            <>
              <h1 className="font-serif-display text-2xl text-[#2A2118]">Claim Primary Administrator</h1>
              <p className="text-sm text-[#5E4E3E]">
                No administrator account has been configured yet. Create the store owner account below to lock admin access.
              </p>
              <form onSubmit={handleClaimAdmin} className="space-y-3.5">
                <input
                  required
                  placeholder="Administrator Name"
                  value={setupForm.name}
                  onChange={(e) => setSetupForm({ ...setupForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <input
                  required
                  type="email"
                  placeholder="Administrator Email"
                  value={setupForm.email}
                  onChange={(e) => setSetupForm({ ...setupForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <input
                  required
                  type="password"
                  minLength={8}
                  placeholder="Strong Password (min 8 chars)"
                  value={setupForm.password}
                  onChange={(e) => setSetupForm({ ...setupForm, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium cursor-pointer"
                >
                  Initialize Admin Account
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="font-serif-display text-2xl text-[#2A2118]">Administrator Sign In</h1>
              <p className="text-sm text-[#5E4E3E]">Sign in with your authorized HIVEN administrator credentials.</p>
              <form onSubmit={handleAdminLogin} className="space-y-3.5">
                <input
                  required
                  type="email"
                  placeholder="Admin Email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <input
                  required
                  type="password"
                  placeholder="Password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <button
                  type="submit"
                  className="w-full py-3 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium cursor-pointer"
                >
                  Sign In to Dashboard
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF4EC] min-h-screen py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="pb-6 border-b border-[#2A2118]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">Store Operations</p>
            <h1 className="font-serif-display text-3xl font-normal text-[#2A2118]">HIVEN Admin Dashboard</h1>
          </div>
          <p className="text-xs text-[#5E4E3E]">Signed in as {user.email}</p>
        </div>

        {/* Navigation Tabs */}
        <div className="py-5 flex flex-wrap gap-2 border-b border-[#2A2118]/10">
          {[
            { id: 'overview', label: 'Overview', icon: Layers },
            { id: 'products', label: `Products (${products.length})`, icon: ShoppingBag },
            { id: 'categories', label: `Categories (${categories.length})`, icon: Tag },
            { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
            { id: 'coupons', label: `Coupons (${coupons.length})`, icon: Tag },
            { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
            { id: 'messages', label: `Messages (${messages.length})`, icon: MessageSquare },
            { id: 'reviews', label: `Reviews (${reviews.length})`, icon: Shield },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                  tab === t.id ? 'bg-[#2B1F14] text-[#FAF4EC]' : 'bg-[#F2E6D3]/60 text-[#2A2118] hover:bg-[#F2E6D3]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="pt-8">
          {tab === 'overview' && stats && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { label: 'Total Sales', value: formatINR(stats.totalSales) },
                  { label: 'Total Orders', value: String(stats.totalOrders) },
                  { label: 'Registered Customers', value: String(stats.totalCustomers) },
                  { label: 'Active Products', value: String(stats.totalProducts) },
                ].map((k) => (
                  <div key={k.label} className="p-6 rounded-2xl bg-[#F2E6D3]/60 border border-[#2A2118]/12">
                    <p className="text-xs uppercase tracking-[0.12em] text-[#5E4E3E]">{k.label}</p>
                    <p className="font-serif-display text-3xl text-[#2A2118] mt-2 tabular-nums">{k.value}</p>
                  </div>
                ))}
              </div>

              <div className="p-6 rounded-2xl bg-[#F2E6D3]/45 border border-[#2A2118]/12">
                <h2 className="font-serif-display text-xl text-[#2A2118] mb-4">Recent Orders</h2>
                {orders.length === 0 ? (
                  <p className="text-sm text-[#5E4E3E]">No orders have been placed yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs uppercase text-[#5E4E3E] border-b border-[#2A2118]/10">
                        <tr>
                          <th className="py-2 pr-4">Order</th>
                          <th className="py-2 pr-4">Customer</th>
                          <th className="py-2 pr-4">Total</th>
                          <th className="py-2 pr-4">Payment</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#2A2118]/8 tabular-nums">
                        {orders.slice(0, 8).map((o) => (
                          <tr key={o._id}>
                            <td className="py-3 pr-4 font-medium">#{o.orderNumber}</td>
                            <td className="py-3 pr-4">{o.shippingAddress.fullName}</td>
                            <td className="py-3 pr-4">{formatINR(o.totalAmount)}</td>
                            <td className="py-3 pr-4 uppercase text-xs">{o.paymentMethod}</td>
                            <td className="py-3 capitalize">{o.orderStatus}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'products' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleSaveProduct}
                className="lg:col-span-5 p-6 rounded-2xl bg-[#F2E6D3]/65 border border-[#2A2118]/12 space-y-4"
              >
                <h2 className="font-serif-display text-xl text-[#2A2118]">
                  {editingId ? 'Edit Product' : 'Add New Product'}
                </h2>
                <input
                  required
                  placeholder="Product Name"
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={prodForm.category}
                    onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                    className="px-3 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                  <select
                    value={prodForm.model3DType}
                    onChange={(e) => setProdForm({ ...prodForm, model3DType: e.target.value as Model3DType })}
                    className="px-3 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  >
                    <option value="honey-jar">3D Honey Jar</option>
                    <option value="spread-jar">3D Spread Jar</option>
                    <option value="chocolate-bar">3D Chocolate</option>
                    <option value="nut-crunch">3D Nut Crunch</option>
                    <option value="gift-box">3D Gift Box</option>
                  </select>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] text-[#5E4E3E]">Price (₹)</label>
                    <input
                      type="number"
                      required
                      value={prodForm.price}
                      onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#5E4E3E]">Discount (₹)</label>
                    <input
                      type="number"
                      value={prodForm.discountPrice}
                      onChange={(e) => setProdForm({ ...prodForm, discountPrice: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#5E4E3E]">Stock</label>
                    <input
                      type="number"
                      required
                      value={prodForm.stock}
                      onChange={(e) => setProdForm({ ...prodForm, stock: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                    />
                  </div>
                </div>
                <input
                  required
                  placeholder="Short Description"
                  value={prodForm.shortDescription}
                  onChange={(e) => setProdForm({ ...prodForm, shortDescription: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="Full Product Story & Tasting Notes"
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <input
                  placeholder="Ingredients (comma-separated)"
                  value={prodForm.ingredients}
                  onChange={(e) => setProdForm({ ...prodForm, ingredients: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />

                <div className="space-y-2">
                  <label className="block text-xs text-[#5E4E3E]">Product Image URL or Upload</label>
                  <div className="flex gap-2">
                    <input
                      value={prodForm.image}
                      onChange={(e) => setProdForm({ ...prodForm, image: e.target.value })}
                      className="flex-1 px-3 py-2 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-xs"
                    />
                    <label className="px-3 py-2 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-xs flex items-center gap-1 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload</span>
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="sr-only" />
                    </label>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-xs">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={prodForm.featured}
                      onChange={(e) => setProdForm({ ...prodForm, featured: e.target.checked })}
                    />
                    <span>Featured</span>
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={prodForm.bestSeller}
                      onChange={(e) => setProdForm({ ...prodForm, bestSeller: e.target.checked })}
                    />
                    <span>Best Seller</span>
                  </label>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={prodForm.newArrival}
                      onChange={(e) => setProdForm({ ...prodForm, newArrival: e.target.checked })}
                    />
                    <span>New Arrival</span>
                  </label>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium cursor-pointer"
                  >
                    {editingId ? 'Save Changes' : 'Add Product'}
                  </button>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-4 py-2.5 rounded-lg border border-[#2A2118]/20 text-sm cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="lg:col-span-7 space-y-3">
                {products.map((p) => (
                  <div
                    key={p._id}
                    className="p-4 rounded-xl bg-[#F2E6D3]/50 border border-[#2A2118]/10 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={p.images[0]} alt="" className="w-14 h-12 rounded-md object-cover bg-[#FAF4EC] shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-[#2A2118] truncate">{p.name}</p>
                        <p className="text-xs text-[#5E4E3E] tabular-nums">
                          {p.category} · {formatINR(p.discountPrice ?? p.price)} · Stock: {p.stock}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(p._id);
                          setProdForm({
                            name: p.name,
                            category: p.category,
                            price: p.price,
                            discountPrice: p.discountPrice || p.price,
                            stock: p.stock,
                            shortDescription: p.shortDescription,
                            description: p.description,
                            ingredients: p.ingredients.join(', '),
                            image: p.images[0] || '',
                            model3DType: p.model3DType,
                            featured: p.featured,
                            bestSeller: p.bestSeller,
                            newArrival: p.newArrival,
                          });
                        }}
                        className="p-2 rounded-lg hover:bg-[#FAF4EC] text-[#2A2118] cursor-pointer"
                        aria-label="Edit product"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p._id)}
                        className="p-2 rounded-lg hover:bg-[#FAF4EC] text-rose-700 cursor-pointer"
                        aria-label="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'categories' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await apiRequest<{ category: Category }>('/categories', {
                    method: 'POST',
                    body: JSON.stringify(catForm),
                  });
                  setCategories((prev) => [...prev, res.category]);
                  setCatForm({ name: '', description: '' });
                  showToast('Category added');
                }}
                className="md:col-span-4 p-6 rounded-2xl bg-[#F2E6D3]/65 border border-[#2A2118]/12 space-y-4"
              >
                <h2 className="font-serif-display text-xl text-[#2A2118]">Add Category</h2>
                <input
                  required
                  placeholder="Category Name"
                  value={catForm.name}
                  onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="Description"
                  value={catForm.description}
                  onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <button type="submit" className="w-full py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm cursor-pointer">
                  Create Category
                </button>
              </form>

              <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((c) => (
                  <div key={c._id} className="p-4 rounded-xl bg-[#F2E6D3]/50 border border-[#2A2118]/10 flex justify-between gap-3">
                    <div>
                      <p className="font-medium text-sm text-[#2A2118]">{c.name}</p>
                      <p className="text-xs text-[#5E4E3E] mt-1">{c.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/categories/${c._id}`, { method: 'DELETE' });
                        setCategories((prev) => prev.filter((x) => x._id !== c._id));
                        showToast('Category removed', 'info');
                      }}
                      className="p-1.5 text-rose-700 self-start cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <p className="text-sm text-[#5E4E3E]">No orders found.</p>
              ) : (
                orders.map((o) => (
                  <div key={o._id} className="p-5 rounded-xl bg-[#F2E6D3]/55 border border-[#2A2118]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-[#2A2118] tabular-nums">
                        #{o.orderNumber} · {formatINR(o.totalAmount)} ({o.paymentMethod.toUpperCase()})
                      </p>
                      <p className="text-xs text-[#5E4E3E] mt-1">
                        {o.shippingAddress.fullName} · {o.shippingAddress.city}, {o.shippingAddress.state}
                      </p>
                    </div>
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleOrderStatus(o._id, e.target.value as Order['orderStatus'])}
                      className="px-3 py-2 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-xs font-medium cursor-pointer"
                    >
                      {['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'].map((s) => (
                        <option key={s} value={s}>{s.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'coupons' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await apiRequest<{ coupon: Coupon }>('/coupons', {
                    method: 'POST',
                    body: JSON.stringify(couponForm),
                  });
                  setCoupons((prev) => [res.coupon, ...prev]);
                  setCouponForm({ code: '', discountType: 'percentage', discountValue: 10, minOrderAmount: 500 });
                  showToast('Coupon created');
                }}
                className="md:col-span-4 p-6 rounded-2xl bg-[#F2E6D3]/65 border border-[#2A2118]/12 space-y-4"
              >
                <h2 className="font-serif-display text-xl text-[#2A2118]">Create Coupon</h2>
                <input
                  required
                  placeholder="Code (e.g. FESTIVE20)"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm uppercase"
                />
                <select
                  value={couponForm.discountType}
                  onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value as 'percentage' | 'flat' })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="flat">Flat Amount (₹)</option>
                </select>
                <input
                  type="number"
                  required
                  placeholder="Discount Value"
                  value={couponForm.discountValue}
                  onChange={(e) => setCouponForm({ ...couponForm, discountValue: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <input
                  type="number"
                  required
                  placeholder="Min Order Amount (₹)"
                  value={couponForm.minOrderAmount}
                  onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                />
                <button type="submit" className="w-full py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm cursor-pointer">
                  <Plus className="w-4 h-4 inline mr-1" />
                  Create Coupon
                </button>
              </form>

              <div className="md:col-span-8 space-y-3">
                {coupons.map((c) => (
                  <div key={c._id} className="p-4 rounded-xl bg-[#F2E6D3]/50 border border-[#2A2118]/10 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-sm text-[#2A2118]">{c.code}</p>
                      <p className="text-xs text-[#5E4E3E] tabular-nums">
                        {c.discountType === 'percentage' ? `${c.discountValue}% off` : `${formatINR(c.discountValue)} off`} · Min order {formatINR(c.minOrderAmount)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiRequest(`/coupons/${c._id}`, { method: 'DELETE' });
                        setCoupons((prev) => prev.filter((x) => x._id !== c._id));
                        showToast('Coupon removed', 'info');
                      }}
                      className="p-2 text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'customers' && (
            <div className="p-6 rounded-2xl bg-[#F2E6D3]/50 border border-[#2A2118]/12 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-[#5E4E3E] border-b border-[#2A2118]/10">
                  <tr>
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Phone</th>
                    <th className="py-2">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A2118]/8">
                  {customers.map((u) => (
                    <tr key={u._id}>
                      <td className="py-3 pr-4 font-medium">{u.name}</td>
                      <td className="py-3 pr-4">{u.email}</td>
                      <td className="py-3 pr-4 tabular-nums">{u.phone || '—'}</td>
                      <td className="py-3 capitalize">{u.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'messages' && (
            <div className="space-y-3">
              {messages.length === 0 ? (
                <p className="text-sm text-[#5E4E3E]">No customer inquiries yet.</p>
              ) : (
                messages.map((m) => (
                  <div key={m._id} className="p-5 rounded-xl bg-[#F2E6D3]/50 border border-[#2A2118]/10 space-y-1.5">
                    <div className="flex justify-between text-xs text-[#5E4E3E]">
                      <span>{m.name} ({m.email})</span>
                      <span>{new Date(m.createdAt).toLocaleDateString('en-IN')}</span>
                    </div>
                    <p className="font-medium text-sm text-[#2A2118]">{m.subject}</p>
                    <p className="text-sm text-[#4A3D30]">{m.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div key={r._id} className="p-4 rounded-xl bg-[#F2E6D3]/50 border border-[#2A2118]/10 flex justify-between gap-4">
                  <div>
                    <p className="font-medium text-sm text-[#2A2118]">
                      {r.userName} · {r.rating} / 5
                    </p>
                    <p className="text-sm text-[#4A3D30] mt-1">{r.comment}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiRequest(`/reviews/${r._id}`, { method: 'DELETE' });
                      setReviews((prev) => prev.filter((x) => x._id !== r._id));
                      showToast('Review deleted', 'info');
                    }}
                    className="p-2 text-rose-700 self-start cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
