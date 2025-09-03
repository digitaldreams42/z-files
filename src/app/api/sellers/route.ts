// Next.js API route for handling sellers
import { NextRequest, NextResponse } from "next/server";

import { db, doc, getDoc } from "firebase/firestore";

import { auth } from "@/lib/firebase";
import { SellerService } from "@/lib/seller/seller.service";

export async function POST(req: NextRequest) {
  try {
    // Get user from Firebase Auth
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decodedToken = await auth.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Parse request body
    const body = await req.json();
    const { action, sellerId, updates, reviewData } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "create": {
        // Validate required fields
        if (
          !body.businessName ||
          !body.contact?.email ||
          !body.address?.country
        ) {
          return NextResponse.json(
            { error: "Business name, contact email, and country are required" },
            { status: 400 }
          );
        }

        // Generate slug
        const slug = await SellerService.generateSlug(body.businessName);

        // Set default values
        const sellerData = {
          userId,
          businessName: body.businessName,
          slug,
          subdomain: body.subdomain || slug,
          description: body.description || "",
          categories: body.categories || [],
          tags: body.tags || [],
          contact: {
            email: body.contact.email,
            phone: body.contact.phone || "",
            website: body.contact.website || "",
          },
          address: {
            street: body.address.street || "",
            city: body.address.city || "",
            state: body.address.state || "",
            zipCode: body.address.zipCode || "",
            country: body.address.country,
          },
          socialMedia: {
            facebook: body.socialMedia?.facebook || "",
            twitter: body.socialMedia?.twitter || "",
            instagram: body.socialMedia?.instagram || "",
            linkedin: body.socialMedia?.linkedin || "",
          },
          preferences: {
            currency: body.preferences?.currency || "ZMW",
            language: body.preferences?.language || "en",
            timezone: body.preferences?.timezone || "Africa/Lusaka",
          },
          kyc: {
            status: "pending",
          },
          payout: {
            methods: body.payout?.methods || [],
            defaultMethod: body.payout?.defaultMethod || "",
            schedule: body.payout?.schedule || "monthly",
          },
          status: "pending",
          ...body,
        };

        const seller = await SellerService.createSeller(sellerData);
        return NextResponse.json(seller);
      }

      case "update": {
        if (!sellerId || !updates) {
          return NextResponse.json(
            { error: "Seller ID and updates are required" },
            { status: 400 }
          );
        }

        await SellerService.updateSeller(sellerId, updates, userId);

        // Return updated seller
        const updatedSeller = await SellerService.getSeller(sellerId);
        return NextResponse.json(updatedSeller);
      }

      case "updateStatus": {
        if (!sellerId || !updates?.status) {
          return NextResponse.json(
            { error: "Seller ID and status are required" },
            { status: 400 }
          );
        }

        // Only admins can update seller status
        const userDoc = await getDoc(doc(db, "users", userId));
        if (!userDoc.exists()) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }

        const userData = userDoc.data();
        if (!userData.roles?.includes("admin")) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        await SellerService.updateSellerStatus(
          sellerId,
          updates.status,
          userId
        );

        // Return updated seller
        const statusUpdatedSeller = await SellerService.getSeller(sellerId);
        return NextResponse.json(statusUpdatedSeller);
      }

      case "addReview": {
        if (!reviewData || !reviewData.sellerId || !reviewData.rating) {
          return NextResponse.json(
            { error: "Seller ID and rating are required" },
            { status: 400 }
          );
        }

        // Prevent users from reviewing their own sellers
        const seller = await SellerService.getSeller(reviewData.sellerId);
        if (!seller) {
          return NextResponse.json(
            { error: "Seller not found" },
            { status: 404 }
          );
        }

        if (seller.userId === userId) {
          return NextResponse.json(
            { error: "Cannot review your own seller" },
            { status: 400 }
          );
        }

        const review = await SellerService.addReview({
          ...reviewData,
          userId,
        });
        return NextResponse.json(review);
      }

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Seller operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform seller operation" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    // Get user from Firebase Auth (if available)
    let userId: string | undefined;

    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const decodedToken = await auth.verifyIdToken(token);
      userId = decodedToken.uid;
    }

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const sellerId = searchParams.get("sellerId");
    const userIdParam = searchParams.get("userId");
    const slug = searchParams.get("slug");
    const status = searchParams.get("status") as any;
    const action = searchParams.get("action");

    if (sellerId) {
      // Get specific seller
      const seller = await SellerService.getSeller(sellerId);

      if (!seller) {
        return NextResponse.json(
          { error: "Seller not found" },
          { status: 404 }
        );
      }

      // If seller is not active, check if user has permission to view it
      if (seller.status !== "active") {
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        const userDoc = await getDoc(doc(db, "users", userId));
        if (!userDoc.exists()) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }

        const userData = userDoc.data();

        // Owner, admins, and sellers can view inactive sellers
        if (
          seller.userId !== userId &&
          !userData.roles?.includes("admin") &&
          !userData.roles?.includes("seller")
        ) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }
      }

      return NextResponse.json(seller);
    } else if (userIdParam) {
      // Get seller by user ID
      const seller = await SellerService.getSellerByUserId(userIdParam);

      if (!seller) {
        return NextResponse.json(
          { error: "Seller not found" },
          { status: 404 }
        );
      }

      // Check permissions
      if (seller.userId !== userId) {
        // Only admins can view other users' sellers
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        const userDoc = await getDoc(doc(db, "users", userId));
        if (!userDoc.exists()) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }

        const userData = userDoc.data();
        if (!userData.roles?.includes("admin")) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }
      }

      return NextResponse.json(seller);
    } else if (slug) {
      // Get seller by slug
      const seller = await SellerService.getSellerBySlug(slug);

      if (!seller) {
        return NextResponse.json(
          { error: "Seller not found" },
          { status: 404 }
        );
      }

      // Only return active sellers
      if (seller.status !== "active") {
        return NextResponse.json(
          { error: "Seller not found" },
          { status: 404 }
        );
      }

      return NextResponse.json(seller);
    } else if (status) {
      // Get sellers by status
      if (userId) {
        // Check if user is admin
        const userDoc = await getDoc(doc(db, "users", userId));
        if (!userDoc.exists()) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }

        const userData = userDoc.data();
        if (!userData.roles?.includes("admin")) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }
      } else {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }

      const sellers = await SellerService.getSellers({ status });
      return NextResponse.json(sellers);
    } else if (action) {
      // Handle specific actions
      if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      switch (action) {
        case "payouts": {
          if (!sellerId) {
            return NextResponse.json(
              { error: "Seller ID is required" },
              { status: 400 }
            );
          }

          // Check if user has permission to view payouts
          const payoutSeller = await SellerService.getSeller(sellerId);
          if (!payoutSeller) {
            return NextResponse.json(
              { error: "Seller not found" },
              { status: 404 }
            );
          }

          if (payoutSeller.userId !== userId) {
            const payoutUserDoc = await getDoc(doc(db, "users", userId));
            if (!payoutUserDoc.exists()) {
              return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
              );
            }

            const payoutUserData = payoutUserDoc.data();
            if (!payoutUserData.roles?.includes("admin")) {
              return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
              );
            }
          }

          const payouts = await SellerService.getSellerPayouts(sellerId);
          return NextResponse.json(payouts);
        }

        case "reviews": {
          if (!sellerId) {
            return NextResponse.json(
              { error: "Seller ID is required" },
              { status: 400 }
            );
          }

          const reviews = await SellerService.getSellerReviews(sellerId);
          return NextResponse.json(reviews);
        }

        case "rating": {
          if (!sellerId) {
            return NextResponse.json(
              { error: "Seller ID is required" },
              { status: 400 }
            );
          }

          const rating = await SellerService.getSellerRating(sellerId);
          return NextResponse.json({ rating });
        }

        case "stats": {
          if (!sellerId) {
            return NextResponse.json(
              { error: "Seller ID is required" },
              { status: 400 }
            );
          }

          // Check if user has permission to view stats
          const statsSeller = await SellerService.getSeller(sellerId);
          if (!statsSeller) {
            return NextResponse.json(
              { error: "Seller not found" },
              { status: 404 }
            );
          }

          if (statsSeller.userId !== userId) {
            const statsUserDoc = await getDoc(doc(db, "users", userId));
            if (!statsUserDoc.exists()) {
              return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
              );
            }

            const statsUserData = statsUserDoc.data();
            if (!statsUserData.roles?.includes("admin")) {
              return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
              );
            }
          }

          const stats = await SellerService.getSellerStats(sellerId);
          return NextResponse.json(stats);
        }

        default:
          return NextResponse.json(
            { error: "Invalid action" },
            { status: 400 }
          );
      }
    } else {
      // Get all active sellers
      const sellers = await SellerService.getSellers({ status: "active" });
      return NextResponse.json(sellers);
    }
  } catch (error) {
    console.error("Seller fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch sellers" },
      { status: 500 }
    );
  }
}
