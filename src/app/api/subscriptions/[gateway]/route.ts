// Next.js API route for handling subscription webhooks
import { NextRequest, NextResponse } from "next/server";

import { collection, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

import { db } from "@/lib/firebase";
import { PaymentService } from "@/lib/payment/payment.service";
import { SubscriptionService } from "@/lib/subscription/subscription.service";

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

    // Process subscription-related events
    switch (paymentEvent.type) {
      case "subscription.created":
        await handleSubscriptionCreated(paymentEvent);
        break;
      case "subscription.updated":
        await handleSubscriptionUpdated(paymentEvent);
        break;
      case "subscription.deleted":
        await handleSubscriptionDeleted(paymentEvent);
        break;
      case "invoice.created":
        await handleInvoiceCreated(paymentEvent);
        break;
      case "invoice.paid":
        await handleInvoicePaid(paymentEvent);
        break;
      case "invoice.payment_failed":
        await handleInvoicePaymentFailed(paymentEvent);
        break;
      default:
        console.log(`Unhandled subscription event type: ${paymentEvent.type}`);
    }

    // Mark webhook as handled
    await updateDoc(webhookRef, { handled: true });

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Subscription webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}

async function handleSubscriptionCreated(event: PaymentEvent) {
  try {
    // Extract subscription data from the event
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const subscriptionData = (event.data as any).subscription;

    if (!subscriptionData) {
      console.error("Subscription data not found in event");
      return;
    }

    // In a real implementation, you would create or update the subscription in your database
    console.log("Subscription created:", subscriptionData);
  } catch (error) {
    console.error("Error handling subscription created:", error);
  }
}

async function handleSubscriptionUpdated(event: PaymentEvent) {
  try {
    // Extract subscription data from the event
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const subscriptionData = (event.data as any).subscription;

    if (!subscriptionData) {
      console.error("Subscription data not found in event");
      return;
    }

    // Update subscription in database
    const subscriptionRef = doc(db, "subscriptions", subscriptionData.id);
    const subscriptionDoc = await getDoc(subscriptionRef);

    if (subscriptionDoc.exists()) {
      await updateDoc(subscriptionRef, {
        status: subscriptionData.status,
        currentPeriodStart: new Date(
          subscriptionData.current_period_start * 1000
        ),
        currentPeriodEnd: new Date(subscriptionData.current_period_end * 1000),
        cancelAtPeriodEnd: subscriptionData.cancel_at_period_end,
      });
    }

    console.log("Subscription updated:", subscriptionData);
  } catch (error) {
    console.error("Error handling subscription updated:", error);
  }
}

async function handleSubscriptionDeleted(event: PaymentEvent) {
  try {
    // Extract subscription ID from the event
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const subscriptionId = (event.data as any).subscriptionId;

    if (!subscriptionId) {
      console.error("Subscription ID not found in event");
      return;
    }

    // Mark subscription as cancelled
    const subscriptionRef = doc(db, "subscriptions", subscriptionId);
    await updateDoc(subscriptionRef, {
      status: "cancelled",
    });

    console.log("Subscription deleted:", subscriptionId);
  } catch (error) {
    console.error("Error handling subscription deleted:", error);
  }
}

async function handleInvoiceCreated(event: PaymentEvent) {
  try {
    // Extract invoice data from the event
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const invoiceData = (event.data as any).invoice;

    if (!invoiceData) {
      console.error("Invoice data not found in event");
      return;
    }

    // Create invoice in database
    await SubscriptionService.createInvoice({
      subscriptionId: invoiceData.subscription,
      userId: invoiceData.customer,
      amount: invoiceData.amount_due,
      currency: invoiceData.currency,
      status: "open",
      dueDate: new Date(invoiceData.due_date * 1000),
      items:
        invoiceData.lines?.data?.map((line: any) => ({
          id: line.id,
          description: line.description,
          amount: line.amount,
          currency: line.currency,
        })) || [],
    });

    console.log("Invoice created:", invoiceData);
  } catch (error) {
    console.error("Error handling invoice created:", error);
  }
}

async function handleInvoicePaid(event: PaymentEvent) {
  try {
    // Extract invoice data from the event
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const invoiceData = (event.data as any).invoice;

    if (!invoiceData) {
      console.error("Invoice data not found in event");
      return;
    }

    // Mark invoice as paid
    const invoiceRef = doc(db, "invoices", invoiceData.id);
    await updateDoc(invoiceRef, {
      status: "paid",
      paidDate: new Date(invoiceData.status_transitions?.paid_at * 1000),
    });

    console.log("Invoice paid:", invoiceData);
  } catch (error) {
    console.error("Error handling invoice paid:", error);
  }
}

async function handleInvoicePaymentFailed(event: PaymentEvent) {
  try {
    // Extract invoice data from the event
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const invoiceData = (event.data as any).invoice;

    if (!invoiceData) {
      console.error("Invoice data not found in event");
      return;
    }

    // Mark invoice as uncollectible
    const invoiceRef = doc(db, "invoices", invoiceData.id);
    await updateDoc(invoiceRef, {
      status: "uncollectible",
    });

    // Update subscription status to past_due
    const subscriptionRef = doc(db, "subscriptions", invoiceData.subscription);
    await updateDoc(subscriptionRef, {
      status: "past_due",
    });

    console.log("Invoice payment failed:", invoiceData);
  } catch (error) {
    console.error("Error handling invoice payment failed:", error);
  }
}
