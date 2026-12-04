export type Model3DType = 'honey-jar' | 'spread-jar' | 'chocolate-bar' | 'nut-crunch' | 'gift-box';

export interface User {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  authProvider: 'local';
  createdAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  order: number;
}

export interface ProductSize {
  label: string;
  priceDelta: number;
  weightGrams?: number;
}

export interface Product {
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
  sizes: ProductSize[];
  ingredients: string[];
  rating: number;
  reviewCount: number;
  featured: boolean;
  bestSeller: boolean;
  newArrival: boolean;
  model3DType: Model3DType;
  popularity: number;
  createdAt: string;
}

export interface CartItem {
  _id: string;
  product: string;
  name: string;
  slug: string;
  image: string;
  size: string;
  quantity: number;
  unitPrice: number;
  stock: number;
}

export interface Address {
  _id: string;
  fullName: string;
  phone: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
}

export interface OrderItem {
  product: string;
  name: string;
  image: string;
  size: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  _id: string;
  orderNumber: string;
  user: string;
  items: OrderItem[];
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

export interface Review {
  _id: string;
  userName: string;
  product: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface Coupon {
  _id: string;
  code: string;
  discountType: 'percentage' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  active: boolean;
}
