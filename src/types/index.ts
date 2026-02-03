// User Types
export type UserRole = 'admin' | 'staff';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  permissions: Permission[];
  createdAt: string;
}

export interface Permission {
  module: string;
  actions: ('view' | 'create' | 'edit' | 'delete')[];
}

// Product Types
export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Product {
  id: string;
  name: string;
  barcode: string;
  price: number;
  cost: number;
  stock: number;
  categoryId: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

// Cart Types
export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
}

// Payment Types
export type PaymentMethod = 'cash' | 'card' | 'transfer';

export interface Payment {
  method: PaymentMethod;
  amount: number;
  change?: number;
}

// Sale Types
export interface SaleItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  total: number;
}

export interface Sale {
  id: string;
  billNumber: string;
  items: SaleItem[];
  subtotal: number;
  tax: number;
  total: number;
  payment: Payment;
  cashierId: string;
  cashierName: string;
  createdAt: string;
}

// Report Types
export interface DailyReport {
  date: string;
  totalSales: number;
  totalBills: number;
  averagePerBill: number;
  paymentMethods: Record<PaymentMethod, number>;
}

export interface MonthlyReport {
  month: string;
  totalSales: number;
  totalBills: number;
  topProducts: { productId: string; productName: string; quantity: number; total: number }[];
}

// Filter Types
export interface ProductFilter {
  search?: string;
  categoryId?: string;
  barcode?: string;
}

export interface SaleFilter {
  billNumber?: string;
  startDate?: string;
  endDate?: string;
  paymentMethod?: PaymentMethod;
}
