import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { PageFallback } from "@/components/layout/page-fallback";

export const metadata = { title: "Connexion" };

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  // N'accepte qu'un chemin interne pour éviter une redirection ouverte
  const raw = params.callbackUrl || "/";
  const callbackUrl = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  return <LoginForm callbackUrl={callbackUrl} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  return (
    <Suspense fallback={<PageFallback />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}
