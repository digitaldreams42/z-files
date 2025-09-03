// Refund and dispute resolution service
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, getDoc, updateDoc, query, where, increment } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';
import { PaymentGatewayFactory } from '@/lib/payment-gateways';

// Request refund
export async function requestRefund(refundData: any) {
  try {
    const refundId = doc(collection(db, 'refund_requests')).id;
    const refundRef = doc(collection(db, 'refund_requests'), refundId);
    
    const refundRequest = {
      refundId: refundId,
      ...refundData,
      status: 'pending', // pending, approved, rejected, processed, failed
      requestedAt: new Date(),
      updatedAt: new Date()
    };
    
    await setDoc(refundRef, refundRequest);
    
    return { success: true, refundId: refundId };
  } catch (error) {
    console.error('Error requesting refund:', error);
    return { success: false, error: error.message };
  }
}

// Process refund
export async function processRefund(refundId: string, processorId: string) {
  try {
    const refundRef = doc(collection(db, 'refund_requests'), refundId);
    const refundSnap = await getDoc(refundRef);
    
    if (!refundSnap.exists()) {
      return { success: false, error: 'Refund request not found' };
    }
    
    const refundData: any = refundSnap.data();
    
    // Update refund status to processing
    await updateDoc(refundRef, {
      status: 'processing',
      processedBy: processorId,
      processingStartedAt: new Date(),
      updatedAt: new Date()
    });
    
    // Process the refund through the appropriate payment gateway
    const result = await executeRefund(refundData);
    
    if (result.success) {
      // Update refund status to processed
      await updateDoc(refundRef, {
        status: 'processed',
        processedAt: new Date(),
        transactionId: result.refundId,
        updatedAt: new Date()
      });
      
      // Update order status
      await updateOrderStatus(refundData.orderId, 'refunded');
      
      // Revoke access to digital products
      await revokeDigitalProductAccess(refundData.orderId);
    } else {
      // Update refund status to failed
      await updateDoc(refundRef, {
        status: 'failed',
        failedAt: new Date(),
        failureReason: result.error,
        updatedAt: new Date()
      });
    }
    
    return result;
  } catch (error) {
    console.error('Error processing refund:', error);
    
    // Update refund status to failed
    await updateDoc(doc(collection(db, 'refund_requests'), refundId), {
      status: 'failed',
      failedAt: new Date(),
      failureReason: error.message,
      updatedAt: new Date()
    });
    
    return { success: false, error: error.message };
  }
}

// Execute refund through payment gateway
async function executeRefund(refundData: any) {
  try {
    // Get payment information
    const paymentRef = doc(collection(db, 'payments'), refundData.paymentId);
    const paymentSnap = await getDoc(paymentRef);
    
    if (!paymentSnap.exists()) {
      throw new Error('Payment not found');
    }
    
    const paymentData: any = paymentSnap.data();
    
    // Get payment gateway configuration
    const config = {
      'mobile-money': {
        // Mobile money configuration
      },
      'paystack': {
        secretKey: process.env.PAYSTACK_SECRET_KEY
      },
      'flutterwave': {
        publicKey: process.env.NEXT_PUBLIC_FLUTTERWAVE_KEY,
        secretKey: process.env.FLUTTERWAVE_SECRET_KEY
      }
    }[paymentData.gateway];
    
    if (!config) {
      throw new Error(`Unsupported payment gateway: ${paymentData.gateway}`);
    }
    
    // Create payment gateway instance
    const paymentGateway = PaymentGatewayFactory.createGateway(paymentData.gateway, config);
    
    // Execute refund
    const result = await paymentGateway.refund(
      paymentData.paymentId,
      refundData.amount
    );
    
    return result;
  } catch (error) {
    console.error('Error executing refund:', error);
    return { success: false, error: error.message };
  }
}

