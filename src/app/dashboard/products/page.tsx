"use client";

import { useEffect, useState } from "react";

import { ProductForm } from "@/components/ProductForm";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { getProductsBySeller } from "@/lib/firestore";
import { Product } from "@/lib/types";

export default function ProductManagement() {
  const { currentUser } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (currentUser) {
      fetchProducts();
    }
  }, [currentUser]);

  const fetchProducts = async () => {
    if (!currentUser) return;

    try {
      const sellerProducts = await getProductsBySeller(currentUser.uid);
      setProducts(sellerProducts);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingProduct(null);
    fetchProducts();
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <ProtectedRoute requiredRole="seller">
      <div className="container mx-auto py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Product Management</h1>
          <Button onClick={handleCreateProduct}>Create Product</Button>
        </div>

        {showForm ? (
          <div className="mt-8">
            <h2 className="text-2xl font-semibold">
              {editingProduct ? "Edit Product" : "Create New Product"}
            </h2>
            <div className="mt-4 rounded-lg border p-6">
              <ProductForm
                product={editingProduct || undefined}
                onSubmitSuccess={handleFormSuccess}
              />
              <div className="mt-4 flex justify-end">
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8">
            {products.length === 0 ? (
              <div className="text-center">
                <p className="text-gray-500">
                  You haven't created any products yet.
                </p>
                <Button onClick={handleCreateProduct} className="mt-4">
                  Create Your First Product
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <div
                    key={product.productId}
                    className="overflow-hidden rounded-lg border bg-card shadow-sm"
                  >
                    {product.media && product.media.length > 0 ? (
                      <img
                        src={product.media[0]}
                        alt={product.title}
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div className="h-48 w-full bg-gray-200"></div>
                    )}
                    <div className="p-4">
                      <h3 className="text-lg font-semibold">{product.title}</h3>
                      <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                        {product.description}
                      </p>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-lg font-bold">
                          {product.currency} {product.price.toFixed(2)}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditProduct(product)}
                        >
                          Edit
                        </Button>
                      </div>
                      <div className="mt-2 flex items-center">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            product.status === "published"
                              ? "bg-green-100 text-green-800"
                              : product.status === "draft"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {product.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
