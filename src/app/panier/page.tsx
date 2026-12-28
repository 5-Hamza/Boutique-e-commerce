"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function CartPage() {
  const { items, setQuantity, removeItem, total } = useCartStore();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <p className="text-muted-foreground">Chargement du panier…</p>;
  }

  if (items.length === 0) {
    return (
      <div className="space-y-4 text-center">
        <h1 className="text-3xl font-semibold">Panier</h1>
        <p className="text-muted-foreground">Votre panier est vide.</p>
        <Button asChild>
          <Link href="/">Voir le catalogue</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Panier</h1>
      <ul className="divide-y rounded-xl border">
        {items.map((item) => (
          <li key={item.variantId} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
            <div className="relative h-20 w-20 overflow-hidden rounded-md bg-muted">
              {item.image && (
                <Image src={item.image} alt="" fill sizes="80px" className="object-cover" />
              )}
            </div>
            <div className="flex-1">
              <Link href={`/produits/${item.slug}`} className="font-medium hover:underline">
                {item.name}
              </Link>
              <p className="text-sm text-muted-foreground">{item.variantName}</p>
              <p className="text-sm">{formatPrice(item.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor={`qty-${item.variantId}`}>
                Quantité pour {item.name}
              </label>
              <Input
                id={`qty-${item.variantId}`}
                type="number"
                min={1}
                max={item.stock}
                value={item.quantity}
                onChange={(e) => setQuantity(item.variantId, Number(e.target.value))}
                className="w-20"
              />
              <Button type="button" variant="ghost" onClick={() => removeItem(item.variantId)}>
                Retirer
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-lg font-semibold">Total : {formatPrice(total())}</p>
        <Button asChild size="lg">
          <Link href="/checkout">Passer commande</Link>
        </Button>
      </div>
    </div>
  );
}
