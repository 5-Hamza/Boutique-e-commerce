"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/cart";

/** Vide le panier après un paiement réussi. */
export function ClearCart() {
  const clear = useCartStore((s) => s.clear);
  useEffect(() => {
    clear();
  }, [clear]);
  return null;
}
