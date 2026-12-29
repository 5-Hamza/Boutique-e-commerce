import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAdminPage } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFallback } from "@/components/layout/page-fallback";

export const metadata = { title: "Administration" };

async function AdminHomeContent() {
  const admin = await requireAdminPage();
  if (!admin) return null;
  await requireAdmin();

  const [products, orders, customers] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
  ]);

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card>
        <CardHeader>
          <CardTitle>Produits</CardTitle>
        </CardHeader>
        <CardContent className="text-3xl font-semibold">{products}</CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Commandes</CardTitle>
        </CardHeader>
        <CardContent className="text-3xl font-semibold">{orders}</CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Clients</CardTitle>
        </CardHeader>
        <CardContent className="text-3xl font-semibold">{customers}</CardContent>
      </Card>
    </div>
  );
}

export default function AdminHomePage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AdminHomeContent />
    </Suspense>
  );
}
