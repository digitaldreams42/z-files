// Next.js API route for handling reviews
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/firebase";
import { ReviewService } from "@/lib/review/review.service";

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
    const { action, reviewData, reviewId, updates, isHelpful } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "addProductReview":
        if (!reviewData || !reviewData.productId || !reviewData.rating) {
          return NextResponse.json(
            { error: "Product ID and rating are required" },
            { status: 400 }
          );
        }

        // Add user ID to review data
        const productReview = await ReviewService.addProductReview({
          ...reviewData,
          userId,
        });
        return NextResponse.json(productReview);

      case "addSellerReview":
        if (!reviewData || !reviewData.sellerId || !reviewData.rating) {
          return NextResponse.json(
            { error: "Seller ID and rating are required" },
            { status: 400 }
          );
        }

        // Add user ID to review data
        const sellerReview = await ReviewService.addSellerReview({
          ...reviewData,
          userId,
        });
        return NextResponse.json(sellerReview);

      case "updateProductReview":
        if (!reviewId || !updates) {
          return NextResponse.json(
            { error: "Review ID and updates are required" },
            { status: 400 }
          );
        }

        await ReviewService.updateProductReview(reviewId, updates, userId);
        return NextResponse.json({ success: true });

      case "updateSellerReview":
        if (!reviewId || !updates) {
          return NextResponse.json(
            { error: "Review ID and updates are required" },
            { status: 400 }
          );
        }

        await ReviewService.updateSellerReview(reviewId, updates, userId);
        return NextResponse.json({ success: true });

      case "deleteProductReview":
        if (!reviewId) {
          return NextResponse.json(
            { error: "Review ID is required" },
            { status: 400 }
          );
        }

        await ReviewService.deleteProductReview(reviewId, userId);
        return NextResponse.json({ success: true });

      case "deleteSellerReview":
        if (!reviewId) {
          return NextResponse.json(
            { error: "Review ID is required" },
            { status: 400 }
          );
        }

        await ReviewService.deleteSellerReview(reviewId, userId);
        return NextResponse.json({ success: true });

      case "voteProductReview":
        if (!reviewId || isHelpful === undefined) {
          return NextResponse.json(
            { error: "Review ID and vote are required" },
            { status: 400 }
          );
        }

        await ReviewService.voteOnProductReview(reviewId, userId, isHelpful);
        return NextResponse.json({ success: true });

      case "voteSellerReview":
        if (!reviewId || isHelpful === undefined) {
          return NextResponse.json(
            { error: "Review ID and vote are required" },
            { status: 400 }
          );
        }

        await ReviewService.voteOnSellerReview(reviewId, userId, isHelpful);
        return NextResponse.json({ success: true });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Review operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform review operation" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    // Get user from Firebase Auth (if available)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let userId: string | undefined;

    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const decodedToken = await auth.verifyIdToken(token);
      userId = decodedToken.uid;
    }

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");
    const productId = searchParams.get("productId");
    const sellerId = searchParams.get("sellerId");
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const reviewId = searchParams.get("reviewId");
    const limit = parseInt(searchParams.get("limit") || "10");

    switch (action) {
      case "productReviews":
        if (!productId) {
          return NextResponse.json(
            { error: "Product ID is required" },
            { status: 400 }
          );
        }

        const productReviews = await ReviewService.getProductReviews(
          productId,
          limit
        );
        return NextResponse.json(productReviews);

      case "sellerReviews":
        if (!sellerId) {
          return NextResponse.json(
            { error: "Seller ID is required" },
            { status: 400 }
          );
        }

        const sellerReviews = await ReviewService.getSellerReviews(
          sellerId,
          limit
        );
        return NextResponse.json(sellerReviews);

      case "productRating":
        if (!productId) {
          return NextResponse.json(
            { error: "Product ID is required" },
            { status: 400 }
          );
        }

        const productRating =
          await ReviewService.getProductAverageRating(productId);
        return NextResponse.json({ rating: productRating });

      case "sellerRating":
        if (!sellerId) {
          return NextResponse.json(
            { error: "Seller ID is required" },
            { status: 400 }
          );
        }

        const sellerRating =
          await ReviewService.getSellerAverageRating(sellerId);
        return NextResponse.json({ rating: sellerRating });

      case "reviewStats":
        const targetId = productId || sellerId;
        const targetType = productId
          ? "product"
          : sellerId
            ? "seller"
            : undefined;

        if (!targetId || !targetType) {
          return NextResponse.json(
            { error: "Product ID or Seller ID is required" },
            { status: 400 }
          );
        }

        const reviewStats = await ReviewService.getReviewStats(
          targetId,
          targetType
        );
        return NextResponse.json(reviewStats);

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Review fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}
