"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { getOrder, getSeller } from "@/lib/firestore";
import { generateInvoiceData } from "@/lib/tax-compliance";
import { Order, Seller } from "@/lib/types";

export default function TaxInvoice() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [seller, setSeller] = useState<Seller | null>(null);
  const [invoiceData, setInvoiceData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const orderId = searchParams.get("orderId");

  useEffect(() => {
    if (orderId && currentUser) {
      fetchInvoiceData();
    }
  }, [orderId, currentUser]);

  const fetchInvoiceData = async () => {
    if (!orderId || !currentUser) return;

    try {
      // Fetch order
      const orderData = await getOrder(orderId);
      setOrder(orderData);

      if (orderData) {
        // Fetch seller data
        const sellerData = await getSeller(orderData.sellerId);
        setSeller(sellerData);

        // Generate invoice data
        if (sellerData) {
          const invoice = generateInvoiceData(orderData, sellerData);
          setInvoiceData(invoice);
        }
      }
    } catch (error) {
      console.error("Error fetching invoice data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // In a real implementation, you would generate a PDF
    // For now, we'll just trigger a print action
    handlePrint();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!order || !seller || !invoiceData) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Invoice Not Found</h1>
          <p className="mt-2 text-gray-600">
            The requested invoice does not exist.
          </p>
          <Button onClick={() => router.push("/dashboard")} className="mt-4">
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute>
      <div className="container mx-auto py-8 print:p-0">
        <div className="flex items-center justify-between print:hidden">
          <h1 className="text-3xl font-bold">Tax Invoice</h1>
          <div className="space-x-2">
            <Button onClick={handlePrint}>Print</Button>
            <Button onClick={handleDownload} variant="outline">
              Download PDF
            </Button>
          </div>
        </div>

        <div className="mt-8 rounded-lg bg-white p-8 shadow-sm print:rounded-none print:bg-white print:p-0 print:shadow-none">
          {/* Invoice Header */}
          <div className="flex justify-between border-b pb-6 print:border-b">
            <div>
              <h2 className="text-2xl font-bold">
                {seller.profile.displayName}
              </h2>
              <p className="mt-1 text-gray-600">{seller.profile.about}</p>
              <p className="mt-1 text-gray-600">TPIN: {seller.kyc.tpin}</p>
            </div>
            <div className="text-right">
              <h1 className="text-3xl font-bold text-primary">INVOICE</h1>
              <p className="mt-2">Invoice #: {invoiceData.invoiceNumber}</p>
              <p>Issue Date: {invoiceData.issueDate.toLocaleDateString()}</p>
              <p>Due Date: {invoiceData.dueDate.toLocaleDateString()}</p>
            </div>
          </div>

          {/* Buyer Information */}
          <div className="mt-6 flex justify-between">
            <div>
              <h3 className="font-semibold">Bill To:</h3>
              <p className="mt-1">{invoiceData.buyer.name}</p>
              <p className="text-gray-600">{invoiceData.buyer.email}</p>
            </div>
          </div>

          {/* Invoice Items */}
          <div className="mt-8">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="py-2 text-left">Description</th>
                  <th className="py-2 text-right">Quantity</th>
                  <th className="py-2 text-right">Unit Price</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {invoiceData.items.map((item: any, index: number) => (
                  <tr key={index} className="border-b">
                    <td className="py-3">{item.description}</td>
                    <td className="py-3 text-right">{item.quantity}</td>
                    <td className="py-3 text-right">
                      {invoiceData.currency} {item.unitPrice.toFixed(2)}
                    </td>
                    <td className="py-3 text-right">
                      {invoiceData.currency} {item.amount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Invoice Summary */}
          <div className="mt-6 flex justify-end">
            <div className="w-1/3">
              <div className="flex justify-between py-2">
                <span>Subtotal:</span>
                <span>
                  {invoiceData.currency} {invoiceData.subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between py-2">
                <span>VAT ({seller.preferences.taxPolicy.vatRate}%):</span>
                <span>
                  {invoiceData.currency} {invoiceData.tax.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2 font-bold">
                <span>Total:</span>
                <span>
                  {invoiceData.currency} {invoiceData.total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 border-t pt-6 print:border-t">
            <p className="text-center text-sm text-gray-600">
              Thank you for your business! Please make payment within 30 days.
            </p>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
