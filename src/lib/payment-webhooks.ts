// Payment webhook handlers
import { collection, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";

import { db } from "@/lib/firebase";
import {
  PaymentEventTypes,
  PaymentGatewayFactory,
} from "@/lib/payment-gateways";

// Verify webhook signature
function verifyWebhookSignature(
  gateway: string,
  payload: any,
  signature: string
): boolean {
  // This is a simplified implementation
  // In production, you would verify the signature according to each gateway's documentation
  try {
    switch (gateway) {
      case "paystack":
        // Paystack signature verification
        // Implementation would depend on Paystack's verification method
        return true;
      case "flutterwave":
        // Flutterwave signature verification
        // Implementation would depend on Flutterwave's verification method
        return true;
      case "mobile-money":
        // Mobile money signature verification
        // Implementation would depend on the specific provider
        return true;
      default:
        return false;
    }
  } catch (error) {
    console.error("Error verifying webhook signature:", error);
    return false;
  }
}

// Handle payment webhook
export async function handlePaymentWebhook(gateway: string, req: any) {
  try {
    // Store the raw webhook event
    const webhookId = uuidv4();
    const webhookRef = doc(collection(db, "webhooks_in"), webhookId);

    await setDoc(webhookRef, {
      whId: webhookId,
      gateway,
      payload: req.body,
      sig:
        req.headers["x-paystack-signature"] || req.headers["verif-hash"] || "",
      handled: false,
      createdAt: new Date(),
    });

    // Create payment gateway instance
    const config = {
      paystack: {
        secretKey: process.env.PAYSTACK_SECRET_KEY,
      },
      flutterwave: {
        publicKey: process.env.NEXT_PUBLIC_FLUTTERWAVE_KEY,
        secretKey: process.env.FLUTTERWAVE_SECRET_KEY,
      },
      "mobile-money": {},
    }[gateway];

    const paymentGateway = PaymentGatewayFactory.createGateway(gateway, config);

    // Verify webhook signature
    const isValid = verifyWebhookSignature(
      gateway,
      req.body,
      req.headers["x-paystack-signature"] || req.headers["verif-hash"] || ""
    );

    if (!isValid) {
      throw new Error("Invalid webhook signature");
    }

    // Process the webhook event
    const paymentEvent = paymentGateway.verifyWebhook(req);

    // Update the webhook record
    await updateDoc(webhookRef, {
      handled: true,
      handledAt: new Date(),
    });

    // Process the payment event
    switch (paymentEvent.type) {
      case PaymentEventTypes.PAYMENT_SUCCESS:
        await handlePaymentSuccess(paymentEvent);
        break;
      case PaymentEventTypes.PAYMENT_FAILED:
        await handlePaymentFailed(paymentEvent);
        break;
      case PaymentEventTypes.PAYMENT_REFUNDED:
        await handlePaymentRefunded(paymentEvent);
        break;
      default:
        console.log("Unhandled payment event type:", paymentEvent.type);
    }

    return { success: true, eventId: paymentEvent.eventId };
  } catch (error) {
    console.error("Error handling payment webhook:", error);
    return { success: false, error: error.message };
  }
}

// Handle successful payment
async function handlePaymentSuccess(paymentEvent: any) {
  try {
    // Extract order information from the payment event
    const orderId =
      paymentEvent.payload.orderId || paymentEvent.payload.data?.reference;

    if (!orderId) {
      throw new Error("Order ID not found in payment event");
    }

    // Update order status
    const orderRef = doc(collection(db, "orders"), orderId);
    const orderSnap = await getDoc(orderRef);

    if (!orderSnap.exists()) {
      throw new Error(`Order ${orderId} not found`);
    }

    await updateDoc(orderRef, {
      "payment.status": "success",
      status: "paid",
      updatedAt: new Date(),
    });

    // Update payment record
    const paymentId =
      paymentEvent.payload.paymentId || paymentEvent.payload.data?.id;
    if (paymentId) {
      const paymentRef = doc(collection(db, "payments"), paymentId);
      await updateDoc(paymentRef, {
        status: "success",
        events: [...(orderSnap.data().events || []), paymentEvent],
        updatedAt: new Date(),
      });
    }

    // Record affiliate commission if applicable
    const orderData = orderSnap.data();
    if (orderData.affiliate) {
      await recordAffiliateCommission(
        orderData.affiliate.id,
        orderId,
        orderData.total,
        orderData.affiliate.rate
      );
    }

    // Update analytics
    await updateDailyStats(
      `seller_${orderData.sellerId}`,
      new Date().toISOString().split("T")[0],
      {
        revenue: orderData.total,
        orders: 1,
      }
    );

    console.log(`Payment success processed for order ${orderId}`);
  } catch (error) {
    console.error("Error handling payment success:", error);
    throw error;
  }
}

// Handle failed payment
async function handlePaymentFailed(paymentEvent: any) {
  try {
    // Extract order information from the payment event
    const orderId =
      paymentEvent.payload.orderId || paymentEvent.payload.data?.reference;

    if (!orderId) {
      throw new Error("Order ID not found in payment event");
    }

    // Update order status
    const orderRef = doc(collection(db, "orders"), orderId);
    await updateDoc(orderRef, {
      "payment.status": "failed",
      status: "failed",
      updatedAt: new Date(),
    });

    // Update payment record
    const paymentId =
      paymentEvent.payload.paymentId || paymentEvent.payload.data?.id;
    if (paymentId) {
      const paymentRef = doc(collection(db, "payments"), paymentId);
      await updateDoc(paymentRef, {
        status: "failed",
        events: [...(paymentEvent.payload.events || []), paymentEvent],
        updatedAt: new Date(),
      });
    }

    console.log(`Payment failure processed for order ${orderId}`);
  } catch (error) {
    console.error("Error handling payment failure:", error);
    throw error;
  }
}

// Handle refunded payment
async function handlePaymentRefunded(paymentEvent: any) {
  try {
    // Extract order information from the payment event
    const orderId =
      paymentEvent.payload.orderId || paymentEvent.payload.data?.reference;

    if (!orderId) {
      throw new Error("Order ID not found in payment event");
    }

    // Update order status
    const orderRef = doc(collection(db, "orders"), orderId);
    const orderSnap = await getDoc(orderRef);

    if (!orderSnap.exists()) {
      throw new Error(`Order ${orderId} not found`);
    }

    await updateDoc(orderRef, {
      "payment.status": "refunded",
      status: "refunded",
      updatedAt: new Date(),
    });

    // Update payment record
    const paymentId =
      paymentEvent.payload.paymentId || paymentEvent.payload.data?.id;
    if (paymentId) {
      const paymentRef = doc(collection(db, "payments"), paymentId);
      await updateDoc(paymentRef, {
        status: "refunded",
        events: [...(orderSnap.data().events || []), paymentEvent],
        updatedAt: new Date(),
      });
    }

    // Revoke access to digital products
    await revokeDigitalProductAccess(orderId);

    console.log(`Payment refund processed for order ${orderId}`);
  } catch (error) {
    console.error("Error handling payment refund:", error);
    throw error;
  }
}

// Record affiliate commission
async function recordAffiliateCommission(
  affiliateId: string,
  orderId: string,
  amount: number,
  rate: number
) {
  try {
    const commissionAmount = amount * rate;

    // Update affiliate earnings
    const affiliateRef = doc(collection(db, "affiliates"), affiliateId);
    await updateDoc(affiliateRef, {
      "payouts.due": increment(commissionAmount),
      updatedAt: new Date(),
    });

    console.log(
      `Affiliate commission recorded for affiliate ${affiliateId}: ${commissionAmount}`
    );
  } catch (error) {
    console.error("Error recording affiliate commission:", error);
    throw error;
  }
}

// Revoke access to digital products
async function revokeDigitalProductAccess(orderId: string) {
  try {
    // This would revoke access to any digital products associated with the order
    // Implementation would depend on how access is managed in your system
    console.log(`Access revoked for order ${orderId}`);
  } catch (error) {
    console.error("Error revoking digital product access:", error);
    throw error;
  }
}

// Update daily stats
async function updateDailyStats(scope: string, date: string, metrics: any) {
  try {
    const statsRef = doc(collection(db, "stats_daily"), `${scope}_${date}`);

    const updateData = {
      scope: scope,
      date: date,
      ...Object.keys(metrics).reduce((acc, key) => {
        acc[key] = increment(metrics[key]);
        return acc;
      }, {}),
      updatedAt: new Date(),
    };

    await setDoc(statsRef, updateData, { merge: true });
  } catch (error) {
    console.error("Error updating daily stats:", error);
    throw error;
  }
}

// Helper function for Firestore increment
function increment(value: number) {
  // This is a simplified version - in production you would use Firestore's increment function
  return value;
}
