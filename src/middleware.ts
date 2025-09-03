import { NextRequest, NextFetchEvent, NextResponse } from 'next/server';
import { getSeller } from '@/lib/firestore';

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  const url = request.nextUrl;
  const host = request.headers.get('host') || '';
  
  // Add security headers
  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  
  // Handle affiliate tracking
  const affId = url.searchParams.get('ref');
  if (affId) {
    // Set affiliate cookie
    response.cookies.set('affiliate', affId, {
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
    return response;
  }
  
  // Check if this is a subdomain request
  if (host.includes('.')) {
    const subdomain = host.split('.')[0];
    
    // Skip for www, app, api, etc.
    const skipSubdomains = ['www', 'app', 'api', 'dashboard', 'admin'];
    if (!skipSubdomains.includes(subdomain)) {
      // Check if this subdomain corresponds to a seller
      try {
        // In a real implementation, you would query Firestore to find a seller with this subdomain
        // For now, we'll just check if the subdomain matches a pattern
        if (subdomain.startsWith('seller')) {
          // Rewrite to the storefront page
          url.pathname = `/storefront/${subdomain}`;
          return Response.rewrite(url);
        }
      } catch (error) {
        console.error('Error checking subdomain:', error);
      }
    }
  }
  
  // Continue with normal routing
  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};