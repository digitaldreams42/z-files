"use client";

import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { createProduct, updateProduct } from "@/lib/firestore";
import { Product, ProductVariant } from "@/lib/types";

const productFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().min(0, "Price must be a positive number"),
  currency: z.enum(["ZMW", "USD", "NGN", "KES"]),
  type: z.enum(["digital", "course", "subscription", "service", "physical"]),
  stock: z.number().optional(),
  media: z.array(z.string()).optional(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

interface ProductFormProps {
  product?: Product;
  onSubmitSuccess?: () => void;
}

export function ProductForm({ product, onSubmitSuccess }: ProductFormProps) {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [variants, setVariants] = useState<ProductVariant[]>(
    product?.variants || []
  );

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      title: product?.title || "",
      description: product?.description || "",
      price: product?.price || 0,
      currency: product?.currency || "ZMW",
      type: product?.type || "digital",
      stock: product?.stock,
      media: product?.media || [],
    },
  });

  async function onSubmit(data: ProductFormValues) {
    if (!currentUser) return;

    setLoading(true);
    try {
      const productData: Omit<Product, "productId"> = {
        sellerId: currentUser.uid,
        title: data.title,
        description: data.description,
        price: data.price,
        currency: data.currency,
        type: data.type,
        stock: data.stock,
        media: data.media || [],
        variants,
        files: [],
        seo: {
          title: data.title,
          description: data.description,
          keywords: [],
        },
        status: "draft",
        createdAt: new Date(),
        updatedAt: new Date(),
        slug: data.title.toLowerCase().replace(/\s+/g, "-"),
      };

      if (product) {
        // Update existing product
        await updateProduct(product.productId, productData);
      } else {
        // Create new product
        const productId = `prod_${uuidv4()}`;
        await createProduct(productId, productData);
      }

      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (error) {
      console.error("Error saving product:", error);
    } finally {
      setLoading(false);
    }
  }

  function addVariant() {
    setVariants([
      ...variants,
      {
        id: uuidv4(),
        name: "",
        price: 0,
      },
    ]);
  }

  function updateVariant(
    index: number,
    field: keyof ProductVariant,
    value: string | number
  ) {
    const newVariants = [...variants];
    newVariants[index] = {
      ...newVariants[index],
      [field]: value,
    };
    setVariants(newVariants);
  }

  function removeVariant(index: number) {
    setVariants(variants.filter((_, i) => i !== index));
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Title</FormLabel>
              <FormControl>
                <Input placeholder="Enter product title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="Enter product description" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Price</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    {...field}
                    onChange={(e) =>
                      field.onChange(parseFloat(e.target.value) || 0)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="currency"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Currency</FormLabel>
                <FormControl>
                  <select
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    {...field}
                  >
                    <option value="ZMW">ZMW (Zambian Kwacha)</option>
                    <option value="USD">USD (US Dollar)</option>
                    <option value="NGN">NGN (Nigerian Naira)</option>
                    <option value="KES">KES (Kenyan Shilling)</option>
                  </select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Type</FormLabel>
              <FormControl>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  {...field}
                >
                  <option value="digital">Digital Download</option>
                  <option value="course">Course</option>
                  <option value="subscription">Subscription</option>
                  <option value="service">Service</option>
                  <option value="physical">Physical Product</option>
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {form.watch("type") === "physical" && (
          <FormField
            control={form.control}
            name="stock"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Stock Quantity</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder="Enter stock quantity"
                    {...field}
                    onChange={(e) =>
                      field.onChange(parseInt(e.target.value) || 0)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium">Variants</h3>
            <Button type="button" onClick={addVariant} variant="outline">
              Add Variant
            </Button>
          </div>

          {variants.map((variant, index) => (
            <div key={variant.id} className="flex items-end space-x-4">
              <div className="flex-1">
                <Input
                  placeholder="Variant name"
                  value={variant.name}
                  onChange={(e) => updateVariant(index, "name", e.target.value)}
                />
              </div>
              <div className="w-32">
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Price"
                  value={variant.price}
                  onChange={(e) =>
                    updateVariant(
                      index,
                      "price",
                      parseFloat(e.target.value) || 0
                    )
                  }
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => removeVariant(index)}
              >
                ×
              </Button>
            </div>
          ))}
        </div>

        <Button type="submit" disabled={loading}>
          {loading
            ? "Saving..."
            : product
              ? "Update Product"
              : "Create Product"}
        </Button>
      </form>
    </Form>
  );
}
