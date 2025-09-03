// Affiliate service
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";

import { db } from "@/lib/firebase";

// Track affiliate click
export async function trackAffiliateClick(
  affiliateId: string,
  sellerId: string,
  productId: string | null,
  req: any
) {
  try {
    const clickId = uuidv4();
    const clickRef = doc(collection(db, "clicks"), clickId);

    const clickData = {
      clickId: clickId,
      affiliateId: affiliateId,
      sellerId: sellerId,
      productId: productId,
      ip: req.headers["x-forwarded-for"] || req.connection.remoteAddress,
      ua: req.headers["user-agent"],
      ref: req.headers["referer"],
      timestamp: Timestamp.now(),
    };

    await setDoc(clickRef, clickData);

    return { success: true, clickId: clickId };
  } catch (error) {
    console.error("Error tracking affiliate click:", error);
    return { success: false, error: error.message };
  }
}

// Get affiliate link for product
export async function getAffiliateLink(affiliateId: string, productId: string) {
  try {
    // In a real implementation, this would generate a unique tracking link
    // For now, we'll return a mock URL
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const affiliateLink = `${baseUrl}/products/${productId}?ref=${affiliateId}`;

    return { success: true, link: affiliateLink };
  } catch (error) {
    console.error("Error generating affiliate link:", error);
    return { success: false, error: error.message };
  }
}

// Record affiliate conversion
export async function recordAffiliateConversion(
  affiliateId: string,
  orderId: string,
  amount: number,
  commissionRate: number
) {
  try {
    // Update affiliate earnings
    const affiliateRef = doc(collection(db, "affiliates"), affiliateId);
    const commissionAmount = amount * commissionRate;

    // In a real implementation, you would update the affiliate document
    // For now, we'll just log it
    console.log("Affiliate conversion recorded:", {
      affiliateId,
      orderId,
      amount,
      commissionAmount,
    });

    return { success: true, commissionAmount: commissionAmount };
  } catch (error) {
    console.error("Error recording affiliate conversion:", error);
    return { success: false, error: error.message };
  }
}

// Get affiliate stats
export async function getAffiliateStats(affiliateId: string) {
  try {
    // Get total clicks
    const clicksQuery = query(
      collection(db, "clicks"),
      where("affiliateId", "==", affiliateId)
    );

    const clicksSnapshot = await getDocs(clicksQuery);
    const totalClicks = clicksSnapshot.size;

    // Get conversions (simplified - in reality you'd need to join with orders)
    // For now, we'll mock this data
    const totalConversions = Math.floor(totalClicks * 0.03); // 3% conversion rate
    const conversionRate =
      totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0;

    // Mock earnings data
    const totalEarnings = totalConversions * 12.5; // Average commission per conversion
    const pendingEarnings = totalEarnings * 0.25; // 25% pending (assuming 30-day settlement)

    return {
      success: true,
      data: {
        totalClicks,
        totalConversions,
        conversionRate,
        totalEarnings,
        pendingEarnings,
      },
    };
  } catch (error) {
    console.error("Error getting affiliate stats:", error);
    return { success: false, error: error.message };
  }
}

export default {
  trackAffiliateClick,
  getAffiliateLink,
  recordAffiliateConversion,
  getAffiliateStats,
};
