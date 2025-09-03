// Firebase Storage service
import { initializeApp } from "firebase/app";
import {
  deleteObject,
  getDownloadURL,
  getStorage,
  ref,
  uploadBytes,
} from "firebase/storage";

import { firebaseConfig } from "@/lib/firebase";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

// Upload file to Firebase Storage
export async function uploadFile(file: File, path: string) {
  try {
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(snapshot.ref);

    return { success: true, downloadURL, metadata: snapshot.metadata };
  } catch (error) {
    console.error("Error uploading file to Firebase Storage:", error);
    return { success: false, error: error.message };
  }
}

// Get download URL for file
export async function getFileDownloadURL(path: string) {
  try {
    const storageRef = ref(storage, path);
    const url = await getDownloadURL(storageRef);

    return { success: true, url };
  } catch (error) {
    console.error("Error getting file download URL:", error);
    return { success: false, error: error.message };
  }
}

// Delete file from Firebase Storage
export async function deleteFile(path: string) {
  try {
    const storageRef = ref(storage, path);
    await deleteObject(storageRef);

    return { success: true };
  } catch (error) {
    console.error("Error deleting file from Firebase Storage:", error);
    return { success: false, error: error.message };
  }
}

// Generate signed URL for private file (with expiration)
export async function generateSignedURL(
  path: string,
  expiresIn: number = 3600
) {
  try {
    const storageRef = ref(storage, path);
    // Note: Firebase Storage doesn't have a direct method for signed URLs
    // In a production environment, you would use a Firebase Function to generate signed URLs
    // For now, we'll return the regular download URL
    const url = await getDownloadURL(storageRef);

    return { success: true, url, expiresIn: Date.now() + expiresIn * 1000 };
  } catch (error) {
    console.error("Error generating signed URL:", error);
    return { success: false, error: error.message };
  }
}

export default {
  uploadFile,
  getFileDownloadURL,
  deleteFile,
  generateSignedURL,
};
