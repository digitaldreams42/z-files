import { FlutterwaveAdapter } from "@/lib/payments/flutterwave.adapter";
import { MobileMoneyAdapter } from "@/lib/payments/mobileMoney.adapter";
import {
  CreateCheckoutSessionInput,
  PaymentEvent,
  PaymentGateway,
  PayoutCreateParams,
  PayoutResult,
  RefundResult,
} from "@/lib/payments/payment.interface";
import { PaystackAdapter } from "@/lib/payments/paystack.adapter";

export class PaymentService {
  private adapters: Map<string, PaymentGateway> = new Map();

  constructor() {
    // Initialize adapters
    this.adapters.set("mobileMoney", new MobileMoneyAdapter());
    this.adapters.set("paystack", new PaystackAdapter());
    this.adapters.set("flutterwave", new FlutterwaveAdapter());
  }

  getAdapter(gateway: string): PaymentGateway {
    const adapter = this.adapters.get(gateway);
    if (!adapter) {
      throw new Error(`Payment gateway ${gateway} not supported`);
    }
    return adapter;
  }

  async createCheckoutSession(
    gateway: string,
    input: CreateCheckoutSessionInput
  ) {
    const adapter = this.getAdapter(gateway);
    return await adapter.createCheckoutSession(input);
  }

  verifyWebhook(gateway: string, req: any): PaymentEvent {
    const adapter = this.getAdapter(gateway);
    return adapter.verifyWebhook(req);
  }

  async refund(
    gateway: string,
    paymentId: string,
    amount?: number
  ): Promise<RefundResult> {
    const adapter = this.getAdapter(gateway);
    return await adapter.refund(paymentId, amount);
  }

  async payoutCreate(
    gateway: string,
    params: PayoutCreateParams
  ): Promise<PayoutResult> {
    const adapter = this.getAdapter(gateway);
    return await adapter.payoutCreate(params);
  }
}

// Export a singleton instance
export const paymentService = new PaymentService();
