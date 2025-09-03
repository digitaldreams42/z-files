import {
  CollectionReference,
  DocumentData,
  DocumentSnapshot,
  Query,
  QuerySnapshot,
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  startAfter,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
import {
  Affiliate,
  AuditLog,
  Click,
  Coupon,
  Order,
  Payment,
  Payout,
  Product,
  Seller,
  StatsDaily,
  SupportTicket,
  User,
  WebhookIn,
} from "@/lib/types";

// Helper function to convert Firestore Timestamps to Dates
export const convertTimestamps = (data: any) => {
  if (!data) return data;

  const converted: any = { ...data };

  Object.keys(converted).forEach((key) => {
    if (converted[key] instanceof Timestamp) {
      converted[key] = converted[key].toDate();
    } else if (typeof converted[key] === "object" && converted[key] !== null) {
      converted[key] = convertTimestamps(converted[key]);
    }
  });

  return converted;
};

// Users
export const createUser = async (
  userId: string,
  userData: Omit<User, "uid">
) => {
  const userDoc = {
    ...userData,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };

  await setDoc(doc(db, "users", userId), userDoc);
};

export const getUser = async (userId: string): Promise<User | null> => {
  const docSnap = await getDoc(doc(db, "users", userId));
  if (docSnap.exists()) {
    return convertTimestamps({ uid: docSnap.id, ...docSnap.data() }) as User;
  }
  return null;
};

export const updateUser = async (userId: string, userData: Partial<User>) => {
  const userDoc = {
    ...userData,
    updatedAt: Timestamp.now(),
  };

  await updateDoc(doc(db, "users", userId), userDoc);
};

// Sellers
export const createSeller = async (
  sellerId: string,
  sellerData: Omit<Seller, "sellerId">
) => {
  const sellerDoc = {
    ...sellerData,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };

  await setDoc(doc(db, "sellers", sellerId), sellerDoc);
};

export const getSeller = async (sellerId: string): Promise<Seller | null> => {
  const docSnap = await getDoc(doc(db, "sellers", sellerId));
  if (docSnap.exists()) {
    return convertTimestamps({
      sellerId: docSnap.id,
      ...docSnap.data(),
    }) as Seller;
  }
  return null;
};

export const getSellerByUserId = async (
  userId: string
): Promise<Seller | null> => {
  const q = query(collection(db, "sellers"), where("userId", "==", userId));
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    const docSnap = querySnapshot.docs[0];
    return convertTimestamps({
      sellerId: docSnap.id,
      ...docSnap.data(),
    }) as Seller;
  }
  return null;
};

export const updateSeller = async (
  sellerId: string,
  sellerData: Partial<Seller>
) => {
  const sellerDoc = {
    ...sellerData,
    updatedAt: Timestamp.now(),
  };

  await updateDoc(doc(db, "sellers", sellerId), sellerDoc);
};

// Products
export const createProduct = async (
  productId: string,
  productData: Omit<Product, "productId">
) => {
  const productDoc = {
    ...productData,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };

  await setDoc(doc(db, "products", productId), productDoc);
};

export const getProduct = async (
  productId: string
): Promise<Product | null> => {
  const docSnap = await getDoc(doc(db, "products", productId));
  if (docSnap.exists()) {
    return convertTimestamps({
      productId: docSnap.id,
      ...docSnap.data(),
    }) as Product;
  }
  return null;
};

export const getProductsBySeller = async (
  sellerId: string
): Promise<Product[]> => {
  const q = query(
    collection(db, "products"),
    where("sellerId", "==", sellerId)
  );
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(
    (doc) => convertTimestamps({ productId: doc.id, ...doc.data() }) as Product
  );
};

export const updateProduct = async (
  productId: string,
  productData: Partial<Product>
) => {
  const productDoc = {
    ...productData,
    updatedAt: Timestamp.now(),
  };

  await updateDoc(doc(db, "products", productId), productDoc);
};

export const deleteProduct = async (productId: string) => {
  await deleteDoc(doc(db, "products", productId));
};

// Orders
export const createOrder = async (
  orderId: string,
  orderData: Omit<Order, "orderId">
) => {
  const orderDoc = {
    ...orderData,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  };

  await setDoc(doc(db, "orders", orderId), orderDoc);
};

export const getOrder = async (orderId: string): Promise<Order | null> => {
  const docSnap = await getDoc(doc(db, "orders", orderId));
  if (docSnap.exists()) {
    return convertTimestamps({
      orderId: docSnap.id,
      ...docSnap.data(),
    }) as Order;
  }
  return null;
};

export const getOrdersByBuyer = async (buyerId: string): Promise<Order[]> => {
  const q = query(collection(db, "orders"), where("buyerId", "==", buyerId));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(
    (doc) => convertTimestamps({ orderId: doc.id, ...doc.data() }) as Order
  );
};

