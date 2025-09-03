// Payment Gateway Interface
export interface PaymentGateway {
  name: string;
  createCheckoutSession(
    input: CreateCheckoutSessionInput
  ): Promise<CheckoutSessionResult>;
  verifyWebhook(req: any): PaymentEvent;
  refund(paymentId: string, amount?: number): Promise<RefundResult>;
  payoutCreate(params: PayoutCreateParams): Promise<PayoutResult>;
}

// Common Types
export interface CreateCheckoutSessionInput {
  amount: number;
  currency: string;
  orderId: string;
  customerId?: string;
  customerEmail?: string;
  returnUrl?: string;
  cancelUrl?: string;
  metadata?: Record<string, string>;
}

export interface CheckoutSessionResult {
  id: string;
  url?: string;
  clientSecret?: string;
  status: "pending" | "success" | "failed";
}

export interface PaymentEvent {
  id: string;
  type: string;
  data: any;
  timestamp: Date;
}

export interface RefundResult {
  id: string;
  status: "pending" | "success" | "failed";
  amount?: number;
}

export interface PayoutCreateParams {
  amount: number;
  currency: string;
  recipient: {
    name: string;
    email: string;
    accountNumber: string;
    bankCode?: string;
    mobileMoneyNumber?: string;
    mobileMoneyProvider?: "mtn" | "airtel" | "zamtel";
  };
  description?: string;
}

export interface PayoutResult {
  id: string;
  status: "pending" | "processing" | "success" | "failed";
  payoutId?: string;
}
