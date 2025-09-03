// Config service
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';

// Get platform configuration
export async function getPlatformConfig() {
  try {
    const configRef = doc(db, 'config', 'platform');
    const configSnap = await getDoc(configRef);
    
    if (configSnap.exists()) {
      return { success: true, data: configSnap.data() };
    } else {
      // Return default configuration
      const defaultConfig = {
        platformName: 'ZFiles',
        supportEmail: 'support@zfiles.africa',
        currency: 'ZMW',
        vatRate: 16,
        refundWindowDays: 14
      };
      
      return { success: true, data: defaultConfig };
    }
  } catch (error) {
    console.error('Error getting platform config:', error);
    return { success: false, error: error.message };
  }
}

// Update platform configuration
export async function updatePlatformConfig(configData: any) {
  try {
    const configRef = doc(db, 'config', 'platform');
    await updateDoc(configRef, configData);
    
    return { success: true };
  } catch (error) {
    console.error('Error updating platform config:', error);
    return { success: false, error: error.message };
  }
}

// Get seller configuration
export async function getSellerConfig(sellerId: string) {
  try {
    const configRef = doc(db, 'sellers', sellerId);
    const configSnap = await getDoc(configRef);
    
    if (configSnap.exists()) {
      const sellerData: any = configSnap.data();
      return { 
        success: true, 
        data: {
          ...sellerData.preferences,
          ...sellerData.profile
        } 
      };
    } else {
      return { success: false, error: 'Seller not found' };
    }
  } catch (error) {
    console.error('Error getting seller config:', error);
    return { success: false, error: error.message };
  }
}

export default {
  getPlatformConfig,
  updatePlatformConfig,
  getSellerConfig
};