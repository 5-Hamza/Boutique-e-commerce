import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin, requireAdminPage } from "@/lib/auth";
import { PageFallback } from "@/components/layout/page-fallback";

async function AdminGate({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  if (!admin) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold">Accès refusé</h1>
        <p className="text-muted-foreground">Cette zone est réservée aux administrateurs.</p>
        <Link href="/" className="text-primary underline-offset-4 hover:underline">
          Retour au catalogue
        </Link>
      </div>
    );
  }
  await requireAdmin();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Administration</h1>
        <nav className="flex gap-3 text-sm" aria-label="Navigation administration">
          <Link href="/admin" className="hover:underline">
            Tableau de bord
          </Link>
          <Link href="/admin/produits" className="hover:underline">
            Produits
          </Link>
          <Link href="/admin/commandes" className="hover:underline">
            Commandes
          </Link>
        </nav>
      </div>
      {children}
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PageFallback label="Chargement de l'administration…" />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
