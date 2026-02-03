import { useState } from 'react';
import { 
  Calendar, 
  Receipt, 
  Eye,
  CreditCard,
  Banknote,
  Smartphone,
  Filter
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import type { Sale, PaymentMethod } from '@/types';
import { useSales } from '@/hooks/useSales';

export function HistoryPage() {
  const { sales, filter, setFilter } = useSales();
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  const handleViewDetail = (sale: Sale) => {
    setSelectedSale(sale);
    setShowDetailDialog(true);
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPaymentIcon = (method: PaymentMethod) => {
    switch (method) {
      case 'cash': return <Banknote className="w-4 h-4" />;
      case 'card': return <CreditCard className="w-4 h-4" />;
      case 'transfer': return <Smartphone className="w-4 h-4" />;
    }
  };

  const getPaymentLabel = (method: PaymentMethod) => {
    switch (method) {
      case 'cash': return 'เงินสด';
      case 'card': return 'บัตร';
      case 'transfer': return 'โอนเงิน';
    }
  };

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-gray-500" />
            <h3 className="font-medium">ตัวกรอง</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label className="text-xs mb-1 block">เลขที่บิล</Label>
              <div className="relative">
                <Receipt className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="ค้นหาเลขที่บิล"
                  className="pl-10"
                  value={filter.billNumber || ''}
                  onChange={(e) => setFilter({ ...filter, billNumber: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1 block">วันที่เริ่มต้น</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="date"
                  className="pl-10"
                  value={filter.startDate || ''}
                  onChange={(e) => setFilter({ ...filter, startDate: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1 block">วันที่สิ้นสุด</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="date"
                  className="pl-10"
                  value={filter.endDate || ''}
                  onChange={(e) => setFilter({ ...filter, endDate: e.target.value })}
                />
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1 block">วิธีชำระเงิน</Label>
              <select
                value={filter.paymentMethod || ''}
                onChange={(e) => setFilter({ ...filter, paymentMethod: e.target.value as PaymentMethod || undefined })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">ทั้งหมด</option>
                <option value="cash">เงินสด</option>
                <option value="card">บัตร</option>
                <option value="transfer">โอนเงิน</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sales List */}
      <Card className="flex-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            ประวัติการขาย ({sales.length} รายการ)
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ScrollArea className="h-[calc(100vh-320px)]">
            <table className="w-full">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">เลขที่บิล</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">วันที่</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">พนักงาน</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">วิธีชำระ</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">จำนวนรายการ</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">ยอดรวม</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">ดูรายละเอียด</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {sales.map(sale => (
                  <tr key={sale.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className="font-medium text-sm">{sale.billNumber}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{formatDate(sale.createdAt)}</td>
                    <td className="px-4 py-3 text-sm">{sale.cashierName}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline" className="flex items-center gap-1 w-fit">
                        {getPaymentIcon(sale.payment.method)}
                        {getPaymentLabel(sale.payment.method)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right text-sm">{sale.items.length} รายการ</td>
                    <td className="px-4 py-3 text-right font-medium">฿{formatPrice(sale.total)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-center">
                        <button
                          onClick={() => handleViewDetail(sale)}
                          className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {sales.length === 0 && (
              <div className="text-center py-12 text-gray-400">
                <Receipt className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p>ไม่พบรายการขาย</p>
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Sale Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              รายละเอียดบิล
            </DialogTitle>
          </DialogHeader>
          
          {selectedSale && (
            <div className="py-4">
              {/* Receipt Content */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <div className="text-center mb-4">
                  <h3 className="font-bold text-lg">POS System</h3>
                  <p className="text-gray-500">ใบเสร็จรับเงิน</p>
                </div>
                
                <div className="space-y-1 mb-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">เลขที่:</span>
                    <span>{selectedSale.billNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">วันที่:</span>
                    <span>{formatDate(selectedSale.createdAt)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">พนักงาน:</span>
                    <span>{selectedSale.cashierName}</span>
                  </div>
                </div>
                
                <Separator className="my-3" />
                
                <div className="space-y-2">
                  {selectedSale.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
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
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">ยอดรวม</span>
                    <span>฿{formatPrice(selectedSale.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">ภาษี (7%)</span>
                    <span>฿{formatPrice(selectedSale.tax)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base">
                    <span>ยอดสุทธิ</span>
                    <span className="text-blue-600">฿{formatPrice(selectedSale.total)}</span>
                  </div>
                </div>
                
                <Separator className="my-3" />
                
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">ชำระโดย:</span>
                    <span className="flex items-center gap-1">
                      {getPaymentIcon(selectedSale.payment.method)}
                      {getPaymentLabel(selectedSale.payment.method)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">จำนวนเงิน:</span>
                    <span>฿{formatPrice(selectedSale.payment.amount)}</span>
                  </div>
                  {selectedSale.payment.change !== undefined && selectedSale.payment.change > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">เงินทอน:</span>
                      <span>฿{formatPrice(selectedSale.payment.change)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
