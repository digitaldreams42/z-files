// Import the functions you need from the SDKs you need
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase with better error handling
let app, auth, db, storage;

try {
  // Check if we have a valid API key
  if (firebaseConfig.apiKey && firebaseConfig.apiKey.length > 10) {
    // Initialize Firebase
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
  } else {
    console.warn("Invalid Firebase API key, using mock services");
    throw new Error("Invalid API key");
  }
} catch (error) {
  console.warn("Firebase initialization error, using mock services:", error);
  // Create mock objects for development
  app = { name: "mock-app" };
  auth = {
    currentUser: null,
    onAuthStateChanged: (callback: any) => {
      callback(null);
      return () => {};
    },
  };
  db = {
    collection: () => ({
      where: () => ({ where: () => ({ where: () => ({}) }) }),
      orderBy: () => ({ limit: () => ({}) }),
    }),
    doc: () => ({}),
  };
  storage = {
    ref: () => ({
      getDownloadURL: () => Promise.resolve(""),
      put: () => Promise.resolve({}),
    }),
  };
}

export { auth, db, storage };
