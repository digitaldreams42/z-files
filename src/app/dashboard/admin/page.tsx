"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { analyticsApi, sellerApi } from "@/lib/api";
import { Seller } from "@/types/firestore";

export default function AdminDashboardPage() {
  const [platformStats, setPlatformStats] = useState({
    totalSellers: 0,
    totalProducts: 0,
    totalSales: 0,
    totalRevenue: 0,
    pendingPayouts: 0,
  });

  const [sellerApplications, setSellerApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch platform statistics
        // In a real implementation, this would come from an API
        setPlatformStats({
          totalSellers: 124,
          totalProducts: 342,
          totalSales: 1240,
          totalRevenue: 24560.75,
          pendingPayouts: 3240.5,
        });

        // Fetch seller applications
        // In a real implementation, this would come from an API
        setSellerApplications([
          {
            id: 1,
            name: "John Doe",
            email: "john@example.com",
            status: "pending",
            date: "2023-06-15",
          },
          {
            id: 2,
            name: "Jane Smith",
            email: "jane@example.com",
            status: "approved",
            date: "2023-06-14",
          },
          {
            id: 3,
            name: "Robert Johnson",
            email: "robert@example.com",
            status: "pending",
            date: "2023-06-13",
          },
        ]);
      } catch (error) {
        console.error("Error fetching admin dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleApproveSeller = async (sellerId: string) => {
    try {
      // In a real implementation, this would approve the seller
      console.log("Approving seller:", sellerId);
      alert(
        "Seller approved! In a real implementation, this would update the seller's status."
      );
    } catch (error) {
      console.error("Error approving seller:", error);
    }
  };

  const handleRejectSeller = async (sellerId: string) => {
    try {
      // In a real implementation, this would reject the seller
      console.log("Rejecting seller:", sellerId);
      alert(
        "Seller rejected! In a real implementation, this would update the seller's status."
      );
    } catch (error) {
      console.error("Error rejecting seller:", error);
    }
  };

  const handleSaveSettings = async () => {
    try {
      // In a real implementation, this would save platform settings
      console.log("Saving platform settings");
      alert(
        "Settings saved! In a real implementation, this would update platform configuration."
      );
    } catch (error) {
      console.error("Error saving settings:", error);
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
          Admin Dashboard
        </h1>

        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-5">
          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Total Sellers
              </h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {platformStats.totalSellers}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Total Products
              </h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {platformStats.totalProducts}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Total Sales
              </h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {platformStats.totalSales}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg bg-white shadow dark:bg-gray-800">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Total Revenue
              </h3>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {platformStats.totalRevenue.toLocaleString(undefined, {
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
                {platformStats.pendingPayouts.toLocaleString(undefined, {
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
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Recent Seller Applications
              </h3>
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
                      Email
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
                  {sellerApplications.map((application) => (
                    <tr key={application.id}>
                      <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                        {application.name}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        {application.email}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            application.status === "pending"
                              ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                              : application.status === "approved"
                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                          }`}
                        >
                          {application.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                        {application.status === "pending" && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="mr-2"
                              onClick={() =>
                                handleApproveSeller(application.id.toString())
                              }
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                handleRejectSeller(application.id.toString())
                              }
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        {application.status === "approved" && (
                          <Button size="sm" variant="outline" disabled>
                            Approved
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
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Platform Settings
              </h3>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Platform Fee (%)
                  </label>
                  <input
                    type="number"
                    defaultValue="10"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Default Refund Window (days)
                  </label>
                  <input
                    type="number"
                    defaultValue="14"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    VAT Rate (%)
                  </label>
                  <input
                    type="number"
                    defaultValue="16"
                    className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <Button onClick={handleSaveSettings}>Save Settings</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
