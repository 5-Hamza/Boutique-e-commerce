"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { ProductDetail } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

/** Sélection de variante, stock et ajout au panier. */
export function AddToCart({ product }: { product: ProductDetail }) {
  const addItem = useCartStore((s) => s.addItem);
  const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id ?? "");
  const variant = useMemo(
    () => product.variants.find((v) => v.id === variantId) ?? firstAvailable,
    [product.variants, variantId, firstAvailable],
  );

  if (!variant) {
    return <p className="text-sm text-muted-foreground">Aucune variante disponible.</p>;
  }

  const disabled = variant.stock <= 0;

  return (
    <div className="space-y-4">
      <p className="text-2xl font-semibold">{formatPrice(variant.price)}</p>
      <div className="space-y-2">
        <Label htmlFor="variante">Variante</Label>
        <select
          id="variante"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          value={variant.id}
          onChange={(e) => setVariantId(e.target.value)}
        >
          {product.variants.map((v) => (
            <option key={v.id} value={v.id} disabled={v.stock <= 0}>
              {v.name} {v.stock <= 0 ? "— rupture" : `— ${v.stock} en stock`}
            </option>
          ))}
        </select>
      </div>
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {variant.stock > 0 ? `${variant.stock} disponible${variant.stock > 1 ? "s" : ""}` : "Rupture de stock"}
      </p>
      <Button
        type="button"
        size="lg"
        className="w-full sm:w-auto"
        disabled={disabled}
        onClick={() => {
          addItem({
            productId: product.id,
            variantId: variant.id,
            slug: product.slug,
            name: product.name,
            variantName: variant.name,
            price: variant.price,
            image: product.images[0] ?? "",
            stock: variant.stock,
          });
          toast.success("Ajouté au panier");
        }}
      >
        {disabled ? "Indisponible" : "Ajouter au panier"}
      </Button>
    </div>
  );
}
