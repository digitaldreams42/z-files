// Next.js API route for handling shopping cart operations
import { NextRequest, NextResponse } from "next/server";

import { v4 as uuidv4 } from "uuid";

import { CartService } from "@/lib/cart/cart.service";
import { auth } from "@/lib/firebase";

export async function POST(req: NextRequest) {
  try {
    // Get user from Firebase Auth (if available)
    let userId: string | undefined;
    let sessionId: string | undefined;

    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const decodedToken = await auth.verifyIdToken(token);
      userId = decodedToken.uid;
    }

    // Get session ID from cookies or generate a new one
    const cookieHeader = req.headers.get("cookie");
    const sessionCookie = cookieHeader?.match(/sessionId=([^;]+)/)?.[1];
    sessionId = sessionCookie || uuidv4();

    // Parse request body
    const body = await req.json();
    const { action, cartId, item, itemId, quantity } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    let cart;

    switch (action) {
      case "create":
        cart = await CartService.createCart(userId, sessionId);
        break;

      case "addItem":
        if (!cartId || !item) {
          return NextResponse.json(
            { error: "Cart ID and item are required" },
            { status: 400 }
          );
        }
        if (!CartService.validateCartItem(item)) {
          return NextResponse.json(
            { error: "Invalid item data" },
            { status: 400 }
          );
        }
        cart = await CartService.addItemToCart(cartId, item);
        break;

      case "updateQuantity":
        if (!cartId || !itemId || quantity === undefined) {
          return NextResponse.json(
            { error: "Cart ID, item ID, and quantity are required" },
            { status: 400 }
          );
        }
        cart = await CartService.updateItemQuantity(cartId, itemId, quantity);
        break;

      case "removeItem":
        if (!cartId || !itemId) {
          return NextResponse.json(
            { error: "Cart ID and item ID are required" },
            { status: 400 }
          );
        }
        cart = await CartService.removeItemFromCart(cartId, itemId);
        break;

      case "clear":
        if (!cartId) {
          return NextResponse.json(
            { error: "Cart ID is required" },
            { status: 400 }
          );
        }
        await CartService.clearCart(cartId);
        return NextResponse.json({ success: true });

      case "delete":
        if (!cartId) {
          return NextResponse.json(
            { error: "Cart ID is required" },
            { status: 400 }
          );
        }
        await CartService.deleteCart(cartId);
        return NextResponse.json({ success: true });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    // Set session cookie if this is a new session
    const response = NextResponse.json(cart);
    if (!sessionCookie) {
      response.cookies.set("sessionId", sessionId, {
        maxAge: 30 * 24 * 60 * 60, // 30 days
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
      });
    }

    return response;
  } catch (error) {
    console.error("Cart operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform cart operation" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    // Get user from Firebase Auth (if available)
    let userId: string | undefined;
    let sessionId: string | undefined;

    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const decodedToken = await auth.verifyIdToken(token);
      userId = decodedToken.uid;
    }

    // Get session ID from cookies
    const cookieHeader = req.headers.get("cookie");
    const sessionCookie = cookieHeader?.match(/sessionId=([^;]+)/)?.[1];
    sessionId = sessionCookie;

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const cartId = searchParams.get("cartId");

    let cart;

    if (cartId) {
      cart = await CartService.getCart(cartId);
    } else if (userId) {
      cart = await CartService.getUserCart(userId);
    } else if (sessionId) {
      cart = await CartService.getSessionCart(sessionId);
    }

    if (!cart) {
      // Create a new cart if none exists
      cart = await CartService.createCart(userId, sessionId);

      // Set session cookie if this is a new session
      const response = NextResponse.json(cart);
      if (!sessionCookie) {
        response.cookies.set("sessionId", sessionId || uuidv4(), {
          maxAge: 30 * 24 * 60 * 60, // 30 days
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
        });
      }

      return response;
    }

    return NextResponse.json(cart);
  } catch (error) {
    console.error("Cart fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}
