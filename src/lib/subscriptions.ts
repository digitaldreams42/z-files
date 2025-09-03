// Subscription and recurring billing service
import { db } from '@/lib/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  updateDoc,
  Timestamp
} from 'firebase/firestore';
import { Product, SubscriptionPlan, Order } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';
import { createOrder, updateOrder } from '@/lib/firestore';

// Create a subscription plan for a product
export async function createSubscriptionPlan(productId: string, planData: Omit<SubscriptionPlan, 'id'>) {
  const planId = `subplan_${uuidv4()}`;
  
  const subscriptionPlan = {
    id: planId,
    ...planData,
  };
  
  // In a real implementation, you would store this with the product in Firestore
  // For now, we'll just return the plan object
  return subscriptionPlan;
}

// Create a subscription order
export async function createSubscriptionOrder(
  buyerId: string,
  sellerId: string,
  subscriptionPlan: SubscriptionPlan,
  product: Product
) {
  const orderId = `order_${uuidv4()}`;
  
  const orderData: Omit<Order, 'orderId'> = {
    buyerId,
    sellerId,
    items: [
      {
        productId: product.productId,
        quantity: 1,
        price: product.price,
      },
    ],
    subtotal: product.price,
    tax: 0, // Would be calculated based on tax rules
    fees: 0, // Would be calculated based on platform/payment fees
    discounts: 0,
    total: product.price,
    currency: product.currency,
    status: 'pending',
    payment: {
      gateway: 'mobileMoney', // Would be determined by user selection
      txRef: '',
      status: 'pending',
    },
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  await createOrder(orderId, orderData);
  return orderId;
}

// Process subscription payment
export async function processSubscriptionPayment(orderId: string, paymentData: any) {
  try {
    // Update order with payment information
    await updateOrder(orderId, {
      status: 'paid',
      payment: {
        ...paymentData,
        status: 'success',
      },
      updatedAt: new Date(),
    });
    
    // Create or update subscription record
    // In a real implementation, you would create a subscription document in Firestore
    // that tracks the subscription status, renewal dates, etc.
    
    return { success: true };
  } catch (error) {
    console.error('Error processing subscription payment:', error);
    return { success: false, error };
  }
}

// Cancel subscription
export async function cancelSubscription(subscriptionId: string) {
  // In a real implementation, you would update the subscription status in Firestore
  // and schedule the cancellation
  
  // For now, we'll just simulate the operation
  console.log(`Subscription ${subscriptionId} cancelled`);
  return { success: true };
}

// Pause subscription
export async function pauseSubscription(subscriptionId: string) {
  // In a real implementation, you would update the subscription status in Firestore
  
  // For now, we'll just simulate the operation
  console.log(`Subscription ${subscriptionId} paused`);
  return { success: true };
}

// Resume subscription
export async function resumeSubscription(subscriptionId: string) {
  // In a real implementation, you would update the subscription status in Firestore
  
  // For now, we'll just simulate the operation
  console.log(`Subscription ${subscriptionId} resumed`);
  return { success: true };
}

// Calculate prorated amount for subscription changes
export function calculateProratedAmount(
  currentPlanPrice: number,
  newPlanPrice: number,
  billingCycle: 'month' | 'year',
  daysRemaining: number
): number {
  // Calculate the prorated difference
  const daysInCycle = billingCycle === 'month' ? 30 : 365;
  const currentDailyRate = currentPlanPrice / daysInCycle;
  const newDailyRate = newPlanPrice / daysInCycle;
  const proratedDifference = (newDailyRate - currentDailyRate) * daysRemaining;
  
  return Math.max(0, proratedDifference); // Don't charge negative amounts
}