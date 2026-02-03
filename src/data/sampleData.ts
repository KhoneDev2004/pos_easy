import type { Category, Product, User, Sale } from '@/types';

// Categories
export const sampleCategories: Category[] = [
  { id: 'cat-1', name: 'เครื่องดื่ม', color: '#3B82F6' },
  { id: 'cat-2', name: 'อาหาร', color: '#EF4444' },
  { id: 'cat-3', name: 'ขนม', color: '#F59E0B' },
  { id: 'cat-4', name: 'ของใช้', color: '#10B981' },
];

// Products
export const sampleProducts: Product[] = [
  // เครื่องดื่ม
  {
    id: 'prod-1',
    name: 'กาแฟ Americano',
    barcode: '8850123456781',
    price: 65,
    cost: 25,
    stock: 100,
    categoryId: 'cat-1',
    image: '/images/americano.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod-2',
    name: 'กาแฟ Latte',
    barcode: '8850123456782',
    price: 75,
    cost: 30,
    stock: 80,
    categoryId: 'cat-1',
    image: '/images/latte.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod-3',
    name: 'ชาเขียว',
    barcode: '8850123456783',
    price: 55,
    cost: 20,
    stock: 90,
    categoryId: 'cat-1',
    image: '/images/greentea.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod-4',
    name: 'ชาไทย',
    barcode: '8850123456784',
    price: 50,
    cost: 18,
    stock: 85,
    categoryId: 'cat-1',
    image: '/images/thaitea.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod-5',
    name: 'โกโก้',
    barcode: '8850123456785',
    price: 60,
    cost: 22,
    stock: 70,
    categoryId: 'cat-1',
    image: '/images/cocoa.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  // อาหาร
  {
    id: 'prod-6',
    name: 'ข้าวผัดกระเทียม',
    barcode: '8850123456786',
    price: 85,
    cost: 35,
    stock: 50,
    categoryId: 'cat-2',
    image: '/images/garlicrice.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod-7',
    name: 'ข้าวหมูกรอบ',
    barcode: '8850123456787',
    price: 95,
    cost: 40,
    stock: 45,
    categoryId: 'cat-2',
    image: '/images/crispypork.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod-8',
    name: 'สปาเก็ตตี้',
    barcode: '8850123456788',
    price: 120,
    cost: 50,
    stock: 40,
    categoryId: 'cat-2',
    image: '/images/spaghetti.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod-9',
    name: 'แซนวิช',
    barcode: '8850123456789',
    price: 70,
    cost: 28,
    stock: 60,
    categoryId: 'cat-2',
    image: '/images/sandwich.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  // ขนม
  {
    id: 'prod-10',
    name: 'โดนัท',
    barcode: '8850123456790',
    price: 45,
    cost: 15,
    stock: 75,
    categoryId: 'cat-3',
    image: '/images/donut.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod-11',
    name: 'คุกกี้',
    barcode: '8850123456791',
    price: 35,
    cost: 12,
    stock: 100,
    categoryId: 'cat-3',
    image: '/images/cookie.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod-12',
    name: 'เค้ก',
    barcode: '8850123456792',
    price: 90,
    cost: 35,
    stock: 30,
    categoryId: 'cat-3',
    image: '/images/cake.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  // ของใช้
  {
    id: 'prod-13',
    name: 'ทิชชู่',
    barcode: '8850123456793',
    price: 25,
    cost: 8,
    stock: 200,
    categoryId: 'cat-4',
    image: '/images/tissue.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod-14',
    name: 'หลอดกระดาษ',
    barcode: '8850123456794',
    price: 15,
    cost: 5,
    stock: 150,
    categoryId: 'cat-4',
    image: '/images/straw.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'prod-15',
    name: 'ถุงผ้า',
    barcode: '8850123456795',
    price: 35,
    cost: 12,
    stock: 80,
    categoryId: 'cat-4',
    image: '/images/bag.jpg',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

// Users
export const sampleUsers: User[] = [
  {
    id: 'user-1',
    username: 'admin',
    name: 'ผู้ดูแลระบบ',
    role: 'admin',
    permissions: [
      { module: 'sale', actions: ['view', 'create'] },
      { module: 'products', actions: ['view', 'create', 'edit', 'delete'] },
      { module: 'history', actions: ['view'] },
      { module: 'reports', actions: ['view'] },
      { module: 'users', actions: ['view', 'create', 'edit', 'delete'] },
    ],
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'user-2',
    username: 'staff',
    name: 'พนักงานขาย',
    role: 'staff',
    permissions: [
      { module: 'sale', actions: ['view', 'create'] },
      { module: 'products', actions: ['view'] },
      { module: 'history', actions: ['view'] },
    ],
    createdAt: '2024-01-01T00:00:00Z',
  },
];

// Sample Sales History
export const sampleSales: Sale[] = [
  {
    id: 'sale-1',
    billNumber: 'BILL-20240201-001',
    items: [
      { productId: 'prod-1', productName: 'กาแฟ Americano', price: 65, quantity: 2, total: 130 },
      { productId: 'prod-10', productName: 'โดนัท', price: 45, quantity: 1, total: 45 },
    ],
    subtotal: 175,
    tax: 12.25,
    total: 187.25,
    payment: { method: 'cash', amount: 200, change: 12.75 },
    cashierId: 'user-2',
    cashierName: 'พนักงานขาย',
    createdAt: '2024-02-01T09:30:00Z',
  },
  {
    id: 'sale-2',
    billNumber: 'BILL-20240201-002',
    items: [
      { productId: 'prod-6', productName: 'ข้าวผัดกระเทียม', price: 85, quantity: 1, total: 85 },
      { productId: 'prod-3', productName: 'ชาเขียว', price: 55, quantity: 1, total: 55 },
    ],
    subtotal: 140,
    tax: 9.8,
    total: 149.8,
    payment: { method: 'transfer', amount: 149.8 },
    cashierId: 'user-2',
    cashierName: 'พนักงานขาย',
    createdAt: '2024-02-01T11:15:00Z',
  },
  {
    id: 'sale-3',
    billNumber: 'BILL-20240201-003',
    items: [
      { productId: 'prod-2', productName: 'กาแฟ Latte', price: 75, quantity: 1, total: 75 },
      { productId: 'prod-11', productName: 'คุกกี้', price: 35, quantity: 2, total: 70 },
      { productId: 'prod-13', productName: 'ทิชชู่', price: 25, quantity: 1, total: 25 },
    ],
    subtotal: 170,
    tax: 11.9,
    total: 181.9,
    payment: { method: 'card', amount: 181.9 },
    cashierId: 'user-1',
    cashierName: 'ผู้ดูแลระบบ',
    createdAt: '2024-02-01T14:20:00Z',
  },
];

// Initialize localStorage with sample data
export function initializeData() {
  if (typeof window === 'undefined') return;
  
  // Initialize categories
  if (!localStorage.getItem('pos_categories')) {
    localStorage.setItem('pos_categories', JSON.stringify(sampleCategories));
  }
  
  // Initialize products
  if (!localStorage.getItem('pos_products')) {
    localStorage.setItem('pos_products', JSON.stringify(sampleProducts));
  }
  
  // Initialize users
  if (!localStorage.getItem('pos_users')) {
    localStorage.setItem('pos_users', JSON.stringify(sampleUsers));
  }
  
  // Initialize sales
  if (!localStorage.getItem('pos_sales')) {
    localStorage.setItem('pos_sales', JSON.stringify(sampleSales));
  }
  
  // Initialize current user (for demo, auto-login as admin)
  if (!localStorage.getItem('pos_current_user')) {
    localStorage.setItem('pos_current_user', JSON.stringify(sampleUsers[0]));
  }
}

// Data access functions
export function getCategories(): Category[] {
  if (typeof window === 'undefined') return sampleCategories;
  const data = localStorage.getItem('pos_categories');
  return data ? JSON.parse(data) : sampleCategories;
}

export function getProducts(): Product[] {
  if (typeof window === 'undefined') return sampleProducts;
  const data = localStorage.getItem('pos_products');
  return data ? JSON.parse(data) : sampleProducts;
}

export function getUsers(): User[] {
  if (typeof window === 'undefined') return sampleUsers;
  const data = localStorage.getItem('pos_users');
  return data ? JSON.parse(data) : sampleUsers;
}

export function getSales(): Sale[] {
  if (typeof window === 'undefined') return sampleSales;
  const data = localStorage.getItem('pos_sales');
  return data ? JSON.parse(data) : sampleSales;
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const data = localStorage.getItem('pos_current_user');
  return data ? JSON.parse(data) : null;
}

export function saveCategories(categories: Category[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('pos_categories', JSON.stringify(categories));
}

export function saveProducts(products: Product[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('pos_products', JSON.stringify(products));
}

export function saveUsers(users: User[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('pos_users', JSON.stringify(users));
}

export function saveSales(sales: Sale[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('pos_sales', JSON.stringify(sales));
}

export function setCurrentUser(user: User | null) {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem('pos_current_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('pos_current_user');
  }
}
