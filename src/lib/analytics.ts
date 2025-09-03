// Analytics service for fetching and processing analytics data
import { db } from '@/lib/firebase';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  Timestamp,
  QuerySnapshot,
  DocumentData
} from 'firebase/firestore';
import { StatsDaily, Order, Product } from '@/lib/types';

// Get daily stats for a seller
export async function getSellerDailyStats(sellerId: string, days: number = 30) {
  try {
    const statsCollection = collection(db, 'stats_daily');
    const q = query(
      statsCollection,
      where('scope.sellerId', '==', sellerId),
      orderBy('date', 'desc'),
      limit(days)
    );
    
    const querySnapshot = await getDocs(q);
    const stats: StatsDaily[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      stats.push({
        id: doc.id,
        scope: data.scope,
        date: data.date.toDate(),
        metrics: data.metrics,
      });
    });
    
    // Sort by date ascending for charting
    stats.sort((a, b) => a.date.getTime() - b.date.getTime());
    
    return stats;
  } catch (error) {
    console.error('Error fetching seller daily stats:', error);
    return [];
  }
}

// Get top selling products for a seller
export async function getTopSellingProducts(sellerId: string, limitCount: number = 5) {
  try {
    // In a real implementation, you would query orders and aggregate product sales
    // For now, we'll return mock data
    const mockProducts: any[] = [
      { id: 'prod1', name: 'Product 1', sales: 120, revenue: 1200 },
      { id: 'prod2', name: 'Product 2', sales: 95, revenue: 950 },
      { id: 'prod3', name: 'Product 3', sales: 78, revenue: 780 },
      { id: 'prod4', name: 'Product 4', sales: 65, revenue: 650 },
      { id: 'prod5', name: 'Product 5', sales: 42, revenue: 420 },
    ];
    
    return mockProducts.slice(0, limitCount);
  } catch (error) {
    console.error('Error fetching top selling products:', error);
    return [];
  }
}

// Get sales summary for a seller
export async function getSellerSalesSummary(sellerId: string) {
  try {
    // In a real implementation, you would aggregate data from orders
    // For now, we'll return mock data
    const summary = {
      totalRevenue: 5420,
      totalOrders: 45,
      totalProducts: 12,
      conversionRate: 3.2,
      averageOrderValue: 120.44,
      refunds: 2,
      refundRate: 0.04,
    };
    
    return summary;
  } catch (error) {
    console.error('Error fetching seller sales summary:', error);
    return null;
  }
}

// Get affiliate performance data
export async function getAffiliatePerformance(affiliateId: string) {
  try {
    // In a real implementation, you would query affiliate data and related orders
    // For now, we'll return mock data
    const performance = {
      totalClicks: 1240,
      totalConversions: 32,
      conversionRate: 2.58,
      totalCommission: 320,
      pendingCommission: 80,
      paidCommission: 240,
    };
    
    return performance;
  } catch (error) {
    console.error('Error fetching affiliate performance:', error);
    return null;
  }
}

// Get revenue data for charting
export async function getRevenueChartData(sellerId: string, days: number = 30) {
  try {
    const stats = await getSellerDailyStats(sellerId, days);
    
    const chartData = stats.map(stat => ({
      date: stat.date.toISOString().split('T')[0],
      revenue: stat.metrics.revenue,
      orders: stat.metrics.orders,
    }));
    
    return chartData;
  } catch (error) {
    console.error('Error fetching revenue chart data:', error);
    return [];
  }
}

// Get visitor data for charting
export async function getVisitorChartData(sellerId: string, days: number = 30) {
  try {
    const stats = await getSellerDailyStats(sellerId, days);
    
    const chartData = stats.map(stat => ({
      date: stat.date.toISOString().split('T')[0],
      visitors: stat.metrics.visitors,
    }));
    
    return chartData;
  } catch (error) {
    console.error('Error fetching visitor chart data:', error);
    return [];
  }
}