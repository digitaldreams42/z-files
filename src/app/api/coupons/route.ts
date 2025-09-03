// Next.js API route for handling coupons
import { NextRequest, NextResponse } from "next/server";

import { db, doc, getDoc } from "firebase/firestore";

import { CouponService } from "@/lib/coupon/coupon.service";
import { auth } from "@/lib/firebase";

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
    const { action, couponId, code, couponData, count, prefix } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "create":
        if (
          !couponData ||
          !couponData.code ||
          !couponData.name ||
          !couponData.type ||
          couponData.value === undefined
        ) {
          return NextResponse.json(
            { error: "Code, name, type, and value are required" },
            { status: 400 }
          );
        }

        // Check if user is seller or admin
        const userDoc = await getDoc(doc(db, "users", userId));
        if (!userDoc.exists()) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }

        const userData = userDoc.data();
        const isAuthorized =
          userData.roles?.includes("admin") ||
          userData.roles?.includes("seller");

        if (!isAuthorized) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        // Set seller ID if user is a seller
        if (userData.roles?.includes("seller") && !couponData.sellerId) {
          // Get seller ID
          const sellerQ = query(
            collection(db, "sellers"),
            where("userId", "==", userId)
          );
          const sellerSnapshot = await getDocs(sellerQ);

          if (!sellerSnapshot.empty) {
            const sellerDoc = sellerSnapshot.docs[0];
            couponData.sellerId = sellerDoc.id;
          }
        }

        const coupon = await CouponService.createCoupon(couponData, userId);
        return NextResponse.json(coupon);

      case "update":
        if (!couponId || !body.updates) {
          return NextResponse.json(
            { error: "Coupon ID and updates are required" },
            { status: 400 }
          );
        }

        await CouponService.updateCoupon(couponId, body.updates, userId);
        return NextResponse.json({ success: true });

      case "archive":
        if (!couponId) {
          return NextResponse.json(
            { error: "Coupon ID is required" },
            { status: 400 }
          );
        }

        await CouponService.archiveCoupon(couponId, userId);
        return NextResponse.json({ success: true });

      case "apply":
        if (
          !couponId ||
          !body.orderId ||
          body.orderAmount === undefined ||
          body.discountAmount === undefined
        ) {
          return NextResponse.json(
            {
              error:
                "Coupon ID, order ID, order amount, and discount amount are required",
            },
            { status: 400 }
          );
        }

        await CouponService.applyCoupon(
          couponId,
          userId,
          body.orderId,
          body.orderAmount,
          body.discountAmount
        );

        return NextResponse.json({ success: true });

      case "bulkCreate":
        if (!couponData || !count || !prefix) {
          return NextResponse.json(
            { error: "Coupon data, count, and prefix are required" },
            { status: 400 }
          );
        }

        // Check if user is seller or admin
        const bulkUserDoc = await getDoc(doc(db, "users", userId));
        if (!bulkUserDoc.exists()) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }

        const bulkUserData = bulkUserDoc.data();
        const bulkIsAuthorized =
          bulkUserData.roles?.includes("admin") ||
          bulkUserData.roles?.includes("seller");

        if (!bulkIsAuthorized) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        // Set seller ID if user is a seller
        if (bulkUserData.roles?.includes("seller") && !couponData.sellerId) {
          // Get seller ID
          const bulkSellerQ = query(
            collection(db, "sellers"),
            where("userId", "==", userId)
          );
          const bulkSellerSnapshot = await getDocs(bulkSellerQ);

          if (!bulkSellerSnapshot.empty) {
            const bulkSellerDoc = bulkSellerSnapshot.docs[0];
            couponData.sellerId = bulkSellerDoc.id;
          }
        }

        const bulkCoupons = await CouponService.createBulkCoupons(
          couponData,
          count,
          prefix,
          userId
        );

        return NextResponse.json(bulkCoupons);

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Coupon operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform coupon operation" },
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
    const couponId = searchParams.get("couponId");
    const code = searchParams.get("code");
    const sellerId = searchParams.get("sellerId");
    const limit = parseInt(searchParams.get("limit") || "50");

    switch (action) {
      case "coupon":
        if (!couponId) {
          return NextResponse.json(
            { error: "Coupon ID is required" },
            { status: 400 }
          );
        }

        const coupon = await CouponService.getCoupon(couponId);
        if (!coupon) {
          return NextResponse.json(
            { error: "Coupon not found" },
            { status: 404 }
          );
        }

        // Check if user is authorized to view this coupon
        if (userId) {
          const userDoc = await getDoc(doc(db, "users", userId));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            const isAuthorized =
              userData.roles?.includes("admin") ||
              coupon.sellerId === userId ||
              coupon.sellerId === null; // Platform coupon

            if (!isAuthorized) {
              return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
              );
            }
          }
        } else if (coupon.sellerId) {
          // Non-authenticated users can only view platform coupons
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        return NextResponse.json(coupon);

      case "validate":
        if (!code || !body.orderAmount === undefined) {
          return NextResponse.json(
            { error: "Code and order amount are required" },
            { status: 400 }
          );
        }

        if (!userId) {
          return NextResponse.json(
            { error: "Authentication required" },
            { status: 401 }
          );
        }

        const validation = await CouponService.validateCoupon(
          code,
          userId,
          body.orderAmount,
          body.productIds,
          body.categoryIds
        );

        return NextResponse.json(validation);

      case "byCode":
        if (!code) {
          return NextResponse.json(
            { error: "Code is required" },
            { status: 400 }
          );
        }

        const couponByCode = await CouponService.getCouponByCode(code);
        if (!couponByCode) {
          return NextResponse.json(
            { error: "Coupon not found" },
            { status: 404 }
          );
        }

        // Only return active, non-archived coupons
        if (!couponByCode.isActive || couponByCode.isArchived) {
          return NextResponse.json(
            { error: "Coupon not found" },
            { status: 404 }
          );
        }

        // Check if user is authorized to view this coupon
        if (userId) {
          const userDoc = await getDoc(doc(db, "users", userId));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            const isAuthorized =
              userData.roles?.includes("admin") ||
              couponByCode.sellerId === userId ||
              couponByCode.sellerId === null; // Platform coupon

            if (!isAuthorized) {
              return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
              );
            }
          }
        } else if (couponByCode.sellerId) {
          // Non-authenticated users can only view platform coupons
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        return NextResponse.json(couponByCode);

      case "seller":
        if (!sellerId) {
          return NextResponse.json(
            { error: "Seller ID is required" },
            { status: 400 }
          );
        }

        // Check if user is authorized to view seller coupons
        if (userId) {
          const userDoc = await getDoc(doc(db, "users", userId));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            const isAuthorized =
              userData.roles?.includes("admin") || sellerId === userId;

            if (!isAuthorized) {
              return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
              );
            }
          }
        } else if (sellerId !== "platform") {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        const sellerCoupons = await CouponService.getSellerCoupons(sellerId);
        return NextResponse.json(sellerCoupons);

      case "platform":
        const platformCoupons = await CouponService.getPlatformCoupons();
        return NextResponse.json(platformCoupons);

      case "active":
        const activeCoupons = await CouponService.getAllActiveCoupons();
        return NextResponse.json(activeCoupons);

      case "user":
        if (!userId) {
          return NextResponse.json(
            { error: "Authentication required" },
            { status: 401 }
          );
        }

        const userCoupons = await CouponService.getUserCoupons(userId);
        return NextResponse.json(userCoupons);

      case "usages":
        if (!couponId) {
          return NextResponse.json(
            { error: "Coupon ID is required" },
            { status: 400 }
          );
        }

        // Check if user is authorized to view coupon usages
        const usageCoupon = await CouponService.getCoupon(couponId);
        if (!usageCoupon) {
          return NextResponse.json(
            { error: "Coupon not found" },
            { status: 404 }
          );
        }

        if (userId) {
          const usageUserDoc = await getDoc(doc(db, "users", userId));
          if (usageUserDoc.exists()) {
            const usageUserData = usageUserDoc.data();
            const isUsageAuthorized =
              usageUserData.roles?.includes("admin") ||
              usageCoupon.sellerId === userId;

            if (!isUsageAuthorized) {
              return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
              );
            }
          }
        } else {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        const usages = await CouponService.getCouponUsages(couponId, limit);
        return NextResponse.json(usages);

      case "stats":
        if (!couponId) {
          return NextResponse.json(
            { error: "Coupon ID is required" },
            { status: 400 }
          );
        }

        // Check if user is authorized to view coupon stats
        const statsCoupon = await CouponService.getCoupon(couponId);
        if (!statsCoupon) {
          return NextResponse.json(
            { error: "Coupon not found" },
            { status: 404 }
          );
        }

        if (userId) {
          const statsUserDoc = await getDoc(doc(db, "users", userId));
          if (statsUserDoc.exists()) {
            const statsUserData = statsUserDoc.data();
            const isStatsAuthorized =
              statsUserData.roles?.includes("admin") ||
              statsCoupon.sellerId === userId;

            if (!isStatsAuthorized) {
              return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
              );
            }
          }
        } else {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        const stats = await CouponService.getCouponStats(couponId);
        return NextResponse.json(stats);

      case "popular":
        const popularCoupons = await CouponService.getPopularCoupons(limit);
        return NextResponse.json(popularCoupons);

      case "generateCode":
        const generatedCode = await CouponService.generateCouponCode(
          body.prefix
        );
        return NextResponse.json({ code: generatedCode });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Coupon fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch coupon data" },
      { status: 500 }
    );
  }
}
