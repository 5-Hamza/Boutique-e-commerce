import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Protège le checkout, le compte client et l'administration.
 * Le middleware Edge ne peut pas lire Postgres : on vérifie seulement
 * la présence du cookie de session. Les pages et actions revérifient
 * ensuite la session NextAuth côté serveur.
 */
export function middleware(request: NextRequest) {
  const sessionCookie =
    request.cookies.get("next-auth.session-token") ??
    request.cookies.get("__Secure-next-auth.session-token");

  if (!sessionCookie?.value) {
    const signIn = request.nextUrl.clone();
    signIn.pathname = "/connexion";
    signIn.search = "";
    signIn.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(signIn);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/checkout",
    "/checkout/:path*",
    "/compte",
    "/compte/:path*",
    "/admin",
    "/admin/:path*",
  ],
};
