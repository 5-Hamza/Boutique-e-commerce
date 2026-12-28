import { Suspense } from "react";
import { CatalogView } from "@/components/shop/catalog-view";
import { CatalogSkeleton } from "@/components/shop/catalog-skeleton";
import { getCategories, getPublishedProducts } from "@/lib/catalog";

// Le catalogue lit la base : pas de page figée au build.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Catalogue",
  description: "Parcourez le catalogue Atelier : filtres par prix, catégorie et disponibilité.",
};

async function Catalog() {
  const [products, categories] = await Promise.all([
    getPublishedProducts(),
    getCategories(),
  ]);

  return <CatalogView products={products} categories={categories} />;
}

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Catalogue</h1>
        <p className="max-w-2xl text-muted-foreground">
          Objets choisis pour le quotidien. Filtrez par prix, catégorie ou disponibilité, ou lancez une recherche instantanée.
        </p>
      </div>
      <Suspense fallback={<CatalogSkeleton />}>
        <Catalog />
      </Suspense>
    </div>
  );
}
