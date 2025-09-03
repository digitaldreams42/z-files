"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { getSeller } from "@/lib/firestore";
import { getProductsBySeller } from "@/lib/firestore";
import { Product } from "@/lib/types";

export default function Storefront() {
  const pathname = usePathname();
  const [seller, setSeller] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStorefrontData = async () => {
      try {
        // Extract seller subdomain from pathname
        // In a real implementation, this would come from the middleware or URL
        const pathParts = pathname?.split("/") || [];
        const sellerId = pathParts[2] || "";

        if (sellerId) {
          // Fetch seller data
          const sellerData = await getSeller(sellerId);
          setSeller(sellerData);

          // Fetch seller products
          if (sellerData) {
            const sellerProducts = await getProductsBySeller(
              sellerData.sellerId
            );
            setProducts(sellerProducts);
          }
        }
      } catch (error) {
        console.error("Error fetching storefront data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStorefrontData();
  }, [pathname]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Storefront Not Found</h1>
          <p className="mt-2 text-gray-600">
            The requested storefront does not exist.
          </p>
        </div>
      </div>
    );
  }

  // Apply seller theme
  const theme = seller.profile?.colors || {
    primary: "#3b82f6",
    secondary: "#64748b",
  };

  return (
    <div className="min-h-screen bg-background">
      <style jsx>{`
        .theme-primary {
          background-color: ${theme.primary};
        }
        .theme-secondary {
          background-color: ${theme.secondary};
        }
      `}</style>

      {/* Hero Section */}
      <div
        className="relative h-96 w-full bg-cover bg-center"
        style={{
          backgroundImage: `url(${seller.profile?.heroImage || "/placeholder-hero.jpg"})`,
          backgroundColor: theme.primary,
        }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        <div className="relative z-10 flex h-full items-center justify-center">
          <div className="text-center text-white">
            <h1 className="text-4xl font-bold">
              {seller.profile?.displayName}
            </h1>
            <p className="mt-4 text-xl">
              {seller.profile?.tagline || "Welcome to my store"}
            </p>
          </div>
        </div>
      </div>

      {/* Store Info */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold">Products</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
                      <button className="theme-primary rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                        View Product
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-4">
              <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
                <div className="p-6">
                  <h3 className="text-lg font-semibold">About the Store</h3>
                  <p className="mt-2 text-gray-600">
                    {seller.profile?.about || "No description available."}
                  </p>

                  {seller.profile?.socials && (
                    <div className="mt-4">
                      <h4 className="text-md font-semibold">Connect with us</h4>
                      <div className="mt-2 flex space-x-4">
                        {seller.profile.socials.facebook && (
                          <a
                            href={seller.profile.socials.facebook}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            Facebook
                          </a>
                        )}
                        {seller.profile.socials.twitter && (
                          <a
                            href={seller.profile.socials.twitter}
                            className="text-blue-400 hover:text-blue-600"
                          >
                            Twitter
                          </a>
                        )}
                        {seller.profile.socials.instagram && (
                          <a
                            href={seller.profile.socials.instagram}
                            className="text-pink-500 hover:text-pink-700"
                          >
                            Instagram
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Testimonials */}
              {seller.profile?.testimonials &&
                seller.profile.testimonials.length > 0 && (
                  <div className="mt-6 overflow-hidden rounded-lg border bg-card shadow-sm">
                    <div className="p-6">
                      <h3 className="text-lg font-semibold">Testimonials</h3>
                      <div className="mt-4 space-y-4">
                        {seller.profile.testimonials.map(
                          (testimonial: any, index: number) => (
                            <div
                              key={index}
                              className="border-l-4 border-primary pl-4"
                            >
                              <p className="text-gray-600">
                                "{testimonial.text}"
                              </p>
                              <p className="mt-2 text-sm font-semibold">
                                - {testimonial.author}
                              </p>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
