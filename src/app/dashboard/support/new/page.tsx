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
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { createSupportTicket } from "@/lib/firestore";

export default function SupportTicket() {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    subject: "",
    category: "",
    message: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setLoading(true);

    try {
      // Create support ticket
      await createSupportTicket(`ticket_${Date.now()}`, {
        userId: currentUser.uid,
        subject: formData.subject,
        thread: [
          {
            id: `msg_${Date.now()}`,
            senderId: currentUser.uid,
            message: formData.message,
            timestamp: new Date(),
          },
        ],
      });

      // Reset form
      setFormData({
        subject: "",
        category: "",
        message: "",
      });

      alert(
        "Support ticket submitted successfully. We will get back to you soon."
      );
    } catch (error) {
      console.error("Error submitting support ticket:", error);
      alert("Error submitting support ticket. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold">Contact Support</h1>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Submit a Ticket</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="Briefly describe your issue"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select
                      name="category"
                      value={formData.category}
                      onValueChange={(value) =>
                        handleSelectChange("category", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="account">Account Issues</SelectItem>
                        <SelectItem value="billing">
                          Billing & Payments
                        </SelectItem>
                        <SelectItem value="product">
                          Product Questions
                        </SelectItem>
                        <SelectItem value="technical">
                          Technical Support
                        </SelectItem>
                        <SelectItem value="refund">
                          Refunds & Returns
                        </SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="message">Description</Label>
                    <Textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Please provide as much detail as possible about your issue"
                      rows={6}
                      required
                    />
                  </div>

                  <Button type="submit" disabled={loading}>
                    {loading ? "Submitting..." : "Submit Ticket"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold">Email Support</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      support@zfiles.africa
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold">Phone Support</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      +260 123 456 789
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Mon-Fri, 9AM-5PM CAT
                    </p>
                  </div>

                  <div>
                    <h3 className="font-semibold">Response Time</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      Within 24 hours
                    </p>
                  </div>

                  <div className="rounded-lg bg-muted p-4">
                    <h3 className="font-semibold">Need Immediate Help?</h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      For urgent issues, please call our support hotline or use
                      the live chat feature.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="mt-6">
              <CardHeader>
                <CardTitle>FAQ</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium">How do I reset my password?</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      Use the "Forgot Password" link on the login page.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-medium">
                      How long does it take to process refunds?
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">
                      Refunds are processed within 5-10 business days.
                    </p>
                  </div>

                  <div>
                    <h3 className="font-medium">How do I become a seller?</h3>
                    <p className="mt-1 text-sm text-gray-600">
                      Go to your dashboard and click "Become a Seller".
                    </p>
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
