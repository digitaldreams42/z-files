// Next.js API route for handling digital goods and downloads
import { NextRequest, NextResponse } from "next/server";

import { DigitalGoodsService } from "@/lib/digital/digital.service";
import { auth } from "@/lib/firebase";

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
      productId,
      fileId,
      orderId,
      digitalGoodsId,
      updates,
      file,
    } = body;

    if (!action) {
      return NextResponse.json(
        { error: "Action is required" },
        { status: 400 }
      );
    }

    switch (action) {
      case "createToken":
        if (!productId || !fileId || !orderId) {
          return NextResponse.json(
            { error: "Product ID, file ID, and order ID are required" },
            { status: 400 }
          );
        }

        const token = await DigitalGoodsService.createDownloadToken(
          userId,
          productId,
          fileId,
          orderId,
          body.maxDownloads || 5,
          body.expiryHours || 24
        );

        return NextResponse.json(token);

      case "createDigitalGoods":
        if (!productId || !body.files) {
          return NextResponse.json(
            { error: "Product ID and files are required" },
            { status: 400 }
          );
        }

        const digitalGoods = await DigitalGoodsService.createDigitalGoods(
          productId,
          body.files,
          body.downloadLimit,
          body.downloadExpiry,
          body.requiresLogin,
          body.watermarkText
        );

        return NextResponse.json(digitalGoods);

      case "updateDigitalGoods":
        if (!digitalGoodsId || !updates) {
          return NextResponse.json(
            { error: "Digital goods ID and updates are required" },
            { status: 400 }
          );
        }

        await DigitalGoodsService.updateDigitalGoods(digitalGoodsId, updates);
        return NextResponse.json({ success: true });

      case "addFile":
        if (!digitalGoodsId || !file) {
          return NextResponse.json(
            { error: "Digital goods ID and file are required" },
            { status: 400 }
          );
        }

        const newFile = await DigitalGoodsService.addFileToDigitalGoods(
          digitalGoodsId,
          file
        );
        return NextResponse.json(newFile);

      case "removeFile":
        if (!digitalGoodsId || !fileId) {
          return NextResponse.json(
            { error: "Digital goods ID and file ID are required" },
            { status: 400 }
          );
        }

        await DigitalGoodsService.removeFileFromDigitalGoods(
          digitalGoodsId,
          fileId
        );
        return NextResponse.json({ success: true });

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Digital goods operation error:", error);
    return NextResponse.json(
      { error: "Failed to perform digital goods operation" },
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
    const tokenId = searchParams.get("tokenId");
    const fileId = searchParams.get("fileId");
    const productId = searchParams.get("productId");
    const digitalGoodsId = searchParams.get("digitalGoodsId");
    const limit = parseInt(searchParams.get("limit") || "50");

    switch (action) {
      case "download":
        if (!tokenId || !fileId) {
          return NextResponse.json(
            { error: "Token ID and file ID are required" },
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

        const downloadUrl = await DigitalGoodsService.getSecureDownloadUrl(
          tokenId,
          fileId,
          clientIp,
          userAgent
        );

        return NextResponse.json({ downloadUrl });

      case "limit":
        if (!tokenId) {
          return NextResponse.json(
            { error: "Token ID is required" },
            { status: 400 }
          );
        }

        const limitInfo = await DigitalGoodsService.getDownloadLimit(tokenId);
        if (!limitInfo) {
          return NextResponse.json(
            { error: "Token not found" },
            { status: 404 }
          );
        }

        return NextResponse.json(limitInfo);

      case "digitalGoods":
        if (!productId) {
          return NextResponse.json(
            { error: "Product ID is required" },
            { status: 400 }
          );
        }

        const digitalGoods =
          await DigitalGoodsService.getDigitalGoods(productId);
        return NextResponse.json(digitalGoods || {});

      case "logs":
        if (!productId) {
          return NextResponse.json(
            { error: "Product ID is required" },
            { status: 400 }
          );
        }

        // Check if user is authorized to view logs
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const logs = await DigitalGoodsService.getDownloadLogs(
          productId,
          limit
        );
        return NextResponse.json(logs);

      case "stats":
        if (!productId) {
          return NextResponse.json(
            { error: "Product ID is required" },
            { status: 400 }
          );
        }

        // Check if user is authorized to view stats
        if (!userId) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const stats = await DigitalGoodsService.getDownloadStats(productId);
        return NextResponse.json(stats);

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Digital goods fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch digital goods data" },
      { status: 500 }
    );
  }
}
