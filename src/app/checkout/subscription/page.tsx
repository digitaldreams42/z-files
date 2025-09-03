"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAuth } from "@/contexts/AuthContext";
import { getProduct } from "@/lib/firestore";
import { createSubscriptionOrder } from "@/lib/subscriptions";
import { Product, SubscriptionPlan } from "@/lib/types";

export default function SubscriptionCheckout() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [subscriptionPlan, setSubscriptionPlan] =
    useState<SubscriptionPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState("mobileMoney");
  const [customerInfo, setCustomerInfo] = useState({
    email: "",
    name: "",
    phone: "",
  });

  const productId = searchParams.get("productId");
  const planId = searchParams.get("planId");

  useEffect(() => {
    if (productId && planId && currentUser) {
      fetchProductAndPlan();
      setCustomerInfo({
        email: currentUser.email || "",
        name: currentUser.displayName || "",
        phone: "",
      });
    }
  }, [productId, planId, currentUser]);

  const fetchProductAndPlan = async () => {
    if (!productId || !planId) return;

    try {
      // Fetch product
      const productData = await getProduct(productId);
      setProduct(productData);

      // In a real implementation, you would also fetch the subscription plan
      // For now, we'll create mock plan data
      const mockPlan: SubscriptionPlan = {
        id: planId,
        name: "Monthly Subscription",
        interval: "month",
        intervalCount: 1,
        trialDays: 7,
      };
      setSubscriptionPlan(mockPlan);
    } catch (error) {
      console.error("Error fetching product and plan:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async () => {
    if (!product || !subscriptionPlan || !currentUser) return;

    setProcessing(true);

    try {
      // Create subscription order
      const orderId = await createSubscriptionOrder(
        currentUser.uid,
        product.sellerId,
        subscriptionPlan,
        product
      );

      // Redirect to payment page
      router.push(`/checkout?orderId=${orderId}&subscription=true`);
    } catch (error) {
      console.error("Error creating subscription:", error);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!product || !subscriptionPlan) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Product or Plan Not Found</h1>
          <p className="mt-2 text-gray-600">
            The requested product or subscription plan does not exist.
          </p>
          <Button onClick={() => router.push("/")} className="mt-4">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold">Subscribe to {product.title}</h1>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Order Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Subscription Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4">
                  {product.media && product.media.length > 0 ? (
                    <img
                      src={product.media[0]}
                      alt={product.title}
                      className="h-16 w-16 rounded-md object-cover"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-md bg-gray-200"></div>
                  )}
                  <div>
                    <h3 className="font-semibold">{product.title}</h3>
                    <p className="text-sm text-gray-600">
                      {product.description}
                    </p>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex justify-between">
                    <span>Plan:</span>
                    <span className="font-semibold">
                      {subscriptionPlan.name}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Billing:</span>
                    <span>
                      {subscriptionPlan.intervalCount > 1
                        ? `${subscriptionPlan.intervalCount} ${subscriptionPlan.interval}s`
                        : subscriptionPlan.interval}
                    </span>
                  </div>

                  {subscriptionPlan.trialDays &&
                    subscriptionPlan.trialDays > 0 && (
                      <div className="flex justify-between">
                        <span>Trial Period:</span>
                        <span>{subscriptionPlan.trialDays} days</span>
                      </div>
                    )}

                  <div className="flex justify-between border-t pt-2">
                    <span>Price:</span>
                    <span className="font-semibold">
                      {product.currency} {product.price.toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Payment Details */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Payment Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) =>
                        setCustomerInfo({
                          ...customerInfo,
                          email: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      type="text"
                      value={customerInfo.name}
                      onChange={(e) =>
                        setCustomerInfo({
                          ...customerInfo,
                          name: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={customerInfo.phone}
                      onChange={(e) =>
                        setCustomerInfo({
                          ...customerInfo,
                          phone: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <Label>Payment Method</Label>
                    <RadioGroup
                      value={selectedPaymentMethod}
                      onValueChange={setSelectedPaymentMethod}
                      className="mt-2 space-y-2"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="mobileMoney" id="mobileMoney" />
                        <Label htmlFor="mobileMoney">
                          Mobile Money (MTN/Airtel/Zamtel)
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="paystack" id="paystack" />
                        <Label htmlFor="paystack">Paystack</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="flutterwave" id="flutterwave" />
                        <Label htmlFor="flutterwave">Flutterwave</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <Button
                    onClick={handleSubscribe}
                    disabled={processing}
                    className="w-full"
                  >
                    {processing
                      ? "Processing..."
                      : `Subscribe for ${product.currency} ${product.price.toFixed(2)}`}
                  </Button>

                  <p className="text-center text-sm text-gray-600">
                    By subscribing, you agree to our Terms of Service and
                    Privacy Policy. Your subscription will automatically renew
                    unless cancelled.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
