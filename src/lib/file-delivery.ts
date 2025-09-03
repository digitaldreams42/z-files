import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { v4 as uuidv4 } from "uuid";

import { storage } from "@/lib/firebase";

// Function to upload a file to Firebase Storage
export async function uploadFile(file: File, path: string): Promise<string> {
  try {
    const fileRef = ref(storage, path);
    await uploadBytes(fileRef, file);
    const downloadURL = await getDownloadURL(fileRef);
    return downloadURL;
  } catch (error) {
    console.error("Error uploading file:", error);
    throw error;
  }
}

// Function to generate a secure download link with expiration
export async function generateSecureDownloadLink(
  filePath: string,
  expiresInSeconds: number = 3600
): Promise<string> {
  try {
    const fileRef = ref(storage, filePath);
    // Note: Firebase Storage doesn't support tokenized URLs with expiration in the client SDK
    // This would typically be handled server-side with Firebase Admin SDK
    // For now, we'll return a regular download URL
    const downloadURL = await getDownloadURL(fileRef);
    return downloadURL;
  } catch (error) {
    console.error("Error generating download link:", error);
    throw error;
  }
}

// Function to create a download token (to be stored in Firestore)
export function createDownloadToken(
  orderId: string,
  productId: string,
  userId: string
): string {
  // In a real implementation, this would be a cryptographically secure token
  // For now, we'll create a UUID-based token
  return `dl_${uuidv4()}_${orderId}_${productId}_${userId}`;
}

// Function to validate a download token
export function validateDownloadToken(
  token: string,
  orderId: string,
  productId: string,
  userId: string
): boolean {
  // In a real implementation, this would verify the cryptographic signature
  // For now, we'll do a simple string check
  return (
    token.includes(orderId) &&
    token.includes(productId) &&
    token.includes(userId)
  );
}
