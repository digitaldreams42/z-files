// Affiliate tracking service
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, getDoc, getDocs, query, where, updateDoc, increment } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

// Track affiliate click
export async function trackAffiliateClick(affiliateId: string, sellerId: string, productId: string | null, req: any) {
  try {
    const clickId = uuidv4();
    const clickRef = doc(collection(db, 'clicks'), clickId);
    
    const clickData = {
      clickId: clickId,
      affiliateId: affiliateId,
      sellerId: sellerId,
      productId: productId,
      ip: req.headers['x-forwarded-for'] || req.connection.remoteAddress,
      ua: req.headers['user-agent'],
      ref: req.headers['referer'],
      timestamp: new Date()
    };
    
    await setDoc(clickRef, clickData);
    
    return { success: true, clickId: clickId };
  } catch (error) {
    console.error('Error tracking affiliate click:', error);
    return { success: false, error: error.message };
  }
}

// Get affiliate link for product
export async function getAffiliateLink(affiliateId: string, productId: string) {
  try {
    // Generate a unique tracking link
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const affiliateLink = `${baseUrl}/products/${productId}?ref=${affiliateId}`;
    
    return { success: true, link: affiliateLink };
  } catch (error) {
    console.error('Error generating affiliate link:', error);
    return { success: false, error: error.message };
  }
}

// Record affiliate conversion
export async function recordAffiliateConversion(affiliateId: string, orderId: string, amount: number, commissionRate: number) {
  try {
    // Calculate commission amount
    const commissionAmount = amount * commissionRate;
    
    // Update affiliate earnings
    const affiliateRef = doc(collection(db, 'affiliates'), affiliateId);
    
    await updateDoc(affiliateRef, {
      'payouts.due': increment(commissionAmount),
      updatedAt: new Date()
    });
    
    // Log the conversion
    const conversionId = uuidv4();
    const conversionRef = doc(collection(db, 'affiliate_conversions'), conversionId);
    
    await setDoc(conversionRef, {
      conversionId: conversionId,
      affiliateId: affiliateId,
      orderId: orderId,
      amount: amount,
      commissionAmount: commissionAmount,
      commissionRate: commissionRate,
      timestamp: new Date()
    });
    
    return { success: true, commissionAmount: commissionAmount };
  } catch (error) {
    console.error('Error recording affiliate conversion:', error);
    return { success: false, error: error.message };
  }
}

// Get affiliate stats
export async function getAffiliateStats(affiliateId: string) {
  try {
    // Get total clicks
    const clicksQuery = query(
      collection(db, 'clicks'),
      where('affiliateId', '==', affiliateId)
    );
    
    const clicksSnapshot = await getDocs(clicksQuery);
    const totalClicks = clicksSnapshot.size;
    
    // Get conversions
    const conversionsQuery = query(
      collection(db, 'affiliate_conversions'),
      where('affiliateId', '==', affiliateId)
    );
    
    const conversionsSnapshot = await getDocs(conversionsQuery);
    const totalConversions = conversionsSnapshot.size;
    
    // Calculate conversion rate
    const conversionRate = totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0;
    
    // Calculate earnings
    let totalEarnings = 0;
    let pendingEarnings = 0;
    
    conversionsSnapshot.forEach((doc) => {
      const data: any = doc.data();
      totalEarnings += data.commissionAmount;
    });
    
    // Get affiliate document for pending earnings
    const affiliateRef = doc(collection(db, 'affiliates'), affiliateId);
    const affiliateSnap = await getDoc(affiliateRef);
    
    if (affiliateSnap.exists()) {
      const affiliateData: any = affiliateSnap.data();
      pendingEarnings = affiliateData.payouts?.due || 0;
    }
    
    return {
      success: true,
      data: {
        totalClicks,
        totalConversions,
        conversionRate,
        totalEarnings,
        pendingEarnings
      }
    };
  } catch (error) {
    console.error('Error getting affiliate stats:', error);
    return { success: false, error: error.message };
  }
}

// Create affiliate cookie
export function createAffiliateCookie(affiliateId: string, res: any) {
  // Set cookie to expire in 30 days
  const expires = new Date();
  expires.setDate(expires.getDate() + 30);
  
  res.cookie('affiliateId', affiliateId, {
    expires: expires,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  });
}

// Get affiliate ID from cookie
export function getAffiliateIdFromCookie(req: any): string | null {
  return req.cookies.affiliateId || null;
}