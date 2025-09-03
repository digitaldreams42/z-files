// Next.js API route for handling site configuration
import { NextRequest, NextResponse } from "next/server";

import { db, doc, getDoc } from "firebase/firestore";

import { ConfigService } from "@/lib/config/config.service";
import { auth } from "@/lib/firebase";

export async function GET(req: NextRequest) {
  try {
    // Get query parameters
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");

    switch (action) {
      case "settings":
        const settings = await ConfigService.getSiteSettings();
        if (!settings) {
          // Return default settings if none exist
          return NextResponse.json(ConfigService.getDefaultSettings());
        }
        return NextResponse.json(settings);

      case "stats":
        const stats = await ConfigService.getSiteStats();
        return NextResponse.json(stats);

      case "homepage":
        const homepageContent = await ConfigService.getHomepageContent();
        return NextResponse.json(homepageContent || {});

      case "legal":
        const legalType = searchParams.get("type") as any;
        if (!legalType) {
          return NextResponse.json(
            { error: "Legal type is required" },
            { status: 400 }
          );
        }

        const legalContent = await ConfigService.getLegalContent(legalType);
        return NextResponse.json(legalContent || {});

      case "faq":
        const faqCategories = await ConfigService.getFaqCategories();
        return NextResponse.json(faqCategories);

      case "testimonials":
        const testimonials = await ConfigService.getTestimonials();
        return NextResponse.json(testimonials);

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Config fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch config data" },
      { status: 500 }
    );
  }
}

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

    // Check if user is admin
    const userDoc = await getDoc(doc(db, "users", userId));
    if (!userDoc.exists()) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userData = userDoc.data();
    if (!userData.roles?.includes("admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Parse request body
    const body = await req.json();
    const { action, updates, type } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "updateSettings":
        if (!updates) {
          return NextResponse.json(
            { error: "Updates are required" },
            { status: 400 }
          );
        }

        await ConfigService.updateSiteSettings(updates, userId);
        return NextResponse.json({ success: true });

      case "updateHomepage":
        if (!updates) {
          return NextResponse.json(
            { error: "Updates are required" },
            { status: 400 }
          );
        }

        await ConfigService.updateHomepageContent(updates, userId);
        return NextResponse.json({ success: true });

      case "updateLegal":
        if (!type || !updates) {
          return NextResponse.json(
            { error: "Type and updates are required" },
            { status: 400 }
          );
        }

        await ConfigService.updateLegalContent(type, updates, userId);
        return NextResponse.json({ success: true });

      case "updateFaq":
        if (!updates) {
          return NextResponse.json(
            { error: "Updates are required" },
            { status: 400 }
          );
        }

        await ConfigService.updateFaqCategories(updates, userId);
        return NextResponse.json({ success: true });

      case "updateTestimonials":
        if (!updates) {
          return NextResponse.json(
            { error: "Updates are required" },
            { status: 400 }
          );
        }

        await ConfigService.updateTestimonials(updates, userId);
        return NextResponse.json({ success: true });

      case "initialize":
        await ConfigService.initializeDefaultSettings();
        return NextResponse.json({ success: true });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Config update error:", error);
    return NextResponse.json(
      { error: "Failed to update config" },
      { status: 500 }
    );
  }
}
