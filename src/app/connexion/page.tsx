import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Connexion" };

export default function LoginPage({
  searchParams,
}: {
  searchParams: { callbackUrl?: string };
}) {
  // N'accepte qu'un chemin interne pour éviter une redirection ouverte
  const raw = searchParams.callbackUrl || "/";
  const callbackUrl = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  return <LoginForm callbackUrl={callbackUrl} />;
}
