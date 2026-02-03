import { useState, useMemo } from 'react';
import { 
  BarChart3, 
  Calendar, 
  TrendingUp, 
  DollarSign,
  Receipt,
  Package,
  Banknote,
  CreditCard,
  Smartphone
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSalesReport } from '@/hooks/useSales';
import type { PaymentMethod } from '@/types';

export function ReportsPage() {
  const { dailyReport, monthlyReport, summaryStats } = useSalesReport();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  const dailyData = useMemo(() => dailyReport(selectedDate), [dailyReport, selectedDate]);
  
  const monthlyData = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);
    return monthlyReport(year, month);
  }, [monthlyReport, selectedMonth]);

  const formatPrice = (price: number) => {
    return price.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const getPaymentIcon = (method: PaymentMethod) => {
    switch (method) {
      case 'cash': return <Banknote className="w-5 h-5" />;
      case 'card': return <CreditCard className="w-5 h-5" />;
      case 'transfer': return <Smartphone className="w-5 h-5" />;
    }
  };

  const getPaymentLabel = (method: PaymentMethod) => {
    switch (method) {
      case 'cash': return 'เงินสด';
      case 'card': return 'บัตร';
      case 'transfer': return 'โอนเงิน';
    }
  };

  // Prepare chart data for monthly report
  const chartData = useMemo(() => {
    const days = Object.entries(monthlyData.dailyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => ({
        date: date.split('-')[2],
        amount
      }));
    return days;
  }, [monthlyData.dailyData]);

  const maxAmount = Math.max(...chartData.map(d => d.amount), 1);

  return (
    <div className="h-full overflow-auto">
      <Tabs defaultValue="summary" className="h-full flex flex-col">
        <TabsList className="mb-4">
          <TabsTrigger value="summary" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            สรุปภาพรวม
          </TabsTrigger>
          <TabsTrigger value="daily" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            รายวัน
          </TabsTrigger>
          <TabsTrigger value="monthly" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            รายเดือน
          </TabsTrigger>
        </TabsList>

        {/* Summary Tab */}
        <TabsContent value="summary" className="space-y-4">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">ยอดขายรวม</p>
                    <p className="text-2xl font-bold text-blue-600">฿{formatPrice(summaryStats.totalSales)}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">จำนวนบิล</p>
                    <p className="text-2xl font-bold text-green-600">{summaryStats.totalBills}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <Receipt className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">ยอดเฉลี่ยต่อบิล</p>
                    <p className="text-2xl font-bold text-purple-600">฿{formatPrice(summaryStats.averagePerBill)}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">สินค้าขายได้</p>
                    <p className="text-2xl font-bold text-orange-600">{summaryStats.totalProductsSold}</p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <Package className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Methods */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                สถิติตามวิธีชำระเงิน
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(Object.keys(summaryStats.paymentMethods) as PaymentMethod[]).map(method => (
                  <div key={method} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                        {getPaymentIcon(method)}
                      </div>
                      <div>
                        <p className="font-medium">{getPaymentLabel(method)}</p>
                        <p className="text-2xl font-bold">฿{formatPrice(summaryStats.paymentMethods[method])}</p>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all"
                        style={{ 
                          width: `${summaryStats.totalSales > 0 ? (summaryStats.paymentMethods[method] / summaryStats.totalSales) * 100 : 0}%` 
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Daily Tab */}
        <TabsContent value="daily" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  รายงานประจำวัน
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Label>เลือกวันที่:</Label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">ยอดขาย</p>
                  <p className="text-2xl font-bold text-blue-600">฿{formatPrice(dailyData.totalSales)}</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">จำนวนบิล</p>
                  <p className="text-2xl font-bold text-green-600">{dailyData.totalBills}</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">ยอดเฉลี่ยต่อบิล</p>
                  <p className="text-2xl font-bold text-purple-600">฿{formatPrice(dailyData.averagePerBill)}</p>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">จำนวนรายการ</p>
                  <p className="text-2xl font-bold text-orange-600">
                    {dailyData.sales.reduce((sum, s) => sum + s.items.length, 0)}
                  </p>
                </div>
              </div>

              {/* Payment Methods for the day */}
              <h4 className="font-medium mb-3">การชำระเงิน</h4>
              <div className="grid grid-cols-3 gap-4">
                {(Object.keys(dailyData.paymentMethods) as PaymentMethod[]).map(method => (
                  <div key={method} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center gap-2">
                      {getPaymentIcon(method)}
                      <span>{getPaymentLabel(method)}</span>
                    </div>
                    <span className="font-medium">฿{formatPrice(dailyData.paymentMethods[method])}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monthly Tab */}
        <TabsContent value="monthly" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  รายงานประจำเดือน
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Label>เลือกเดือน:</Label>
                  <input
                    type="month"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">ยอดขายรวม</p>
                  <p className="text-2xl font-bold text-blue-600">฿{formatPrice(monthlyData.totalSales)}</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">จำนวนบิล</p>
                  <p className="text-2xl font-bold text-green-600">{monthlyData.totalBills}</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-gray-600 mb-1">ยอดเฉลี่ยต่อบิล</p>
                  <p className="text-2xl font-bold text-purple-600">
                    ฿{formatPrice(monthlyData.totalBills > 0 ? monthlyData.totalSales / monthlyData.totalBills : 0)}
                  </p>
                </div>
              </div>

              {/* Daily Sales Chart */}
              <h4 className="font-medium mb-3">ยอดขายรายวัน</h4>
              <div className="h-64 flex items-end gap-1 mb-6">
                {chartData.map((data, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                    <div 
                      className="w-full bg-blue-500 rounded-t hover:bg-blue-600 transition-colors relative group"
                      style={{ height: `${(data.amount / maxAmount) * 200}px` }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        ฿{formatPrice(data.amount)}
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">{data.date}</span>
                  </div>
                ))}
              </div>

              {/* Top Products */}
              <h4 className="font-medium mb-3">สินค้าขายดี</h4>
              <div className="space-y-2">
                {monthlyData.topProducts.slice(0, 5).map((product, idx) => (
                  <div key={product.productId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-medium">
                        {idx + 1}
                      </span>
                      <span>{product.productName}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-gray-500">{product.quantity} ชิ้น</span>
                      <span className="font-medium">฿{formatPrice(product.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
