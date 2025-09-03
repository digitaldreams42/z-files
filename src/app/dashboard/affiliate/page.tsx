"use client";

import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import {
  getAffiliateByUserAndSeller,
  getClicksByAffiliate,
} from "@/lib/firestore";
import { Affiliate, Click } from "@/lib/types";

export default function AffiliateDashboard() {
  const { currentUser } = useAuth();
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null);
  const [clicks, setClicks] = useState<Click[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      fetchAffiliateData();
    }
  }, [currentUser]);

  const fetchAffiliateData = async () => {
    if (!currentUser) return;

    try {
      // For demo purposes, we'll use a mock seller ID
      // In a real implementation, you would fetch affiliate programs the user has joined
      const mockSellerId = "seller_demo";
      const affiliateData = await getAffiliateByUserAndSeller(
        currentUser.uid,
        mockSellerId
      );
      setAffiliate(affiliateData);

      // Fetch clicks data
      // In a real implementation, you would fetch actual click data from Firestore
      const mockClicks: Click[] = [
        {
          clickId: "click1",
          affiliateId: currentUser.uid,
          sellerId: mockSellerId,
          ip: "192.168.1.1",
          ua: "Mozilla/5.0...",
          ref: "https://example.com",
          ts: new Date(),
        },
        {
          clickId: "click2",
          affiliateId: currentUser.uid,
          sellerId: mockSellerId,
          ip: "192.168.1.2",
          ua: "Mozilla/5.0...",
          ref: "https://example.com",
          ts: new Date(Date.now() - 86400000), // Yesterday
        },
      ];
      setClicks(mockClicks);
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

  if (!affiliate) {
    return (
      <ProtectedRoute>
        <div className="container mx-auto py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Affiliate Program</h1>
            <p className="mt-2 text-gray-600">
              You are not yet registered as an affiliate.
            </p>
            <Button
              onClick={() =>
                (window.location.href = "/dashboard/affiliate/register")
              }
              className="mt-4"
            >
              Apply to Become an Affiliate
            </Button>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold">Affiliate Dashboard</h1>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader>
              <CardTitle>Total Earnings</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                ZMW {affiliate.payouts.paid.toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pending Earnings</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">
                ZMW {affiliate.payouts.due.toFixed(2)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total Clicks</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{clicks.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Conversion Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">0%</p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Affiliate Links</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label>Default Affiliate Link</Label>
                  <div className="mt-1 flex rounded-md shadow-sm">
                    <Input
                      type="text"
                      readOnly
                      value={`${process.env.NEXT_PUBLIC_SITE_URL}/?ref=${currentUser?.uid}`}
                      className="flex-1 rounded-none rounded-l-md"
                    />
                    <Button
                      variant="outline"
                      className="rounded-none rounded-r-md"
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `${process.env.NEXT_PUBLIC_SITE_URL}/?ref=${currentUser?.uid}`
                        );
                      }}
                    >
                      Copy
                    </Button>
                  </div>
                </div>

                <div className="mt-4">
                  <Label>Custom Link Generator</Label>
                  <div className="mt-1 flex space-x-2">
                    <Input
                      type="text"
                      placeholder="Enter product ID or URL"
                      className="flex-1"
                    />
                    <Button>Generate</Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {clicks.slice(0, 5).map((click) => (
                  <div
                    key={click.clickId}
                    className="flex items-center justify-between border-b pb-2"
                  >
                    <div>
                      <p className="font-medium">Click from {click.ref}</p>
                      <p className="text-sm text-gray-600">
                        {click.ts.toLocaleDateString()} at{" "}
                        {click.ts.toLocaleTimeString()}
                      </p>
                    </div>
                    <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                      Click
                    </span>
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
