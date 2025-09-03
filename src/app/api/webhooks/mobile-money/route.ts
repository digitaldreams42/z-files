import { handleMobileMoneyWebhook } from '@/lib/payments/webhook.handler';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  return handleMobileMoneyWebhook(request);
}