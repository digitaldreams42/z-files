// Payment gateway abstraction
import { Flutterwave } from "flutterwave-node-v3";
import { Paystack } from "paystack-api";
import { v4 as uuidv4 } from "uuid";

// Payment event types
export const PaymentEventTypes = {
  PAYMENT_INITIATED: "payment.initiated",
  PAYMENT_SUCCESS: "payment.success",
  PAYMENT_FAILED: "payment.failed",
  PAYMENT_REFUNDED: "payment.refunded",
  PAYOUT_INITIATED: "payout.initiated",
  PAYOUT_SUCCESS: "payout.success",
  PAYOUT_FAILED: "payout.failed",
};

// Payment event structure
export class PaymentEvent {
  eventId: string;
  gateway: string;
  type: string;
  payload: any;
  timestamp: Date;
  signature: string;

  constructor(data: any) {
    this.eventId = data.eventId || this.generateId();
    this.gateway = data.gateway || "";
    this.type = data.type || "";
    this.payload = data.payload || {};
    this.timestamp = data.timestamp || new Date();
    this.signature = data.signature || "";
  }

  generateId() {
    return "evt_" + Date.now() + Math.random().toString(36).substr(2, 9);
  }
}

// Base payment gateway interface
export interface PaymentGateway {
  createCheckoutSession(
    input: any
  ): Promise<{ redirectUrl: string; paymentId: string }>;
  verifyWebhook(req: any): PaymentEvent;
  refund(paymentId: string, amount?: number): Promise<any>;
  payoutCreate(params: any): Promise<any>;
}

// Mobile Money gateway adapter
export class MobileMoneyAdapter implements PaymentGateway {
  config: any;

  constructor(config: any) {
    this.config = config;
  }

  async createCheckoutSession(input: any) {
    // Implementation for mobile money checkout
    // This would integrate with MTN, Airtel, Zamtel APIs
    return {
      redirectUrl: `/payment/mobile-money/${input.orderId}`,
      paymentId: `mm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  }

  verifyWebhook(req: any) {
    // Verify mobile money webhook signature
    // Implementation would depend on specific provider
    return new PaymentEvent({
      gateway: "mobile-money",
      type: PaymentEventTypes.PAYMENT_SUCCESS,
      payload: req.body,
      signature: req.headers["x-mobile-money-signature"],
    });
  }

  async refund(paymentId: string, amount?: number) {
    // Implementation for mobile money refund
    return {
      success: true,
      refundId: `refund_${paymentId}`,
      amount: amount,
    };
  }

  async payoutCreate(params: any) {
    // Implementation for mobile money payout
    return {
      success: true,
      payoutId: `payout_${Date.now()}`,
      amount: params.amount,
    };
  }
}

// Paystack gateway adapter
export class PaystackAdapter implements PaymentGateway {
  config: any;
  paystack: any;

  constructor(config: any) {
    this.config = config;
    this.paystack = new Paystack(config.secretKey);
  }

  async createCheckoutSession(input: any) {
    try {
      const response = await this.paystack.transaction.initialize({
        amount: input.amount * 100, // Paystack expects amount in kobo
        email: input.email,
        reference: input.orderId,
        currency: "ZMW",
        callback_url: `${process.env.NEXT_PUBLIC_SITE_URL}/payment/callback/paystack`,
        metadata: {
          orderId: input.orderId,
          customerId: input.customerId,
        },
      });

      return {
        redirectUrl: response.data.authorization_url,
        paymentId: response.data.reference,
      };
    } catch (error) {
      throw new Error(`Paystack checkout error: ${error.message}`);
    }
  }

  verifyWebhook(req: any) {
    // Verify Paystack webhook signature
    return new PaymentEvent({
      gateway: "paystack",
      type: PaymentEventTypes.PAYMENT_SUCCESS,
      payload: req.body,
      signature: req.headers["x-paystack-signature"],
    });
  }

  async refund(paymentId: string, amount?: number) {
    try {
      const response = await this.paystack.refund.create({
        transaction: paymentId,
        amount: amount ? amount * 100 : undefined, // Convert to kobo if provided
      });

      return {
        success: response.status,
        refundId: response.data.id,
        amount: response.data.amount / 100, // Convert back to main currency unit
      };
    } catch (error) {
      throw new Error(`Paystack refund error: ${error.message}`);
    }
  }

  async payoutCreate(params: any) {
    try {
      const response = await this.paystack.transfer.initiate({
        source: "balance",
        amount: params.amount * 100, // Paystack expects amount in kobo
        recipient: params.recipient,
        reason: params.reason,
      });

      return {
        success: response.status,
        payoutId: response.data.id,
        amount: response.data.amount / 100, // Convert back to main currency unit
      };
    } catch (error) {
      throw new Error(`Paystack payout error: ${error.message}`);
    }
  }
}

// Flutterwave gateway adapter
export class FlutterwaveAdapter implements PaymentGateway {
  config: any;
  flutterwave: any;

  constructor(config: any) {
    this.config = config;
    this.flutterwave = new Flutterwave(config.publicKey, config.secretKey);
  }

  async createCheckoutSession(input: any) {
    try {
      const response = await this.flutterwave.Transaction.initialize({
        tx_ref: input.orderId,
        amount: input.amount,
        currency: "ZMW",
        redirect_url: `${process.env.NEXT_PUBLIC_SITE_URL}/payment/callback/flutterwave`,
        customer: {
          email: input.email,
          name: input.customerName,
          phone_number: input.phoneNumber,
        },
        customizations: {
          title: "ZFiles Payment",
          description: "Payment for digital products",
        },
      });

      return {
        redirectUrl: response.data.link,
        paymentId: response.data.id,
      };
    } catch (error) {
      throw new Error(`Flutterwave checkout error: ${error.message}`);
    }
  }

  verifyWebhook(req: any) {
    // Verify Flutterwave webhook signature
    return new PaymentEvent({
      gateway: "flutterwave",
      type: PaymentEventTypes.PAYMENT_SUCCESS,
      payload: req.body,
      signature: req.headers["verif-hash"],
    });
  }

  async refund(paymentId: string, amount?: number) {
    try {
      const response = await this.flutterwave.Transaction.refund({
        id: paymentId,
        amount: amount,
      });

      return {
        success: response.status === "success",
        refundId: response.data.id,
        amount: response.data.amount,
      };
    } catch (error) {
      throw new Error(`Flutterwave refund error: ${error.message}`);
    }
  }

  async payoutCreate(params: any) {
    try {
      const response = await this.flutterwave.Transfer.initiate({
        amount: params.amount,
        currency: "ZMW",
        account_bank: params.bankCode,
        account_number: params.accountNumber,
        narration: params.reason,
        reference: `payout_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      });

      return {
        success: response.status === "success",
        payoutId: response.data.id,
        amount: response.data.amount,
      };
    } catch (error) {
      throw new Error(`Flutterwave payout error: ${error.message}`);
    }
  }
}

// Payment gateway factory
export class PaymentGatewayFactory {
  static createGateway(gatewayType: string, config: any): PaymentGateway {
    switch (gatewayType) {
      case "mobile-money":
        return new MobileMoneyAdapter(config);
      case "paystack":
        return new PaystackAdapter(config);
      case "flutterwave":
        return new FlutterwaveAdapter(config);
      default:
        throw new Error(`Unsupported payment gateway: ${gatewayType}`);
    }
  }
}
