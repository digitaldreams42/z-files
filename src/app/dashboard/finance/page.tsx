"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { paymentApi, payoutApi } from "@/lib/api";
import { Payment, Payout } from "@/types/firestore";

export default function FinanceDashboardPage() {
  const [financialStats, setFinancialStats] = useState({
    totalRevenue: 0,
    totalPayouts: 0,
    pendingPayouts: 0,
    platformFees: 0,
    taxCollected: 0,
  });

  const [recentPayouts, setRecentPayouts] = useState<Payout[]>([]);
  const [recentRefunds, setRecentRefunds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch financial statistics
        // In a real implementation, this would come from an API
        setFinancialStats({
          totalRevenue: 24560.75,
          totalPayouts: 18420.5,
          pendingPayouts: 3240.5,
          platformFees: 2456.08,
          taxCollected: 3929.72,
        });

        // Fetch recent payouts
        // In a real implementation, you would pass the actual finance ID
        const payoutsResponse = await payoutApi.getSellerPayouts("finance_123");
        if (payoutsResponse.success && payoutsResponse.data) {
          setRecentPayouts(payoutsResponse.data.slice(0, 5)); // Show only recent 5
        }

        // Fetch recent refunds
        // In a real implementation, this would come from an API
        setRecentRefunds([
          {
            id: 1,
            customer: "Alice Brown",
            amount: 49.99,
            reason: "Product not as described",
            date: "2023-06-15",
            status: "Processed",
          },
          {
            id: 2,
            customer: "Bob Wilson",
            amount: 89.99,
            reason: "Duplicate purchase",
            date: "2023-06-14",
            status: "Processing",
          },
        ]);
      } catch (error) {
        console.error("Error fetching finance dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleProcessPayout = async (payoutId: string) => {
    try {
      // In a real implementation, this would process the payout
      console.log("Processing payout:", payoutId);
      alert(
        "Payout processed! In a real implementation, this would initiate the payment transfer."
      );
    } catch (error) {
      console.error("Error processing payout:", error);
    }
  };

  const handleProcessRefund = async (refundId: string) => {
    try {
      // In a real implementation, this would process the refund
      console.log("Processing refund:", refundId);
      alert(
        "Refund processed! In a real implementation, this would initiate the refund transfer."
      );
    } catch (error) {
      console.error("Error processing refund:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold text-gray-900 dark:text-white">
          Finance Dashboard
        </h1>

        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Total Revenue
              </h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {financialStats.totalRevenue.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                ZMW
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Total Payouts
              </h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {financialStats.totalPayouts.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                ZMW
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Pending Payouts
              </h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {financialStats.pendingPayouts.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                ZMW
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Platform Fees
              </h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {financialStats.platformFees.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                ZMW
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Tax Collected
              </h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {financialStats.taxCollected.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{" "}
                ZMW
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:px-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Recent Payouts
                </h3>
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Seller
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Amount
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Method
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                  {recentPayouts.map((payout) => (
                    <tr key={payout.payoutId}>
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                        {payout.sellerId
                          ? `Seller ${payout.sellerId.substring(0, 8)}`
                          : "N/A"}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        {payout.amount} ZMW
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        {payout.method}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            payout.status === "completed"
                              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                              : payout.status === "processing"
                                ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                                : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
                          }`}
                        >
                          {payout.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        {payout.status === "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleProcessPayout(payout.payoutId)}
                          >
                            Process
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:px-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Recent Refunds
                </h3>
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Customer
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Amount
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Reason
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                  {recentRefunds.map((refund) => (
                    <tr key={refund.id}>
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                        {refund.customer}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        {refund.amount} ZMW
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        {refund.reason}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            refund.status === "Processed"
                              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                              : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                          }`}
                        >
                          {refund.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        {refund.status === "Processing" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              handleProcessRefund(refund.id.toString())
                            }
                          >
                            Process
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
