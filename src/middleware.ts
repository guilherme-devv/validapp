import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// TODO Milestone 2: substituir por clerkMiddleware()
// import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const protectedRoutes = ["/dev", "/tester", "/admin"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isProtectedRoute) {
    // TODO Milestone 2: verificar sessão do Clerk e redirecionar para /login se não autenticado
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
