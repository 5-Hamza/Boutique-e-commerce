import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";
import { ensureAuthSecret } from "@/lib/auth-secret";

async function handler(
  request: Request,
  context: { params: { nextauth: string[] } },
) {
  await ensureAuthSecret();
  return NextAuth(authOptions)(request, context);
}

export { handler as GET, handler as POST };
