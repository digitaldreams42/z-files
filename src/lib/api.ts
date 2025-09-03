// Simple API module to resolve import issues
export const productApi = {
  getProducts: async () => {
    // Mock implementation
    return {
      success: true,
      data: [],
    };
  },
};

export const orderApi = {
  getUserOrders: async (userId: string) => {
    // Mock implementation
    return {
      success: true,
      data: [],
    };
  },
};

export const analyticsApi = {
  getAffiliateAnalytics: async (affiliateId: string) => {
    // Mock implementation
    return {
      success: true,
      data: {
        totalEarnings: 0,
        pendingEarnings: 0,
        totalClicks: 0,
        totalConversions: 0,
        conversionRate: 0,
      },
    };
  },
};

export const affiliateApi = {
  getAffiliateProfile: async (affiliateId: string) => {
    // Mock implementation
    return {
      success: true,
      data: null,
    };
  },

  getAffiliateLinks: async (affiliateId: string) => {
    // Mock implementation
    return {
      success: true,
      data: [],
    };
  },
};
