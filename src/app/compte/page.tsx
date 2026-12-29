import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFallback } from "@/components/layout/page-fallback";

export const metadata = { title: "Mon compte" };

async function AccountContent() {
  const session = await getSession();
  if (!session?.user) redirect("/connexion?callbackUrl=/compte");

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Mon compte</h1>
      <Card>
        <CardHeader>
          <CardTitle>{session.user.name ?? "Client"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>{session.user.email}</p>
          <div className="flex flex-wrap gap-2 pt-2">
            <Button asChild variant="outline">
              <Link href="/compte/commandes">Mes commandes</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/compte/adresses">Mes adresses</Link>
            </Button>
            {session.user.role === "ADMIN" && (
              <Button asChild>
                <Link href="/admin">Administration</Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AccountContent />
    </Suspense>
  );
}
