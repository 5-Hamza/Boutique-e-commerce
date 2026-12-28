import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AddToCart } from "@/components/shop/add-to-cart";
import { ProductGallery } from "@/components/shop/product-gallery";
import { getProductBySlug } from "@/lib/catalog";
import { APP_NAME, getAppUrl } from "@/lib/constants";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);
  if (!product) return { title: "Produit introuvable" };
  return {
    title: product.name,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images[0] ? [{ url: product.images[0] }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug(params.slug);
  if (!product) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images,
    sku: product.variants[0]?.sku,
    brand: { "@type": "Brand", name: APP_NAME },
    offers: {
      "@type": "Offer",
      url: `${getAppUrl()}/produits/${product.slug}`,
      priceCurrency: "EUR",
      price: product.price.toFixed(2),
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <article className="grid gap-8 lg:grid-cols-2">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductGallery images={product.images} name={product.name} />
      <div className="space-y-4">
        <p className="text-sm uppercase tracking-wide text-muted-foreground">{product.category.name}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{product.name}</h1>
        <p className="text-muted-foreground">{product.description}</p>
        <p className="sr-only">Prix à partir de {formatPrice(product.price)}</p>
        <AddToCart product={product} />
      </div>
    </article>
  );
}
