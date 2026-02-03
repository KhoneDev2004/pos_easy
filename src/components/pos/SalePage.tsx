import { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  ShoppingBag, 
  CreditCard, 
  Banknote, 
  Smartphone,
  Receipt,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import type { PaymentMethod, CartItem, Sale, User } from '@/types';
import { useProducts } from '@/hooks/useProducts';
import { useCart } from '@/hooks/useCart';

interface SalePageProps {
  user: User;
}

export function SalePage({ user }: SalePageProps) {
  const { products, categories, getCategoryById } = useProducts();
  const { cart, items, addToCart, removeFromCart, updateQuantity, processPayment, clearCart } = useCart();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [amountReceived, setAmountReceived] = useState('');
  const [change, setChange] = useState(0);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'f') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.barcode.includes(searchQuery);
    const matchesCategory = selectedCategory ? product.categoryId === selectedCategory : true;
    return matchesSearch && matchesCategory && product.stock > 0;
  });

  // Handle barcode scan (simulated by Enter key)
  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchQuery) {
      // Try to find by barcode first
      const byBarcode = products.find(p => p.barcode === searchQuery);
      if (byBarcode) {
        addToCart(byBarcode, 1);
        toast.success(`เพิ่ม ${byBarcode.name} ลงตะกร้า`);
        setSearchQuery('');
        return;
      }
    }
  };

  // Calculate change
  useEffect(() => {
    if (paymentMethod === 'cash' && amountReceived) {
      const received = parseFloat(amountReceived);
      if (!isNaN(received)) {
        setChange(Math.max(0, received - cart.total));
      }
    } else {
      setChange(0);
    }
  }, [amountReceived, cart.total, paymentMethod]);

  const handlePayment = () => {
    const received = paymentMethod === 'cash' ? parseFloat(amountReceived) : cart.total;
    
    if (paymentMethod === 'cash' && (isNaN(received) || received < cart.total)) {
      toast.error('จำนวนเงินไม่เพียงพอ');
      return;
    }

    const result = processPayment(paymentMethod, received, user.id, user.name);
    
    if (result.success && result.sale) {
      setCompletedSale(result.sale);
      setShowPaymentDialog(false);
      setShowReceipt(true);
      setAmountReceived('');
      setChange(0);
      toast.success('ชำระเงินสำเร็จ!');
    } else {
      toast.error(result.error || 'เกิดข้อผิดพลาด');
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('th-TH');
  };

  return (
    <div className="flex h-full gap-4">
      {/* Products Section */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Search and Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  ref={searchInputRef}
                  placeholder="ค้นหาสินค้าด้วยชื่อหรือบาร์โค้ด (Ctrl+F)"
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                />
              </div>
            </div>
            
            {/* Category Filter */}
            <div className="flex gap-2 mt-4 flex-wrap">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === null
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                ทั้งหมด
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    selectedCategory === cat.id
                      ? 'text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                  style={{
                    backgroundColor: selectedCategory === cat.id ? cat.color : undefined
                  }}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Products Grid */}
        <Card className="flex-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              รายการสินค้า ({filteredProducts.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <ScrollArea className="h-[calc(100vh-320px)]">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {filteredProducts.map(product => {
                  const category = getCategoryById(product.categoryId);
                  return (
                    <button
                      key={product.id}
                      onClick={() => {
                        addToCart(product, 1);
                        toast.success(`เพิ่ม ${product.name} ลงตะกร้า`);
                      }}
                      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg hover:border-blue-300 transition-all text-left group"
                    >
                      <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                        {product.image ? (
                          <img 
                            src={product.image} 
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        ) : (
                          <ShoppingBag className="w-12 h-12 text-gray-300" />
                        )}
                      </div>
                      <Badge 
                        className="mb-2 text-xs"
                        style={{ backgroundColor: category?.color || '#6B7280' }}
                      >
                        {category?.name || 'ไม่มีหมวดหมู่'}
                      </Badge>
                      <h3 className="font-medium text-gray-900 line-clamp-2 mb-1">{product.name}</h3>
                      <p className="text-lg font-bold text-blue-600">฿{formatPrice(product.price)}</p>
                      <p className="text-xs text-gray-500">คงเหลือ: {product.stock}</p>
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Cart Section */}
      <Card className="w-96 flex flex-col">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" />
            ตะกร้าสินค้า
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col p-4">
          {/* Cart Items */}
          <ScrollArea className="flex-1 -mx-4 px-4">
            {items.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <ShoppingBag className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p>ตะกร้าว่างเปล่า</p>
                <p className="text-sm">เลือกสินค้าเพื่อเพิ่มลงตะกร้า</p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item: CartItem) => (
                  <div key={item.product.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                      {item.product.image ? (
                        <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover rounded-lg" />
                      ) : (
                        <ShoppingBag className="w-6 h-6 text-gray-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm text-gray-900 truncate">{item.product.name}</h4>
                      <p className="text-sm text-blue-600">฿{formatPrice(item.product.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                        className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                        className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="w-7 h-7 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center text-red-500 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Cart Summary */}
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">ยอดรวม</span>
              <span>฿{formatPrice(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">ภาษี (7%)</span>
              <span>฿{formatPrice(cart.tax)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>ยอดสุทธิ</span>
              <span className="text-blue-600">฿{formatPrice(cart.total)}</span>
            </div>
            
            <div className="flex gap-2 mt-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={clearCart}
                disabled={items.length === 0}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                ล้าง
              </Button>
              <Button
                className="flex-[2] bg-blue-600 hover:bg-blue-700"
                onClick={() => setShowPaymentDialog(true)}
                disabled={items.length === 0}
              >
                <CreditCard className="w-4 h-4 mr-2" />
                ชำระเงิน
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              ชำระเงิน
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Total Amount */}
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">ยอดที่ต้องชำระ</p>
              <p className="text-3xl font-bold text-blue-600">฿{formatPrice(cart.total)}</p>
            </div>

            {/* Payment Method */}
            <div>
              <Label className="mb-3 block">วิธีการชำระเงิน</Label>
              <RadioGroup 
                value={paymentMethod} 
                onValueChange={(v) => setPaymentMethod(v as PaymentMethod)}
                className="grid grid-cols-3 gap-3"
              >
                <div>
                  <RadioGroupItem value="cash" id="cash" className="peer sr-only" />
                  <Label
                    htmlFor="cash"
                    className="flex flex-col items-center justify-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50"
                  >
                    <Banknote className="w-6 h-6 mb-2 text-gray-600 peer-data-[state=checked]:text-blue-600" />
                    <span className="text-sm font-medium">เงินสด</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="card" id="card" className="peer sr-only" />
                  <Label
                    htmlFor="card"
                    className="flex flex-col items-center justify-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50"
                  >
                    <CreditCard className="w-6 h-6 mb-2 text-gray-600 peer-data-[state=checked]:text-blue-600" />
                    <span className="text-sm font-medium">บัตร</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="transfer" id="transfer" className="peer sr-only" />
                  <Label
                    htmlFor="transfer"
                    className="flex flex-col items-center justify-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50"
                  >
                    <Smartphone className="w-6 h-6 mb-2 text-gray-600 peer-data-[state=checked]:text-blue-600" />
                    <span className="text-sm font-medium">โอนเงิน</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* Cash Payment Fields */}
            {paymentMethod === 'cash' && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="amount">รับเงินมา</Label>
                  <Input
                    id="amount"
                    type="number"
                    placeholder="0.00"
                    value={amountReceived}
                    onChange={(e) => setAmountReceived(e.target.value)}
                    className="text-lg"
                    autoFocus
                  />
                </div>
                {change > 0 && (
                  <div className="p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-1">เงินทอน</p>
                    <p className="text-2xl font-bold text-green-600">฿{formatPrice(change)}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPaymentDialog(false)}>
              ยกเลิก
            </Button>
            <Button 
              onClick={handlePayment}
              disabled={paymentMethod === 'cash' && (parseFloat(amountReceived) || 0) < cart.total}
              className="bg-blue-600 hover:bg-blue-700"
            >
              ยืนยันการชำระเงิน
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Receipt Dialog */}
      <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              ใบเสร็จรับเงิน
            </DialogTitle>
          </DialogHeader>
          
          {completedSale && (
            <div className="py-4">
              {/* Receipt Content */}
              <div className="bg-gray-50 p-6 rounded-lg font-mono text-sm">
                <div className="text-center mb-4">
                  <h3 className="font-bold text-lg">POS System</h3>
                  <p className="text-gray-500">ใบเสร็จรับเงิน</p>
                </div>
                
                <div className="space-y-1 mb-4 text-xs">
                  <p>เลขที่: {completedSale.billNumber}</p>
                  <p>วันที่: {formatDate(completedSale.createdAt)}</p>
                  <p>พนักงาน: {completedSale.cashierName}</p>
                </div>
                
                <Separator className="my-3" />
                
                <div className="space-y-2">
                  {completedSale.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <div>
                        <p>{item.productName}</p>
                        <p className="text-gray-500">{item.quantity} x ฿{formatPrice(item.price)}</p>
                      </div>
                      <p className="text-right">฿{formatPrice(item.total)}</p>
                    </div>
                  ))}
                </div>
                
                <Separator className="my-3" />
                
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>ยอดรวม</span>
                    <span>฿{formatPrice(completedSale.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ภาษี (7%)</span>
                    <span>฿{formatPrice(completedSale.tax)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base">
                    <span>ยอดสุทธิ</span>
                    <span>฿{formatPrice(completedSale.total)}</span>
                  </div>
                </div>
                
                <Separator className="my-3" />
                
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span>ชำระโดย: 
                      {completedSale.payment.method === 'cash' && 'เงินสด'}
                      {completedSale.payment.method === 'card' && 'บัตร'}
                      {completedSale.payment.method === 'transfer' && 'โอนเงิน'}
                    </span>
                    <span>฿{formatPrice(completedSale.payment.amount)}</span>
                  </div>
                  {completedSale.payment.change !== undefined && completedSale.payment.change > 0 && (
                    <div className="flex justify-between">
                      <span>เงินทอน</span>
                      <span>฿{formatPrice(completedSale.payment.change)}</span>
                    </div>
                  )}
                </div>
                
                <div className="text-center mt-6 pt-4 border-t border-dashed border-gray-300">
                  <p className="text-gray-500">ขอบคุณที่ใช้บริการ</p>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReceipt(false)}>
              <X className="w-4 h-4 mr-2" />
              ปิด
            </Button>
            <Button 
              onClick={() => window.print()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Receipt className="w-4 h-4 mr-2" />
              พิมพ์ใบเสร็จ
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
