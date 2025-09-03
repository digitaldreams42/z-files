import { handleFlutterwaveWebhook } from '@/lib/payments/webhook.handler';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  return handleFlutterwaveWebhook(request);
}