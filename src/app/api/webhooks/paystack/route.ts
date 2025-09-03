import { NextRequest } from "next/server";

import { handlePaystackWebhook } from "@/lib/payments/webhook.handler";

export async function POST(request: NextRequest) {
  return handlePaystackWebhook(request);
}
