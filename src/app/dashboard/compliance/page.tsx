"use client";

import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { getSeller, updateSeller } from "@/lib/firestore";
import { validateTPIN } from "@/lib/tax-compliance";
import { Seller } from "@/lib/types";

export default function ComplianceSettings() {
  const { currentUser } = useAuth();
  const [seller, setSeller] = useState<Seller | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    tpin: "",
    vatRate: 16, // Default VAT rate for Zambia
    applyVAT: true,
    refundWindowDays: 14,
  });

  useEffect(() => {
    if (currentUser) {
      fetchSellerData();
    }
  }, [currentUser]);

  const fetchSellerData = async () => {
    if (!currentUser) return;

    try {
      const sellerData = await getSeller(currentUser.uid);
      setSeller(sellerData);

      if (sellerData) {
        setFormData({
          tpin: sellerData.kyc.tpin || "",
          vatRate: sellerData.preferences.taxPolicy?.vatRate || 16,
          applyVAT: sellerData.preferences.taxPolicy?.applyVAT || true,
          refundWindowDays: sellerData.preferences.refundWindowDays || 14,
        });
      }
    } catch (error) {
      console.error("Error fetching seller data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    const val =
      type === "checkbox" ? (e.target as HTMLInputElement).checked : value;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "vatRate" || name === "refundWindowDays"
          ? parseInt(value) || 0
          : val,
    }));
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setFormData((prev) => ({ ...prev, [name]: checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !seller) return;

    // Validate TPIN
    if (formData.tpin && !validateTPIN(formData.tpin)) {
      alert("Please enter a valid TPIN (9 digits)");
      return;
    }

    setSaving(true);

    try {
      // Update seller preferences
      await updateSeller(currentUser.uid, {
        ...seller,
        kyc: {
          ...seller.kyc,
          tpin: formData.tpin,
        },
        preferences: {
          ...seller.preferences,
          taxPolicy: {
            vatRate: formData.vatRate,
            applyVAT: formData.applyVAT,
          },
          refundWindowDays: formData.refundWindowDays,
        },
      });

      alert("Compliance settings updated successfully");
    } catch (error) {
      console.error("Error updating compliance settings:", error);
      alert("Error updating compliance settings");
    } finally {
      setSaving(false);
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
        <h1 className="text-3xl font-bold">Compliance Settings</h1>

        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Tax & Compliance Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="tpin">
                    TPIN (Tax Payer Identification Number)
                  </Label>
                  <Input
                    id="tpin"
                    name="tpin"
                    value={formData.tpin}
                    onChange={handleChange}
                    placeholder="Enter your 9-digit TPIN"
                    maxLength={9}
                  />
                  <p className="mt-1 text-sm text-gray-600">
                    Required for tax reporting and compliance
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="applyVAT">Apply VAT to sales</Label>
                    <p className="text-sm text-gray-600">
                      Enable VAT collection on all sales
                    </p>
                  </div>
                  <Switch
                    id="applyVAT"
                    name="applyVAT"
                    checked={formData.applyVAT}
                    onCheckedChange={(checked) =>
                      handleSwitchChange("applyVAT", checked)
                    }
                  />
                </div>

                {formData.applyVAT && (
                  <div>
                    <Label htmlFor="vatRate">VAT Rate (%)</Label>
                    <Input
                      id="vatRate"
                      name="vatRate"
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={formData.vatRate}
                      onChange={handleChange}
                    />
                  </div>
                )}

                <div>
                  <Label htmlFor="refundWindowDays">Refund Window (days)</Label>
                  <Input
                    id="refundWindowDays"
                    name="refundWindowDays"
                    type="number"
                    min="0"
                    max="365"
                    value={formData.refundWindowDays}
                    onChange={handleChange}
                  />
                  <p className="mt-1 text-sm text-gray-600">
                    Number of days customers have to request a refund
                  </p>
                </div>

                <div className="rounded-lg bg-muted p-4">
                  <h3 className="font-semibold">Compliance Notes</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                    <li>
                      TPIN is required for tax reporting and compliance with ZRA
                    </li>
                    <li>
                      VAT is currently{" "}
                      {formData.applyVAT ? "enabled" : "disabled"} at{" "}
                      {formData.vatRate}%
                    </li>
                    <li>
                      Refund window is set to {formData.refundWindowDays} days
                    </li>
                    <li>
                      All changes are automatically saved to your seller profile
                    </li>
                  </ul>
                </div>

                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Compliance Settings"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
