"use client";

import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

export default function MySubscriptions() {
  const { currentUser } = useAuth();
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      fetchSubscriptions();
    }
  }, [currentUser]);

  const fetchSubscriptions = async () => {
    // In a real implementation, you would fetch the user's subscriptions from Firestore
    // For now, we'll use mock data
    const mockSubscriptions = [
      {
        id: "sub1",
        productName: "Premium Course Access",
        status: "active",
        planName: "Monthly",
        price: 29.99,
        currency: "ZMW",
        nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
      },
      {
        id: "sub2",
        productName: "Advanced Tools Suite",
        status: "paused",
        planName: "Annual",
        price: 199.99,
        currency: "ZMW",
        nextBillingDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
        startDate: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // 1 year ago
      },
    ];

    setSubscriptions(mockSubscriptions);
    setLoading(false);
  };

  const handleCancel = async (subscriptionId: string) => {
    // In a real implementation, you would call an API to cancel the subscription
    console.log(`Cancelling subscription ${subscriptionId}`);

    // Update local state
    setSubscriptions((prev) =>
      prev.map((sub) =>
        sub.id === subscriptionId ? { ...sub, status: "cancelled" } : sub
      )
    );
  };

  const handlePause = async (subscriptionId: string) => {
    // In a real implementation, you would call an API to pause the subscription
    console.log(`Pausing subscription ${subscriptionId}`);

    // Update local state
    setSubscriptions((prev) =>
      prev.map((sub) =>
        sub.id === subscriptionId ? { ...sub, status: "paused" } : sub
      )
    );
  };

  const handleResume = async (subscriptionId: string) => {
    // In a real implementation, you would call an API to resume the subscription
    console.log(`Resuming subscription ${subscriptionId}`);

    // Update local state
    setSubscriptions((prev) =>
      prev.map((sub) =>
        sub.id === subscriptionId ? { ...sub, status: "active" } : sub
      )
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold">My Subscriptions</h1>

        {subscriptions.length === 0 ? (
          <div className="mt-8 text-center">
            <p className="text-gray-500">
              You don't have any active subscriptions.
            </p>
            <Button
              onClick={() => (window.location.href = "/")}
              className="mt-4"
            >
              Browse Products
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {subscriptions.map((subscription) => (
              <Card key={subscription.id}>
                <CardHeader>
                  <CardTitle>{subscription.productName}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">
                        Plan: {subscription.planName}
                      </p>
                      <p className="text-lg font-semibold">
                        {subscription.currency} {subscription.price.toFixed(2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">Status</p>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          subscription.status === "active"
                            ? "bg-green-100 text-green-800"
                            : subscription.status === "paused"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {subscription.status.charAt(0).toUpperCase() +
                          subscription.status.slice(1)}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600">Next Billing</p>
                      <p>{subscription.nextBillingDate.toLocaleDateString()}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {subscription.status === "active" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handlePause(subscription.id)}
                        >
                          Pause
                        </Button>
                      )}

                      {subscription.status === "paused" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleResume(subscription.id)}
                        >
                          Resume
                        </Button>
                      )}

                      {(subscription.status === "active" ||
                        subscription.status === "paused") && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCancel(subscription.id)}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
