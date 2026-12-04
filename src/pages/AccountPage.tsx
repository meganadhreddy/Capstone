import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { User as UserIcon, MapPin, Package, Heart, LogOut, Plus, Trash2, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useCart } from '../context/CartContext.tsx';
import { useToast } from '../context/ToastContext.tsx';
import { apiRequest, formatINR } from '../services/api.ts';
import { Address, Order } from '../types/index.ts';
import { ProductCard } from '../components/ProductCard.tsx';

export const AccountPage: React.FC = () => {
  const { user, loading, refreshUser, logout } = useAuth();
  const { wishlistProducts } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState({
    fullName: '',
    phone: '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    pinCode: '',
    isDefault: true,
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate('/signin', { state: { from: '/account' } });
    }
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
      apiRequest<{ addresses: Address[] }>('/addresses').then((d) => setAddresses(d.addresses)).catch(() => {});
      apiRequest<{ orders: Order[] }>('/orders').then((d) => setOrders(d.orders)).catch(() => {});
    }
  }, [user, loading, navigate]);

  if (loading || !user) {
    return <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#5E4E3E]">Loading account...</div>;
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ message: string }>('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, phone }),
      });
      await refreshUser();
      showToast(res.message);
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ message: string }>('/auth/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      showToast(res.message);
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ address: Address }>('/addresses', {
        method: 'POST',
        body: JSON.stringify(addrForm),
      });
      setAddresses((prev) => [res.address, ...prev]);
      setShowAddrForm(false);
      setAddrForm({ fullName: '', phone: '', street: '', landmark: '', city: '', state: '', pinCode: '', isDefault: false });
      showToast('Address saved');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await apiRequest(`/addresses/${id}`, { method: 'DELETE' });
      setAddresses((prev) => prev.filter((a) => a._id !== id));
      showToast('Address removed', 'info');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const statusSteps = ['placed', 'confirmed', 'packed', 'shipped', 'delivered'];

  return (
    <div className="bg-[#FAF4EC] min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="pb-6 border-b border-[#2A2118]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">Member Account</p>
            <h1 className="font-serif-display text-3xl sm:text-4xl font-normal text-[#2A2118] mt-1">
              Hello, {user.name}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {user.role === 'admin' && (
              <Link
                to="/admin"
                className="px-4 py-2 rounded-lg bg-[#C79A67] text-[#2A2118] text-xs font-semibold flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Dashboard</span>
              </Link>
            )}
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/');
              }}
              className="px-4 py-2 rounded-lg border border-[#2A2118]/20 text-xs font-medium text-[#2A2118] hover:bg-[#F2E6D3] flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="py-5 flex flex-wrap gap-2 border-b border-[#2A2118]/10">
          {[
            { id: 'profile', label: 'Profile & Security', icon: UserIcon },
            { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
            { id: 'addresses', label: `Addresses (${addresses.length})`, icon: MapPin },
            { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSearchParams({ tab: tab.id })}
                className={`px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#2B1F14] text-[#FAF4EC]'
                    : 'bg-[#F2E6D3]/60 text-[#2A2118] hover:bg-[#F2E6D3]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="pt-8">
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <form onSubmit={handleSaveProfile} className="p-6 rounded-2xl bg-[#F2E6D3]/55 border border-[#2A2118]/10 space-y-4">
                <h2 className="font-serif-display text-xl text-[#2A2118]">Personal Details</h2>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">Email</label>
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC]/60 border border-[#2A2118]/10 text-sm text-[#5E4E3E]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] cursor-pointer"
                >
                  Save Profile
                </button>
              </form>

              <form onSubmit={handleChangePassword} className="p-6 rounded-2xl bg-[#F2E6D3]/55 border border-[#2A2118]/10 space-y-4">
                <h2 className="font-serif-display text-xl text-[#2A2118]">Change Password</h2>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">Current Password</label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#5E4E3E] mb-1">New Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium hover:bg-[#3d2d1d] cursor-pointer"
                >
                  Update Password
                </button>
              </form>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              {orders.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-[#F2E6D3]/45 border border-[#2A2118]/10">
                  <p className="font-serif-display text-2xl text-[#2A2118]">No orders yet</p>
                  <Link to="/shop" className="mt-4 inline-block px-6 py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm">
                    Explore Boutique
                  </Link>
                </div>
              ) : (
                orders.map((ord) => {
                  const stepIndex = statusSteps.indexOf(ord.orderStatus);
                  return (
                    <div key={ord._id} className="p-6 rounded-2xl bg-[#F2E6D3]/55 border border-[#2A2118]/12 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#2A2118]/10">
                        <div>
                          <p className="font-serif-display text-lg font-medium text-[#2A2118] tabular-nums">
                            Order #{ord.orderNumber}
                          </p>
                          <p className="text-xs text-[#5E4E3E]">
                            Placed on {new Date(ord.createdAt).toLocaleDateString('en-IN')} · {ord.paymentMethod.toUpperCase()} ({ord.paymentStatus})
                          </p>
                        </div>
                        <div className="text-right tabular-nums">
                          <p className="text-lg font-semibold text-[#2A2118]">{formatINR(ord.totalAmount)}</p>
                          <p className="text-xs uppercase tracking-wider text-[#8A5F33] font-medium">{ord.orderStatus}</p>
                        </div>
                      </div>

                      {/* Order Tracking Stepper */}
                      {ord.orderStatus !== 'cancelled' && (
                        <div className="grid grid-cols-5 gap-2 text-center pt-1">
                          {statusSteps.map((step, i) => {
                            const reached = i <= stepIndex;
                            return (
                              <div key={step} className="space-y-1.5">
                                <div className={`h-1.5 rounded-full ${reached ? 'bg-[#C79A67]' : 'bg-[#2A2118]/12'}`} />
                                <p className={`text-[11px] capitalize ${reached ? 'text-[#2A2118] font-medium' : 'text-[#5E4E3E]'}`}>
                                  {step}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div className="space-y-2.5">
                        {ord.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-3">
                              {item.image && (
                                <img src={item.image} alt="" className="w-11 h-11 rounded-md object-cover bg-[#FAF4EC]" />
                              )}
                              <div>
                                <p className="font-medium text-[#2A2118]">{item.name}</p>
                                <p className="text-xs text-[#5E4E3E]">
                                  {item.size} × {item.quantity}
                                </p>
                              </div>
                            </div>
                            <span className="font-medium tabular-nums">{formatINR(item.unitPrice * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-display text-2xl text-[#2A2118]">Saved Delivery Addresses</h2>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((v) => !v)}
                  className="px-4 py-2 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Address</span>
                </button>
              </div>

              {showAddrForm && (
                <form onSubmit={handleAddAddress} className="p-6 rounded-2xl bg-[#F2E6D3]/65 border border-[#2A2118]/12 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Full Name"
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <input
                    required
                    placeholder="Phone Number"
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <input
                    required
                    placeholder="Street / House / Apartment"
                    value={addrForm.street}
                    onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })}
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <input
                    placeholder="Landmark (optional)"
                    value={addrForm.landmark}
                    onChange={(e) => setAddrForm({ ...addrForm, landmark: e.target.value })}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <input
                    required
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <input
                    required
                    placeholder="State"
                    value={addrForm.state}
                    onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <input
                    required
                    placeholder="PIN Code"
                    value={addrForm.pinCode}
                    onChange={(e) => setAddrForm({ ...addrForm, pinCode: e.target.value })}
                    className="px-3.5 py-2.5 rounded-lg bg-[#FAF4EC] border border-[#2A2118]/15 text-sm"
                  />
                  <div className="sm:col-span-2 flex gap-3">
                    <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm cursor-pointer">
                      Save Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddrForm(false)}
                      className="px-5 py-2.5 rounded-lg border border-[#2A2118]/20 text-sm cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {addresses.map((addr) => (
                  <div key={addr._id} className="p-5 rounded-xl bg-[#F2E6D3]/55 border border-[#2A2118]/12 flex justify-between gap-4">
                    <div className="space-y-1 text-sm">
                      <p className="font-semibold text-[#2A2118]">
                        {addr.fullName} {addr.isDefault && <span className="text-xs text-[#8A5F33] ml-1">(Default)</span>}
                      </p>
                      <p className="text-[#4A3D30]">{addr.street}</p>
                      {addr.landmark && <p className="text-xs text-[#5E4E3E]">Near {addr.landmark}</p>}
                      <p className="text-[#4A3D30]">
                        {addr.city}, {addr.state} – {addr.pinCode}
                      </p>
                      <p className="text-xs text-[#5E4E3E] tabular-nums">Phone: {addr.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="p-2 text-[#5E4E3E] hover:text-rose-700 self-start cursor-pointer"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div>
              {wishlistProducts.length === 0 ? (
                <div className="p-12 text-center rounded-2xl bg-[#F2E6D3]/45 border border-[#2A2118]/10">
                  <p className="font-serif-display text-2xl text-[#2A2118]">Your wishlist is empty</p>
                  <Link to="/shop" className="mt-4 inline-block px-6 py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm">
                    Browse Products
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wishlistProducts.map((p) => (
                    <ProductCard key={p._id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
