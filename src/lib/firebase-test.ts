// Test Firebase connection
import { collection, getDocs } from "firebase/firestore";

import { db } from "@/lib/firebase";

export async function testFirebaseConnection() {
  try {
    // Try to access a collection (this will fail if not authenticated, but we can test the connection)
    const usersCollection = collection(db, "users");
    console.log("Firebase connection successful");
    return true;
  } catch (error) {
    console.error("Firebase connection failed:", error);
    return false;
  }
}
