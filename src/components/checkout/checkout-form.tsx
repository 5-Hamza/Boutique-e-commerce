"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createCheckoutSession } from "@/actions/checkout";
import { formatPrice } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { AddressForm } from "@/components/account/address-form";

type Address = {
  id: string;
  label: string | null;
  fullName: string;
  line1: string;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

export function CheckoutForm({
  addresses,
  stripeConfigured,
}: {
  addresses: Address[];
  stripeConfigured: boolean;
}) {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const total = useCartStore((s) => s.total);
  const defaultId = addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id ?? "";
  const [addressId, setAddressId] = useState(defaultId);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setPending(true);
    setError(null);
    const result = await createCheckoutSession({
      addressId,
      items: items.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        quantity: i.quantity,
      })),
    });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      toast.error(result.error);
      return;
    }
    window.location.href = result.url;
  }

  if (items.length === 0) {
    return (
      <p className="text-muted-foreground">
        Votre panier est vide.{" "}
        <button type="button" className="underline" onClick={() => router.push("/")}>
          Retour au catalogue
        </button>
      </p>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Adresse de livraison</h2>
          {addresses.length === 0 ? (
            <p className="text-sm text-muted-foreground">Ajoutez une adresse pour continuer.</p>
          ) : (
            <ul className="space-y-2">
              {addresses.map((address) => (
                <li key={address.id}>
                  <label className="flex cursor-pointer gap-3 rounded-lg border p-3">
                    <input
                      type="radio"
                      name="address"
                      checked={addressId === address.id}
                      onChange={() => setAddressId(address.id)}
                    />
                    <span className="text-sm">
                      <strong>{address.label || address.fullName}</strong>
                      <br />
                      {address.line1}, {address.postalCode} {address.city}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-xl border p-4">
          <h2 className="mb-3 text-lg font-semibold">Ajouter une adresse</h2>
          <AddressForm />
        </section>
      </div>
      <aside className="h-fit space-y-4 rounded-xl border p-4">
        <h2 className="font-semibold">Récapitulatif</h2>
        <ul className="space-y-2 text-sm">
          {items.map((item) => (
            <li key={item.variantId} className="flex justify-between gap-2">
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="font-semibold">Total : {formatPrice(total())}</p>
        {!stripeConfigured && (
          <p className="text-sm text-destructive" role="alert">
            Stripe n&apos;est pas configuré. Le paiement ne peut pas démarrer tant que STRIPE_SECRET_KEY est absent.
          </p>
        )}
        {error && (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
        <Button
          type="button"
          className="w-full"
          disabled={pending || !addressId || !stripeConfigured}
          onClick={pay}
        >
          {pending ? "Redirection…" : "Payer avec Stripe"}
        </Button>
      </aside>
    </div>
  );
}
