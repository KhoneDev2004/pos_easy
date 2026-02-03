import { useState } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Package, 
  Barcode,
  Tag,
  Layers
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import type { Product, Category } from '@/types';
import { useProducts } from '@/hooks/useProducts';

interface ProductsPageProps {
  hasPermission: (module: string, action: 'view' | 'create' | 'edit' | 'delete') => boolean;
}

export function ProductsPage({ hasPermission }: ProductsPageProps) {
  const { 
    products, 
    categories, 
    addProduct, 
    updateProduct, 
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    getCategoryById,
    generateBarcode
  } = useProducts();

  const [searchQuery, setSearchQuery] = useState('');
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [showCategoryDialog, setShowCategoryDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Product form state
  const [productForm, setProductForm] = useState({
    name: '',
    barcode: '',
    price: '',
    cost: '',
    stock: '',
    categoryId: '',
  });

  // Category form state
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    color: '#3B82F6',
  });

  const canEdit = hasPermission('products', 'edit');
  const canDelete = hasPermission('products', 'delete');
  const canCreate = hasPermission('products', 'create');

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.barcode.includes(searchQuery);
    return matchesSearch;
  });

  const resetProductForm = () => {
    setProductForm({
      name: '',
      barcode: '',
      price: '',
      cost: '',
      stock: '',
      categoryId: categories[0]?.id || '',
    });
    setEditingProduct(null);
  };

  const resetCategoryForm = () => {
    setCategoryForm({ name: '', color: '#3B82F6' });
    setEditingCategory(null);
  };

  const openProductDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setProductForm({
        name: product.name,
        barcode: product.barcode,
        price: product.price.toString(),
        cost: product.cost.toString(),
        stock: product.stock.toString(),
        categoryId: product.categoryId,
      });
    } else {
      resetProductForm();
      setProductForm(prev => ({ ...prev, barcode: generateBarcode() }));
    }
    setShowProductDialog(true);
  };

  const openCategoryDialog = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setCategoryForm({ name: category.name, color: category.color });
    } else {
      resetCategoryForm();
    }
    setShowCategoryDialog(true);
  };

  const handleSaveProduct = () => {
    if (!productForm.name || !productForm.price || !productForm.categoryId) {
      toast.error('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    const productData = {
      name: productForm.name,
      barcode: productForm.barcode || generateBarcode(),
      price: parseFloat(productForm.price),
      cost: parseFloat(productForm.cost) || 0,
      stock: parseInt(productForm.stock) || 0,
      categoryId: productForm.categoryId,
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, productData);
      toast.success('แก้ไขสินค้าสำเร็จ');
    } else {
      addProduct(productData);
      toast.success('เพิ่มสินค้าสำเร็จ');
    }

    setShowProductDialog(false);
    resetProductForm();
  };

  const handleSaveCategory = () => {
    if (!categoryForm.name) {
      toast.error('กรุณากรอกชื่อหมวดหมู่');
      return;
    }

    if (editingCategory) {
      updateCategory(editingCategory.id, categoryForm);
      toast.success('แก้ไขหมวดหมู่สำเร็จ');
    } else {
      addCategory(categoryForm.name, categoryForm.color);
      toast.success('เพิ่มหมวดหมู่สำเร็จ');
    }

    setShowCategoryDialog(false);
    resetCategoryForm();
  };

  const handleDeleteProduct = (id: string) => {
    if (confirm('คุณแน่ใจหรือไม่ที่จะลบสินค้านี้?')) {
      deleteProduct(id);
      toast.success('ลบสินค้าสำเร็จ');
    }
  };

  const handleDeleteCategory = (id: string) => {
    const success = deleteCategory(id);
    if (success) {
      toast.success('ลบหมวดหมู่สำเร็จ');
    } else {
      toast.error('ไม่สามารถลบหมวดหมู่ที่มีสินค้าได้');
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const colorOptions = [
    '#3B82F6', '#EF4444', '#F59E0B', '#10B981', 
    '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16',
    '#F97316', '#6366F1'
  ];

  return (
    <div className="h-full">
      <Tabs defaultValue="products" className="h-full flex flex-col">
        <TabsList className="mb-4">
          <TabsTrigger value="products" className="flex items-center gap-2">
            <Package className="w-4 h-4" />
            สินค้า
          </TabsTrigger>
          <TabsTrigger value="categories" className="flex items-center gap-2">
            <Layers className="w-4 h-4" />
            หมวดหมู่
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="flex-1 flex flex-col">
          <Card className="flex-1 flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  รายการสินค้า ({filteredProducts.length})
                </CardTitle>
                {canCreate && (
                  <Button onClick={() => openProductDialog()} size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    เพิ่มสินค้า
                  </Button>
                )}
              </div>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="ค้นหาสินค้าด้วยชื่อหรือบาร์โค้ด"
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1 p-0">
              <ScrollArea className="h-[calc(100vh-280px)]">
                <table className="w-full">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">สินค้า</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">บาร์โค้ด</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">หมวดหมู่</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">ราคาทุน</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">ราคาขาย</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">สต็อก</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredProducts.map(product => {
                      const category = getCategoryById(product.categoryId);
                      return (
                        <tr key={product.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                {product.image ? (
                                  <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded-lg" />
                                ) : (
                                  <Package className="w-5 h-5 text-gray-400" />
                                )}
                              </div>
                              <span className="font-medium text-sm">{product.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{product.barcode}</td>
                          <td className="px-4 py-3">
                            <Badge style={{ backgroundColor: category?.color || '#6B7280' }}>
                              {category?.name || 'ไม่มีหมวดหมู่'}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right text-sm text-gray-600">฿{formatPrice(product.cost)}</td>
                          <td className="px-4 py-3 text-right text-sm font-medium">฿{formatPrice(product.price)}</td>
                          <td className="px-4 py-3 text-right">
                            <span className={`text-sm ${product.stock < 10 ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                              {product.stock}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-center gap-2">
                              {canEdit && (
                                <button
                                  onClick={() => openProductDialog(product)}
                                  className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition-colors"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                              )}
                              {canDelete && (
                                <button
                                  onClick={() => handleDeleteProduct(product.id)}
                                  className="p-2 hover:bg-red-50 rounded-lg text-red-600 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="flex-1">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Layers className="w-5 h-5" />
                  หมวดหมู่สินค้า ({categories.length})
                </CardTitle>
                {canCreate && (
                  <Button onClick={() => openCategoryDialog()} size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    เพิ่มหมวดหมู่
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map(category => {
                  const productCount = products.filter(p => p.categoryId === category.id).length;
                  return (
                    <div 
                      key={category.id} 
                      className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: category.color }}
                          >
                            <Tag className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h3 className="font-medium">{category.name}</h3>
                            <p className="text-sm text-gray-500">{productCount} สินค้า</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          {canEdit && (
                            <button
                              onClick={() => openCategoryDialog(category)}
                              className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition-colors"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleDeleteCategory(category.id)}
                              className="p-2 hover:bg-red-50 rounded-lg text-red-600 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Product Dialog */}
      <Dialog open={showProductDialog} onOpenChange={setShowProductDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div>
              <Label htmlFor="name">ชื่อสินค้า *</Label>
              <Input
                id="name"
                value={productForm.name}
                onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                placeholder="ชื่อสินค้า"
              />
            </div>
            
            <div>
              <Label htmlFor="barcode">บาร์โค้ด</Label>
              <div className="flex gap-2">
                <Input
                  id="barcode"
                  value={productForm.barcode}
                  onChange={(e) => setProductForm({ ...productForm, barcode: e.target.value })}
                  placeholder="บาร์โค้ด"
                />
                <Button 
                  type="button" 
                  variant="outline"
                  onClick={() => setProductForm({ ...productForm, barcode: generateBarcode() })}
                >
                  <Barcode className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <div>
              <Label htmlFor="category">หมวดหมู่ *</Label>
              <select
                id="category"
                value={productForm.categoryId}
                onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">เลือกหมวดหมู่</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="cost">ราคาทุน</Label>
                <Input
                  id="cost"
                  type="number"
                  value={productForm.cost}
                  onChange={(e) => setProductForm({ ...productForm, cost: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="price">ราคาขาย *</Label>
                <Input
                  id="price"
                  type="number"
                  value={productForm.price}
                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  placeholder="0.00"
                />
              </div>
              <div>
                <Label htmlFor="stock">สต็อก</Label>
                <Input
                  id="stock"
                  type="number"
                  value={productForm.stock}
                  onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowProductDialog(false)}>
              ยกเลิก
            </Button>
            <Button onClick={handleSaveProduct} className="bg-blue-600 hover:bg-blue-700">
              {editingProduct ? 'บันทึกการแก้ไข' : 'เพิ่มสินค้า'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Category Dialog */}
      <Dialog open={showCategoryDialog} onOpenChange={setShowCategoryDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่ใหม่'}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="catName">ชื่อหมวดหมู่ *</Label>
              <Input
                id="catName"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                placeholder="ชื่อหมวดหมู่"
              />
            </div>
            
            <div>
              <Label>สี</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {colorOptions.map(color => (
                  <button
                    key={color}
                    onClick={() => setCategoryForm({ ...categoryForm, color })}
                    className={`w-8 h-8 rounded-lg transition-all ${
                      categoryForm.color === color ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCategoryDialog(false)}>
              ยกเลิก
            </Button>
            <Button onClick={handleSaveCategory} className="bg-blue-600 hover:bg-blue-700">
              {editingCategory ? 'บันทึกการแก้ไข' : 'เพิ่มหมวดหมู่'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
