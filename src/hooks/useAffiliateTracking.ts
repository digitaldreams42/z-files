'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { createClick } from '@/lib/firestore';

export function useAffiliateTracking() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const trackAffiliate = async () => {
      // Check for affiliate referral in URL
      const affId = searchParams.get('ref');
      
      if (affId) {
        // Set affiliate cookie
        document.cookie = `affiliate=${affId}; path=/; max-age=2592000`; // 30 days
        
        // Log the click
        try {
          const clickData = {
            affiliateId: affId,
            sellerId: '', // Would be determined by the product/seller context
            productId: '', // Would be determined by the product context
            ip: '', // Would be determined server-side
            ua: navigator.userAgent,
            ref: document.referrer,
            ts: new Date(),
          };
          
          // In a real implementation, we would send this to our API
          // await createClick(`click_${Date.now()}`, clickData);
        } catch (error) {
          console.error('Error tracking affiliate click:', error);
        }
      }
    };

    trackAffiliate();
  }, [pathname, searchParams]);

  // Function to get affiliate ID from cookie
  const getAffiliateId = () => {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
      const [name, value] = cookie.trim().split('=');
      if (name === 'affiliate') {
        return value;
      }
    }
    return null;
  };

  return { getAffiliateId };
}