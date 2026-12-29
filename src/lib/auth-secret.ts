import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";

const SECRET_NAME = "NEXTAUTH_SECRET";

/**
 * NextAuth a besoin d'un secret stable. On préfère une variable d'environnement
 * explicite (local / développement). Sur l'hébergement publié, la plateforme
 * n'accepte pas ce secret utilisateur : on en génère un à la première utilisation
 * et on le persiste dans Postgres.
 * Ne jamais retomber sur une valeur fixe, et ne jamais journaliser le secret.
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
