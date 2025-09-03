'use client';

import { createContext, useContext, ReactNode, useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import { db } from '@/lib/firebase';
import { User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { User } from '@/lib/types';
import { login as loginService, register as registerService, logout as logoutService } from '@/lib/auth';

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if auth is available
    if (!auth || !auth.onAuthStateChanged) {
      setLoading(false);
      return;
    }

    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        try {
          // Check if db is properly initialized
          if (db && typeof db.collection === 'function') {
            // Try to fetch user data from Firestore
            try {
              const userDoc = await getDoc(doc(db, 'users', user.uid));
              let userData: User;
              
              if (userDoc.exists()) {
                const userDataFromDB = userDoc.data();
                userData = {
                  uid: user.uid,
                  email: user.email || '',
                  displayName: user.displayName,
                  photoURL: user.photoURL,
                  emailVerified: user.emailVerified,
                  roles: userDataFromDB.roles || [],
                  tpin: userDataFromDB.tpin,
                  kycStatus: userDataFromDB.kycStatus,
                };
              } else {
                // Create a basic user object if not found in Firestore
                userData = {
                  uid: user.uid,
                  email: user.email || '',
                  displayName: user.displayName,
                  photoURL: user.photoURL,
                  emailVerified: user.emailVerified,
                  roles: [],
                };
              }
              
              setCurrentUser(userData);
            } catch (dbError) {
              console.warn('Firestore error, using basic user data:', dbError);
              // Fallback to basic user object
              const userData: User = {
                uid: user.uid,
                email: user.email || '',
                displayName: user.displayName,
                photoURL: user.photoURL,
                emailVerified: user.emailVerified,
                roles: [],
              };
              setCurrentUser(userData);
            }
          } else {
            // Fallback when Firestore is not available
            console.warn('Firestore not available, using basic user data');
            const userData: User = {
              uid: user.uid,
              email: user.email || '',
              displayName: user.displayName,
              photoURL: user.photoURL,
              emailVerified: user.emailVerified,
              roles: [],
            };
            setCurrentUser(userData);
          }
        } catch (error) {
          console.error('Error in auth state change:', error);
          // Fallback to basic user object
          const userData: User = {
            uid: user?.uid || '',
            email: user?.email || '',
            displayName: user?.displayName || null,
            photoURL: user?.photoURL || null,
            emailVerified: user?.emailVerified || false,
            roles: [],
          };
          setCurrentUser(userData);
        }
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  async function login(email: string, password: string) {
    try {
      if (!auth || !auth.signInWithEmailAndPassword) {
        throw new Error('Firebase auth not initialized');
      }
      // Use the actual Firebase auth service
      await loginService(email, password);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async function logout() {
    try {
      if (!auth || !auth.signOut) {
        throw new Error('Firebase auth not initialized');
      }
      await logoutService();
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  }

  async function register(email: string, password: string) {
    try {
      if (!auth || !auth.createUserWithEmailAndPassword) {
        throw new Error('Firebase auth not initialized');
      }
      await registerService(email, password);
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  const value = {
    currentUser,
    loading,
    login,
    logout,
    register,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}