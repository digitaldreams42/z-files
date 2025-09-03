import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

import { auth, db } from "@/lib/firebase";
import { User } from "@/lib/types";

export async function login(email: string, password: string) {
  try {
    // Check if auth is properly initialized
    if (!auth || typeof auth.signInWithEmailAndPassword !== "function") {
      throw new Error("Firebase auth not properly initialized");
    }

    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    return userCredential.user;
  } catch (error) {
    console.error("Error logging in:", error);
    throw error;
  }
}

export async function register(
  email: string,
  password: string,
  displayName?: string
) {
  try {
    // Check if auth is properly initialized
    if (!auth || typeof auth.createUserWithEmailAndPassword !== "function") {
      throw new Error("Firebase auth not properly initialized");
    }

    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;

    // Update profile with display name if provided
    if (displayName && typeof updateProfile === "function") {
      await updateProfile(user, { displayName });
    }

    // Check if db is properly initialized before creating user document
    if (db && typeof db.collection === "function") {
      // Create user document in Firestore
      const userDoc = {
        uid: user.uid,
        email: user.email,
        displayName: displayName || "",
        photoURL: user.photoURL,
        emailVerified: user.emailVerified,
        roles: ["buyer"], // Default role for new users
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await setDoc(doc(db, "users", user.uid), userDoc);

      // Send email verification if available
      if (typeof sendEmailVerification === "function") {
        await sendEmailVerification(user);
      }
    }

    return user;
  } catch (error) {
    console.error("Error registering:", error);
    throw error;
  }
}

export async function logout() {
  try {
    // Check if auth is properly initialized
    if (!auth || typeof auth.signOut !== "function") {
      throw new Error("Firebase auth not properly initialized");
    }

    await signOut(auth);
  } catch (error) {
    console.error("Error logging out:", error);
    throw error;
  }
}

export async function sendPasswordReset(email: string) {
  try {
    // Check if auth is properly initialized
    if (!auth || typeof auth.sendPasswordResetEmail !== "function") {
      throw new Error("Firebase auth not properly initialized");
    }

    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error("Error sending password reset email:", error);
    throw error;
  }
}

export async function updateUserProfile(
  userId: string,
  profileData: Partial<User>
) {
  try {
    // Check if db is properly initialized
    if (!db || typeof db.collection !== "function") {
      throw new Error("Firestore not properly initialized");
    }

    const userDoc = {
      ...profileData,
      updatedAt: new Date(),
    };

    await setDoc(doc(db, "users", userId), userDoc, { merge: true });
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
}
