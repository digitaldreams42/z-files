// Payout management service
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, getDoc, getDocs, updateDoc, query, where, increment } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';
import { PaymentGatewayFactory } from '@/lib/payment-gateways';

// Create payout for seller or affiliate
export async function createPayout(payoutData: any) {
  try {
    const payoutId = doc(collection(db, 'payouts')).id;
    const payoutRef = doc(collection(db, 'payouts'), payoutId);
    
    const payout = {
      payoutId: payoutId,
      ...payoutData,
      status: 'pending', // pending, processing, completed, failed
      requestedAt: new Date(),
      updatedAt: new Date()
    };
    
    await setDoc(payoutRef, payout);
    
    return { success: true, payoutId: payoutId };
  } catch (error) {
    console.error('Error creating payout:', error);
    return { success: false, error: error.message };
  }
}

// Process payout
export async function processPayout(payoutId: string, processorId: string) {
  try {
    const payoutRef = doc(collection(db, 'payouts'), payoutId);
    const payoutSnap = await getDoc(payoutRef);
    
    if (!payoutSnap.exists()) {
      return { success: false, error: 'Payout not found' };
    }
    
    const payoutData: any = payoutSnap.data();
    
    // Update payout status to processing
    await updateDoc(payoutRef, {
      status: 'processing',
      processedBy: processorId,
      processingStartedAt: new Date(),
      updatedAt: new Date()
    });
    
    // Process the payout through the appropriate payment gateway
    const result = await executePayout(payoutData);
    
    if (result.success) {
      // Update payout status to completed
      await updateDoc(payoutRef, {
        status: 'completed',
        completedAt: new Date(),
        transactionId: result.transactionId,
        updatedAt: new Date()
      });
      
      // Update user's payout balance
      await updatePayoutBalance(payoutData, 'deduct');
    } else {
      // Update payout status to failed
      await updateDoc(payoutRef, {
        status: 'failed',
        failedAt: new Date(),
        failureReason: result.error,
        updatedAt: new Date()
      });
    }
    
    return result;
  } catch (error) {
    console.error('Error processing payout:', error);
    
    // Update payout status to failed
    await updateDoc(doc(collection(db, 'payouts'), payoutId), {
      status: 'failed',
      failedAt: new Date(),
      failureReason: error.message,
      updatedAt: new Date()
    });
    
    return { success: false, error: error.message };
  }
}

// Execute payout through payment gateway
async function executePayout(payoutData: any) {
  try {
    // Get payment gateway configuration
    const config = {
      'mobile-money': {
        // Mobile money configuration
      },
      'bank-transfer': {
        // Bank transfer configuration
      }
    }[payoutData.method];
    
    if (!config) {
      throw new Error(`Unsupported payout method: ${payoutData.method}`);
    }
    
    // Create payment gateway instance
    const paymentGateway = PaymentGatewayFactory.createGateway(payoutData.method, config);
    
    // Execute payout
    const result = await paymentGateway.payoutCreate({
      amount: payoutData.amount,
      recipient: payoutData.recipient,
      reason: `Payout for ${payoutData.userId}`
    });
    
    return result;
  } catch (error) {
    console.error('Error executing payout:', error);
    return { success: false, error: error.message };
  }
}

// Update payout balance
async function updatePayoutBalance(payoutData: any, operation: 'add' | 'deduct') {
  try {
    const userRef = doc(collection(db, 'users'), payoutData.userId);
    
    if (operation === 'deduct') {
      await updateDoc(userRef, {
        'payoutBalance': increment(-payoutData.amount),
        'totalPayouts': increment(payoutData.amount),
        updatedAt: new Date()
      });
    } else {
      await updateDoc(userRef, {
        'payoutBalance': increment(payoutData.amount),
        updatedAt: new Date()
      });
    }
    
    return { success: true };
  } catch (error) {
    console.error('Error updating payout balance:', error);
    return { success: false, error: error.message };
  }
}

