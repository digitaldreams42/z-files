// Next.js API route for handling wishlist operations
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/firebase";
import { WishlistService } from "@/lib/wishlist/wishlist.service";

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
    const {
      action,
      wishlistId,
      name,
      isPublic,
      productId,
      itemId,
      notes,
      shareToken,
    } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "create":
        const wishlist = await WishlistService.createWishlist(
          userId,
          name || "My Wishlist",
          isPublic || false
        );
        return NextResponse.json(wishlist);

      case "update":
        if (!wishlistId) {
          return NextResponse.json(
            { error: "Wishlist ID is required" },
            { status: 400 }
          );
        }

        await WishlistService.updateWishlist(
          wishlistId,
          { name, isPublic },
          userId
        );
        return NextResponse.json({ success: true });

      case "delete":
        if (!wishlistId) {
          return NextResponse.json(
            { error: "Wishlist ID is required" },
            { status: 400 }
          );
        }

        await WishlistService.deleteWishlist(wishlistId, userId);
        return NextResponse.json({ success: true });

      case "addItem":
        if (!wishlistId || !productId) {
          return NextResponse.json(
            { error: "Wishlist ID and product ID are required" },
            { status: 400 }
          );
        }

        const item = await WishlistService.addItemToWishlist(
          wishlistId,
          productId,
          userId,
          notes
        );
        return NextResponse.json(item);

      case "removeItem":
        if (!wishlistId || !itemId) {
          return NextResponse.json(
            { error: "Wishlist ID and item ID are required" },
            { status: 400 }
          );
        }

        await WishlistService.removeItemFromWishlist(
          wishlistId,
          itemId,
          userId
        );
        return NextResponse.json({ success: true });

      case "updateItemNotes":
        if (!wishlistId || !itemId || notes === undefined) {
          return NextResponse.json(
            { error: "Wishlist ID, item ID, and notes are required" },
            { status: 400 }
          );
        }

        await WishlistService.updateItemNotes(
          wishlistId,
          itemId,
          notes,
          userId
        );
        return NextResponse.json({ success: true });

      case "moveToCart":
        if (!wishlistId || !itemId) {
          return NextResponse.json(
            { error: "Wishlist ID and item ID are required" },
            { status: 400 }
          );
        }

        await WishlistService.moveItemToCart(wishlistId, itemId, userId);
        return NextResponse.json({ success: true });

      case "share":
        if (!wishlistId) {
          return NextResponse.json(
            { error: "Wishlist ID is required" },
            { status: 400 }
          );
        }

        const shareLink = await WishlistService.shareWishlist(
          wishlistId,
          userId
        );
        return NextResponse.json({ shareLink });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Wishlist operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform wishlist operation" },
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
    const action = searchParams.get("action");
    const wishlistId = searchParams.get("wishlistId");
    const shareToken = searchParams.get("shareToken");
    const includeProducts = searchParams.get("includeProducts") === "true";

    switch (action) {
      case "list":
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const wishlists = await WishlistService.getUserWishlists(userId);
        return NextResponse.json(wishlists);

      case "get":
        if (!wishlistId) {
          return NextResponse.json(
            { error: "Wishlist ID is required" },
            { status: 400 }
          );
        }

        if (includeProducts) {
          const wishlistWithProducts =
            await WishlistService.getWishlistWithProducts(wishlistId);
          if (!wishlistWithProducts) {
            return NextResponse.json(
              { error: "Wishlist not found" },
              { status: 404 }
            );
          }
          return NextResponse.json(wishlistWithProducts);
        } else {
          const wishlist = await WishlistService.getWishlist(wishlistId);
          if (!wishlist) {
            return NextResponse.json(
              { error: "Wishlist not found" },
              { status: 404 }
            );
          }
          return NextResponse.json(wishlist);
        }

      case "shared":
        if (!shareToken) {
          return NextResponse.json(
            { error: "Share token is required" },
            { status: 400 }
          );
        }

        const sharedWishlist =
          await WishlistService.getSharedWishlist(shareToken);
        if (!sharedWishlist) {
          return NextResponse.json(
            { error: "Shared wishlist not found" },
            { status: 404 }
          );
        }
        return NextResponse.json(sharedWishlist);

      case "public":
        const publicWishlists = await WishlistService.getPublicWishlists(20);
        return NextResponse.json(publicWishlists);

      case "stats":
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const stats = await WishlistService.getWishlistStats(userId);
        return NextResponse.json(stats);

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Wishlist fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch wishlist data" },
      { status: 500 }
    );
  }
}
