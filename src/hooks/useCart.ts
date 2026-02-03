import { useState, useCallback, useMemo } from 'react';
import type { Product, CartItem, Cart, PaymentMethod, Payment, Sale } from '@/types';
import { getSales, saveSales } from '@/data/sampleData';

const TAX_RATE = 0.07;

export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);

  const addToCart = useCallback((product: Product, quantity: number = 1) => {
    setItems(currentItems => {
      const existingIndex = currentItems.findIndex(item => item.product.id === product.id);
      
      if (existingIndex >= 0) {
        // Update existing item
        const updatedItems = [...currentItems];
        const newQuantity = updatedItems[existingIndex].quantity + quantity;
        
        // Check stock
        if (newQuantity > product.stock) {
          return currentItems; // Can't add more than stock
        }
        
        updatedItems[existingIndex] = {
          ...updatedItems[existingIndex],
          quantity: newQuantity
        };
        return updatedItems;
      } else {
        // Add new item
        if (quantity > product.stock) {
          return currentItems; // Can't add more than stock
        }
        return [...currentItems, { product, quantity }];
      }
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems(currentItems => currentItems.filter(item => item.product.id !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setItems(currentItems => {
      const index = currentItems.findIndex(item => item.product.id === productId);
      if (index === -1) return currentItems;

      const product = currentItems[index].product;
      if (quantity > product.stock) {
        return currentItems; // Can't exceed stock
      }

      const updatedItems = [...currentItems];
      updatedItems[index] = { ...updatedItems[index], quantity };
      return updatedItems;
    });
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const cart: Cart = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;
    
    return {
      items,
      subtotal,
      tax,
      total
    };
  }, [items]);

  const processPayment = useCallback((
    paymentMethod: PaymentMethod, 
    amountReceived: number,
    cashierId: string,
    cashierName: string
  ): { success: boolean; sale?: Sale; change?: number; error?: string } => {
    if (items.length === 0) {
      return { success: false, error: 'ตะกร้าว่างเปล่า' };
    }

    const total = cart.total;
    let change = 0;

    if (paymentMethod === 'cash') {
      if (amountReceived < total) {
        return { success: false, error: 'จำนวนเงินไม่เพียงพอ' };
      }
      change = amountReceived - total;
    }

    const payment: Payment = {
      method: paymentMethod,
      amount: paymentMethod === 'cash' ? amountReceived : total,
      change: paymentMethod === 'cash' ? change : undefined
    };

    // Generate bill number
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0].replace(/-/g, '');
    const sales = getSales();
    const todaySales = sales.filter(s => s.billNumber.startsWith(`BILL-${dateStr}`));
    const sequence = (todaySales.length + 1).toString().padStart(3, '0');
    const billNumber = `BILL-${dateStr}-${sequence}`;

    const sale: Sale = {
      id: `sale-${Date.now()}`,
      billNumber,
      items: items.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        total: item.product.price * item.quantity
      })),
      subtotal: cart.subtotal,
      tax: cart.tax,
      total: cart.total,
      payment,
      cashierId,
      cashierName,
      createdAt: now.toISOString()
    };

    // Save sale
    const updatedSales = [sale, ...sales];
    saveSales(updatedSales);

    // Update product stock
    items.forEach(item => {
      const products = JSON.parse(localStorage.getItem('pos_products') || '[]');
      const productIndex = products.findIndex((p: Product) => p.id === item.product.id);
      if (productIndex >= 0) {
        products[productIndex].stock -= item.quantity;
        products[productIndex].updatedAt = now.toISOString();
      }
      localStorage.setItem('pos_products', JSON.stringify(products));
    });

    // Clear cart
    clearCart();

    return { success: true, sale, change };
  }, [items, cart, clearCart]);

  return {
    items,
    cart,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    processPayment
  };
}
