"use client";

import { useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { createSubscriptionPlan } from "@/lib/subscriptions";
import { Product } from "@/lib/types";

export default function SubscriptionManagement() {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    productId: "",
    name: "",
    interval: "month",
    intervalCount: 1,
    trialDays: 0,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "intervalCount" || name === "trialDays"
          ? parseInt(value) || 0
          : value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setLoading(true);

    try {
      // Create subscription plan
      const subscriptionPlan = await createSubscriptionPlan(
        formData.productId,
        {
          name: formData.name,
          interval: formData.interval as "day" | "week" | "month" | "year",
          intervalCount: formData.intervalCount,
          trialDays: formData.trialDays,
        }
      );

      console.log("Subscription plan created:", subscriptionPlan);

      // Reset form
      setFormData({
        productId: "",
        name: "",
        interval: "month",
        intervalCount: 1,
        trialDays: 0,
      });
    } catch (error) {
      console.error("Error creating subscription plan:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute requiredRole="seller">
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold">Subscription Management</h1>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Create Subscription Plan</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="productId">Product</Label>
                    <Select
                      name="productId"
                      value={formData.productId}
                      onValueChange={(value) =>
                        handleSelectChange("productId", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a product" />
                      </SelectTrigger>
                      <SelectContent>
                        {/* In a real implementation, you would fetch the seller's products */}
                        <SelectItem value="product1">Product 1</SelectItem>
                        <SelectItem value="product2">Product 2</SelectItem>
                        <SelectItem value="product3">Product 3</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="name">Plan Name</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g., Basic, Pro, Enterprise"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="interval">Billing Interval</Label>
                      <Select
                        name="interval"
                        value={formData.interval}
                        onValueChange={(value) =>
                          handleSelectChange("interval", value)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="day">Daily</SelectItem>
                          <SelectItem value="week">Weekly</SelectItem>
                          <SelectItem value="month">Monthly</SelectItem>
                          <SelectItem value="year">Yearly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="intervalCount">Interval Count</Label>
                      <Input
                        id="intervalCount"
                        name="intervalCount"
                        type="number"
                        min="1"
                        value={formData.intervalCount}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="trialDays">Trial Days (optional)</Label>
                    <Input
                      id="trialDays"
                      name="trialDays"
                      type="number"
                      min="0"
                      value={formData.trialDays}
                      onChange={handleChange}
                    />
                  </div>

                  <Button type="submit" disabled={loading}>
                    {loading ? "Creating..." : "Create Subscription Plan"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Active Subscription Plans</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* In a real implementation, you would fetch and display actual subscription plans */}
                  <div className="rounded-lg border p-4">
                    <div className="flex justify-between">
                      <h3 className="font-semibold">Basic Plan</h3>
                      <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                        Active
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">
                      ZMW 29.99/month
                    </p>
                    <div className="mt-4 flex space-x-2">
                      <Button variant="outline" size="sm">
                        Edit
                      </Button>
                      <Button variant="outline" size="sm">
                        Deactivate
                      </Button>
                    </div>
                  </div>

                  <div className="rounded-lg border p-4">
                    <div className="flex justify-between">
                      <h3 className="font-semibold">Pro Plan</h3>
                      <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                        Active
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">
                      ZMW 59.99/month
                    </p>
                    <div className="mt-4 flex space-x-2">
                      <Button variant="outline" size="sm">
                        Edit
                      </Button>
                      <Button variant="outline" size="sm">
                        Deactivate
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
