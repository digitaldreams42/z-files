"use client";

import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import {
  getRevenueChartData,
  getSellerSalesSummary,
  getTopSellingProducts,
  getVisitorChartData,
} from "@/lib/analytics";

// Simple chart component (in a real app, you'd use a library like Recharts)
const Chart = ({
  data,
  dataKey,
  title,
}: {
  data: any[];
  dataKey: string;
  title: string;
}) => {
  if (!data || data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-gray-500">
        No data available
      </div>
    );
  }

  const maxValue = Math.max(...data.map((item) => item[dataKey]));

  return (
    <div className="h-64">
      <h3 className="mb-4 text-lg font-semibold">{title}</h3>
      <div className="flex h-48 items-end gap-2">
        {data.map((item, index) => (
          <div key={index} className="flex flex-1 flex-col items-center">
            <div
              className="w-full rounded-t bg-primary transition-colors hover:bg-primary/80"
              style={{ height: `${(item[dataKey] / maxValue) * 100}%` }}
            ></div>
            <div className="mt-2 text-xs text-gray-500">
              {item.date ? item.date.split("-")[2] : index + 1}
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
  const [timeRange, setTimeRange] = useState("30d");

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
      const days = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90;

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
      console.error("Error fetching analytics data:", error);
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
              variant={timeRange === "7d" ? "default" : "outline"}
              onClick={() => setTimeRange("7d")}
            >
              7 days
            </Button>
            <Button
              variant={timeRange === "30d" ? "default" : "outline"}
              onClick={() => setTimeRange("30d")}
            >
              30 days
            </Button>
            <Button
              variant={timeRange === "90d" ? "default" : "outline"}
              onClick={() => setTimeRange("90d")}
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
                <p className="text-3xl font-bold">
                  ZMW {salesSummary.totalRevenue.toFixed(2)}
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  +12.5% from last period
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Total Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{salesSummary.totalOrders}</p>
                <p className="mt-2 text-sm text-gray-600">
                  +8.2% from last period
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Conversion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  {salesSummary.conversionRate}%
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  +1.3% from last period
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Avg. Order Value</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  ZMW {salesSummary.averageOrderValue.toFixed(2)}
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  +2.1% from last period
                </p>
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
                  <div
                    key={product.id}
                    className="flex items-center justify-between border-b pb-4"
                  >
                    <div className="flex items-center">
                      <div className="mr-3 flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                        <span className="font-bold text-primary">
                          {index + 1}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-gray-600">
                          {product.sales} sales
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold">
                      ZMW {product.revenue.toFixed(2)}
                    </p>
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
