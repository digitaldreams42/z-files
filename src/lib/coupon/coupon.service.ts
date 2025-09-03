// Coupon service
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, getDoc, getDocs, updateDoc, query, where, orderBy, limit } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

// Create coupon
export async function createCoupon(couponData: any) {
  try {
    const couponId = uuidv4();
    const couponRef = doc(collection(db, 'coupons'), couponId);
    
    const coupon = {
      couponId: couponId,
      ...couponData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await setDoc(couponRef, coupon);
    
    return { success: true, couponId: couponId };
  } catch (error) {
    console.error('Error creating coupon:', error);
    return { success: false, error: error.message };
  }
}

// Get coupon by code
export async function getCouponByCode(code: string) {
  try {
    const couponsQuery = query(
      collection(db, 'coupons'),
      where('code', '==', code),
      where('expiresAt', '>', new Date()),
      limit(1)
    );
    
    const couponsSnapshot = await getDocs(couponsQuery);
    
    if (!couponsSnapshot.empty) {
      const couponDoc = couponsSnapshot.docs[0];
      return { success: true, data: { id: couponDoc.id, ...couponDoc.data() } };
    } else {
      return { success: false, error: 'Coupon not found or expired' };
    }
  } catch (error) {
    console.error('Error getting coupon by code:', error);
    return { success: false, error: error.message };
  }
}

// Apply coupon to order
export async function applyCouponToOrder(couponCode: string, orderAmount: number) {
  try {
    const couponResult = await getCouponByCode(couponCode);
    
    if (!couponResult.success) {
      return couponResult;
    }
    
    const coupon: any = couponResult.data;
    
    // Check if coupon has reached max redemptions
    if (coupon.redemptionCount >= coupon.maxRedemptions) {
      return { success: false, error: 'Coupon has reached maximum redemptions' };
    }
    
    // Calculate discount
    let discountAmount = 0;
    
    if (coupon.type === 'percentage') {
      discountAmount = orderAmount * (coupon.value / 100);
    } else if (coupon.type === 'fixed') {
      discountAmount = Math.min(coupon.value, orderAmount); // Don't allow discount to exceed order amount
    }
    
    return { 
      success: true, 
      data: { 
        discountAmount: discountAmount,
        coupon: coupon
      } 
    };
  } catch (error) {
    console.error('Error applying coupon to order:', error);
    return { success: false, error: error.message };
  }
}

// Update coupon redemption count
export async function updateCouponRedemptionCount(couponId: string) {
  try {
    const couponRef = doc(db, 'coupons', couponId);
    
    // In a real implementation, you would use Firestore's increment function
    // For now, we'll just update the count
    const couponSnap = await getDoc(couponRef);
    
    if (couponSnap.exists()) {
      const couponData: any = couponSnap.data();
      await updateDoc(couponRef, {
        redemptionCount: (couponData.redemptionCount || 0) + 1,
        updatedAt: new Date()
      });
      
      return { success: true };
    } else {
      return { success: false, error: 'Coupon not found' };
    }
  } catch (error) {
    console.error('Error updating coupon redemption count:', error);
    return { success: false, error: error.message };
  }
}

export default {
  createCoupon,
  getCouponByCode,
  applyCouponToOrder,
  updateCouponRedemptionCount
};