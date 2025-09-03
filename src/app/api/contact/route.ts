// Next.js API route for handling contact operations
import { NextRequest, NextResponse } from "next/server";

import { ContactService } from "@/lib/contact/contact.service";
import { auth } from "@/lib/firebase";

export async function POST(req: NextRequest) {
  try {
    // Get user from Firebase Auth (if available)
    let userId: string | undefined;

    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const decodedToken = await auth.verifyIdToken(token);
      userId = decodedToken.uid;
    }

    // Parse request body
    const body = await req.json();
    const { action, messageId, reply, subject, content, scheduledFor } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "sendMessage":
        if (!body.name || !body.email || !body.subject || !body.message) {
          return NextResponse.json(
            { error: "Name, email, subject, and message are required" },
            { status: 400 }
          );
        }

        // Get client IP and user agent
        const clientIp =
          req.headers.get("x-forwarded-for") ||
          req.headers.get("x-real-ip") ||
          req.headers.get("cf-connecting-ip") ||
          "unknown";

        const userAgent = req.headers.get("user-agent") || "";

        const message = await ContactService.sendContactMessage({
          name: body.name,
          email: body.email,
          subject: body.subject,
          message: body.message,
          ipAddress: clientIp,
          userAgent,
        });

        return NextResponse.json(message);

      case "updateStatus":
        if (!messageId || !body.status) {
          return NextResponse.json(
            { error: "Message ID and status are required" },
            { status: 400 }
          );
        }

        // Check if user is admin or support staff
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await ContactService.updateContactMessageStatus(
          messageId,
          body.status,
          userId
        );
        return NextResponse.json({ success: true });

      case "reply":
        if (!messageId || !reply) {
          return NextResponse.json(
            { error: "Message ID and reply are required" },
            { status: 400 }
          );
        }

        // Check if user is admin or support staff
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await ContactService.replyToContactMessage(messageId, reply, userId);
        return NextResponse.json({ success: true });

      case "subscribe":
        if (!body.email) {
          return NextResponse.json(
            { error: "Email is required" },
            { status: 400 }
          );
        }

        // Get client IP and user agent
        const subClientIp =
          req.headers.get("x-forwarded-for") ||
          req.headers.get("x-real-ip") ||
          req.headers.get("cf-connecting-ip") ||
          "unknown";

        const subUserAgent = req.headers.get("user-agent") || "";

        const subscription = await ContactService.subscribeToNewsletter(
          body.email,
          body.name,
          subClientIp,
          subUserAgent
        );

        return NextResponse.json(subscription);

      case "unsubscribe":
        if (!body.email) {
          return NextResponse.json(
            { error: "Email is required" },
            { status: 400 }
          );
        }

        await ContactService.unsubscribeFromNewsletter(body.email);
        return NextResponse.json({ success: true });

      case "createNewsletter":
        if (!subject || !content) {
          return NextResponse.json(
            { error: "Subject and content are required" },
            { status: 400 }
          );
        }

        // Check if user is admin
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const newsletter = await ContactService.createNewsletter(
          subject,
          content,
          userId,
          scheduledFor ? new Date(scheduledFor) : undefined
        );

        return NextResponse.json(newsletter);

      case "updateNewsletter":
        if (!body.newsletterId) {
          return NextResponse.json(
            { error: "Newsletter ID is required" },
            { status: 400 }
          );
        }

        // Check if user is admin
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await ContactService.updateNewsletter(
          body.newsletterId,
          {
            subject,
            content,
            scheduledFor: scheduledFor ? new Date(scheduledFor) : undefined,
          },
          userId
        );

        return NextResponse.json({ success: true });

      case "sendNewsletter":
        if (!body.newsletterId) {
          return NextResponse.json(
            { error: "Newsletter ID is required" },
            { status: 400 }
          );
        }

        // Check if user is admin
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        await ContactService.sendNewsletter(body.newsletterId, userId);
        return NextResponse.json({ success: true });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Contact operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform contact operation" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    // Get user from Firebase Auth (if available)
    let userId: string | undefined;

    const authHeader = req.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const decodedToken = await auth.verifyIdToken(token);
      userId = decodedToken.uid;
    }

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");
    const messageId = searchParams.get("messageId");
    const status = searchParams.get("status") as any;
    const limit = parseInt(searchParams.get("limit") || "50");
    const newsletterId = searchParams.get("newsletterId");

    switch (action) {
      case "messages":
        // Check if user is admin or support staff
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const messages = await ContactService.getContactMessages({
          status,
          limit,
        });
        return NextResponse.json(messages);

      case "message":
        if (!messageId) {
          return NextResponse.json(
            { error: "Message ID is required" },
            { status: 400 }
          );
        }

        // Check if user is admin or support staff
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const message = await ContactService.getContactMessage(messageId);
        if (!message) {
          return NextResponse.json(
            { error: "Message not found" },
            { status: 404 }
          );
        }

        return NextResponse.json(message);

      case "subscribers":
        // Check if user is admin
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const subscribers = await ContactService.getNewsletterSubscribers({
          limit,
        });
        return NextResponse.json(subscribers);

      case "newsletters":
        // Check if user is admin
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const newsletters = await ContactService.getNewsletters({ limit });
        return NextResponse.json(newsletters);

      case "newsletter":
        if (!newsletterId) {
          return NextResponse.json(
            { error: "Newsletter ID is required" },
            { status: 400 }
          );
        }

        // Check if user is admin
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const newsletter = await ContactService.getNewsletter(newsletterId);
        if (!newsletter) {
          return NextResponse.json(
            { error: "Newsletter not found" },
            { status: 404 }
          );
        }

        return NextResponse.json(newsletter);

      case "stats":
        // Check if user is admin
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const stats = await ContactService.getContactStats();
        return NextResponse.json(stats);

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Contact fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch contact data" },
      { status: 500 }
    );
  }
}
