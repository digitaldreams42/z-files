// Next.js API route for handling user operations
import { NextRequest, NextResponse } from "next/server";

import { db, doc, getDoc } from "firebase/firestore";

import { auth } from "@/lib/firebase";
import { UserService } from "@/lib/user/user.service";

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
    const { action, updates, addressId, productId, addressData } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "update":
        if (!updates) {
          return NextResponse.json(
            { error: "Updates are required" },
            { status: 400 }
          );
        }

        // Validate TPIN if provided
        if (updates.tpin && !(await UserService.validateTPIN(updates.tpin))) {
          return NextResponse.json(
            { error: "Invalid TPIN format" },
            { status: 400 }
          );
        }

        await UserService.updateUser(userId, updates);
        return NextResponse.json({ success: true });

      case "updateRoles":
        // Only admins can update roles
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

        if (!body.targetUserId || !body.roles) {
          return NextResponse.json(
            { error: "Target user ID and roles are required" },
            { status: 400 }
          );
        }

        await UserService.updateUserRoles(
          body.targetUserId,
          body.roles,
          userId
        );
        return NextResponse.json({ success: true });

      case "addAddress":
        if (!addressData) {
          return NextResponse.json(
            { error: "Address data is required" },
            { status: 400 }
          );
        }

        const address = await UserService.createAddress({
          ...addressData,
          userId,
        });
        return NextResponse.json(address);

      case "updateAddress":
        if (!addressId || !updates) {
          return NextResponse.json(
            { error: "Address ID and updates are required" },
            { status: 400 }
          );
        }

        await UserService.updateAddress(addressId, updates, userId);
        return NextResponse.json({ success: true });

      case "deleteAddress":
        if (!addressId) {
          return NextResponse.json(
            { error: "Address ID is required" },
            { status: 400 }
          );
        }

        await UserService.deleteAddress(addressId, userId);
        return NextResponse.json({ success: true });

      case "setDefaultAddress":
        if (!addressId) {
          return NextResponse.json(
            { error: "Address ID is required" },
            { status: 400 }
          );
        }

        await UserService.setDefaultAddress(addressId, userId);
        return NextResponse.json({ success: true });

      case "addToWishlist":
        if (!productId) {
          return NextResponse.json(
            { error: "Product ID is required" },
            { status: 400 }
          );
        }

        const wishlistItem = await UserService.addToWishlist(userId, productId);
        return NextResponse.json(wishlistItem);

      case "removeFromWishlist":
        if (!productId) {
          return NextResponse.json(
            { error: "Product ID is required" },
            { status: 400 }
          );
        }

        await UserService.removeFromWishlist(userId, productId);
        return NextResponse.json({ success: true });

      case "requestPasswordReset":
        if (!body.email) {
          return NextResponse.json(
            { error: "Email is required" },
            { status: 400 }
          );
        }

        await UserService.requestPasswordReset(body.email);
        return NextResponse.json({ success: true });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("User operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform user operation" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    // Get user from Firebase Auth
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decodedToken = await auth.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");

    switch (action) {
      case "profile":
        const user = await UserService.getUser(userId);
        if (!user) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }
        return NextResponse.json(user);

      case "addresses":
        const addresses = await UserService.getUserAddresses(userId);
        return NextResponse.json(addresses);

      case "wishlist":
        const wishlist = await UserService.getWishlist(userId);
        return NextResponse.json(wishlist);

      case "stats":
        const stats = await UserService.getUserStats(userId);
        return NextResponse.json(stats);

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("User fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch user data" },
      { status: 500 }
    );
  }
}
