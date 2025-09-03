"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { getOrder, updateOrder } from "@/lib/firestore";
import { Order } from "@/lib/types";

export default function RefundRequest() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reason, setReason] = useState("");

  const orderId = searchParams.get("orderId");

  useEffect(() => {
    if (orderId && currentUser) {
      fetchOrder();
    }
  }, [orderId, currentUser]);

  const fetchOrder = async () => {
    if (!orderId || !currentUser) return;

    try {
      const orderData = await getOrder(orderId);

      // Check if order belongs to current user
      if (orderData && orderData.buyerId === currentUser.uid) {
        setOrder(orderData);
      }
    } catch (error) {
      console.error("Error fetching order:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || !currentUser) return;

    setSubmitting(true);

    try {
      // Update order status to refund requested
      await updateOrder(order.orderId, {
        status: "refund_requested",
        updatedAt: new Date(),
      });

      // In a real implementation, you would also:
      // 1. Create a support ticket
      // 2. Send notification to seller
      // 3. Send confirmation to buyer

      alert("Refund request submitted successfully");
      router.push("/dashboard/library");
    } catch (error) {
      console.error("Error submitting refund request:", error);
      alert("Error submitting refund request");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Order Not Found</h1>
          <p className="mt-2 text-gray-600">
            The requested order does not exist.
          </p>
          <Button
            onClick={() => router.push("/dashboard/library")}
            className="mt-4"
          >
            Back to Library
          </Button>
        </div>
      </div>
    );
  }

  // Check if refund is still possible
  const orderDate = new Date(order.createdAt);
  const refundDeadline = new Date(orderDate);
  refundDeadline.setDate(
    orderDate.getDate() + (order.seller?.preferences?.refundWindowDays || 14)
  );
  const isRefundPossible = new Date() <= refundDeadline;

  if (!isRefundPossible) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Refund Period Expired</h1>
          <p className="mt-2 text-gray-600">
            The refund period for this order has expired. Refund requests must
            be made within {order.seller?.preferences?.refundWindowDays || 14}{" "}
            days of purchase.
          </p>
          <Button
            onClick={() => router.push("/dashboard/library")}
            className="mt-4"
          >
            Back to Library
          </Button>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold">Request Refund</h1>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Order Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="font-medium">Order ID:</span>
                <span>{order.orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Order Date:</span>
                <span>{order.createdAt.toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Total:</span>
                <span className="font-semibold">
                  {order.currency} {order.total.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Refund Deadline:</span>
                <span>{refundDeadline.toLocaleDateString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Refund Request</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="reason">Reason for Refund</Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Please explain why you are requesting a refund"
                  rows={5}
                  required
                />
              </div>

              <div className="rounded-lg bg-muted p-4">
                <h3 className="font-semibold">Refund Policy</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Refunds are processed within 5-10 business days after
                  approval. Please note that digital products may have different
                  refund terms.
                </p>
              </div>

              <div className="flex space-x-4">
                <Button type="submit" disabled={submitting} className="flex-1">
                  {submitting ? "Submitting..." : "Submit Refund Request"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/dashboard/library")}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
