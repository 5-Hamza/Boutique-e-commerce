import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAdminPage } from "@/lib/auth";
import { ProductForm } from "@/components/admin/product-form";
import { PageFallback } from "@/components/layout/page-fallback";

export const metadata = { title: "Nouveau produit" };

async function NewProductContent() {
  const admin = await requireAdminPage();
  if (!admin) return null;
  await requireAdmin();

  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Nouveau produit</h2>
      <ProductForm categories={categories} />
    </div>
  );
}

export default function NewProductPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <NewProductContent />
    </Suspense>
  );
}
