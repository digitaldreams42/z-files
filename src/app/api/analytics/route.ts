// Next.js API route for fetching analytics data
import { NextRequest, NextResponse } from "next/server";

import { db, doc, getDoc } from "firebase/firestore";

import { AnalyticsService } from "@/lib/analytics/analytics.service";
import { auth } from "@/lib/firebase";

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

    // Check if user is a seller
    const userDoc = await getDoc(doc(db, "users", userId));
    if (!userDoc.exists()) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userData = userDoc.data();
    const roles = userData?.roles || [];

    if (!roles.includes("seller") && !roles.includes("admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const reportType = searchParams.get("type") || "overview";
    const sellerId = searchParams.get("sellerId") || userId;
    const productId = searchParams.get("productId") || undefined;
    const days = parseInt(searchParams.get("days") || "30");

    // Verify that non-admin users can only access their own data
    if (!roles.includes("admin") && sellerId !== userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    let result: any = {};

    switch (reportType) {
      case "overview":
        result = await getOverviewData(sellerId, days);
        break;
      case "revenue":
        result = await getRevenueData(sellerId, days);
        break;
      case "products":
        result = await getProductData(sellerId);
        break;
      case "affiliates":
        result = await getAffiliateData(sellerId);
        break;
      default:
        return NextResponse.json(
          { error: "Invalid report type" },
          { status: 400 }
        );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Analytics fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics data" },
      { status: 500 }
    );
  }
}

async function getOverviewData(sellerId: string, days: number) {
  try {
    // Get seller stats
    const sellerStats = await AnalyticsService.getSellerStats(sellerId);

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get daily stats for the period
    const dailyStats = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const stats = await AnalyticsService.getDailyStats(
        new Date(currentDate),
        sellerId
      );
      if (stats) {
        dailyStats.push(stats);
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Calculate totals
    const totalRevenue = dailyStats.reduce(
      (sum, stat) => sum + stat.metrics.revenue,
      0
    );
    const totalOrders = dailyStats.reduce(
      (sum, stat) => sum + stat.metrics.orders,
      0
    );
    const totalVisitors = dailyStats.reduce(
      (sum, stat) => sum + stat.metrics.visitors,
      0
    );
    const totalConversions = dailyStats.reduce(
      (sum, stat) => sum + stat.metrics.conversions,
      0
    );

    // Calculate conversion rate
    const conversionRate =
      totalVisitors > 0 ? (totalConversions / totalVisitors) * 100 : 0;

    // Calculate average order value
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return {
      sellerStats,
      totalRevenue,
      totalOrders,
      totalVisitors,
      conversionRate,
      averageOrderValue,
      dailyStats: dailyStats.slice(-30), // Last 30 days
    };
  } catch (error) {
    console.error("Error fetching overview data:", error);
    throw error;
  }
}

async function getRevenueData(sellerId: string, days: number) {
  try {
    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get revenue report
    const revenueData = await AnalyticsService.getRevenueReport(
      sellerId,
      startDate,
      endDate
    );

    // Calculate totals
    const totalRevenue = revenueData.reduce(
      (sum, data) => sum + data.revenue,
      0
    );

    return {
      revenueData,
      totalRevenue,
    };
  } catch (error) {
    console.error("Error fetching revenue data:", error);
    throw error;
  }
}

async function getProductData(sellerId: string) {
  try {
    // Get top products
    const topProducts = await AnalyticsService.getTopProducts(sellerId, 10);

    // Calculate totals
    const totalProducts = topProducts.length;
    const totalProductRevenue = topProducts.reduce(
      (sum, product) => sum + product.metrics.revenue,
      0
    );

    return {
      topProducts,
      totalProducts,
      totalProductRevenue,
    };
  } catch (error) {
    console.error("Error fetching product data:", error);
    throw error;
  }
}

async function getAffiliateData(sellerId: string) {
  try {
    // Get top affiliates
    const topAffiliates = await AnalyticsService.getTopAffiliates(sellerId, 10);

    // Calculate totals
    const totalAffiliates = topAffiliates.length;
    const totalAffiliateRevenue = topAffiliates.reduce(
      (sum, affiliate) => sum + affiliate.metrics.revenue,
      0
    );

    return {
      topAffiliates,
      totalAffiliates,
      totalAffiliateRevenue,
    };
  } catch (error) {
    console.error("Error fetching affiliate data:", error);
    throw error;
  }
}
