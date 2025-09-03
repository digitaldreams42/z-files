// Security middleware for rate limiting and reCAPTCHA verification
import { NextFetchEvent, NextRequest } from "next/server";

// Simple rate limiting store (in production, use Redis or similar)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

// Rate limiting middleware
export async function rateLimitMiddleware(
  request: NextRequest,
  event: NextFetchEvent
) {
  const ip = request.ip || request.headers.get("x-forwarded-for") || "unknown";
  const key = `rate_limit_${ip}`;
  const limit = 100; // Max requests per window
  const windowMs = 15 * 60 * 1000; // 15 minutes

  const now = Date.now();
  const record = rateLimitStore.get(key) || {
    count: 0,
    resetTime: now + windowMs,
  };

  // Reset count if window has passed
  if (now > record.resetTime) {
    record.count = 0;
    record.resetTime = now + windowMs;
  }

  // Increment count
  record.count += 1;
  rateLimitStore.set(key, record);

  // Check if limit exceeded
  if (record.count > limit) {
    return new Response(
      JSON.stringify({ error: "Too many requests, please try again later." }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "X-RateLimit-Limit": limit.toString(),
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": new Date(record.resetTime).toUTCString(),
        },
      }
    );
  }

  // Continue with normal processing
  const response = NextResponse.next();

  // Add rate limit headers
  response.headers.set("X-RateLimit-Limit", limit.toString());
  response.headers.set(
    "X-RateLimit-Remaining",
    (limit - record.count).toString()
  );
  response.headers.set(
    "X-RateLimit-Reset",
    new Date(record.resetTime).toUTCString()
  );

  return response;
}

// reCAPTCHA verification
export async function verifyRecaptcha(token: string): Promise<boolean> {
  try {
    const response = await fetch(
      `https://www.google.com/recaptcha/api/siteverify?secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${token}`,
      {
        method: "POST",
      }
    );

    const data = await response.json();
    return data.success && data.score > 0.5; // Adjust threshold as needed
  } catch (error) {
    console.error("Error verifying reCAPTCHA:", error);
    return false;
  }
}

// Security headers middleware
export function securityHeadersMiddleware(request: NextRequest) {
  const response = NextResponse.next();

  // Add security headers
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains"
  );
  response.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://www.google.com/recaptcha/ https://www.gstatic.com/recaptcha/; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self'; frame-src https://www.google.com/recaptcha/;"
  );

  return response;
}
