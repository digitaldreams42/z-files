// Next.js API route for handling subscriptions
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/firebase";
import { SubscriptionService } from "@/lib/subscription/subscription.service";

export async function POST(req: NextRequest) {
  try {
    // Get user from Firebase Auth
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decodedToken = await auth.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Parse request body
    const body = await req.json();
    const {
      action,
      planId,
      productId,
      subscriptionId,
      paymentMethodId,
      trialDays,
    } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "createPlan":
        if (!body.name || !body.price || !body.currency || !body.interval) {
          return NextResponse.json(
            { error: "Name, price, currency, and interval are required" },
            { status: 400 }
          );
        }

        const plan = await SubscriptionService.createSubscriptionPlan({
          name: body.name,
          description: body.description || "",
          price: body.price,
          currency: body.currency,
          interval: body.interval,
          intervalCount: body.intervalCount || 1,
          trialDays: body.trialDays,
          features: body.features || [],
          isActive: body.isActive !== undefined ? body.isActive : true,
        });

        return NextResponse.json(plan);

      case "updatePlan":
        if (!planId) {
          return NextResponse.json(
            { error: "Plan ID is required" },
            { status: 400 }
          );
        }

        await SubscriptionService.updateSubscriptionPlan(planId, body);
        return NextResponse.json({ success: true });

      case "subscribe":
        if (!productId || !planId) {
          return NextResponse.json(
            { error: "Product ID and plan ID are required" },
            { status: 400 }
          );
        }

        const subscription = await SubscriptionService.createSubscription(
          userId,
          productId,
          planId,
          paymentMethodId,
          trialDays
        );

        return NextResponse.json(subscription);

      case "cancel":
        if (!subscriptionId) {
          return NextResponse.json(
            { error: "Subscription ID is required" },
            { status: 400 }
          );
        }

        await SubscriptionService.cancelSubscription(subscriptionId, userId);
        return NextResponse.json({ success: true });

      case "pause":
        if (!subscriptionId) {
          return NextResponse.json(
            { error: "Subscription ID is required" },
            { status: 400 }
          );
        }

        await SubscriptionService.pauseSubscription(subscriptionId, userId);
        return NextResponse.json({ success: true });

      case "resume":
        if (!subscriptionId) {
          return NextResponse.json(
            { error: "Subscription ID is required" },
            { status: 400 }
          );
        }

        await SubscriptionService.resumeSubscription(subscriptionId, userId);
        return NextResponse.json({ success: true });

      case "markInvoicePaid":
        if (!body.invoiceId) {
          return NextResponse.json(
            { error: "Invoice ID is required" },
            { status: 400 }
          );
        }

        await SubscriptionService.markInvoiceAsPaid(body.invoiceId);
        return NextResponse.json({ success: true });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Subscription operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform subscription operation" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    // Get user from Firebase Auth
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decodedToken = await auth.verifyIdToken(token);
    const userId = decodedToken.uid;

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");
    const planId = searchParams.get("planId");
    const subscriptionId = searchParams.get("subscriptionId");
    const productId = searchParams.get("productId");
    const invoiceId = searchParams.get("invoiceId");
    const limit = parseInt(searchParams.get("limit") || "50");

    switch (action) {
      case "plans":
        const plans = await SubscriptionService.getActiveSubscriptionPlans();
        return NextResponse.json(plans);

      case "plan":
        if (!planId) {
          return NextResponse.json(
            { error: "Plan ID is required" },
            { status: 400 }
          );
        }

        const plan = await SubscriptionService.getSubscriptionPlan(planId);
        return NextResponse.json(plan || {});

      case "subscriptions":
        if (productId) {
          const productSubscriptions =
            await SubscriptionService.getProductSubscriptions(productId);
          return NextResponse.json(productSubscriptions);
        } else {
          const userSubscriptions =
            await SubscriptionService.getUserSubscriptions(userId);
          return NextResponse.json(userSubscriptions);
        }

      case "subscription":
        if (!subscriptionId) {
          return NextResponse.json(
            { error: "Subscription ID is required" },
            { status: 400 }
          );
        }

        const subscription =
          await SubscriptionService.getSubscription(subscriptionId);
        return NextResponse.json(subscription || {});

      case "invoices":
        if (subscriptionId) {
          const subscriptionInvoices =
            await SubscriptionService.getSubscriptionInvoices(subscriptionId);
          return NextResponse.json(subscriptionInvoices);
        } else {
          const userInvoices =
            await SubscriptionService.getUserInvoices(userId);
          return NextResponse.json(userInvoices);
        }

      case "invoice":
        if (!invoiceId) {
          return NextResponse.json(
            { error: "Invoice ID is required" },
            { status: 400 }
          );
        }

        const invoice = await SubscriptionService.getInvoice(invoiceId);
        return NextResponse.json(invoice || {});

      case "stats":
        const stats = await SubscriptionService.getSubscriptionStats(
          productId || undefined
        );
        return NextResponse.json(stats);

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Subscription fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch subscription data" },
      { status: 500 }
    );
  }
}
