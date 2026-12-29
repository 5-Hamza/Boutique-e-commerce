import { Prisma } from "@prisma/client";
import { cacheLife, cacheTag } from "next/cache";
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

function hasDatabase() {
  return (process.env.DATABASE_URL?.trim() ?? "") !== "";
}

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

/** Catalogue publié, mis en cache. Le stock live est fusionné à la requête. */
export async function getPublishedProducts(): Promise<CatalogProduct[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  if (!hasDatabase()) return [];

  const products = await prisma.product.findMany({
    where: { published: true },
    include: { category: true, variants: true },
    orderBy: [{ featured: "desc" }, { name: "asc" }],
  });
  return products.map(mapProduct);
}

export async function getCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  if (!hasDatabase()) return [];

  return prisma.category.findMany({ orderBy: { name: "asc" } });
}

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  cacheTag(`product-${slug}`);

  if (!hasDatabase()) return null;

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
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  if (!hasDatabase()) return [];

  return prisma.product.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
  });
}

/** Stock catalogue lu à chaque requête, hors cache. */
export async function getLiveCatalogStock(): Promise<Record<string, number>> {
  if (!hasDatabase()) return {};

  const variants = await prisma.productVariant.findMany({
    where: { product: { published: true } },
    select: { productId: true, stock: true },
  });

  const stockByProduct: Record<string, number> = {};
  for (const variant of variants) {
    stockByProduct[variant.productId] = (stockByProduct[variant.productId] ?? 0) + variant.stock;
  }
  return stockByProduct;
}

export function withLiveCatalogStock(
  products: CatalogProduct[],
  stockByProduct: Record<string, number>,
): CatalogProduct[] {
  return products.map((product) => {
    const stock = stockByProduct[product.id] ?? 0;
    return { ...product, stock, inStock: stock > 0 };
  });
}

/** Stock des variantes d'une fiche produit, lu à chaque requête. */
export async function getLiveVariantStock(productId: string): Promise<Record<string, number>> {
  if (!hasDatabase()) return {};

  const variants = await prisma.productVariant.findMany({
    where: { productId },
    select: { id: true, stock: true },
  });
  return Object.fromEntries(variants.map((variant) => [variant.id, variant.stock]));
}

export function withLiveProductStock(
  product: ProductDetail,
  stockByVariant: Record<string, number>,
): ProductDetail {
  const variants = product.variants.map((variant) => ({
    ...variant,
    stock: stockByVariant[variant.id] ?? 0,
  }));
  const stock = variants.reduce((sum, variant) => sum + variant.stock, 0);
  return { ...product, variants, stock, inStock: stock > 0 };
}
