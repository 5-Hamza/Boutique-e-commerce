"use client";

import { useRouter } from "next/navigation";
import { deleteProduct } from "@/actions/admin-products";
import { Button } from "@/components/ui/button";

export function DeleteProductButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={async () => {
        if (!confirm("Supprimer ou dépublier ce produit ?")) return;
        await deleteProduct(id);
        router.refresh();
      }}
    >
      Supprimer
    </Button>
  );
}
