// Tax and compliance service
import { Seller, Product, Order } from '@/lib/types';

// Calculate tax for an order
export function calculateTax(order: Order, seller: Seller): number {
  // Check if tax should be applied
  if (!seller.preferences.taxPolicy.applyVAT) {
    return 0;
  }
  
  // Calculate VAT based on seller's VAT rate
  const vatRate = seller.preferences.taxPolicy.vatRate || 0;
  const taxAmount = (order.subtotal * vatRate) / 100;
  
  return parseFloat(taxAmount.toFixed(2));
}

// Generate invoice data
export function generateInvoiceData(order: Order, seller: Seller) {
  const taxAmount = calculateTax(order, seller);
  
  const invoice = {
    invoiceNumber: `INV-${order.orderId.substring(0, 8)}`,
    issueDate: order.createdAt,
    dueDate: order.createdAt,
    seller: {
      name: seller.profile.displayName,
      address: seller.profile.about, // Simplified for demo
      tpin: seller.kyc.tpin,
    },
    buyer: {
      name: 'Customer Name', // Would come from user data
      email: 'customer@example.com', // Would come from order data
    },
    items: order.items.map(item => ({
      description: `Product ${item.productId}`,
      quantity: item.quantity,
      unitPrice: item.price,
      amount: item.price * item.quantity,
    })),
    subtotal: order.subtotal,
    tax: taxAmount,
    total: order.total,
    currency: order.currency,
  };
  
  return invoice;
}

// Validate TPIN (Tax Payer Identification Number)
export function validateTPIN(tpin: string): boolean {
  // Simple validation for Zambian TPIN format (9 digits)
  // In a real implementation, you would have more sophisticated validation
  const tpinRegex = /^\d{9}$/;
  return tpinRegex.test(tpin);
}

// Check if KYC is required
export function isKYCRequired(seller: Seller): boolean {
  // KYC might be required based on revenue thresholds or other factors
  // For now, we'll just check if KYC status is not approved
  return seller.kyc.status !== 'approved';
}

// Generate refund policy text
export function generateRefundPolicy(seller: Seller): string {
  const refundWindow = seller.preferences.refundWindowDays || 14;
  
  return `Refund Policy:
- All sales are final unless otherwise stated
- Refunds may be requested within ${refundWindow} days of purchase
- Digital products may have different refund policies
- Contact support for refund requests
- Refunds are processed within 5-10 business days`;
}