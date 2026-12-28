import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "Nouveau produit" };

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Nouveau produit</h2>
      <ProductForm categories={categories} />
    </div>
  );
}
