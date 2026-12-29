import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ensureAuthSecret } from "@/lib/auth-secret";
import { loginSchema } from "@/lib/validations";

/**
 * Configuration NextAuth : adapter Prisma + fournisseur identifiants.
 * La stratégie JWT est requise dès qu'on utilise Credentials.
 */
export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/connexion",
  },
  providers: [
    CredentialsProvider({
      name: "Identifiants",
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Mot de passe", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
        });

        if (!user?.passwordHash) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
};

/** Session serveur typée. */
export async function getSession() {
  await ensureAuthSecret();
  return getServerSession(authOptions);
}

/** Exige un utilisateur connecté, sinon lève une erreur. */
export async function requireUser() {
  const session = await getSession();
  if (!session?.user?.id) {
    throw new Error("Vous devez être connecté.");
  }
  return session.user;
}

/** Exige un administrateur. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== Role.ADMIN) {
    throw new Error("Accès réservé aux administrateurs.");
  }
  return user;
}

/**
 * Garde des pages admin : à appeler avant toute lecture Prisma.
 * Les visiteurs non connectés sont renvoyés vers la connexion.
 * Un client connecté n'obtient aucune donnée ; le layout affiche le refus.
 */
export async function requireAdminPage() {
  const session = await getSession();
  if (!session?.user?.id) {
    redirect("/connexion?callbackUrl=/admin");
  }
  if (session.user.role !== Role.ADMIN) {
    return null;
  }
  return requireAdmin();
}
