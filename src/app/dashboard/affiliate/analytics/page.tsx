"use client";

import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { getAffiliatePerformance } from "@/lib/analytics";

export default function AffiliateAnalytics() {
  const { currentUser } = useAuth();
  const [performance, setPerformance] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("30d");

  useEffect(() => {
    if (currentUser) {
      fetchAffiliateData();
    }
  }, [currentUser, timeRange]);

  const fetchAffiliateData = async () => {
    if (!currentUser) return;

    setLoading(true);

    try {
      const affiliatePerformance = await getAffiliatePerformance(
        currentUser.uid
      );
      setPerformance(affiliatePerformance);
    } catch (error) {
      console.error("Error fetching affiliate data:", error);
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
    <ProtectedRoute requiredRole="affiliate">
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Affiliate Analytics</h1>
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

        {performance && (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <CardTitle>Total Clicks</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">{performance.totalClicks}</p>
                <p className="mt-2 text-sm text-gray-600">
                  +15.2% from last period
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Conversions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  {performance.totalConversions}
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  Conversion rate: {performance.conversionRate}%
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Total Commission</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  ZMW {performance.totalCommission.toFixed(2)}
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  Pending: ZMW {performance.pendingCommission.toFixed(2)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Paid Commission</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold">
                  ZMW {performance.paidCommission.toFixed(2)}
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  +8.7% from last period
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Performance Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex h-64 items-center justify-center rounded-lg bg-muted">
                <p className="text-gray-500">
                  Performance chart would appear here
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Top Performing Links</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-4">
                  <div>
                    <p className="font-medium">Homepage Banner</p>
                    <p className="text-sm text-gray-600">
                      https://example.com/?ref=aff123
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">120 clicks</p>
                    <p className="text-sm text-gray-600">8 conversions</p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-b pb-4">
                  <div>
                    <p className="font-medium">Blog Post</p>
                    <p className="text-sm text-gray-600">
                      https://example.com/blog/post?ref=aff123
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">85 clicks</p>
                    <p className="text-sm text-gray-600">5 conversions</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Social Media</p>
                    <p className="text-sm text-gray-600">Instagram Story</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">65 clicks</p>
                    <p className="text-sm text-gray-600">3 conversions</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
