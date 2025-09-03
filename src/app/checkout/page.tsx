"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { v4 as uuidv4 } from "uuid";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAuth } from "@/contexts/AuthContext";
import { useRoles } from "@/hooks/useRoles";
import { getProduct } from "@/lib/firestore";
import { paymentService } from "@/lib/payments/payment.service";
import { Product } from "@/lib/types";

export default function Checkout() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isSeller } = useRoles();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState("mobileMoney");
  const [customerInfo, setCustomerInfo] = useState({
    email: "",
    name: "",
    phone: "",
    address: "",
  });
  const [processing, setProcessing] = useState(false);

  const productId = searchParams.get("productId");

  useEffect(() => {
    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  useEffect(() => {
    if (currentUser) {
      setCustomerInfo({
        email: currentUser.email || "",
        name: currentUser.displayName || "",
        phone: "",
        address: "",
      });
    }
  }, [currentUser]);

  const fetchProduct = async () => {
    if (!productId) return;

    try {
      const productData = await getProduct(productId);
      setProduct(productData);
    } catch (error) {
      console.error("Error fetching product:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!product || !currentUser) return;

    setProcessing(true);

    try {
      // Create order ID
      const orderId = `order_${uuidv4()}`;

      // Create checkout session
      const checkoutResult = await paymentService.createCheckoutSession(
        selectedPaymentMethod,
        {
          amount: product.price,
          currency: product.currency,
          orderId: orderId,
          customerId: currentUser.uid,
          customerEmail: customerInfo.email,
          returnUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/order-confirmation?orderId=${orderId}`,
          cancelUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/product/${productId}`,
          metadata: {
            productId: product.productId,
            sellerId: product.sellerId,
          },
        }
      );

      // Redirect to payment gateway
      if (checkoutResult.url) {
        window.location.href = checkoutResult.url;
      } else {
        console.error("No redirect URL received from payment gateway");
      }
    } catch (error) {
      console.error("Error processing payment:", error);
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

  if (!product) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Product Not Found</h1>
          <p className="mt-2 text-gray-600">
            The requested product does not exist.
          </p>
          <Button onClick={() => router.push("/")} className="mt-4">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  // Prevent sellers from buying their own products
  if (isSeller && product.sellerId === currentUser?.uid) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">
            Cannot Purchase Your Own Product
          </h1>
          <p className="mt-2 text-gray-600">
            You cannot buy products you've created.
          </p>
          <Button onClick={() => router.push("/dashboard")} className="mt-4">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold">Checkout</h1>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Order Summary */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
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
                  <p className="text-sm text-gray-600">{product.description}</p>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <div className="flex justify-between">
                  <span>Price</span>
                  <span>
                    {product.currency} {product.price.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>{product.currency} 0.00</span>
                </div>
                <div className="flex justify-between border-t pt-2 font-semibold">
                  <span>Total</span>
                  <span>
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
                      setCustomerInfo({ ...customerInfo, name: e.target.value })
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
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    type="text"
                    value={customerInfo.address}
                    onChange={(e) =>
                      setCustomerInfo({
                        ...customerInfo,
                        address: e.target.value,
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
                  onClick={handlePayment}
                  disabled={processing}
                  className="w-full"
                >
                  {processing
                    ? "Processing..."
                    : `Pay ${product.currency} ${product.price.toFixed(2)}`}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
