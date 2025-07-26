// middleware.ts - If you want to protect API routes too
import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default withAuth(
  function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;
    
    // Handle API route protection
    if (pathname.startsWith('/api/')) {
      // Allow auth-related API routes
      if (pathname.startsWith('/api/auth/')) {
        return NextResponse.next();
      }
      
      // Check if API route needs protection
      if (pathname.startsWith('/api/protected/') || 
          pathname.startsWith('/api/user/')) {
        // Token is already validated by withAuth, so just continue
        return NextResponse.next();
      }
    }
    
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        
        // Allow public routes
        if (pathname === '/' || 
            pathname.startsWith('/auth') ||
            pathname.startsWith('/about') ||
            pathname.startsWith('/contact')) {
          return true;
        }
        
        // Allow auth API routes
        if (pathname.startsWith('/api/auth/')) {
          return true;
        }
        
        // Protect API routes
        if (pathname.startsWith('/api/protected/') || 
            pathname.startsWith('/api/user/')) {
          return !!token?.address;
        }
        
        // Allow other public API routes
        if (pathname.startsWith('/api/')) {
          return true;
        }
        
        // Protect page routes
        if (pathname.startsWith('/dashboard') || 
            pathname.startsWith('/profile') || 
            pathname.startsWith('/settings') ||
            pathname.startsWith('/protected')) {
          return !!token?.address;
        }
        
        return true;
      },
    },
  }
);

export const config = {
  matcher: [
    /*
     * Match all request paths except static files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.gif$|.*\\.svg$).*)',
  ],
};