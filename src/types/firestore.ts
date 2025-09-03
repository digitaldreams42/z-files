// Firestore data models and types

export const UserRoles = {
  BUYER: "buyer",
  SELLER: "seller",
  AFFILIATE: "affiliate",
  ADMIN: "admin",
  SUPPORT: "support",
  FINANCE: "finance",
} as const;

export type UserRole = (typeof UserRoles)[keyof typeof UserRoles];

// User data model
export interface User {
  uid: string;
  email: string;
  name: string;
  phone: string;
  country: string;
  roles: UserRole[];
  tpin: string;
  kycStatus: string;
  createdAt: Date;
  updatedAt: Date;
}

// Seller data model
export interface Seller {
  sellerId: string;
  userId: string;
  displayName: string;
  slug: string;
  subdomain: string;
  logo: string;
  colors: {
    primary: string;
    secondary: string;
  };
  socials: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
  about: string;
  kyc: {
    status: string;
    docs: string[];
  };
  payout: {
    methods: string[];
    defaultMethod: string;
    schedule: string;
  };
  preferences: {
    currencyDefault: string;
    taxPolicy: string;
    refundWindowDays: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Product data model
export interface Product {
  productId: string;
  sellerId: string;
  type: "digital" | "course" | "subscription" | "service" | "physical";
  title: string;
  slug: string;
  description: string;
  media: string[];
  price: number;
  currency: string;
  variants: any[];
  files: string[];
  courseCurriculum: any[];
  subscriptionPlan: any | null;
  stock: number | null;
  seo: any;
  status: "draft" | "published" | "archived";
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

// Order item data model
export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  currency: string;
}

// Order data model
export interface Order {
  orderId: string;
  buyerId: string;
  sellerId: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  fees: number;
  discounts: number;
  total: number;
  currency: string;
  status: "pending" | "paid" | "fulfilled" | "cancelled" | "refunded";
  payment: {
    gateway: string;
    txRef: string;
    status: string;
  };
  affiliate: {
    id: string;
    rate: number;
    amount: number;
  } | null;
  createdAt: Date;
  updatedAt: Date;
}

// Payment data model
export interface Payment {
  paymentId: string;
  orderId: string;
  gateway: string; // mobile-money, paystack, flutterwave
  events: any[];
  status: "pending" | "success" | "failed" | "refunded";
  amount: number;
  currency: string;
  timestamps: {
    initiated?: Date;
    completed?: Date;
    failed?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Affiliate data model
export interface Affiliate {
  affiliateId: string;
  userId: string;
  sellerId: string;
  status: "pending" | "approved" | "rejected";
  termsAcceptedAt: Date | null;
  defaultRate: number; // 10%
  payouts: {
    due: number;
    paid: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Payout data model
export interface Payout {
  payoutId: string;
  sellerId: string | null;
  affiliateId: string | null;
  amount: number;
  method: string; // mobile-money, bank-transfer
  status: "pending" | "processing" | "completed" | "failed";
  statementUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

// Coupon data model
export interface Coupon {
  couponId: string;
  sellerId: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  maxRedemptions: number | null;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// Click data model (for affiliate tracking)
export interface Click {
  clickId: string;
  affiliateId: string;
  sellerId: string;
  productId: string | null;
  ip: string;
  ua: string; // user agent
  ref: string; // referrer
  timestamp: Date;
}

// Support ticket data model
export interface SupportTicket {
  ticketId: string;
  userId: string;
  subject: string;
  thread: {
    id: string;
    senderId: string;
    message: string;
    timestamp: Date;
  }[];
  status: "open" | "in-progress" | "resolved";
  priority: "low" | "medium" | "high";
  createdAt: Date;
  updatedAt: Date;
}

// Audit log data model
export interface AuditLog {
  logId: string;
  actorId: string;
  action: string;
  target: string;
  meta: any;
  timestamp: Date;
}
