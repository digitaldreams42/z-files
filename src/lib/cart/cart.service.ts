// Cart service
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";

import { db } from "@/lib/firebase";

// Add item to cart
export async function addItemToCart(
  userId: string,
  productId: string,
  quantity: number = 1
) {
  try {
    const cartId = `${userId}_${productId}`;
    const cartRef = doc(collection(db, "carts"), cartId);

    const cartItem = {
      cartId: cartId,
      userId: userId,
      productId: productId,
      quantity: quantity,
      addedAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };

    await setDoc(cartRef, cartItem, { merge: true });

    return { success: true, cartItem: cartItem };
  } catch (error) {
    console.error("Error adding item to cart:", error);
    return { success: false, error: error.message };
  }
}

// Get user's cart
export async function getUserCart(userId: string) {
  try {
    const cartsQuery = query(
      collection(db, "carts"),
      where("userId", "==", userId)
    );

    const cartsSnapshot = await getDocs(cartsQuery);
    const cartItems: any[] = [];

    cartsSnapshot.forEach((doc) => {
      cartItems.push({ id: doc.id, ...doc.data() });
    });

    return { success: true, data: cartItems };
  } catch (error) {
    console.error("Error getting user cart:", error);
    return { success: false, error: error.message };
  }
}

// Update cart item quantity
export async function updateCartItemQuantity(
  userId: string,
  productId: string,
  quantity: number
) {
  try {
    const cartId = `${userId}_${productId}`;
    const cartRef = doc(collection(db, "carts"), cartId);

    await setDoc(
      cartRef,
      {
        quantity: quantity,
        updatedAt: Timestamp.now(),
      },
      { merge: true }
    );

    return { success: true };
  } catch (error) {
    console.error("Error updating cart item quantity:", error);
    return { success: false, error: error.message };
  }
}

// Remove item from cart
export async function removeItemFromCart(userId: string, productId: string) {
  try {
    const cartId = `${userId}_${productId}`;
    const cartRef = doc(collection(db, "carts"), cartId);
    await deleteDoc(cartRef);

    return { success: true };
  } catch (error) {
    console.error("Error removing item from cart:", error);
    return { success: false, error: error.message };
  }
}

// Clear user's cart
export async function clearUserCart(userId: string) {
  try {
    const cartsQuery = query(
      collection(db, "carts"),
      where("userId", "==", userId)
    );

    const cartsSnapshot = await getDocs(cartsQuery);

    const deletePromises = [];
    for (const doc of cartsSnapshot.docs) {
      deletePromises.push(deleteDoc(doc.ref));
    }

    await Promise.all(deletePromises);

    return { success: true };
  } catch (error) {
    console.error("Error clearing user cart:", error);
    return { success: false, error: error.message };
  }
}

export default {
  addItemToCart,
  getUserCart,
  updateCartItemQuantity,
  removeItemFromCart,
  clearUserCart,
};
