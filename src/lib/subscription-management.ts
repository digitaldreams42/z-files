// Subscription management service
import {
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";

import { db } from "@/lib/firebase";

// Create a new subscription plan
export async function createSubscriptionPlan(planData: any) {
  try {
    const planId = doc(collection(db, "subscription_plans")).id;
    const planRef = doc(collection(db, "subscription_plans"), planId);

    const plan = {
      planId: planId,
      ...planData,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(planRef, plan);

    return { success: true, planId: planId };
  } catch (error) {
    console.error("Error creating subscription plan:", error);
    return { success: false, error: error.message };
  }
}

// Get subscription plan by ID
export async function getSubscriptionPlan(planId: string) {
  try {
    const planRef = doc(collection(db, "subscription_plans"), planId);
    const planSnap = await getDoc(planRef);

    if (planSnap.exists()) {
      return { success: true, data: { id: planSnap.id, ...planSnap.data() } };
    } else {
      return { success: false, error: "Subscription plan not found" };
    }
  } catch (error) {
    console.error("Error getting subscription plan:", error);
    return { success: false, error: error.message };
  }
}

// Get all subscription plans for a product
export async function getProductSubscriptionPlans(productId: string) {
  try {
    const plansQuery = query(
      collection(db, "subscription_plans"),
      where("productId", "==", productId)
    );

    const plansSnapshot = await getDocs(plansQuery);
    const plans: any[] = [];

    plansSnapshot.forEach((doc) => {
      plans.push({ id: doc.id, ...doc.data() });
    });

    return { success: true, data: plans };
  } catch (error) {
    console.error("Error getting product subscription plans:", error);
    return { success: false, error: error.message };
  }
}

// Create a new subscription
export async function createSubscription(subscriptionData: any) {
  try {
    const subscriptionId = doc(collection(db, "subscriptions")).id;
    const subscriptionRef = doc(
      collection(db, "subscriptions"),
      subscriptionId
    );

    const subscription = {
      subscriptionId: subscriptionId,
      ...subscriptionData,
      status: "active",
      currentPeriodStart: new Date(),
      currentPeriodEnd: calculatePeriodEnd(
        new Date(),
        subscriptionData.billingCycle
      ),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await setDoc(subscriptionRef, subscription);

    return { success: true, subscriptionId: subscriptionId };
  } catch (error) {
    console.error("Error creating subscription:", error);
    return { success: false, error: error.message };
  }
}

// Calculate period end date
function calculatePeriodEnd(startDate: Date, billingCycle: string): Date {
  const date = new Date(startDate);

  switch (billingCycle) {
    case "daily":
      date.setDate(date.getDate() + 1);
      break;
    case "weekly":
      date.setDate(date.getDate() + 7);
      break;
    case "monthly":
      date.setMonth(date.getMonth() + 1);
      break;
    case "yearly":
      date.setFullYear(date.getFullYear() + 1);
      break;
    default:
      throw new Error("Invalid billing cycle");
  }

  return date;
}

// Get subscription by ID
export async function getSubscription(subscriptionId: string) {
  try {
    const subscriptionRef = doc(
      collection(db, "subscriptions"),
      subscriptionId
    );
    const subscriptionSnap = await getDoc(subscriptionRef);

    if (subscriptionSnap.exists()) {
      return {
        success: true,
        data: { id: subscriptionSnap.id, ...subscriptionSnap.data() },
      };
    } else {
      return { success: false, error: "Subscription not found" };
    }
  } catch (error) {
    console.error("Error getting subscription:", error);
    return { success: false, error: error.message };
  }
}

// Get user subscriptions
export async function getUserSubscriptions(userId: string) {
  try {
    const subscriptionsQuery = query(
      collection(db, "subscriptions"),
      where("userId", "==", userId)
    );

    const subscriptionsSnapshot = await getDocs(subscriptionsQuery);
    const subscriptions: any[] = [];

    subscriptionsSnapshot.forEach((doc) => {
      subscriptions.push({ id: doc.id, ...doc.data() });
    });

    return { success: true, data: subscriptions };
  } catch (error) {
    console.error("Error getting user subscriptions:", error);
    return { success: false, error: error.message };
  }
}

// Cancel subscription
export async function cancelSubscription(subscriptionId: string) {
  try {
    const subscriptionRef = doc(
      collection(db, "subscriptions"),
      subscriptionId
    );

    await updateDoc(subscriptionRef, {
      status: "cancelled",
      cancelledAt: new Date(),
      updatedAt: new Date(),
    });

    return { success: true, subscriptionId: subscriptionId };
  } catch (error) {
    console.error("Error cancelling subscription:", error);
    return { success: false, error: error.message };
  }
}

// Pause subscription
export async function pauseSubscription(subscriptionId: string) {
  try {
    const subscriptionRef = doc(
      collection(db, "subscriptions"),
      subscriptionId
    );

    await updateDoc(subscriptionRef, {
      status: "paused",
      pausedAt: new Date(),
      updatedAt: new Date(),
    });

    return { success: true, subscriptionId: subscriptionId };
  } catch (error) {
    console.error("Error pausing subscription:", error);
    return { success: false, error: error.message };
  }
}

// Resume subscription
export async function resumeSubscription(subscriptionId: string) {
  try {
    const subscriptionRef = doc(
      collection(db, "subscriptions"),
      subscriptionId
    );

    const subscriptionSnap = await getDoc(subscriptionRef);
    if (!subscriptionSnap.exists()) {
      return { success: false, error: "Subscription not found" };
    }

    const subscription: any = subscriptionSnap.data();

    // Calculate new period end based on pause duration
    const now = new Date();
    const pausedAt = subscription.pausedAt;
    const currentPeriodEnd = subscription.currentPeriodEnd;

    // Calculate remaining time in current period
    const remainingTime = currentPeriodEnd.getTime() - pausedAt.getTime();
    const newPeriodEnd = new Date(now.getTime() + remainingTime);

    await updateDoc(subscriptionRef, {
      status: "active",
      currentPeriodEnd: newPeriodEnd,
      resumedAt: now,
      updatedAt: now,
    });

    return { success: true, subscriptionId: subscriptionId };
  } catch (error) {
    console.error("Error resuming subscription:", error);
    return { success: false, error: error.message };
  }
}

// Process subscription payment
export async function processSubscriptionPayment(
  subscriptionId: string,
  paymentData: any
) {
  try {
    // This would integrate with the payment service to process the payment
    const subscriptionRef = doc(
      collection(db, "subscriptions"),
      subscriptionId
    );

    const subscriptionSnap = await getDoc(subscriptionRef);
    if (!subscriptionSnap.exists()) {
      return { success: false, error: "Subscription not found" };
    }

    const subscription: any = subscriptionSnap.data();

    // Update subscription period
    const newPeriodStart = subscription.currentPeriodEnd;
    const newPeriodEnd = calculatePeriodEnd(
      newPeriodStart,
      subscription.billingCycle
    );

    await updateDoc(subscriptionRef, {
      currentPeriodStart: newPeriodStart,
      currentPeriodEnd: newPeriodEnd,
      lastPaymentAt: new Date(),
      paymentHistory: increment(1),
      updatedAt: new Date(),
    });

    return { success: true, subscriptionId: subscriptionId };
  } catch (error) {
    console.error("Error processing subscription payment:", error);
    return { success: false, error: error.message };
  }
}

// Handle failed subscription payment (dunning)
export async function handleFailedSubscriptionPayment(
  subscriptionId: string,
  attemptNumber: number
) {
  try {
    const subscriptionRef = doc(
      collection(db, "subscriptions"),
      subscriptionId
    );
    const subscriptionSnap = await getDoc(subscriptionRef);

    if (!subscriptionSnap.exists()) {
      return { success: false, error: "Subscription not found" };
    }

    const subscription: any = subscriptionSnap.data();

    // Update failed payment attempts
    const failedAttempts = (subscription.failedPaymentAttempts || 0) + 1;

    await updateDoc(subscriptionRef, {
      failedPaymentAttempts: failedAttempts,
      lastFailedPaymentAt: new Date(),
      updatedAt: new Date(),
    });

    // If this is the third failed attempt, pause the subscription
    if (failedAttempts >= 3) {
      await pauseSubscription(subscriptionId);
    }

    return {
      success: true,
      subscriptionId: subscriptionId,
      failedAttempts: failedAttempts,
    };
  } catch (error) {
    console.error("Error handling failed subscription payment:", error);
    return { success: false, error: error.message };
  }
}

// Check if subscription is active
export function isSubscriptionActive(subscription: any): boolean {
  const now = new Date();
  return (
    subscription.status === "active" && subscription.currentPeriodEnd > now
  );
}

// Get subscription status
export function getSubscriptionStatus(subscription: any): string {
  const now = new Date();

  if (subscription.status === "cancelled") {
    return "cancelled";
  }

  if (subscription.status === "paused") {
    return "paused";
  }

  if (subscription.currentPeriodEnd < now) {
    return "expired";
  }

  return "active";
}
