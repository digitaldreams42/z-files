import { NextRequest, NextResponse } from "next/server";

import { getDownloadURL, ref } from "firebase/storage";

import { validateDownloadToken } from "@/lib/file-delivery";
import { storage } from "@/lib/firebase";
import { getOrder } from "@/lib/firestore";

// This API route generates secure download links for purchased products
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  const fileId = searchParams.get("fileId");

  if (!token || !fileId) {
    return NextResponse.json(
      { error: "Missing token or fileId" },
      { status: 400 }
    );
  }

  try {
    // In a real implementation, we would:
    // 1. Verify the download token against our database
    // 2. Check if the user has purchased the product
    // 3. Generate a signed URL with expiration

    // For this example, we'll just return a regular download URL
    const fileRef = ref(storage, `deliverables/${fileId}`);
    const downloadURL = await getDownloadURL(fileRef);

    return NextResponse.json({ url: downloadURL });
  } catch (error) {
    console.error("Error generating download link:", error);
    return NextResponse.json(
      { error: "Failed to generate download link" },
      { status: 500 }
    );
  }
}

// This API route validates a download request
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, orderId, productId, userId } = body;

    // Validate the download token
    if (!validateDownloadToken(token, orderId, productId, userId)) {
      return NextResponse.json(
        { error: "Invalid download token" },
        { status: 403 }
      );
    }

    // Check if the order exists and is paid
    const order = await getOrder(orderId);
    if (!order || order.status !== "paid") {
      return NextResponse.json({ error: "Invalid order" }, { status: 403 });
    }

    // Check if the user is the buyer
    if (order.buyerId !== userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // In a real implementation, we would:
    // 1. Increment download count
    // 2. Log the download attempt
    // 3. Generate a signed URL with expiration

    return NextResponse.json({ valid: true });
  } catch (error) {
    console.error("Error validating download:", error);
    return NextResponse.json(
      { error: "Failed to validate download" },
      { status: 500 }
    );
  }
}