export const getOrdersBySeller = async (sellerId: string): Promise<Order[]> => {
  const q = query(collection(db, "orders"), where("sellerId", "==", sellerId));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(
    (doc) => convertTimestamps({ orderId: doc.id, ...doc.data() }) as Order
  );
};

export const updateOrder = async (
  orderId: string,
  orderData: Partial<Order>
) => {
  const orderDoc = {
    ...orderData,
    updatedAt: Timestamp.now(),
  };

  await updateDoc(doc(db, "orders", orderId), orderDoc);
};

// Payments
export const createPayment = async (
  paymentId: string,
  paymentData: Omit<Payment, "paymentId">
) => {
  const paymentDoc = {
    ...paymentData,
    timestamps: {
      created: Timestamp.now(),
      updated: Timestamp.now(),
    },
  };

  await setDoc(doc(db, "payments", paymentId), paymentDoc);
};

export const getPayment = async (
  paymentId: string
): Promise<Payment | null> => {
  const docSnap = await getDoc(doc(db, "payments", paymentId));
  if (docSnap.exists()) {
    return convertTimestamps({
      paymentId: docSnap.id,
      ...docSnap.data(),
    }) as Payment;
  }
  return null;
};

export const updatePayment = async (
  paymentId: string,
  paymentData: Partial<Payment>
) => {
  const paymentDoc = {
    ...paymentData,
    timestamps: {
      ...paymentData.timestamps,
      updated: Timestamp.now(),
    },
  };

  await updateDoc(doc(db, "payments", paymentId), paymentDoc);
};

// Affiliates
export const createAffiliate = async (
  affiliateId: string,
  affiliateData: Omit<Affiliate, "affiliateId">
) => {
  const affiliateDoc = {
    ...affiliateData,
    termsAcceptedAt: Timestamp.fromDate(affiliateData.termsAcceptedAt),
  };

  await setDoc(doc(db, "affiliates", affiliateId), affiliateDoc);
};

export const getAffiliate = async (
  affiliateId: string
): Promise<Affiliate | null> => {
  const docSnap = await getDoc(doc(db, "affiliates", affiliateId));
  if (docSnap.exists()) {
    return convertTimestamps({
      affiliateId: docSnap.id,
      ...docSnap.data(),
    }) as Affiliate;
  }
  return null;
};

export const getAffiliateByUserAndSeller = async (
  userId: string,
  sellerId: string
): Promise<Affiliate | null> => {
  const q = query(
    collection(db, "affiliates"),
    where("userId", "==", userId),
    where("sellerId", "==", sellerId)
  );
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    const docSnap = querySnapshot.docs[0];
    return convertTimestamps({
      affiliateId: docSnap.id,
      ...docSnap.data(),
    }) as Affiliate;
  }
  return null;
};

export const updateAffiliate = async (
  affiliateId: string,
  affiliateData: Partial<Affiliate>
) => {
  const affiliateDoc = {
    ...affiliateData,
  };

  if (affiliateData.termsAcceptedAt) {
    affiliateDoc.termsAcceptedAt = Timestamp.fromDate(
      affiliateData.termsAcceptedAt
    );
  }

  await updateDoc(doc(db, "affiliates", affiliateId), affiliateDoc);
};

// Clicks
export const createClick = async (
  clickId: string,
  clickData: Omit<Click, "clickId">
) => {
  const clickDoc = {
    ...clickData,
    ts: Timestamp.fromDate(clickData.ts),
  };

  await setDoc(doc(db, "clicks", clickId), clickDoc);
};

export const getClick = async (clickId: string): Promise<Click | null> => {
  const docSnap = await getDoc(doc(db, "clicks", clickId));
  if (docSnap.exists()) {
    return convertTimestamps({
      clickId: docSnap.id,
      ...docSnap.data(),
    }) as Click;
  }
  return null;
};

// Payouts
export const createPayout = async (
  payoutId: string,
  payoutData: Omit<Payout, "payoutId">
) => {
  const payoutDoc = {
    ...payoutData,
  };

  await setDoc(doc(db, "payouts", payoutId), payoutDoc);
};

export const getPayout = async (payoutId: string): Promise<Payout | null> => {
  const docSnap = await getDoc(doc(db, "payouts", payoutId));
  if (docSnap.exists()) {
    return convertTimestamps({
      payoutId: docSnap.id,
      ...docSnap.data(),
    }) as Payout;
  }
  return null;
};

export const getPayoutsByUser = async (userId: string): Promise<Payout[]> => {
  const q = query(collection(db, "payouts"), where("sellerId", "==", userId));
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(
    (doc) => convertTimestamps({ payoutId: doc.id, ...doc.data() }) as Payout
  );
};

export const updatePayout = async (
  payoutId: string,
  payoutData: Partial<Payout>
) => {
  await updateDoc(doc(db, "payouts", payoutId), payoutData);
};

