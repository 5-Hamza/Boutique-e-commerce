"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { CatalogProduct } from "@/lib/catalog";
import { ProductCard } from "@/components/shop/product-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { formatPrice } from "@/lib/format";

type Category = { id: string; name: string; slug: string };

/**
 * Catalogue filtrable : recherche instantanée, prix, catégorie, disponibilité.
 * Le filtrage est local pour rester immédiat, sans aller-retour serveur.
 */
export function CatalogView({
  products,
  categories,
}: {
  products: CatalogProduct[];
  categories: Category[];
}) {
  const maxPrice = Math.max(...products.map((p) => p.price), 0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, maxPrice || 200]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q);
      const matchesCategory = category === "all" || p.category.slug === category;
      const matchesStock = !inStockOnly || p.inStock;
      const matchesPrice = p.price >= priceRange[0] && p.price <= priceRange[1];
      return matchesQuery && matchesCategory && matchesStock && matchesPrice;
    });
  }, [products, query, category, inStockOnly, priceRange]);

  return (
    <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
      <aside className="space-y-6 rounded-xl border bg-card p-4" aria-label="Filtres du catalogue">
        <div className="space-y-2">
          <Label htmlFor="recherche">Recherche</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              id="recherche"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un produit"
              className="pl-9"
              autoComplete="off"
            />
          </div>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Catégorie</legend>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={`rounded-md px-2 py-1.5 text-left text-sm ${category === "all" ? "bg-accent font-medium" : "hover:bg-muted"}`}
            >
              Toutes
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.slug)}
                className={`rounded-md px-2 py-1.5 text-left text-sm ${category === c.slug ? "bg-accent font-medium" : "hover:bg-muted"}`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="space-y-3">
          <Label>Prix : {formatPrice(priceRange[0])} – {formatPrice(priceRange[1])}</Label>
          <Slider
            min={0}
            max={maxPrice || 200}
            step={1}
            value={priceRange}
            onValueChange={(v) => setPriceRange([v[0] ?? 0, v[1] ?? maxPrice])}
            aria-label="Fourchette de prix"
          />
        </div>

        <div className="flex items-center gap-2">
          <Checkbox
            id="stock"
            checked={inStockOnly}
            onCheckedChange={(v) => setInStockOnly(v === true)}
          />
          <Label htmlFor="stock">En stock uniquement</Label>
        </div>
      </aside>

      <section aria-live="polite">
        <p className="mb-4 text-sm text-muted-foreground">
          {filtered.length} produit{filtered.length > 1 ? "s" : ""}
        </p>
        {filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
            Aucun produit ne correspond à ces filtres.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
