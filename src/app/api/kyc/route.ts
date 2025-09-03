// Next.js API route for handling KYC submissions
import { NextRequest, NextResponse } from "next/server";

import { db, doc, getDoc } from "firebase/firestore";

import { auth } from "@/lib/firebase";
import { KYCService } from "@/lib/kyc/kyc.service";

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
    const { sellerId, documents } = body;

    if (!documents || !Array.isArray(documents) || documents.length === 0) {
      return NextResponse.json(
        { error: "Documents are required" },
        { status: 400 }
      );
    }

    // Validate user
    const userDoc = await getDoc(doc(db, "users", userId));
    if (!userDoc.exists()) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Validate TPIN if provided
    const tpinDocument = documents.find((doc: any) => doc.type === "tpin");
    if (tpinDocument && !(await KYCService.validateTPIN(tpinDocument.name))) {
      return NextResponse.json(
        { error: "Invalid TPIN format" },
        { status: 400 }
      );
    }

    // Submit KYC
    const kycRecord = await KYCService.submitKYC(userId, sellerId, documents);

    return NextResponse.json(kycRecord);
  } catch (error) {
    console.error("KYC submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit KYC" },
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
    const kycId = searchParams.get("kycId");
    const sellerId = searchParams.get("sellerId");

    let kycRecord;

    if (kycId) {
      kycRecord = await KYCService.getKYCRecord(kycId);
    } else if (sellerId) {
      kycRecord = await KYCService.getSellerKYCRecord(sellerId);
    } else {
      // Get user's KYC records
      const kycRecords = await KYCService.getUserKYCRecords(userId);
      if (kycRecords.length > 0) {
        kycRecord = kycRecords[0]; // Return the most recent
      }
    }

    if (!kycRecord) {
      return NextResponse.json(
        { error: "KYC record not found" },
        { status: 404 }
      );
    }

    // Check if user has permission to view this KYC record
    if (kycRecord.userId !== userId) {
      // Check if user is admin
      const userDoc = await getDoc(doc(db, "users", userId));
      if (!userDoc.exists()) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      const userData = userDoc.data();
      if (
        !userData?.roles?.includes("admin") &&
        !userData?.roles?.includes("support")
      ) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    }

    return NextResponse.json(kycRecord);
  } catch (error) {
    console.error("KYC fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch KYC record" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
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
    const { kycId, action, notes, issues } = body;

    if (!kycId || !action) {
      return NextResponse.json(
        { error: "KYC ID and action are required" },
        { status: 400 }
      );
    }

    // Validate KYC record exists
    const kycRecord = await KYCService.getKYCRecord(kycId);
    if (!kycRecord) {
      return NextResponse.json(
        { error: "KYC record not found" },
        { status: 404 }
      );
    }

    // Check if user has permission to update this KYC record
    const userDoc = await getDoc(doc(db, "users", userId));
    if (!userDoc.exists()) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userData = userDoc.data();
    if (
      !userData?.roles?.includes("admin") &&
      !userData?.roles?.includes("support")
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Perform action
    switch (action) {
      case "approve":
        await KYCService.approveKYC(kycId, userId, notes);
        break;
      case "reject":
        await KYCService.rejectKYC(kycId, userId, issues, notes);
        break;
      case "requestReview":
        await KYCService.requestReview(kycId, userId, issues, notes);
        break;
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    // Return updated KYC record
    const updatedKYCRecord = await KYCService.getKYCRecord(kycId);
    return NextResponse.json(updatedKYCRecord);
  } catch (error) {
    console.error("KYC update error:", error);
    return NextResponse.json(
      { error: "Failed to update KYC record" },
      { status: 500 }
    );
  }
}
