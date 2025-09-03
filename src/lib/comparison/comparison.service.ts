// Comparison service
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, getDoc, getDocs, query, where, deleteDoc, Timestamp } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';

// Add product to comparison
export async function addProductToComparison(userId: string, productId: string) {
  try {
    const comparisonId = `${userId}_${productId}`;
    const comparisonRef = doc(collection(db, 'comparisons'), comparisonId);
    
    const comparisonItem = {
      comparisonId: comparisonId,
      userId: userId,
      productId: productId,
      addedAt: Timestamp.now()
    };
    
    await setDoc(comparisonRef, comparisonItem);
    
    return { success: true, comparisonItem: comparisonItem };
  } catch (error) {
    console.error('Error adding product to comparison:', error);
    return { success: false, error: error.message };
  }
}

// Get user's comparison list
export async function getUserComparison(userId: string) {
  try {
    const comparisonsQuery = query(
      collection(db, 'comparisons'),
      where('userId', '==', userId)
    );
    
    const comparisonsSnapshot = await getDocs(comparisonsQuery);
    const comparisonItems: any[] = [];
    
    comparisonsSnapshot.forEach((doc) => {
      comparisonItems.push({ id: doc.id, ...doc.data() });
    });
    
    return { success: true, data: comparisonItems };
  } catch (error) {
    console.error('Error getting user comparison:', error);
    return { success: false, error: error.message };
  }
}

// Remove product from comparison
export async function removeProductFromComparison(userId: string, productId: string) {
  try {
    const comparisonId = `${userId}_${productId}`;
    const comparisonRef = doc(collection(db, 'comparisons'), comparisonId);
    await deleteDoc(comparisonRef);
    
    return { success: true };
  } catch (error) {
    console.error('Error removing product from comparison:', error);
    return { success: false, error: error.message };
  }
}

// Clear user's comparison list
export async function clearUserComparison(userId: string) {
  try {
    const comparisonsQuery = query(
      collection(db, 'comparisons'),
      where('userId', '==', userId)
    );
    
    const comparisonsSnapshot = await getDocs(comparisonsQuery);
    
    const deletePromises = [];
    for (const doc of comparisonsSnapshot.docs) {
      deletePromises.push(deleteDoc(doc.ref));
    }
    
    await Promise.all(deletePromises);
    
    return { success: true };
  } catch (error) {
    console.error('Error clearing user comparison:', error);
    return { success: false, error: error.message };
  }
}

export default {
  addProductToComparison,
  getUserComparison,
  removeProductFromComparison,
  clearUserComparison
};