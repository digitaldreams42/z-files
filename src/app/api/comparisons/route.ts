// Next.js API route for handling product comparisons
import { NextRequest, NextResponse } from "next/server";

import { v4 as uuidv4 } from "uuid";

import { ComparisonService } from "@/lib/comparison/comparison.service";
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
    const { action, comparisonId, productId } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    let comparison;

    switch (action) {
      case "create":
        comparison = await ComparisonService.createComparison(
          userId,
          sessionId
        );
        break;

      case "addProduct":
        if (!comparisonId || !productId) {
          return NextResponse.json(
            { error: "Comparison ID and product ID are required" },
            { status: 400 }
          );
        }

        comparison = await ComparisonService.addProductToComparison(
          comparisonId,
          productId
        );
        break;

      case "removeProduct":
        if (!comparisonId || !productId) {
          return NextResponse.json(
            { error: "Comparison ID and product ID are required" },
            { status: 400 }
          );
        }

        comparison = await ComparisonService.removeProductFromComparison(
          comparisonId,
          productId
        );
        break;

      case "clear":
        if (!comparisonId) {
          return NextResponse.json(
            { error: "Comparison ID is required" },
            { status: 400 }
          );
        }

        await ComparisonService.clearComparison(comparisonId);
        return NextResponse.json({ success: true });

      case "delete":
        if (!comparisonId) {
          return NextResponse.json(
            { error: "Comparison ID is required" },
            { status: 400 }
          );
        }

        await ComparisonService.deleteComparison(comparisonId);
        return NextResponse.json({ success: true });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    // Set session cookie if this is a new session
    const response = NextResponse.json(comparison);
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
    console.error("Comparison operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform comparison operation" },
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
    const action = searchParams.get("action");
    const comparisonId = searchParams.get("comparisonId");
    const includeProducts = searchParams.get("includeProducts") === "true";
    const includeAttributes = searchParams.get("includeAttributes") === "true";

    switch (action) {
      case "get":
        if (!comparisonId) {
          return NextResponse.json(
            { error: "Comparison ID is required" },
            { status: 400 }
          );
        }

        if (includeProducts) {
          const comparisonWithProducts =
            await ComparisonService.getComparisonWithProducts(comparisonId);
          if (!comparisonWithProducts) {
            return NextResponse.json(
              { error: "Comparison not found" },
              { status: 404 }
            );
          }
          return NextResponse.json(comparisonWithProducts);
        } else if (includeAttributes) {
          const attributes =
            await ComparisonService.getComparisonAttributes(comparisonId);
          return NextResponse.json(attributes);
        } else {
          const comparison =
            await ComparisonService.getComparison(comparisonId);
          if (!comparison) {
            return NextResponse.json(
              { error: "Comparison not found" },
              { status: 404 }
            );
          }
          return NextResponse.json(comparison);
        }

      case "user":
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const userComparison =
          await ComparisonService.getUserComparison(userId);
        if (!userComparison) {
          // Create a new comparison if none exists
          const newComparison =
            await ComparisonService.createComparison(userId);
          return NextResponse.json(newComparison);
        }
        return NextResponse.json(userComparison);

      case "session":
        if (!sessionId) {
          // Create a new comparison if no session
          const newComparison = await ComparisonService.createComparison(
            undefined,
            sessionId || uuidv4()
          );

          // Set session cookie if this is a new session
          const response = NextResponse.json(newComparison);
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

        const sessionComparison =
          await ComparisonService.getSessionComparison(sessionId);
        if (!sessionComparison) {
          // Create a new comparison if none exists
          const newComparison = await ComparisonService.createComparison(
            undefined,
            sessionId
          );
          return NextResponse.json(newComparison);
        }
        return NextResponse.json(sessionComparison);

      case "stats":
        if (!comparisonId) {
          return NextResponse.json(
            { error: "Comparison ID is required" },
            { status: 400 }
          );
        }

        const stats = await ComparisonService.getComparisonStats(comparisonId);
        return NextResponse.json(stats);

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Comparison fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch comparison data" },
      { status: 500 }
    );
  }
}