// Update order status
async function updateOrderStatus(orderId: string, status: string) {
  try {
    const orderRef = doc(collection(db, 'orders'), orderId);
    await updateDoc(orderRef, {
      status: status,
      updatedAt: new Date()
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error updating order status:', error);
    return { success: false, error: error.message };
  }
}

// Revoke access to digital products
async function revokeDigitalProductAccess(orderId: string) {
  try {
    // This would revoke access to any digital products associated with the order
    // Implementation would depend on how access is managed in your system
    console.log(`Access revoked for order ${orderId}`);
    
    // Update order to indicate access has been revoked
    const orderRef = doc(collection(db, 'orders'), orderId);
    await updateDoc(orderRef, {
      accessRevoked: true,
      accessRevokedAt: new Date(),
      updatedAt: new Date()
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error revoking digital product access:', error);
    return { success: false, error: error.message };
  }
}

// Handle chargeback
export async function handleChargeback(chargebackData: any) {
  try {
    const chargebackId = doc(collection(db, 'chargebacks')).id;
    const chargebackRef = doc(collection(db, 'chargebacks'), chargebackId);
    
    const chargeback = {
      chargebackId: chargebackId,
      ...chargebackData,
      status: 'pending', // pending, disputed, resolved, rejected
      reportedAt: new Date(),
      updatedAt: new Date()
    };
    
    await setDoc(chargebackRef, chargeback);
    
    // Lock access to digital products immediately
    if (chargebackData.orderId) {
      await lockDigitalProductAccess(chargebackData.orderId);
    }
    
    return { success: true, chargebackId: chargebackId };
  } catch (error) {
    console.error('Error handling chargeback:', error);
    return { success: false, error: error.message };
  }
}

// Lock access to digital products
async function lockDigitalProductAccess(orderId: string) {
  try {
    // This would lock access to any digital products associated with the order
    // Implementation would depend on how access is managed in your system
    console.log(`Access locked for order ${orderId}`);
    
    // Update order status
    const orderRef = doc(collection(db, 'orders'), orderId);
    await updateDoc(orderRef, {
      accessLocked: true,
      accessLockedAt: new Date(),
      updatedAt: new Date()
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error locking digital product access:', error);
    return { success: false, error: error.message };
  }
}

// Resolve chargeback
export async function resolveChargeback(chargebackId: string, resolution: string, resolverId: string, notes: string = '') {
  try {
    const chargebackRef = doc(collection(db, 'chargebacks'), chargebackId);
    const chargebackSnap = await getDoc(chargebackRef);
    
    if (!chargebackSnap.exists()) {
      return { success: false, error: 'Chargeback not found' };
    }
    
    const chargebackData: any = chargebackSnap.data();
    
    // Update chargeback status
    await updateDoc(chargebackRef, {
      status: resolution, // resolved, rejected
      resolvedAt: new Date(),
      resolvedBy: resolverId,
      resolutionNotes: notes,
      updatedAt: new Date()
    });
    
    // If chargeback is rejected, unlock access to digital products
    if (resolution === 'rejected' && chargebackData.orderId) {
      await unlockDigitalProductAccess(chargebackData.orderId);
    }
    
    return { success: true, chargebackId: chargebackId };
  } catch (error) {
    console.error('Error resolving chargeback:', error);
    return { success: false, error: error.message };
  }
}

// Unlock access to digital products
async function unlockDigitalProductAccess(orderId: string) {
  try {
    // This would unlock access to any digital products associated with the order
    // Implementation would depend on how access is managed in your system
    console.log(`Access unlocked for order ${orderId}`);
    
    // Update order status
    const orderRef = doc(collection(db, 'orders'), orderId);
    await updateDoc(orderRef, {
      accessLocked: false,
      accessUnlockedAt: new Date(),
      updatedAt: new Date()
    });
    
    return { success: true };
  } catch (error) {
    console.error('Error unlocking digital product access:', error);
    return { success: false, error: error.message };
  }
}

// Upload evidence for dispute
export async function uploadDisputeEvidence(chargebackId: string, evidenceData: any) {
  try {
    // In a real implementation, you would upload files to storage and save references
    // For now, we'll just update the chargeback record with evidence information
    
    const chargebackRef = doc(collection(db, 'chargebacks'), chargebackId);
    await updateDoc(chargebackRef, {
      evidence: evidenceData,
      evidenceUploadedAt: new Date(),
      updatedAt: new Date()
    });
    
    return { success: true, chargebackId: chargebackId };
  } catch (error) {
    console.error('Error uploading dispute evidence:', error);
    return { success: false, error: error.message };
  }
}

// Get refund requests for user
export async function getUserRefundRequests(userId: string, limit: number = 50) {
  try {
    const refundsQuery = query(
      collection(db, 'refund_requests'),
      where('userId', '==', userId),
      orderBy('requestedAt', 'desc'),
      limit(limit)
    );
    
    const refundsSnapshot = await getDocs(refundsQuery);
    const refunds: any[] = [];
    
    refundsSnapshot.forEach((doc) => {
      refunds.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, data: refunds };
  } catch (error) {
    console.error('Error getting user refund requests:', error);
    return { success: false, error: error.message };
  }
}

// Get chargebacks for seller
export async function getSellerChargebacks(sellerId: string, limit: number = 50) {
  try {
    const chargebacksQuery = query(
      collection(db, 'chargebacks'),
      where('sellerId', '==', sellerId),
      orderBy('reportedAt', 'desc'),
      limit(limit)
    );
    
    const chargebacksSnapshot = await getDocs(chargebacksQuery);
    const chargebacks: any[] = [];
    
    chargebacksSnapshot.forEach((doc) => {
      chargebacks.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, data: chargebacks };
  } catch (error) {
    console.error('Error getting seller chargebacks:', error);
    return { success: false, error: error.message };
  }
}

// Approve refund request (seller action)
export async function approveRefundRequest(refundId: string, sellerId: string) {
  try {
    const refundRef = doc(collection(db, 'refund_requests'), refundId);
    const refundSnap = await getDoc(refundRef);
    
    if (!refundSnap.exists()) {
      return { success: false, error: 'Refund request not found' };
    }
    
    const refundData: any = refundSnap.data();
    
    // Verify that the seller is authorized to approve this refund
    const orderRef = doc(collection(db, 'orders'), refundData.orderId);
    const orderSnap = await getDoc(orderRef);
    
    if (!orderSnap.exists()) {
      return { success: false, error: 'Order not found' };
    }
    
    const orderData: any = orderSnap.data();
    
    if (orderData.sellerId !== sellerId) {
      return { success: false, error: 'Unauthorized to approve this refund' };
    }
    
    // Update refund status to approved
    await updateDoc(refundRef, {
      status: 'approved',
      approvedBy: sellerId,
      approvedAt: new Date(),
      updatedAt: new Date()
    });
    
    return { success: true, refundId: refundId };
  } catch (error) {
    console.error('Error approving refund request:', error);
    return { success: false, error: error.message };
  }
}

// Reject refund request (seller action)
export async function rejectRefundRequest(refundId: string, sellerId: string, reason: string) {
  try {
    const refundRef = doc(collection(db, 'refund_requests'), refundId);
    const refundSnap = await getDoc(refundRef);
    
    if (!refundSnap.exists()) {
      return { success: false, error: 'Refund request not found' };
    }
    
    const refundData: any = refundSnap.data();
    
    // Verify that the seller is authorized to reject this refund
    const orderRef = doc(collection(db, 'orders'), refundData.orderId);
    const orderSnap = await getDoc(orderRef);
    
    if (!orderSnap.exists()) {
      return { success: false, error: 'Order not found' };
    }
    
    const orderData: any = orderSnap.data();
    
    if (orderData.sellerId !== sellerId) {
      return { success: false, error: 'Unauthorized to reject this refund' };
    }
    
    // Update refund status to rejected
    await updateDoc(refundRef, {
      status: 'rejected',
      rejectedBy: sellerId,
      rejectedAt: new Date(),
      rejectionReason: reason,
      updatedAt: new Date()
    });
    
    return { success: true, refundId: refundId };
  } catch (error) {
    console.error('Error rejecting refund request:', error);
    return { success: false, error: error.message };
  }
}