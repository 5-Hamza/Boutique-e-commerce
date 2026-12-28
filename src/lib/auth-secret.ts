import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";

const SECRET_NAME = "NEXTAUTH_SECRET";

/**
 * NextAuth needs a stable secret. Prefer an explicit env value (local/dev).
 * On the published host the platform does not accept this as a user secret,
 * so generate one on first use and persist it in Postgres.
 * Never fall back to a fixed value, and never log the secret.
 */
export async function ensureAuthSecret(): Promise<string> {
  const fromEnv = process.env.NEXTAUTH_SECRET?.trim() ?? "";
  if (fromEnv !== "") {
    return fromEnv;
  }

  const existing = await prisma.appSecret.findUnique({
    where: { name: SECRET_NAME },
  });
  if (existing?.value) {
    process.env.NEXTAUTH_SECRET = existing.value;
    return existing.value;
  }

  const value = randomBytes(32).toString("base64");
  try {
    await prisma.appSecret.create({
      data: { name: SECRET_NAME, value },
    });
    process.env.NEXTAUTH_SECRET = value;
    return value;
  } catch {
    const raced = await prisma.appSecret.findUnique({
      where: { name: SECRET_NAME },
    });
    if (!raced?.value) {
      throw new Error("Impossible de créer le secret de session.");
    }
    process.env.NEXTAUTH_SECRET = raced.value;
    return raced.value;
  }
}
