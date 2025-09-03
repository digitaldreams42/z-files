import axios from "axios";

import {
  CheckoutSessionResult,
  CreateCheckoutSessionInput,
  PaymentEvent,
  PaymentGateway,
  PayoutCreateParams,
  PayoutResult,
  RefundResult,
} from "./payment.interface";

export class PaystackAdapter implements PaymentGateway {
  name = "paystack";
  private secretKey: string;
  private baseUrl = "https://api.paystack.co";

  constructor() {
    this.secretKey = process.env.PAYSTACK_SECRET_KEY || "";
    if (!this.secretKey) {
      throw new Error("Paystack secret key is required");
    }
  }

  async createCheckoutSession(
    input: CreateCheckoutSessionInput
  ): Promise<CheckoutSessionResult> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/transaction/initialize`,
        {
          amount: input.amount * 100, // Paystack expects amount in kobo
          currency: input.currency,
          email: input.customerEmail,
          reference: input.orderId,
          callback_url: input.returnUrl,
          metadata: input.metadata,
        },
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      return {
        id: response.data.data.reference,
        url: response.data.data.authorization_url,
        status: "pending",
      };
    } catch (error) {
      console.error("Paystack checkout session error:", error);
      throw new Error("Failed to create Paystack checkout session");
    }
  }

  verifyWebhook(req: any): PaymentEvent {
    // Verify webhook signature
    const signature = req.headers["x-paystack-signature"];
    // In a real implementation, we would verify the signature here

    const event: PaymentEvent = {
      id: req.body.data.reference || req.body.id,
      type: req.body.event,
      data: req.body.data,
      timestamp: new Date(),
    };

    return event;
  }

  async refund(paymentId: string, amount?: number): Promise<RefundResult> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/refund`,
        {
          transaction: paymentId,
          amount: amount ? amount * 100 : undefined, // Convert to kobo if specified
        },
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      return {
        id: response.data.data.id,
        status:
          response.data.data.status === "processed" ? "success" : "pending",
        amount: response.data.data.amount
          ? response.data.data.amount / 100
          : undefined,
      };
    } catch (error) {
      console.error("Paystack refund error:", error);
      throw new Error("Failed to process Paystack refund");
    }
  }

  async payoutCreate(params: PayoutCreateParams): Promise<PayoutResult> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/transfer`,
        {
          source: "balance",
          amount: params.amount * 100, // Convert to kobo
          recipient: {
            name: params.recipient.name,
            email: params.recipient.email,
            account_number: params.recipient.accountNumber,
            bank_code: params.recipient.bankCode,
          },
          reason: params.description,
        },
        {
          headers: {
            Authorization: `Bearer ${this.secretKey}`,
            "Content-Type": "application/json",
          },
        }
      );

      return {
        id: response.data.data.id,
        status: response.data.data.status,
        payoutId: response.data.data.transfer_code,
      };
    } catch (error) {
      console.error("Paystack payout error:", error);
      throw new Error("Failed to create Paystack payout");
    }
  }
}
