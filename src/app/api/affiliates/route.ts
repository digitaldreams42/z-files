// Next.js API route for handling affiliate operations
import { NextRequest, NextResponse } from "next/server";

import { db, doc, getDoc } from "firebase/firestore";

import { AffiliateService } from "@/lib/affiliate/affiliate.service";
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
    const {
      action,
      sellerId,
      affiliateId,
      linkId,
      productId,
      name,
      commissionRate,
      amount,
      payoutId,
      status,
      rejectionReason,
    } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "apply":
        if (!sellerId) {
          return NextResponse.json(
            { error: "Seller ID is required" },
            { status: 400 }
          );
        }

        const affiliate = await AffiliateService.applyForAffiliate(
          userId,
          sellerId,
          body.defaultCommissionRate,
          body.payoutSchedule,
          body.payoutMethod,
          body.payoutDetails
        );

        return NextResponse.json(affiliate);

      case "acceptTerms":
        if (!affiliateId) {
          return NextResponse.json(
            { error: "Affiliate ID is required" },
            { status: 400 }
          );
        }

        await AffiliateService.acceptAffiliateTerms(affiliateId, userId);
        return NextResponse.json({ success: true });

      case "createLink":
        if (!affiliateId || !sellerId || !name) {
          return NextResponse.json(
            { error: "Affiliate ID, seller ID, and name are required" },
            { status: 400 }
          );
        }

        const link = await AffiliateService.createAffiliateLink(
          affiliateId,
          sellerId,
          name,
          productId,
          commissionRate
        );

        return NextResponse.json(link);

      case "recordClick":
        if (!affiliateId || !sellerId) {
          return NextResponse.json(
            { error: "Affiliate ID and seller ID are required" },
            { status: 400 }
          );
        }

        // Get client IP and user agent
        const clientIp =
          req.headers.get("x-forwarded-for") ||
          req.headers.get("x-real-ip") ||
          req.headers.get("cf-connecting-ip") ||
          "unknown";

        const userAgent = req.headers.get("user-agent") || "";

        const click = await AffiliateService.recordClick(
          affiliateId,
          sellerId,
          productId,
          linkId,
          clientIp,
          userAgent,
          body.referrer
        );

        return NextResponse.json(click);

      case "recordConversion":
        if (
          !affiliateId ||
          !sellerId ||
          !body.orderId ||
          body.orderAmount === undefined ||
          body.commissionRate === undefined
        ) {
          return NextResponse.json(
            {
              error:
                "Affiliate ID, seller ID, order ID, order amount, and commission rate are required",
            },
            { status: 400 }
          );
        }

        const conversion = await AffiliateService.recordConversion(
          affiliateId,
          sellerId,
          productId,
          body.orderId,
          body.orderAmount,
          body.commissionRate
        );

        return NextResponse.json(conversion);

      case "requestPayout":
        if (!affiliateId || amount === undefined) {
          return NextResponse.json(
            { error: "Affiliate ID and amount are required" },
            { status: 400 }
          );
        }

        const payout = await AffiliateService.requestPayout(
          affiliateId,
          amount
        );
        return NextResponse.json(payout);

      case "updateStatus":
        if (!affiliateId || !status) {
          return NextResponse.json(
            { error: "Affiliate ID and status are required" },
            { status: 400 }
          );
        }

        // Check if user is admin or the seller
        const affiliateToUpdate =
          await AffiliateService.getAffiliate(affiliateId);
        if (!affiliateToUpdate) {
          return NextResponse.json(
            { error: "Affiliate not found" },
            { status: 404 }
          );
        }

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
          affiliateToUpdate.sellerId === userId;

        if (!isAuthorized) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        await AffiliateService.updateAffiliateStatus(
          affiliateId,
          status,
          userId,
          rejectionReason
        );
        return NextResponse.json({ success: true });

      case "updatePayoutStatus":
        if (!payoutId || !status) {
          return NextResponse.json(
            { error: "Payout ID and status are required" },
            { status: 400 }
          );
        }

        // Check if user is admin or finance
        const payoutUserDoc = await getDoc(doc(db, "users", userId));
        if (!payoutUserDoc.exists()) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }

        const payoutUserData = payoutUserDoc.data();
        const isPayoutAuthorized =
          payoutUserData.roles?.includes("admin") ||
          payoutUserData.roles?.includes("finance");

        if (!isPayoutAuthorized) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        await AffiliateService.updatePayoutStatus(
          payoutId,
          status,
          userId,
          body.transactionId,
          body.failureReason
        );

        return NextResponse.json({ success: true });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Affiliate operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform affiliate operation" },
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
    const affiliateId = searchParams.get("affiliateId");
    const sellerId = searchParams.get("sellerId");
    const linkId = searchParams.get("linkId");
    const slug = searchParams.get("slug");
    const payoutId = searchParams.get("payoutId");
    const days = parseInt(searchParams.get("days") || "30");
    const limit = parseInt(searchParams.get("limit") || "50");

    switch (action) {
      case "affiliate":
        if (!affiliateId) {
          return NextResponse.json(
            { error: "Affiliate ID is required" },
            { status: 400 }
          );
        }

        const affiliate = await AffiliateService.getAffiliate(affiliateId);

        // Check if user is authorized to view this affiliate
        if (!affiliate) {
          return NextResponse.json(
            { error: "Affiliate not found" },
            { status: 404 }
          );
        }

        const affiliateUserDoc = await getDoc(doc(db, "users", userId));
        if (!affiliateUserDoc.exists()) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }

        const affiliateUserData = affiliateUserDoc.data();
        const isAffiliateAuthorized =
          affiliateUserData.roles?.includes("admin") ||
          affiliate.userId === userId ||
          affiliate.sellerId === userId;

        if (!isAffiliateAuthorized) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        return NextResponse.json(affiliate);

      case "userAffiliates":
        const userAffiliates = await AffiliateService.getUserAffiliates(userId);
        return NextResponse.json(userAffiliates);

      case "sellerAffiliates":
        if (!sellerId) {
          return NextResponse.json(
            { error: "Seller ID is required" },
            { status: 400 }
          );
        }

        // Check if user is authorized to view seller affiliates
        const sellerUserDoc = await getDoc(doc(db, "users", userId));
        if (!sellerUserDoc.exists()) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }

        const sellerUserData = sellerUserDoc.data();
        const isSellerAuthorized =
          sellerUserData.roles?.includes("admin") || sellerId === userId;

        if (!isSellerAuthorized) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        const sellerAffiliates =
          await AffiliateService.getSellerAffiliates(sellerId);
        return NextResponse.json(sellerAffiliates);

      case "link":
        if (linkId) {
          const link = await AffiliateService.getAffiliateLink(linkId);
          return NextResponse.json(link || {});
        } else if (slug) {
          const linkBySlug =
            await AffiliateService.getAffiliateLinkBySlug(slug);
          return NextResponse.json(linkBySlug || {});
        } else {
          return NextResponse.json(
            { error: "Link ID or slug is required" },
            { status: 400 }
          );
        }

      case "links":
        if (!affiliateId) {
          return NextResponse.json(
            { error: "Affiliate ID is required" },
            { status: 400 }
          );
        }

        const links = await AffiliateService.getAffiliateLinks(affiliateId);
        return NextResponse.json(links);

      case "payouts":
        if (!affiliateId) {
          return NextResponse.json(
            { error: "Affiliate ID is required" },
            { status: 400 }
          );
        }

        // Check if user is authorized to view payouts
        const payoutAffiliate =
          await AffiliateService.getAffiliate(affiliateId);
        if (!payoutAffiliate) {
          return NextResponse.json(
            { error: "Affiliate not found" },
            { status: 404 }
          );
        }

        const payoutUserDoc2 = await getDoc(doc(db, "users", userId));
        if (!payoutUserDoc2.exists()) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }

        const payoutUserData2 = payoutUserDoc2.data();
        const isPayoutAuthorized2 =
          payoutUserData2.roles?.includes("admin") ||
          payoutUserData2.roles?.includes("finance") ||
          payoutAffiliate.userId === userId;

        if (!isPayoutAuthorized2) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        const payouts = await AffiliateService.getAffiliatePayouts(affiliateId);
        return NextResponse.json(payouts);

      case "stats":
        if (!affiliateId) {
          return NextResponse.json(
            { error: "Affiliate ID is required" },
            { status: 400 }
          );
        }

        // Check if user is authorized to view stats
        const statsAffiliate = await AffiliateService.getAffiliate(affiliateId);
        if (!statsAffiliate) {
          return NextResponse.json(
            { error: "Affiliate not found" },
            { status: 404 }
          );
        }

        const statsUserDoc = await getDoc(doc(db, "users", userId));
        if (!statsUserDoc.exists()) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }

        const statsUserData = statsUserDoc.data();
        const isStatsAuthorized =
          statsUserData.roles?.includes("admin") ||
          statsAffiliate.userId === userId ||
          statsAffiliate.sellerId === userId;

        if (!isStatsAuthorized) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        const stats = await AffiliateService.getAffiliateStats(
          affiliateId,
          days
        );
        return NextResponse.json(stats);

      case "top":
        if (!sellerId) {
          return NextResponse.json(
            { error: "Seller ID is required" },
            { status: 400 }
          );
        }

        // Check if user is authorized to view top affiliates
        const topUserDoc = await getDoc(doc(db, "users", userId));
        if (!topUserDoc.exists()) {
          return NextResponse.json(
            { error: "User not found" },
            { status: 404 }
          );
        }

        const topUserData = topUserDoc.data();
        const isTopAuthorized =
          topUserData.roles?.includes("admin") || sellerId === userId;

        if (!isTopAuthorized) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
        }

        const topAffiliates = await AffiliateService.getTopAffiliates(
          sellerId,
          limit
        );
        return NextResponse.json(topAffiliates);

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Affiliate fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch affiliate data" },
      { status: 500 }
    );
  }
}
