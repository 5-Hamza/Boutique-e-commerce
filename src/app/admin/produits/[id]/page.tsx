import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/format";
import { ProductForm } from "@/components/admin/product-form";

export const metadata = { title: "Modifier le produit" };

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id: params.id },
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
