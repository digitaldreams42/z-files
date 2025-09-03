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

export class FlutterwaveAdapter implements PaymentGateway {
  name = "flutterwave";
  private secretKey: string;
  private baseUrl = "https://api.flutterwave.com/v3";

  constructor() {
    this.secretKey = process.env.FLUTTERWAVE_SECRET_KEY || "";
    if (!this.secretKey) {
      throw new Error("Flutterwave secret key is required");
    }
  }

  async createCheckoutSession(
    input: CreateCheckoutSessionInput
  ): Promise<CheckoutSessionResult> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/payments`,
        {
          tx_ref: input.orderId,
          amount: input.amount,
          currency: input.currency,
          redirect_url: input.returnUrl,
          customer: {
            email: input.customerEmail,
            phonenumber: input.customerId, // This would need to be adjusted based on actual data
          },
          customizations: {
            title: "ZFiles Payment",
            description: `Payment for order ${input.orderId}`,
          },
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
        id: response.data.data.id,
        url: response.data.data.link,
        status: "pending",
      };
    } catch (error) {
      console.error("Flutterwave checkout session error:", error);
      throw new Error("Failed to create Flutterwave checkout session");
    }
  }

  verifyWebhook(req: any): PaymentEvent {
    // Verify webhook signature
    const signature = req.headers["verif-hash"];
    // In a real implementation, we would verify the signature here

    const event: PaymentEvent = {
      id: req.body.data.id || req.body.id,
      type: req.body.event,
      data: req.body.data,
      timestamp: new Date(),
    };

    return event;
  }

  async refund(paymentId: string, amount?: number): Promise<RefundResult> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/transactions/${paymentId}/refund`,
        {
          amount: amount,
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
        status: response.data.status === "success" ? "success" : "pending",
        amount: response.data.data.amount,
      };
    } catch (error) {
      console.error("Flutterwave refund error:", error);
      throw new Error("Failed to process Flutterwave refund");
    }
  }

  async payoutCreate(params: PayoutCreateParams): Promise<PayoutResult> {
    try {
      const response = await axios.post(
        `${this.baseUrl}/transfers`,
        {
          account_bank: params.recipient.bankCode,
          account_number: params.recipient.accountNumber,
          amount: params.amount,
          narration: params.description || "Payout from ZFiles",
          currency: params.currency,
          reference: `payout_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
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
        status: response.data.status,
        payoutId: response.data.data.reference,
      };
    } catch (error) {
      console.error("Flutterwave payout error:", error);
      throw new Error("Failed to create Flutterwave payout");
    }
  }
}
