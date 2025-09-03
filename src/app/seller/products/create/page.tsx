"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { collection, doc, setDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { v4 as uuidv4 } from "uuid";

import { useAuth } from "@/contexts/AuthContext";
import { uploadFileToCloudinary } from "@/lib/cloudinary";
import { db, storage } from "@/lib/firebase";
import { Logger } from "@/lib/observability";

export default function CreateProduct() {
  const [productType, setProductType] = useState("digital");
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productMedia, setProductMedia] = useState<FileList | null>(null);
  const [productFile, setProductFile] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { currentUser } = useAuth();

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setProductMedia(e.target.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setProductFile(e.target.files);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (!currentUser) {
        throw new Error("User not authenticated");
      }

      // Get seller ID (in a real app, you would get this from the user's seller profile)
      const sellerId = "seller-id"; // This should be replaced with actual seller ID

      // Upload media files to Cloudinary
      const mediaUrls = await uploadMediaFiles(productMedia);

      // Upload product files to Firebase Storage
      const fileUrls = await uploadProductFiles(productFile, sellerId);

      // Generate product slug
      const slug = productName
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");

      // Save product data to Firestore
      const productId = doc(collection(db, "products")).id;
      const productRef = doc(db, "products", productId);

      await setDoc(productRef, {
        productId: productId,
        sellerId: sellerId,
        type: productType,
        title: productName,
        slug: slug,
        description: productDescription,
        media: mediaUrls,
        price: parseFloat(productPrice),
        currency: "ZMW",
        variants: [],
        files: fileUrls,
        courseCurriculum: productType === "course" ? [] : undefined,
        subscriptionPlan: productType === "subscription" ? {} : undefined,
        stock: productType === "physical" ? 0 : undefined,
        seo: {
          title: productName,
          description: productDescription.substring(0, 160),
          keywords: [],
        },
        status: "draft",
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Log successful product creation
      Logger.logInfo("Product created", { productId, sellerId, productType });

      // Redirect to product list page
      router.push("/seller/dashboard");
    } catch (err) {
      setError("Failed to create product. Please try again.");
      Logger.logError(err, { action: "create_product" });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const uploadMediaFiles = async (
    files: FileList | null
  ): Promise<string[]> => {
    if (!files || files.length === 0) {
      return [];
    }

    const urls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      try {
        const file = files[i];
        const url = await uploadFileToCloudinary(file, "products");
        urls.push(url);
      } catch (error) {
        Logger.logError(error, {
          action: "upload_media_file",
          fileName: files[i].name,
        });
        throw new Error(`Failed to upload media file: ${files[i].name}`);
      }
    }

    return urls;
  };

  const uploadProductFiles = async (
    files: FileList | null,
    sellerId: string
  ): Promise<string[]> => {
    if (!files || files.length === 0) {
      return [];
    }

    const urls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      try {
        const file = files[i];
        const fileId = uuidv4();
        const storagePath = `deliverables/${sellerId}/${fileId}/${file.name}`;
        const storageRef = ref(storage, storagePath);

        const snapshot = await uploadBytes(storageRef, file);
        const downloadURL = await getDownloadURL(snapshot.ref);

        urls.push(downloadURL);
      } catch (error) {
        Logger.logError(error, {
          action: "upload_product_file",
          fileName: files[i].name,
        });
        throw new Error(`Failed to upload product file: ${files[i].name}`);
      }
    }

    return urls;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Create New Product
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white shadow sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900">
              Product Information
            </h3>
            <div className="mt-5">
              {error && <div className="mb-4 text-red-500">{error}</div>}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label
                    htmlFor="productType"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Product Type
                  </label>
                  <select
                    id="productType"
                    name="productType"
                    className="mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={productType}
                    onChange={(e) => setProductType(e.target.value)}
                  >
                    <option value="digital">Digital Download</option>
                    <option value="course">Online Course</option>
                    <option value="subscription">Subscription</option>
                    <option value="service">Service</option>
                    <option value="physical">Physical Product</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="productName"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Product Name
                  </label>
                  <input
                    type="text"
                    name="productName"
                    id="productName"
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="productDescription"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Description
                  </label>
                  <textarea
                    id="productDescription"
                    name="productDescription"
                    rows={3}
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={productDescription}
                    onChange={(e) => setProductDescription(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="productPrice"
                    className="block text-sm font-medium text-gray-700"
                  >
                    Price (ZMW)
                  </label>
                  <input
                    type="number"
                    name="productPrice"
                    id="productPrice"
                    min="0"
                    step="0.01"
                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                    value={productPrice}
                    onChange={(e) => setProductPrice(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Product Media
                  </label>
                  <div className="mt-1 flex justify-center rounded-md border-2 border-dashed border-gray-300 px-6 pb-6 pt-5">
                    <div className="space-y-1 text-center">
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                      >
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label
                          htmlFor="productMedia"
                          className="relative cursor-pointer rounded-md bg-white font-medium text-indigo-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:text-indigo-500"
                        >
                          <span>Upload files</span>
                          <input
                            id="productMedia"
                            name="productMedia"
                            type="file"
                            className="sr-only"
                            onChange={handleMediaChange}
                            multiple
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        PNG, JPG, GIF up to 10MB
                      </p>
                      {productMedia && productMedia.length > 0 && (
                        <p className="mt-1 text-xs text-gray-500">
                          {productMedia.length} file(s) selected
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Product File
                  </label>
                  <div className="mt-1 flex justify-center rounded-md border-2 border-dashed border-gray-300 px-6 pb-6 pt-5">
                    <div className="space-y-1 text-center">
                      <svg
                        className="mx-auto h-12 w-12 text-gray-400"
                        stroke="currentColor"
                        fill="none"
                        viewBox="0 0 48 48"
                        aria-hidden="true"
                      >
                        <path
                          d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <div className="flex text-sm text-gray-600">
                        <label
                          htmlFor="productFile"
                          className="relative cursor-pointer rounded-md bg-white font-medium text-indigo-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-500 focus-within:ring-offset-2 hover:text-indigo-500"
                        >
                          <span>Upload files</span>
                          <input
                            id="productFile"
                            name="productFile"
                            type="file"
                            className="sr-only"
                            onChange={handleFileChange}
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        Any file type up to 100MB
                      </p>
                      {productFile && productFile.length > 0 && (
                        <p className="mt-1 text-xs text-gray-500">
                          {productFile.length} file(s) selected
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    onClick={() => router.push("/seller/dashboard")}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="ml-3 inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
                  >
                    {loading ? "Creating..." : "Create Product"}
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
