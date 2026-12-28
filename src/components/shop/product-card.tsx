"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import type { CatalogProduct } from "@/lib/catalog";

export function ProductCard({ product }: { product: CatalogProduct }) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="group overflow-hidden rounded-xl border bg-card"
    >
      <Link href={`/produits/${product.slug}`} className="block focus-visible:ring-2 focus-visible:ring-ring">
        <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {!product.inStock && (
            <Badge variant="secondary" className="absolute left-3 top-3">
              Rupture
            </Badge>
          )}
        </div>
        <div className="space-y-1 p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.category.name}</p>
          <h2 className="font-medium leading-snug">{product.name}</h2>
          <p className="text-sm font-semibold">{formatPrice(product.price)}</p>
        </div>
      </Link>
    </motion.article>
  );
}
