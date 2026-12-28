import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/format";

export type CatalogProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  images: string[];
  featured: boolean;
  category: { id: string; name: string; slug: string };
  stock: number;
  inStock: boolean;
};

export type ProductDetail = CatalogProduct & {
  variants: {
    id: string;
    name: string;
    sku: string;
    stock: number;
    price: number;
    attributes: Record<string, string>;
  }[];
};

function mapProduct(
  product: Prisma.ProductGetPayload<{
    include: { category: true; variants: true };
  }>,
): CatalogProduct {
  const stock = product.variants.reduce((sum, v) => sum + v.stock, 0);
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: toNumber(product.price),
    images: product.images,
    featured: product.featured,
    category: {
      id: product.category.id,
      name: product.category.name,
      slug: product.category.slug,
    },
    stock,
    inStock: stock > 0,
  };
}

/** Catalogue publié, utilisé par la page d'accueil (filtrage ensuite côté client). */
export async function getPublishedProducts(): Promise<CatalogProduct[]> {
  const products = await prisma.product.findMany({
    where: { published: true },
    include: { category: true, variants: true },
    orderBy: [{ featured: "desc" }, { name: "asc" }],
  });
  return products.map(mapProduct);
}

export async function getCategories() {
  return prisma.category.findMany({ orderBy: { name: "asc" } });
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  const product = await prisma.product.findFirst({
    where: { slug, published: true },
    include: { category: true, variants: true },
  });
  if (!product) return null;

  const base = mapProduct(product);
  return {
    ...base,
    variants: product.variants.map((v) => ({
      id: v.id,
      name: v.name,
      sku: v.sku,
      stock: v.stock,
      price: v.price ? toNumber(v.price) : base.price,
      attributes: (v.attributes ?? {}) as Record<string, string>,
    })),
  };
}

export async function getAllProductSlugs() {
  return prisma.product.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
  });
}
