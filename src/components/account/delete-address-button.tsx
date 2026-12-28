"use client";

import { useRouter } from "next/navigation";
import { deleteAddress } from "@/actions/addresses";
import { Button } from "@/components/ui/button";

export function DeleteAddressButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={async () => {
        await deleteAddress(id);
        router.refresh();
      }}
    >
      Supprimer
    </Button>
  );
}
