import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAdminPage } from "@/lib/auth";
import { toNumber } from "@/lib/format";
import { ProductForm } from "@/components/admin/product-form";
import { PageFallback } from "@/components/layout/page-fallback";

export const metadata = { title: "Modifier le produit" };

async function EditProductContent({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdminPage();
  if (!admin) return null;
  await requireAdmin();

  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { variants: true },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Modifier {product.name}</h2>
      <ProductForm
        categories={categories}
        product={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          price: toNumber(product.price),
          categoryId: product.categoryId,
          images: product.images,
          featured: product.featured,
          published: product.published,
          variantsJson: JSON.stringify(
            product.variants.map((v) => ({
              id: v.id,
              name: v.name,
              sku: v.sku,
              stock: v.stock,
              price: v.price ? toNumber(v.price) : null,
              attributes: v.attributes,
            })),
            null,
            2,
          ),
        }}
      />
    </div>
  );
}

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<PageFallback />}>
      <EditProductContent params={params} />
    </Suspense>
  );
}
