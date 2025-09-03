"use client";

import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/contexts/AuthContext";
import { getSellersForVerification, updateSeller } from "@/lib/admin";
import { Seller } from "@/lib/types";

export default function SellerVerification() {
  const { currentUser } = useAuth();
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      fetchSellersForVerification();
    }
  }, [currentUser]);

  const fetchSellersForVerification = async () => {
    try {
      // In a real implementation, you would fetch sellers with pending verification from Firestore
      // For now, we'll use mock data
      const mockSellers: Seller[] = [
        {
          sellerId: "seller1",
          userId: "user1",
          profile: {
            displayName: "Tech Gadgets Store",
            slug: "tech-gadgets",
            subdomain: "techgadgets",
            colors: {
              primary: "#3b82f6",
              secondary: "#64748b",
            },
            socials: {},
            about: "We sell the latest tech gadgets",
          },
          kyc: {
            status: "pending",
            docs: ["id_front.jpg", "id_back.jpg"],
            tpin: "123456789",
          },
          payout: {
            methods: ["mobileMoney"],
            defaultMethod: "mobileMoney",
            schedule: "weekly",
          },
          preferences: {
            currencyDefault: "ZMW",
            taxPolicy: {
              vatRate: 16,
              applyVAT: true,
            },
            refundWindowDays: 14,
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          sellerId: "seller2",
          userId: "user2",
          profile: {
            displayName: "Fashion Boutique",
            slug: "fashion-boutique",
            subdomain: "fashion",
            colors: {
              primary: "#ec4899",
              secondary: "#64748b",
            },
            socials: {},
            about: "Trendy fashion for everyone",
          },
          kyc: {
            status: "pending",
            docs: ["id_front.jpg", "business_license.jpg"],
            tpin: "987654321",
          },
          payout: {
            methods: ["bankTransfer"],
            defaultMethod: "bankTransfer",
            schedule: "monthly",
          },
          preferences: {
            currencyDefault: "ZMW",
            taxPolicy: {
              vatRate: 16,
              applyVAT: true,
            },
            refundWindowDays: 14,
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      setSellers(mockSellers);
    } catch (error) {
      console.error("Error fetching sellers for verification:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerification = async (
    sellerId: string,
    status: "approved" | "rejected"
  ) => {
    try {
      // In a real implementation, you would update the seller's KYC status in Firestore
      // For now, we'll just update the local state
      setSellers((prev) =>
        prev.map((seller) =>
          seller.sellerId === sellerId
            ? { ...seller, kyc: { ...seller.kyc, status } }
            : seller
        )
      );

      console.log(`Seller ${sellerId} ${status}`);
    } catch (error) {
      console.error("Error updating seller verification:", error);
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
    <ProtectedRoute requiredRole="super-admin">
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold">Seller Verification</h1>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Pending Verification</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Seller</TableHead>
                  <TableHead>TPIN</TableHead>
                  <TableHead>Documents</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sellers
                  .filter((seller) => seller.kyc.status === "pending")
                  .map((seller) => (
                    <TableRow key={seller.sellerId}>
                      <TableCell>
                        <div className="font-medium">
                          {seller.profile.displayName}
                        </div>
                        <div className="text-sm text-gray-600">
                          {seller.profile.subdomain}.zfiles.africa
                        </div>
                      </TableCell>
                      <TableCell>{seller.kyc.tpin}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {seller.kyc.docs.map((doc, index) => (
                            <div key={index} className="text-sm text-gray-600">
                              {doc}
                            </div>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleVerification(seller.sellerId, "approved")
                            }
                          >
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleVerification(seller.sellerId, "rejected")
                            }
                          >
                            Reject
                          </Button>
                          <Button variant="outline" size="sm">
                            View
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Verified Sellers</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Seller</TableHead>
                  <TableHead>TPIN</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sellers
                  .filter((seller) => seller.kyc.status === "approved")
                  .map((seller) => (
                    <TableRow key={seller.sellerId}>
                      <TableCell>
                        <div className="font-medium">
                          {seller.profile.displayName}
                        </div>
                        <div className="text-sm text-gray-600">
                          {seller.profile.subdomain}.zfiles.africa
                        </div>
                      </TableCell>
                      <TableCell>{seller.kyc.tpin}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                          Approved
                        </span>
                      </TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
