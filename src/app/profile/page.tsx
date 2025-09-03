"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/contexts/AuthContext";

export default function UserProfile() {
  const [activeTab, setActiveTab] = useState("profile");
  const { currentUser } = useAuth();
  const router = useRouter();

  // Mock data for user's purchases
  const purchases = [
    {
      id: 1,
      productName: "E-book on Zambian Business",
      date: "2023-05-15",
      amount: 49.99,
      status: "Completed",
    },
    {
      id: 2,
      productName: "Online Course: Zambian Cuisine",
      date: "2023-06-22",
      amount: 99.99,
      status: "Completed",
    },
    {
      id: 3,
      productName: "Digital Art Collection",
      date: "2023-07-10",
      amount: 29.99,
      status: "Refunded",
    },
  ];

  // Mock data for user's downloads
  const downloads = [
    {
      id: 1,
      productName: "E-book on Zambian Business",
      expires: "2023-08-15",
      downloads: 3,
    },
    {
      id: 2,
      productName: "Online Course: Zambian Cuisine",
      expires: "2023-09-22",
      downloads: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">My Account</h1>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-5">
          <div className="lg:col-span-3">
            <nav className="space-y-1">
              <button
                onClick={() => setActiveTab("profile")}
                className={`${
                  activeTab === "profile"
                    ? "bg-gray-50 text-indigo-700 hover:bg-gray-50 hover:text-indigo-700"
                    : "text-gray-900 hover:bg-gray-50 hover:text-gray-900"
                } group flex items-center rounded-md px-3 py-2 text-sm font-medium`}
              >
                <svg
                  className={`${
                    activeTab === "profile"
                      ? "text-indigo-500"
                      : "text-gray-400 group-hover:text-gray-500"
                  } -ml-1 mr-3 h-6 w-6 flex-shrink-0`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                <span>Profile</span>
              </button>

              <button
                onClick={() => setActiveTab("purchases")}
                className={`${
                  activeTab === "purchases"
                    ? "bg-gray-50 text-indigo-700 hover:bg-gray-50 hover:text-indigo-700"
                    : "text-gray-900 hover:bg-gray-50 hover:text-gray-900"
                } group flex items-center rounded-md px-3 py-2 text-sm font-medium`}
              >
                <svg
                  className={`${
                    activeTab === "purchases"
                      ? "text-indigo-500"
                      : "text-gray-400 group-hover:text-gray-500"
                  } -ml-1 mr-3 h-6 w-6 flex-shrink-0`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
                <span>Purchases</span>
              </button>

              <button
                onClick={() => setActiveTab("downloads")}
                className={`${
                  activeTab === "downloads"
                    ? "bg-gray-50 text-indigo-700 hover:bg-gray-50 hover:text-indigo-700"
                    : "text-gray-900 hover:bg-gray-50 hover:text-gray-900"
                } group flex items-center rounded-md px-3 py-2 text-sm font-medium`}
              >
                <svg
                  className={`${
                    activeTab === "downloads"
                      ? "text-indigo-500"
                      : "text-gray-400 group-hover:text-gray-500"
                  } -ml-1 mr-3 h-6 w-6 flex-shrink-0`}
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                <span>Downloads</span>
              </button>
            </nav>
          </div>

          <div className="mt-8 lg:col-span-9 lg:mt-0">
            {activeTab === "profile" && (
              <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">
                    Profile Information
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-gray-500">
                    Personal details and application.
                  </p>
                </div>
                <div className="border-t border-gray-200">
                  <dl>
                    <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">
                        Full name
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                        {currentUser?.displayName || "N/A"}
                      </dd>
                    </div>
                    <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">
                        Email address
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                        {currentUser?.email || "N/A"}
                      </dd>
                    </div>
                    <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">
                        Phone number
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                        +260 97 123 4567
                      </dd>
                    </div>
                    <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                      <dt className="text-sm font-medium text-gray-500">
                        TPIN
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900 sm:col-span-2 sm:mt-0">
                        1234567890
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {activeTab === "purchases" && (
              <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">
                    Purchase History
                  </h3>
                </div>
                <div className="border-t border-gray-200">
                  <ul className="divide-y divide-gray-200">
                    {purchases.map((purchase) => (
                      <li key={purchase.id}>
                        <div className="px-4 py-4 sm:px-6">
                          <div className="flex items-center justify-between">
                            <p className="truncate text-sm font-medium text-indigo-600">
                              {purchase.productName}
                            </p>
                            <div className="ml-2 flex flex-shrink-0">
                              <p className="inline-flex rounded-full bg-green-100 px-2 text-xs font-semibold leading-5 text-green-800">
                                {purchase.status}
                              </p>
                            </div>
                          </div>
                          <div className="mt-2 sm:flex sm:justify-between">
                            <div className="sm:flex">
                              <p className="flex items-center text-sm text-gray-500">
                                ZMW {purchase.amount.toFixed(2)}
                              </p>
                            </div>
                            <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                              <svg
                                className="mr-1.5 h-5 w-5 flex-shrink-0 text-gray-400"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              <p>{purchase.date}</p>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeTab === "downloads" && (
              <div className="bg-white shadow sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                  <h3 className="text-lg font-medium leading-6 text-gray-900">
                    Available Downloads
                  </h3>
                </div>
                <div className="border-t border-gray-200">
                  <ul className="divide-y divide-gray-200">
                    {downloads.map((download) => (
                      <li key={download.id}>
                        <div className="px-4 py-4 sm:px-6">
                          <div className="flex items-center justify-between">
                            <p className="truncate text-sm font-medium text-indigo-600">
                              {download.productName}
                            </p>
                            <button className="inline-flex items-center rounded-md border border-transparent bg-indigo-600 px-3 py-1 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                              Download
                            </button>
                          </div>
                          <div className="mt-2 sm:flex sm:justify-between">
                            <div className="sm:flex">
                              <p className="flex items-center text-sm text-gray-500">
                                Downloads remaining: {download.downloads}
                              </p>
                            </div>
                            <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                              <svg
                                className="mr-1.5 h-5 w-5 flex-shrink-0 text-gray-400"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              <p>Expires: {download.expires}</p>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
