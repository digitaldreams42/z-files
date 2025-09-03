// Webhook handler for payment gateways
import { NextRequest, NextResponse } from "next/server";

import {
  createOrder,
  createPayment,
  createWebhookIn,
  updateOrder,
  updatePayment,
} from "@/lib/firestore";
import { PaymentEvent } from "@/lib/payments/payment.interface";
import { paymentService } from "@/lib/payments/payment.service";

// Handle Paystack webhook
export async function handlePaystackWebhook(req: NextRequest) {
  try {
    const body = await req.json();
    const signature = req.headers.get("x-paystack-signature");

    // Verify webhook signature
    // In a real implementation, you would verify the signature here

    // Process the webhook event
    const event = paymentService.verifyWebhook("paystack", {
      body,
      headers: { "x-paystack-signature": signature },
    });

    // Save webhook event to Firestore
    await createWebhookIn(
      `wh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      {
        gateway: "paystack",
        payload: body,
        sig: signature || "",
        handled: false,
      }
    );

    // Process the event based on its type
    switch (event.type) {
      case "charge.success":
        await handlePaymentSuccess(event);
        break;
      case "charge.failed":
        await handlePaymentFailed(event);
        break;
      case "refund.success":
        await handleRefundSuccess(event);
        break;
      case "refund.failed":
        await handleRefundFailed(event);
        break;
      default:
        console.log(`Unhandled Paystack event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error handling Paystack webhook:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

// Handle Flutterwave webhook
export async function handleFlutterwaveWebhook(req: NextRequest) {
  try {
    const body = await req.json();
    const signature = req.headers.get("verif-hash");

    // Verify webhook signature
    // In a real implementation, you would verify the signature here

    // Process the webhook event
    const event = paymentService.verifyWebhook("flutterwave", {
      body,
      headers: { "verif-hash": signature },
    });

    // Save webhook event to Firestore
    await createWebhookIn(
      `wh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      {
        gateway: "flutterwave",
        payload: body,
        sig: signature || "",
        handled: false,
      }
    );

    // Process the event based on its type
    switch (event.type) {
      case "charge.success":
        await handlePaymentSuccess(event);
        break;
      case "charge.failed":
        await handlePaymentFailed(event);
        break;
      case "refund.success":
        await handleRefundSuccess(event);
        break;
      case "refund.failed":
        await handleRefundFailed(event);
        break;
      default:
        console.log(`Unhandled Flutterwave event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error handling Flutterwave webhook:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

// Handle Mobile Money webhook
export async function handleMobileMoneyWebhook(req: NextRequest) {
  try {
    const body = await req.json();

    // Process the webhook event
    const event = paymentService.verifyWebhook("mobileMoney", {
      body,
      headers: Object.fromEntries(req.headers),
    });

    // Save webhook event to Firestore
    await createWebhookIn(
      `wh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      {
        gateway: "mobileMoney",
        payload: body,
        sig: "",
        handled: false,
      }
    );

    // Process the event based on its type
    switch (event.type) {
      case "charge.success":
        await handlePaymentSuccess(event);
        break;
      case "charge.failed":
        await handlePaymentFailed(event);
        break;
      case "refund.success":
        await handleRefundSuccess(event);
        break;
      case "refund.failed":
        await handleRefundFailed(event);
        break;
      default:
        console.log(`Unhandled Mobile Money event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error handling Mobile Money webhook:", error);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }
}

// Handle payment success
async function handlePaymentSuccess(event: PaymentEvent) {
  try {
    const paymentData = event.data;
    const orderId = paymentData.reference || paymentData.orderId;

    if (!orderId) {
      console.error("Order ID not found in payment success event");
      return;
    }

    // Update order status to paid
    await updateOrder(orderId, {
      status: "paid",
      payment: {
        gateway: getGatewayFromEvent(event),
        txRef: paymentData.id || paymentData.transactionId,
        status: "success",
      },
      updatedAt: new Date(),
    });

    // Create or update payment record
    const paymentId = `pay_${orderId}`;
    await createPayment(paymentId, {
      orderId,
      gateway: getGatewayFromEvent(event),
      events: [event],
      status: "success",
      amount: paymentData.amount,
      currency: paymentData.currency || "ZMW",
      timestamps: {
        created: event.timestamp,
        updated: new Date(),
      },
    });

    console.log(`Payment success processed for order ${orderId}`);
  } catch (error) {
    console.error("Error handling payment success:", error);
  }
}

// Handle payment failure
async function handlePaymentFailed(event: PaymentEvent) {
  try {
    const paymentData = event.data;
    const orderId = paymentData.reference || paymentData.orderId;

    if (!orderId) {
      console.error("Order ID not found in payment failed event");
      return;
    }

    // Update order status to failed
    await updateOrder(orderId, {
      status: "failed",
      payment: {
        gateway: getGatewayFromEvent(event),
        txRef: paymentData.id || paymentData.transactionId,
        status: "failed",
      },
      updatedAt: new Date(),
    });

    // Create or update payment record
    const paymentId = `pay_${orderId}`;
    await createPayment(paymentId, {
      orderId,
      gateway: getGatewayFromEvent(event),
      events: [event],
      status: "failed",
      amount: paymentData.amount,
      currency: paymentData.currency || "ZMW",
      timestamps: {
        created: event.timestamp,
        updated: new Date(),
      },
    });

    console.log(`Payment failure processed for order ${orderId}`);
  } catch (error) {
    console.error("Error handling payment failure:", error);
  }
}

// Handle refund success
async function handleRefundSuccess(event: PaymentEvent) {
  try {
    const refundData = event.data;
    const paymentId = refundData.paymentId || refundData.transactionId;

    if (!paymentId) {
      console.error("Payment ID not found in refund success event");
      return;
    }

    // Update payment record
    await updatePayment(paymentId, {
      status: "refunded",
      events: [...(await getPaymentEvents(paymentId)), event],
      timestamps: {
        updated: new Date(),
      },
    });

    console.log(`Refund success processed for payment ${paymentId}`);
  } catch (error) {
    console.error("Error handling refund success:", error);
  }
}

// Handle refund failure
async function handleRefundFailed(event: PaymentEvent) {
  try {
    const refundData = event.data;
    const paymentId = refundData.paymentId || refundData.transactionId;

    if (!paymentId) {
      console.error("Payment ID not found in refund failed event");
      return;
    }

    // Update payment record
    await updatePayment(paymentId, {
      events: [...(await getPaymentEvents(paymentId)), event],
      timestamps: {
        updated: new Date(),
      },
    });

    console.log(`Refund failure processed for payment ${paymentId}`);
  } catch (error) {
    console.error("Error handling refund failure:", error);
  }
}

// Helper function to get gateway from event
function getGatewayFromEvent(
  event: PaymentEvent
): "mobileMoney" | "paystack" | "flutterwave" {
  // This would depend on how you identify the gateway from the event
  // For now, we'll just return a default
  return "paystack"; // This should be determined from the event data
}

// Helper function to get payment events (simplified)
async function getPaymentEvents(paymentId: string) {
  // In a real implementation, you would fetch the existing payment and return its events
  return [];
}
