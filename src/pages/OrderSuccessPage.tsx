import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, Package, ArrowRight } from 'lucide-react';
import { apiRequest, formatINR } from '../services/api.ts';
import { Order } from '../types/index.ts';

export const OrderSuccessPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const stateOrder = (location.state as { order?: Order } | null)?.order || null;
  const [order, setOrder] = useState<Order | null>(stateOrder);
  const [loading, setLoading] = useState(!stateOrder);

  useEffect(() => {
    if (!stateOrder && id) {
      apiRequest<{ order: Order }>(`/orders/${id}`)
        .then((d) => setOrder(d.order))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [id, stateOrder]);

  if (loading) {
    return <div className="py-24 text-center text-sm text-[#5E4E3E]">Loading order confirmation...</div>;
  }

  if (!order) {
    return (
      <div className="py-24 text-center space-y-4">
        <h1 className="font-serif-display text-3xl text-[#2A2118]">Order Received</h1>
        <Link to="/account?tab=orders" className="inline-block px-6 py-2.5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm">
          View Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF4EC] min-h-[80vh] py-16 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto p-8 rounded-2xl bg-[#F2E6D3]/65 border border-[#2A2118]/12 space-y-6">
        <div className="text-center space-y-3 pb-6 border-b border-[#2A2118]/12">
          <div className="w-14 h-14 rounded-full bg-[#2B1F14] text-[#C79A67] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#8A5F33] font-medium">Order Confirmed</p>
          <h1 className="font-serif-display text-3xl text-[#2A2118]">Thank You for Your Order</h1>
          <p className="text-sm text-[#5E4E3E] tabular-nums">
            Order ID: <span className="font-semibold text-[#2A2118]">#{order.orderNumber}</span> · Estimated Delivery: {order.estimatedDelivery}
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="font-serif-display text-lg text-[#2A2118]">Purchased Provisions</h2>
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                {item.image && <img src={item.image} alt="" className="w-12 h-12 rounded-md object-cover bg-[#FAF4EC]" />}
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

        <div className="pt-4 border-t border-[#2A2118]/12 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div>
            <h3 className="text-xs uppercase tracking-[0.12em] text-[#5E4E3E] mb-1.5">Delivery Address</h3>
            <p className="font-medium text-[#2A2118]">{order.shippingAddress.fullName}</p>
            <p className="text-[#4A3D30]">{order.shippingAddress.street}</p>
            <p className="text-[#4A3D30]">
              {order.shippingAddress.city}, {order.shippingAddress.state} – {order.shippingAddress.pinCode}
            </p>
            <p className="text-xs text-[#5E4E3E] mt-1 tabular-nums">{order.shippingAddress.phone}</p>
          </div>

          <div className="space-y-1.5 tabular-nums">
            <h3 className="text-xs uppercase tracking-[0.12em] text-[#5E4E3E] mb-1.5">Payment Summary</h3>
            <div className="flex justify-between">
              <span className="text-[#5E4E3E]">Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-800">
                <span>Discount</span>
                <span>-{formatINR(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#5E4E3E]">Shipping</span>
              <span>{order.shippingCharge === 0 ? 'Complimentary' : formatINR(order.shippingCharge)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#2A2118]/10 font-semibold text-base">
              <span>Total ({order.paymentMethod.toUpperCase()})</span>
              <span>{formatINR(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row gap-3">
          <Link
            to="/shop"
            className="flex-1 py-3 px-5 rounded-lg border border-[#2A2118]/25 text-sm font-medium text-center text-[#2A2118] hover:bg-[#F2E6D3]"
          >
            Continue Shopping
          </Link>
          <Link
            to="/account?tab=orders"
            className="flex-1 py-3 px-5 rounded-lg bg-[#2B1F14] text-[#FAF4EC] text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#3d2d1d]"
          >
            <Package className="w-4 h-4" />
            <span>View Order</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
