// Security middleware for API routes
import { NextRequest, NextResponse } from "next/server";

import { logFailedLoginAttempt, logSecurityEvent } from "@/lib/audit";

// Simple in-memory store for rate limiting (in production, use Redis or similar)
const rateLimitStore: Record<string, { count: number; resetTime: number }> = {};

// Rate limiting middleware
export async function rateLimitMiddleware(
  request: NextRequest,
  maxRequests: number = 10,
  windowMs: number = 60000
) {
  const ip =
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const key = `rate_limit:${ip}`;
  const now = Date.now();

  // Initialize or reset the rate limit count if needed
  if (!rateLimitStore[key] || rateLimitStore[key].resetTime < now) {
    rateLimitStore[key] = {
      count: 0,
      resetTime: now + windowMs,
    };
  }

  // Increment the request count
  rateLimitStore[key].count++;

  // Check if the limit has been exceeded
  if (rateLimitStore[key].count > maxRequests) {
    // Log the security event
    await logSecurityEvent(
      "system",
      "rate_limit_exceeded",
      `IP: ${ip}`,
      "medium",
      { endpoint: request.nextUrl.pathname }
    );

    return NextResponse.json(
      { error: "Too many requests, please try again later." },
      { status: 429 }
    );
  }

  // Add rate limit headers to the response
  const response = NextResponse.next();
  response.headers.set("X-RateLimit-Limit", maxRequests.toString());
  response.headers.set(
    "X-RateLimit-Remaining",
    (maxRequests - rateLimitStore[key].count).toString()
  );
  response.headers.set(
    "X-RateLimit-Reset",
    new Date(rateLimitStore[key].resetTime).toISOString()
  );

  return response;
}

// reCAPTCHA verification middleware
export async function recaptchaMiddleware(request: NextRequest) {
  const recaptchaToken = request.headers.get("x-recaptcha-token");

  if (!recaptchaToken) {
    return NextResponse.json(
      { error: "reCAPTCHA token is required" },
      { status: 400 }
    );
  }

  try {
    // Verify the reCAPTCHA token with Google's API
    const response = await fetch(
      `https://www.google.com/recaptcha/api/siteverify?secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${recaptchaToken}`,
      { method: "POST" }
    );

    const data = await response.json();

    if (!data.success) {
      // Log the failed verification
      const ip =
        request.headers.get("x-forwarded-for") ||
        request.headers.get("x-real-ip") ||
        "unknown";
      await logSecurityEvent(
        "system",
        "recaptcha_failed",
        `IP: ${ip}`,
        "medium",
        {
          "error-codes": data["error-codes"],
          endpoint: request.nextUrl.pathname,
        }
      );

      return NextResponse.json(
        { error: "reCAPTCHA verification failed" },
        { status: 400 }
      );
    }

    return NextResponse.next();
  } catch (error) {
    console.error("Error verifying reCAPTCHA:", error);
    return NextResponse.json(
      { error: "Error verifying reCAPTCHA" },
      { status: 500 }
    );
  }
}

// IP blocking middleware
export function ipBlockMiddleware(
  request: NextRequest,
  blockedIPs: string[] = []
) {
  const ip =
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (blockedIPs.includes(ip)) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  return NextResponse.next();
}
