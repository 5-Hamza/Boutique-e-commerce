import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";
import { ensureAuthSecret } from "@/lib/auth-secret";

async function handler(
  request: Request,
  context: { params: Promise<{ nextauth: string[] }> },
) {
  await ensureAuthSecret();
  return NextAuth(authOptions)(request, { params: await context.params });
}

export { handler as GET, handler as POST };
