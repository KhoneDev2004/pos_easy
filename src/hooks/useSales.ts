import { useState, useEffect, useCallback, useMemo } from 'react';
import type { Sale, SaleFilter, PaymentMethod } from '@/types';
import { getSales } from '@/data/sampleData';

export function useSales() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [filter, setFilter] = useState<SaleFilter>({});

  useEffect(() => {
    setSales(getSales());
  }, []);

  const refreshSales = useCallback(() => {
    setSales(getSales());
  }, []);

  const filteredSales = useMemo(() => {
    return sales.filter(sale => {
      // Filter by bill number
      if (filter.billNumber && !sale.billNumber.toLowerCase().includes(filter.billNumber.toLowerCase())) {
        return false;
      }

      // Filter by date range
      if (filter.startDate) {
        const saleDate = new Date(sale.createdAt);
        const startDate = new Date(filter.startDate);
        if (saleDate < startDate) return false;
      }

      if (filter.endDate) {
        const saleDate = new Date(sale.createdAt);
        const endDate = new Date(filter.endDate);
        endDate.setHours(23, 59, 59, 999);
        if (saleDate > endDate) return false;
      }

      // Filter by payment method
      if (filter.paymentMethod && sale.payment.method !== filter.paymentMethod) {
        return false;
      }

      return true;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [sales, filter]);

  const getSaleById = useCallback((id: string): Sale | undefined => {
    return sales.find(s => s.id === id);
  }, [sales]);

  const getSaleByBillNumber = useCallback((billNumber: string): Sale | undefined => {
    return sales.find(s => s.billNumber === billNumber);
  }, [sales]);

  return {
    sales: filteredSales,
    allSales: sales,
    filter,
    setFilter,
    refreshSales,
    getSaleById,
    getSaleByBillNumber,
  };
}

export function useSalesReport() {
  const [sales, setSales] = useState<Sale[]>([]);

  useEffect(() => {
    setSales(getSales());
  }, []);

  const dailyReport = useCallback((date: string) => {
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const daySales = sales.filter(s => {
      const saleDate = new Date(s.createdAt);
      return saleDate >= targetDate && saleDate < nextDay;
    });

    const totalSales = daySales.reduce((sum, s) => sum + s.total, 0);
    const totalBills = daySales.length;
    const averagePerBill = totalBills > 0 ? totalSales / totalBills : 0;

    const paymentMethods: Record<PaymentMethod, number> = {
      cash: 0,
      card: 0,
      transfer: 0
    };

    daySales.forEach(s => {
      paymentMethods[s.payment.method] += s.total;
    });

    return {
      date,
      totalSales,
      totalBills,
      averagePerBill,
      paymentMethods,
      sales: daySales
    };
  }, [sales]);

  const monthlyReport = useCallback((year: number, month: number) => {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const monthSales = sales.filter(s => {
      const saleDate = new Date(s.createdAt);
      return saleDate >= startDate && saleDate < endDate;
    });

    const totalSales = monthSales.reduce((sum, s) => sum + s.total, 0);
    const totalBills = monthSales.length;

    // Calculate top products
    const productMap = new Map<string, { productId: string; productName: string; quantity: number; total: number }>();
    
    monthSales.forEach(sale => {
      sale.items.forEach(item => {
        const existing = productMap.get(item.productId);
        if (existing) {
          existing.quantity += item.quantity;
          existing.total += item.total;
        } else {
          productMap.set(item.productId, {
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            total: item.total
          });
        }
      });
    });

    const topProducts = Array.from(productMap.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);

    // Daily breakdown for chart
    const dailyData: Record<string, number> = {};
    monthSales.forEach(s => {
      const date = s.createdAt.split('T')[0];
      dailyData[date] = (dailyData[date] || 0) + s.total;
    });

    return {
      month: `${year}-${month.toString().padStart(2, '0')}`,
      totalSales,
      totalBills,
      topProducts,
      dailyData,
      sales: monthSales
    };
  }, [sales]);

  const summaryStats = useMemo(() => {
    const totalSales = sales.reduce((sum, s) => sum + s.total, 0);
    const totalBills = sales.length;
    const averagePerBill = totalBills > 0 ? totalSales / totalBills : 0;

    const paymentMethods: Record<PaymentMethod, number> = {
      cash: 0,
      card: 0,
      transfer: 0
    };

    sales.forEach(s => {
      paymentMethods[s.payment.method] += s.total;
    });

    // Get all unique products sold
    const productMap = new Map<string, { name: string; quantity: number; total: number }>();
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const existing = productMap.get(item.productId);
        if (existing) {
          existing.quantity += item.quantity;
          existing.total += item.total;
        } else {
          productMap.set(item.productId, {
            name: item.productName,
            quantity: item.quantity,
            total: item.total
          });
        }
      });
    });

    const totalProductsSold = Array.from(productMap.values()).reduce((sum, p) => sum + p.quantity, 0);

    return {
      totalSales,
      totalBills,
      averagePerBill,
      paymentMethods,
      totalProductsSold,
      uniqueProducts: productMap.size
    };
  }, [sales]);

  return {
    dailyReport,
    monthlyReport,
    summaryStats,
    refreshSales: () => setSales(getSales())
  };
}
