"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/contexts/AuthContext";

export default function CreateAffiliateLink() {
  const [product, setProduct] = useState("");
  const [commissionRate, setCommissionRate] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { currentUser } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // In a real implementation, you would:
      // 1. Validate form data
      // 2. Create affiliate link in Firestore
      // 3. Redirect to affiliate dashboard

      // For now, we'll just simulate the process
      await new Promise((resolve) => setTimeout(resolve, 2000));
      router.push("/affiliate/dashboard");
    } catch (err) {
      setError("Failed to create affiliate link. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Create Affiliate Link
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white shadow sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900">
              Link Configuration
            </h3>
            <div className="mt-5">
              {error && <div className="mb-4 text-red-500">{error}</div>}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label
                    htmlFor="product"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Product
                  </label>
                  <select
                    id="product"
                    name="product"
                    className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    required
                  >
                    <option value="">Select a product</option>
                    <option value="1">E-book on Zambian Business</option>
                    <option value="2">Online Course: Zambian Cuisine</option>
                    <option value="3">Digital Art Collection</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="commissionRate"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Commission Rate (%)
                  </label>
                  <input
                    type="number"
                    name="commissionRate"
                    id="commissionRate"
                    min="0"
                    max="100"
                    step="0.1"
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="customSlug"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Custom Slug (Optional)
                  </label>
                  <input
                    type="text"
                    name="customSlug"
                    id="customSlug"
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={customSlug}
                    onChange={(e) => setCustomSlug(e.target.value)}
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    onClick={() => router.push("/affiliate/dashboard")}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="ml-3 inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                  >
                    {loading ? "Creating..." : "Create Affiliate Link"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
