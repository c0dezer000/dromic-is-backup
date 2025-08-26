import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Define public routes that don't require authentication
const publicRoutes = [
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/news',
  '/api/auth/signin',
  '/api/auth/signup',
  '/api/auth/callback',
  '/api/user-levels',
]

// Define admin-only routes
const adminRoutes = [
  '/admin',
  '/admin/users',
  '/admin/settings',
]

export default auth((req: NextRequest & { auth: any }) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth
  const userLevel = req.auth?.user?.userLevel?.userLevel

  // Check if the current route is public
  const isPublicRoute = publicRoutes.some(route => 
    nextUrl.pathname === route || nextUrl.pathname.startsWith('/api/auth')
  )

  // Allow access to public routes
  if (isPublicRoute) {
    return NextResponse.next()
  }

  // Redirect to login if not authenticated
  if (!isLoggedIn) {
    return NextResponse.redirect(new URL('/login', nextUrl))
  }

  // Check admin routes
  const isAdminRoute = adminRoutes.some(route => 
    nextUrl.pathname.startsWith(route)
  )

  if (isAdminRoute && userLevel !== 1) {
    return NextResponse.redirect(new URL('/dashboard', nextUrl))
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
  * - public folder (psgc and data JSON assets)
     */
    // Exclude static asset folders and JSON files (psgc/data) so client-side fetches to /psgc/*.json and /data/*.json are not intercepted by middleware
    '/((?!_next/static|_next/image|favicon.ico|psgc|data|.*\\.(?:svg|png|jpg|jpeg|gif|webp|json)$).*)',
  ],
}