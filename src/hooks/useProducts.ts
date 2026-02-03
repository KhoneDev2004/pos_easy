import { useState, useEffect, useCallback } from 'react';
import type { Product, Category } from '@/types';
import { 
  getProducts, 
  getCategories,
  saveProducts,
  saveCategories,
} from '@/data/sampleData';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    setProducts(getProducts());
    setCategories(getCategories());
  }, []);

  const addProduct = useCallback((productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product => {
    const now = new Date().toISOString();
    const newProduct: Product = {
      ...productData,
      id: `prod-${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };
    const updatedProducts = [...products, newProduct];
    saveProducts(updatedProducts);
    setProducts(updatedProducts);
    return newProduct;
  }, [products]);

  const updateProduct = useCallback((id: string, updates: Partial<Product>): Product | null => {
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return null;
    
    const updatedProduct = { 
      ...products[index], 
      ...updates,
      updatedAt: new Date().toISOString()
    };
    const updatedProducts = [...products];
    updatedProducts[index] = updatedProduct;
    saveProducts(updatedProducts);
    setProducts(updatedProducts);
    return updatedProduct;
  }, [products]);

  const deleteProduct = useCallback((id: string): boolean => {
    const updatedProducts = products.filter(p => p.id !== id);
    if (updatedProducts.length === products.length) return false;
    saveProducts(updatedProducts);
    setProducts(updatedProducts);
    return true;
  }, [products]);

  const getProductById = useCallback((id: string): Product | undefined => {
    return products.find(p => p.id === id);
  }, [products]);

  const getProductByBarcode = useCallback((barcode: string): Product | undefined => {
    return products.find(p => p.barcode === barcode);
  }, [products]);

  const updateStock = useCallback((id: string, quantity: number): boolean => {
    const product = products.find(p => p.id === id);
    if (!product) return false;
    
    const newStock = product.stock + quantity;
    if (newStock < 0) return false;
    
    updateProduct(id, { stock: newStock });
    return true;
  }, [products, updateProduct]);

  // Category management
  const addCategory = useCallback((name: string, color: string): Category => {
    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      name,
      color,
    };
    const updatedCategories = [...categories, newCategory];
    saveCategories(updatedCategories);
    setCategories(updatedCategories);
    return newCategory;
  }, [categories]);

  const updateCategory = useCallback((id: string, updates: Partial<Category>): Category | null => {
    const index = categories.findIndex(c => c.id === id);
    if (index === -1) return null;
    
    const updatedCategory = { ...categories[index], ...updates };
    const updatedCategories = [...categories];
    updatedCategories[index] = updatedCategory;
    saveCategories(updatedCategories);
    setCategories(updatedCategories);
    return updatedCategory;
  }, [categories]);

  const deleteCategory = useCallback((id: string): boolean => {
    // Check if any products use this category
    const hasProducts = products.some(p => p.categoryId === id);
    if (hasProducts) return false;
    
    const updatedCategories = categories.filter(c => c.id !== id);
    if (updatedCategories.length === categories.length) return false;
    saveCategories(updatedCategories);
    setCategories(updatedCategories);
    return true;
  }, [categories, products]);

  const getCategoryById = useCallback((id: string): Category | undefined => {
    return categories.find(c => c.id === id);
  }, [categories]);

  const generateBarcode = useCallback((): string => {
    const prefix = '885';
    const random = Math.floor(Math.random() * 10000000000).toString().padStart(10, '0');
    return prefix + random;
  }, []);

  return {
    products,
    categories,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById,
    getProductByBarcode,
    updateStock,
    addCategory,
    updateCategory,
    deleteCategory,
    getCategoryById,
    generateBarcode,
  };
}
