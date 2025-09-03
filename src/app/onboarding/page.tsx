"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";

import { db, storage } from "@/lib/firebase";
import { Logger } from "@/lib/observability";
import { Seller, User } from "@/lib/types";

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [userData, setUserData] = useState({
    displayName: "",
    email: "",
    phone: "",
    country: "Zambia",
    tpin: "",
  });
  const [sellerData, setSellerData] = useState({
    displayName: "",
    slug: "",
    subdomain: "",
    about: "",
  });
  const [kycData, setKycData] = useState({
    idDocument: null as File | null,
    addressDocument: null as File | null,
    tpin: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleSellerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep(3);
  };

  const handleIdDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setKycData({ ...kycData, idDocument: e.target.files[0] });
    }
  };

  const handleAddressDocumentChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files && e.target.files[0]) {
      setKycData({ ...kycData, addressDocument: e.target.files[0] });
    }
  };

  const handleKycSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Get current user ID (in a real app, you would get this from auth context)
      const userId = "current-user-id"; // This should be replaced with actual user ID

      // Upload documents to Firebase Storage
      const idDocUrl = kycData.idDocument
        ? await uploadDocument(kycData.idDocument, `kyc/${userId}/id-document`)
        : "";

      const addressDocUrl = kycData.addressDocument
        ? await uploadDocument(
            kycData.addressDocument,
            `kyc/${userId}/address-document`
          )
        : "";

      // Save user data to Firestore
      await saveUserData(userId, idDocUrl, addressDocUrl);

      // Save seller data to Firestore
      await saveSellerData(userId);

      // Update user's roles to include 'seller'
      await updateUserRoles(userId);

      // Log successful onboarding
      Logger.logInfo("User completed onboarding", { userId, step: 3 });

      // Redirect to dashboard after successful onboarding
      router.push("/dashboard");
    } catch (err) {
      setError("Failed to complete onboarding. Please try again.");
      Logger.logError(err, { step: 3, action: "complete_onboarding" });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const uploadDocument = async (file: File, path: string): Promise<string> => {
    try {
      const storageRef = ref(storage, path);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error) {
      Logger.logError(error, { action: "upload_document", path });
      throw error;
    }
  };

  const saveUserData = async (
    userId: string,
    idDocUrl: string,
    addressDocUrl: string
  ) => {
    try {
      // Update user document
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, {
        profile: {
          name: userData.displayName,
          email: userData.email,
          phone: userData.phone,
          country: userData.country,
          tpin: userData.tpin,
        },
        kycStatus: "pending",
        updatedAt: new Date(),
      });

      // Save KYC submission
      const kycId = doc(collection(db, "kyc_submissions")).id;
      const kycRef = doc(db, "kyc_submissions", kycId);
      await setDoc(kycRef, {
        kycId: kycId,
        userId: userId,
        documents: [idDocUrl, addressDocUrl].filter((url) => url !== ""),
        tpin: kycData.tpin,
        status: "pending",
        submittedAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (error) {
      Logger.logError(error, { action: "save_user_data", userId });
      throw error;
    }
  };

  const saveSellerData = async (userId: string) => {
    try {
      // Create seller document
      const sellerId = doc(collection(db, "sellers")).id;
      const sellerRef = doc(db, "sellers", sellerId);
      await setDoc(sellerRef, {
        sellerId: sellerId,
        userId: userId,
        profile: {
          displayName: sellerData.displayName,
          slug: sellerData.slug,
          subdomain: sellerData.subdomain,
          about: sellerData.about,
        },
        kyc: {
          status: "pending",
          docs: [],
          tpin: kycData.tpin,
        },
        payout: {
          methods: [],
          defaultMethod: "",
          schedule: "monthly",
        },
        preferences: {
          currencyDefault: "ZMW",
          taxPolicy: {
            applyVAT: true,
            vatRate: 16,
          },
          refundWindowDays: 14,
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    } catch (error) {
      Logger.logError(error, { action: "save_seller_data", userId });
      throw error;
    }
  };

  const updateUserRoles = async (userId: string) => {
    try {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, {
        roles: ["seller"],
        updatedAt: new Date(),
      });
    } catch (error) {
      Logger.logError(error, { action: "update_user_roles", userId });
      throw error;
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-gray-50 py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Complete your profile
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Let's get your account set up
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white px-4 py-8 shadow sm:rounded-lg sm:px-10">
          {error && <div className="mb-4 text-red-500">{error}</div>}

          {step === 1 && (
            <form className="space-y-6" onSubmit={handleUserSubmit}>
              <div>
                <label
                  htmlFor="displayName"
                  className="block text-sm font-medium text-gray-700"
                >
                  Full Name
                </label>
                <div className="mt-1">
                  <input
                    id="displayName"
                    name="displayName"
                    type="text"
                    required
                    className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={userData.displayName}
                    onChange={(e) =>
                      setUserData({ ...userData, displayName: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700"
                >
                  Email address
                </label>
                <div className="mt-1">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={userData.email}
                    onChange={(e) =>
                      setUserData({ ...userData, email: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700"
                >
                  Phone Number
                </label>
                <div className="mt-1">
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={userData.phone}
                    onChange={(e) =>
                      setUserData({ ...userData, phone: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="tpin"
                  className="block text-sm font-medium text-gray-700"
                >
                  TPIN (Taxpayer Identification Number)
                </label>
                <div className="mt-1">
                  <input
                    id="tpin"
                    name="tpin"
                    type="text"
                    required
                    className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={userData.tpin}
                    onChange={(e) =>
                      setUserData({ ...userData, tpin: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  className="flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  Continue
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form className="space-y-6" onSubmit={handleSellerSubmit}>
              <div>
                <label
                  htmlFor="sellerDisplayName"
                  className="block text-sm font-medium text-gray-700"
                >
                  Store Name
                </label>
                <div className="mt-1">
                  <input
                    id="sellerDisplayName"
                    name="sellerDisplayName"
                    type="text"
                    required
                    className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={sellerData.displayName}
                    onChange={(e) =>
                      setSellerData({
                        ...sellerData,
                        displayName: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="slug"
                  className="block text-sm font-medium text-gray-700"
                >
                  Store Slug
                </label>
                <div className="mt-1">
                  <input
                    id="slug"
                    name="slug"
                    type="text"
                    required
                    className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={sellerData.slug}
                    onChange={(e) =>
                      setSellerData({ ...sellerData, slug: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="subdomain"
                  className="block text-sm font-medium text-gray-700"
                >
                  Subdomain
                </label>
                <div className="mt-1 flex rounded-md shadow-sm">
                  <input
                    id="subdomain"
                    name="subdomain"
                    type="text"
                    required
                    className="block w-full min-w-0 flex-1 rounded-none rounded-l-md border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    value={sellerData.subdomain}
                    onChange={(e) =>
                      setSellerData({
                        ...sellerData,
                        subdomain: e.target.value,
                      })
                    }
                  />
                  <span className="inline-flex items-center rounded-r-md border border-l-0 border-gray-300 bg-gray-50 px-3 text-gray-500 sm:text-sm">
                    .zfiles.africa
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="about"
                  className="block text-sm font-medium text-gray-700"
                >
                  About Your Store
                </label>
                <div className="mt-1">
                  <textarea
                    id="about"
                    name="about"
                    rows={3}
                    className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={sellerData.about}
                    onChange={(e) =>
                      setSellerData({ ...sellerData, about: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex flex-1 justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex flex-1 justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  Continue
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form className="space-y-6" onSubmit={handleKycSubmit}>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  ID Document
                </label>
                <div className="mt-1 flex justify-center rounded-md border-2 border-dashed border-gray-300 px-6 pb-6 pt-5">
                  <div className="space-y-1 text-center">
                    <div className="flex text-sm text-gray-600">
                      <label className="relative cursor-pointer rounded-md bg-white font-medium text-indigo-600 hover:text-indigo-500">
                        <span>Upload a file</span>
                        <input
                          id="idDocument"
                          name="idDocument"
                          type="file"
                          className="sr-only"
                          onChange={handleIdDocumentChange}
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">
                      PNG, JPG, PDF up to 10MB
                    </p>
                    {kycData.idDocument && (
                      <p className="mt-1 text-xs text-gray-500">
                        Selected: {kycData.idDocument.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Address Document
                </label>
                <div className="mt-1 flex justify-center rounded-md border-2 border-dashed border-gray-300 px-6 pb-6 pt-5">
                  <div className="space-y-1 text-center">
                    <div className="flex text-sm text-gray-600">
                      <label className="relative cursor-pointer rounded-md bg-white font-medium text-indigo-600 hover:text-indigo-500">
                        <span>Upload a file</span>
                        <input
                          id="addressDocument"
                          name="addressDocument"
                          type="file"
                          className="sr-only"
                          onChange={handleAddressDocumentChange}
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">
                      PNG, JPG, PDF up to 10MB
                    </p>
                    {kycData.addressDocument && (
                      <p className="mt-1 text-xs text-gray-500">
                        Selected: {kycData.addressDocument.name}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="kycTpin"
                  className="block text-sm font-medium text-gray-700"
                >
                  TPIN (Taxpayer Identification Number)
                </label>
                <div className="mt-1">
                  <input
                    id="kycTpin"
                    name="kycTpin"
                    type="text"
                    required
                    className="block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 placeholder-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={kycData.tpin}
                    onChange={(e) =>
                      setKycData({ ...kycData, tpin: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex flex-1 justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex flex-1 justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                >
                  {loading ? "Processing..." : "Complete Onboarding"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
