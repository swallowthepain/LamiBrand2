
export interface StockLevel {
  size: string;
  quantity: number;
}

export type ProductSubCategory = 'Casaco' | 'Calças' | 'Camisola' | 'Vestido' | 'Saia' | 'T-shirt';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: 'Mulher';
  subCategory: ProductSubCategory;
  images: string[];
  sizes: string[];
  colors: string[];
  rating: number;
  reviews: number;
  isNew: boolean; // Alterado para obrigatório para lógica de Novidades
  status: 'draft' | 'active' | 'archived';
  stock: StockLevel[];
}

export interface CartItem extends Product {
  cartId: string;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

export interface ShippingInfo {
  fullName: string;
  address: string;
  postalCode: string;
  city: string;
  country: string;
  phone: string;
  instructions?: string;
  shippingMethod: 'standard' | 'express';
}

export type PaymentMethod = 'mbway' | 'multibanco' | 'card';

export interface EupagoDetails {
  method: PaymentMethod;
  reference?: string;
  entity?: string;
  amount: number;
  requestId: string;
  status: 'pending' | 'paid' | 'expired' | 'failed';
  phoneNumber?: string; // For MB Way
}

export interface Order {
  id: string;
  items: CartItem[];
  shipping: ShippingInfo;
  payment: EupagoDetails;
  subtotal: number;
  shippingCost: number;
  total: number;
  date: string;
  status: 'pending_payment' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'failed';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  avatar?: string;
}

export interface SalesData {
  name: string;
  revenue: number;
  orders: number;
}