// Get user payout history
export async function getUserPayoutHistory(userId: string, limit: number = 50) {
  try {
    const payoutsQuery = query(
      collection(db, 'payouts'),
      where('userId', '==', userId),
      orderBy('requestedAt', 'desc'),
      limit(limit)
    );
    
    const payoutsSnapshot = await getDocs(payoutsQuery);
    const payouts: any[] = [];
    
    payoutsSnapshot.forEach((doc) => {
      payouts.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, data: payouts };
  } catch (error) {
    console.error('Error getting user payout history:', error);
    return { success: false, error: error.message };
  }
}

// Get pending payouts
export async function getPendingPayouts(limit: number = 100) {
  try {
    const payoutsQuery = query(
      collection(db, 'payouts'),
      where('status', '==', 'pending'),
      orderBy('requestedAt', 'asc'),
      limit(limit)
    );
    
    const payoutsSnapshot = await getDocs(payoutsQuery);
    const payouts: any[] = [];
    
    payoutsSnapshot.forEach((doc) => {
      payouts.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, data: payouts };
  } catch (error) {
    console.error('Error getting pending payouts:', error);
    return { success: false, error: error.message };
  }
}

// Generate payout statement
export async function generatePayoutStatement(userId: string, startDate: Date, endDate: Date) {
  try {
    const payoutsQuery = query(
      collection(db, 'payouts'),
      where('userId', '==', userId),
      where('requestedAt', '>=', startDate),
      where('requestedAt', '<=', endDate)
    );
    
    const payoutsSnapshot = await getDocs(payoutsQuery);
    const payouts: any[] = [];
    
    payoutsSnapshot.forEach((doc) => {
      payouts.push({ id: doc.id, ...doc.data() });
    });
    
    // Generate statement ID
    const statementId = `stmt_${userId}_${startDate.getTime()}_${endDate.getTime()}`;
    
    // In a real implementation, you would generate a PDF statement
    // For now, we'll create a mock statement URL
    const statementUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/statements/${statementId}`;
    
    // Save statement record
    const statementRef = doc(collection(db, 'payout_statements'), statementId);
    await setDoc(statementRef, {
      statementId: statementId,
      userId: userId,
      startDate: startDate,
      endDate: endDate,
      payouts: payouts,
      totalAmount: payouts.reduce((sum, payout) => sum + payout.amount, 0),
      generatedAt: new Date()
    });
    
    return { success: true, statementUrl: statementUrl, statementId: statementId };
  } catch (error) {
    console.error('Error generating payout statement:', error);
    return { success: false, error: error.message };
  }
}

// Export TPIN/1099 data
export async function exportTPINData(year: number) {
  try {
    // Get all sellers with completed payouts for the year
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);
    
    const payoutsQuery = query(
      collection(db, 'payouts'),
      where('status', '==', 'completed'),
      where('completedAt', '>=', startDate),
      where('completedAt', '<=', endDate)
    );
    
    const payoutsSnapshot = await getDocs(payoutsQuery);
    const sellerPayouts: { [key: string]: any[] } = {};
    
    // Group payouts by seller
    payoutsSnapshot.forEach((doc) => {
      const payoutData: any = doc.data();
      const sellerId = payoutData.sellerId || payoutData.userId;
      
      if (!sellerPayouts[sellerId]) {
        sellerPayouts[sellerId] = [];
      }
      
      sellerPayouts[sellerId].push(payoutData);
    });
    
    // Get seller information and calculate totals
    const tpinData: any[] = [];
    
    for (const sellerId in sellerPayouts) {
      const sellerRef = doc(collection(db, 'sellers'), sellerId);
      const sellerSnap = await getDoc(sellerRef);
      
      if (sellerSnap.exists()) {
        const sellerData: any = sellerSnap.data();
        const payouts = sellerPayouts[sellerId];
        const totalPayouts = payouts.reduce((sum, payout) => sum + payout.amount, 0);
        
        tpinData.push({
          sellerId: sellerId,
          sellerName: sellerData.profile?.displayName,
          tpIn: sellerData.kyc?.tpin,
          totalPayouts: totalPayouts,
          payoutCount: payouts.length
        });
      }
    }
    
    return { success: true, data: tpinData };
  } catch (error) {
    console.error('Error exporting TPIN data:', error);
    return { success: false, error: error.message };
  }
}

// Schedule automatic payouts
export async function scheduleAutomaticPayouts() {
  try {
    // Get all sellers with automatic payout enabled
    const sellersQuery = query(
      collection(db, 'sellers'),
      where('payout.schedule', '!=', null)
    );
    
    const sellersSnapshot = await getDocs(sellersQuery);
    
    const scheduledPayouts: any[] = [];
    
    for (const sellerDoc of sellersSnapshot.docs) {
      const sellerData: any = sellerDoc.data();
      const sellerId = sellerDoc.id;
      
      // Check if it's time for a payout based on schedule
      if (shouldProcessPayout(sellerData.payout.schedule)) {
        // Get seller's payout balance
        const userRef = doc(collection(db, 'users'), sellerId);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const userData: any = userSnap.data();
          const balance = userData.payoutBalance || 0;
          
          // Only process if balance is above minimum threshold (e.g., 100 ZMW)
          if (balance >= 100) {
            // Create payout record
            const payoutResult = await createPayout({
              userId: sellerId,
              amount: balance,
              method: sellerData.payout.defaultMethod,
              recipient: sellerData.payout.recipient,
              schedule: sellerData.payout.schedule,
              type: 'automatic'
            });
            
            if (payoutResult.success) {
              scheduledPayouts.push({
                sellerId: sellerId,
                payoutId: payoutResult.payoutId,
                amount: balance
              });
            }
          }
        }
      }
    }
    
    return { success: true, scheduledPayouts: scheduledPayouts };
  } catch (error) {
    console.error('Error scheduling automatic payouts:', error);
    return { success: false, error: error.message };
  }
}

// Check if it's time to process payout based on schedule
function shouldProcessPayout(schedule: string): boolean {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
  const dayOfMonth = today.getDate();
  
  switch (schedule) {
    case 'weekly':
      // Process on Mondays
      return dayOfWeek === 1;
    case 'biweekly':
      // Process on the 1st and 15th of each month
      return dayOfMonth === 1 || dayOfMonth === 15;
    case 'monthly':
      // Process on the 1st of each month
      return dayOfMonth === 1;
    default:
      return false;
  }
}