"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { createAffiliate } from "@/lib/firestore";

export default function AffiliateRegistration() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    website: "",
    experience: "",
    audience: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setLoading(true);

    try {
      // Create affiliate record
      await createAffiliate(`aff_${currentUser.uid}`, {
        userId: currentUser.uid,
        sellerId: "", // This would be set when they join a specific affiliate program
        status: "pending",
        termsAcceptedAt: new Date(),
        defaultRate: 0.1, // 10% default commission rate
        payouts: {
          due: 0,
          paid: 0,
        },
      });

      // Redirect to affiliate dashboard
      router.push("/dashboard/affiliate");
    } catch (error) {
      console.error("Error registering as affiliate:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="container mx-auto py-8">
        <div className="mx-auto max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>Become an Affiliate</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="website">Your Website/Blog</Label>
                  <Input
                    id="website"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    placeholder="https://yourwebsite.com"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="experience">
                    Affiliate Marketing Experience
                  </Label>
                  <Textarea
                    id="experience"
                    name="experience"
                    value={formData.experience}
                    onChange={handleChange}
                    placeholder="Tell us about your experience with affiliate marketing"
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="audience">Your Target Audience</Label>
                  <Textarea
                    id="audience"
                    name="audience"
                    value={formData.audience}
                    onChange={handleChange}
                    placeholder="Describe your audience and how you plan to promote products"
                    rows={4}
                  />
                </div>

                <div className="rounded-lg bg-muted p-4">
                  <h3 className="font-semibold">Affiliate Terms</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    By registering as an affiliate, you agree to promote
                    products ethically and in accordance with our terms.
                    Commission rates vary by product, with a typical range of
                    5-20%.
                  </p>
                </div>

                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "Processing..." : "Apply to Become an Affiliate"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
