import { NextRequest } from "next/server";

import { handleMobileMoneyWebhook } from "@/lib/payments/webhook.handler";

export async function POST(request: NextRequest) {
  return handleMobileMoneyWebhook(request);
}
