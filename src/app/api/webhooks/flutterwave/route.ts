import { NextRequest } from "next/server";

import { handleFlutterwaveWebhook } from "@/lib/payments/webhook.handler";

export async function POST(request: NextRequest) {
  return handleFlutterwaveWebhook(request);
}