// Coupons
export const createCoupon = async (
  couponId: string,
  couponData: Omit<Coupon, "couponId">
) => {
  const couponDoc = {
    ...couponData,
    expiresAt: Timestamp.fromDate(couponData.expiresAt),
  };

  await setDoc(doc(db, "coupons", couponId), couponDoc);
};

export const getCoupon = async (couponId: string): Promise<Coupon | null> => {
  const docSnap = await getDoc(doc(db, "coupons", couponId));
  if (docSnap.exists()) {
    return convertTimestamps({
      couponId: docSnap.id,
      ...docSnap.data(),
    }) as Coupon;
  }
  return null;
};

export const getCouponByCode = async (code: string): Promise<Coupon | null> => {
  const q = query(collection(db, "coupons"), where("code", "==", code));
  const querySnapshot = await getDocs(q);

  if (!querySnapshot.empty) {
    const docSnap = querySnapshot.docs[0];
    return convertTimestamps({
      couponId: docSnap.id,
      ...docSnap.data(),
    }) as Coupon;
  }
  return null;
};

export const updateCoupon = async (
  couponId: string,
  couponData: Partial<Coupon>
) => {
  const couponDoc = {
    ...couponData,
  };

  if (couponData.expiresAt) {
    couponDoc.expiresAt = Timestamp.fromDate(couponData.expiresAt);
  }

  await updateDoc(doc(db, "coupons", couponId), couponDoc);
};

export const deleteCoupon = async (couponId: string) => {
  await deleteDoc(doc(db, "coupons", couponId));
};

// Stats
export const createStatsDaily = async (
  statsId: string,
  statsData: Omit<StatsDaily, "id">
) => {
  const statsDoc = {
    ...statsData,
    date: Timestamp.fromDate(statsData.date),
  };

  await setDoc(doc(db, "stats_daily", statsId), statsDoc);
};

export const getStatsDaily = async (
  statsId: string
): Promise<StatsDaily | null> => {
  const docSnap = await getDoc(doc(db, "stats_daily", statsId));
  if (docSnap.exists()) {
    return convertTimestamps({
      id: docSnap.id,
      ...docSnap.data(),
    }) as StatsDaily;
  }
  return null;
};

// Webhooks
export const createWebhookIn = async (
  whId: string,
  webhookData: Omit<WebhookIn, "whId">
) => {
  const webhookDoc = {
    ...webhookData,
  };

  await setDoc(doc(db, "webhooks_in", whId), webhookDoc);
};

export const getWebhookIn = async (whId: string): Promise<WebhookIn | null> => {
  const docSnap = await getDoc(doc(db, "webhooks_in", whId));
  if (docSnap.exists()) {
    return convertTimestamps({
      whId: docSnap.id,
      ...docSnap.data(),
    }) as WebhookIn;
  }
  return null;
};

export const updateWebhookIn = async (
  whId: string,
  webhookData: Partial<WebhookIn>
) => {
  await updateDoc(doc(db, "webhooks_in", whId), webhookData);
};

// Support Tickets
export const createSupportTicket = async (
  ticketId: string,
  ticketData: Omit<SupportTicket, "ticketId">
) => {
  const ticketDoc = {
    ...ticketData,
  };

  await setDoc(doc(db, "support_tickets", ticketId), ticketDoc);
};

export const getSupportTicket = async (
  ticketId: string
): Promise<SupportTicket | null> => {
  const docSnap = await getDoc(doc(db, "support_tickets", ticketId));
  if (docSnap.exists()) {
    return convertTimestamps({
      ticketId: docSnap.id,
      ...docSnap.data(),
    }) as SupportTicket;
  }
  return null;
};

export const getSupportTicketsByUser = async (
  userId: string
): Promise<SupportTicket[]> => {
  const q = query(
    collection(db, "support_tickets"),
    where("userId", "==", userId)
  );
  const querySnapshot = await getDocs(q);

  return querySnapshot.docs.map(
    (doc) =>
      convertTimestamps({ ticketId: doc.id, ...doc.data() }) as SupportTicket
  );
};

export const updateSupportTicket = async (
  ticketId: string,
  ticketData: Partial<SupportTicket>
) => {
  await updateDoc(doc(db, "support_tickets", ticketId), ticketData);
};

// Audit Logs
export const createAuditLog = async (
  logId: string,
  logData: Omit<AuditLog, "logId">
) => {
  const logDoc = {
    ...logData,
    ts: Timestamp.fromDate(logData.ts),
  };

  await setDoc(doc(db, "audit_logs", logId), logDoc);
};

export const getAuditLog = async (logId: string): Promise<AuditLog | null> => {
  const docSnap = await getDoc(doc(db, "audit_logs", logId));
  if (docSnap.exists()) {
    return convertTimestamps({
      logId: docSnap.id,
      ...docSnap.data(),
    }) as AuditLog;
  }
  return null;
};
