'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  getSellerSalesSummary, 
  getTopSellingProducts, 
  getRevenueChartData, 
  getVisitorChartData 
} from '@/lib/analytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ProtectedRoute from '@/components/ProtectedRoute';

// Simple chart component (in a real app, you'd use a library like Recharts)
const Chart = ({ data, dataKey, title }: { data: any[], dataKey: string, title: string }) => {
  if (!data || data.length === 0) {
    return <div className="h-64 flex items-center justify-center text-gray-500">No data available</div>;
  }

  const maxValue = Math.max(...data.map(item => item[dataKey]));
  
  return (
    <div className="h-64">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      <div className="flex items-end h-48 gap-2">
        {data.map((item, index) => (
          <div key={index} className="flex flex-col items-center flex-1">
            <div 
              className="w-full bg-primary rounded-t hover:bg-primary/80 transition-colors"
              style={{ height: `${(item[dataKey] / maxValue) * 100}%` }}
            ></div>
            <div className="text-xs mt-2 text-gray-500">
              {item.date ? item.date.split('-')[2] : index + 1}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function AnalyticsDashboard() {
  const { currentUser } = useAuth();
  const [salesSummary, setSalesSummary] = useState<any>(null);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [visitorData, setVisitorData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('30d');

  useEffect(() => {
    if (currentUser) {
      fetchAnalyticsData();
    }
  }, [currentUser, timeRange]);

  const fetchAnalyticsData = async () => {
    if (!currentUser) return;
    
    setLoading(true);
    
    try {
      // Determine days based on time range
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
      
      // Fetch all analytics data in parallel
      const [summary, products, revenue, visitors] = await Promise.all([
        getSellerSalesSummary(currentUser.uid),
        getTopSellingProducts(currentUser.uid),
        getRevenueChartData(currentUser.uid, days),
        getVisitorChartData(currentUser.uid, days),
      ]);
      
      setSalesSummary(summary);
      setTopProducts(products);
      setRevenueData(revenue);
      setVisitorData(visitors);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <ProtectedRoute requiredRole="seller">
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
          <div className="flex space-x-2">
            <Button 
              variant={timeRange === '7d' ? 'default' : 'outline'} 
              onClick={() => setTimeRange('7d')}
            >
              7 days
            </Button>
            <Button 
              variant={timeRange === '30d' ? 'default' : 'outline'} 
              onClick={() => setTimeRange('30d')}
            >
              30 days
            </Button>
            <Button 
              variant={timeRange === '90d' ? 'default' : 'outline'} 
              onClick={() => setTimeRange('90d')}
            >
              90 days
            </Button>
          </div>
        </div>
        
        {salesSummary && (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <CardTitle>Total Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">ZMW {salesSummary.totalRevenue.toFixed(2)}</p>
                <p className="text-sm text-gray-600 mt-2">+12.5% from last period</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Total Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{salesSummary.totalOrders}</p>
                <p className="text-sm text-gray-600 mt-2">+8.2% from last period</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Conversion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{salesSummary.conversionRate}%</p>
                <p className="text-sm text-gray-600 mt-2">+1.3% from last period</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Avg. Order Value</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">ZMW {salesSummary.averageOrderValue.toFixed(2)}</p>
                <p className="text-sm text-gray-600 mt-2">+2.1% from last period</p>
              </CardContent>
            </Card>
          </div>
        )}
        
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <Chart data={revenueData} dataKey="revenue" title="" />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Visitors Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <Chart data={visitorData} dataKey="visitors" title="" />
            </CardContent>
          </Card>
        </div>
        
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Top Selling Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topProducts.map((product, index) => (
                  <div key={product.id} className="flex items-center justify-between border-b pb-4">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center mr-3">
                        <span className="text-primary font-bold">{index + 1}</span>
                      </div>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-gray-600">{product.sales} sales</p>
                      </div>
                    </div>
                    <p className="font-semibold">ZMW {product.revenue.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}