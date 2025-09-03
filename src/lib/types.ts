export interface User {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  roles: string[];
  tpin?: string;
  kycStatus?: "pending" | "approved" | "rejected";
}

export interface Seller {
  sellerId: string;
  userId: string;
  profile: {
    displayName: string;
    slug: string;
    subdomain: string;
    logo?: string;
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
  };
  kyc: {
    status: "pending" | "approved" | "rejected";
    docs: string[];
    tpin: string;
  };
  payout: {
    methods: string[];
    defaultMethod: string;
    schedule: "weekly" | "monthly" | "biweekly";
  };
  preferences: {
    currencyDefault: "ZMW" | "USD" | "NGN" | "KES";
    taxPolicy: {
      vatRate: number;
      applyVAT: boolean;
    };
    refundWindowDays: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  productId: string;
  sellerId: string;
  type: "digital" | "course" | "subscription" | "service" | "physical";
  title: string;
  slug: string;
  description: string;
  media: string[]; // Cloudinary URLs
  price: number;
  currency: "ZMW" | "USD" | "NGN" | "KES";
  variants: ProductVariant[];
  files: string[]; // Firebase Storage URLs
  courseCurriculum?: CourseCurriculum[];
  subscriptionPlan?: SubscriptionPlan;
  stock?: number;
  seo: {
    title: string;
    description: string;
    keywords: string[];
  };
  status: "draft" | "published" | "archived";
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  stock?: number;
}

export interface CourseCurriculum {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Lesson {
  id: string;
  title: string;
  type: "video" | "text" | "quiz" | "download";
  content: string; // For text lessons
  videoUrl?: string; // For video lessons (Cloudinary URL)
  quiz?: Quiz; // For quiz lessons
  downloadUrl?: string; // For download lessons (Firebase Storage URL)
  dripDays?: number; // Days after purchase to unlock
}

export interface Quiz {
  id: string;
  questions: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  interval: "day" | "week" | "month" | "year";
  intervalCount: number;
  trialDays?: number;
}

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
  currency: "ZMW" | "USD" | "NGN" | "KES";
  status:
    | "pending"
    | "paid"
    | "shipped"
    | "delivered"
    | "refunded"
    | "cancelled";
  payment: {
    gateway: "mobileMoney" | "paystack" | "flutterwave";
    txRef: string;
    status: "pending" | "success" | "failed" | "refunded";
  };
  affiliate?: {
    id: string;
    rate: number;
    amount: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  productId: string;
  variantId?: string;
  quantity: number;
  price: number;
}

export interface Payment {
  paymentId: string;
  orderId: string;
  gateway: "mobileMoney" | "paystack" | "flutterwave";
  events: PaymentEvent[];
  status: "pending" | "success" | "failed" | "refunded";
  amount: number;
  currency: "ZMW" | "USD" | "NGN" | "KES";
  timestamps: {
    created: Date;
    updated: Date;
  };
}

export interface PaymentEvent {
  id: string;
  type: "charge.success" | "charge.failed" | "refund.success" | "refund.failed";
  data: any;
  timestamp: Date;
}

export interface Affiliate {
  affiliateId: string;
  userId: string;
  sellerId: string;
  status: "pending" | "active" | "inactive";
  termsAcceptedAt: Date;
  defaultRate: number;
  payouts: {
    due: number;
    paid: number;
  };
}

export interface Click {
  clickId: string;
  affiliateId: string;
  sellerId: string;
  productId?: string;
  ip: string;
  ua: string;
  ref: string;
  ts: Date;
}

export interface Payout {
  payoutId: string;
  sellerId: string;
  affiliateId?: string;
  amount: number;
  method: "mobileMoney" | "bankTransfer";
  status: "pending" | "processing" | "completed" | "failed";
  statementUrl?: string;
}

export interface Coupon {
  couponId: string;
  sellerId: string;
  code: string;
  type: "percentage" | "fixed";
  value: number;
  maxRedemptions: number;
  expiresAt: Date;
}

export interface StatsDaily {
  id: string;
  scope: {
    sellerId?: string;
    productId?: string;
  };
  date: Date;
  metrics: {
    revenue: number;
    orders: number;
    visitors: number;
  };
}

export interface WebhookIn {
  whId: string;
  gateway: "mobileMoney" | "paystack" | "flutterwave";
  payload: any;
  sig: string;
  handled: boolean;
}

export interface SupportTicket {
  ticketId: string;
  userId: string;
  subject: string;
  thread: SupportMessage[];
}

export interface SupportMessage {
  id: string;
  senderId: string;
  message: string;
  timestamp: Date;
}

export interface AuditLog {
  logId: string;
  actorId: string;
  action: string;
  target: string;
  meta: any;
  ts: Date;
}
