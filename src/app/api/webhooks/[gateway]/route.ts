// Next.js API route for handling payment webhooks
import { NextRequest, NextResponse } from "next/server";

import { collection, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

import { db } from "@/lib/firebase";
import { PaymentService } from "@/lib/payment/payment.service";

const paymentService = new PaymentService();

export async function POST(req: NextRequest) {
  try {
    // Get the gateway name from the URL path
    const url = new URL(req.url);
    const gatewayName = url.pathname.split("/").pop();

    if (!gatewayName) {
      return NextResponse.json(
        { error: "Gateway name is required" },
        { status: 400 }
      );
    }

    // Verify the webhook
    const paymentEvent = paymentService.verifyWebhook(
      gatewayName,
      await req.json()
    );

    // Store the webhook event in Firestore
    const webhookRef = doc(collection(db, "webhooks_in"));
    await setDoc(webhookRef, {
      gateway: gatewayName,
      payload: paymentEvent.data,
      sig: req.headers.get("signature") || "",
      handled: false,
      createdAt: new Date(),
    });

    // Process the payment event
    switch (paymentEvent.type) {
      case "charge.success":
        await handleChargeSuccess(paymentEvent);
        break;
      case "charge.failed":
        await handleChargeFailed(paymentEvent);
        break;
      case "refund.success":
        await handleRefundSuccess(paymentEvent);
        break;
      case "refund.failed":
        await handleRefundFailed(paymentEvent);
        break;
      default:
        console.log(`Unhandled event type: ${paymentEvent.type}`);
    }

    // Mark webhook as handled
    await updateDoc(webhookRef, { handled: true });

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

async function handleChargeSuccess(event: any) {
  try {
    // Extract order ID from the event
    const orderId = event.data.metadata?.orderId || event.data.orderId;

    if (!orderId) {
      console.error("Order ID not found in payment event");
      return;
    }

    // Update order status to paid
    const orderRef = doc(db, "orders", orderId);
    const orderDoc = await getDoc(orderRef);

    if (!orderDoc.exists()) {
      console.error(`Order ${orderId} not found`);
      return;
    }

    await updateDoc(orderRef, {
      status: "paid",
      "payment.status": "success",
      "payment.txRef": event.data.id,
      updatedAt: new Date(),
    });

    // Update payment record
    const paymentRef = doc(collection(db, "payments"));
    await setDoc(paymentRef, {
      orderId,
      gateway: event.data.gateway || "unknown",
      events: [event],
      status: "success",
      amount: event.data.amount,
      currency: event.data.currency,
      timestamps: {
        created: new Date(),
        updated: new Date(),
      },
    });

    // If this order has an affiliate, update affiliate earnings
    const orderData = orderDoc.data();
    if (orderData.affiliate) {
      const affiliateRef = doc(db, "affiliates", orderData.affiliate.id);
      await updateDoc(affiliateRef, {
        "payouts.due": increment(orderData.affiliate.amount),
      });
    }

    console.log(`Successfully processed payment for order ${orderId}`);
  } catch (error) {
    console.error("Error handling charge success:", error);
  }
}

async function handleChargeFailed(event: any) {
  try {
    // Extract order ID from the event
    const orderId = event.data.metadata?.orderId || event.data.orderId;

    if (!orderId) {
      console.error("Order ID not found in payment event");
      return;
    }

    // Update order status to failed
    const orderRef = doc(db, "orders", orderId);
    await updateDoc(orderRef, {
      status: "failed",
      "payment.status": "failed",
      updatedAt: new Date(),
    });

    console.log(`Marked order ${orderId} as failed`);
  } catch (error) {
    console.error("Error handling charge failed:", error);
  }
}

async function handleRefundSuccess(event: any) {
  try {
    // Extract payment ID from the event
    const paymentId = event.data.paymentId;

    if (!paymentId) {
      console.error("Payment ID not found in refund event");
      return;
    }

    // Update payment status to refunded
    const paymentRef = doc(db, "payments", paymentId);
    await updateDoc(paymentRef, {
      status: "refunded",
      timestamps: {
        updated: new Date(),
      },
    });

    // Find the associated order and update its status
    const ordersRef = collection(db, "orders");
    // In a real implementation, you would query for the order by paymentId
    // For now, we'll log that the refund was processed
    console.log(`Processed refund for payment ${paymentId}`);
  } catch (error) {
    console.error("Error handling refund success:", error);
  }
}

async function handleRefundFailed(event: any) {
  try {
    console.log("Refund failed:", event);
    // Log the failed refund for manual processing
  } catch (error) {
    console.error("Error handling refund failed:", error);
  }
}

// Helper function for Firestore increment (simplified version)
function increment(value: number) {
  return {
    _methodName: "FieldValue.increment",
    _operand: value,
  };
}
