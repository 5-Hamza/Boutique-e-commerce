"use client";

import { FormEvent, useState } from "react";
import { saveAddress } from "@/actions/addresses";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Address = {
  id: string;
  label: string | null;
  fullName: string;
  line1: string;
  line2: string | null;
  city: string;
  postalCode: string;
  country: string;
  phone: string | null;
  isDefault: boolean;
};

export function AddressForm({ address }: { address?: Address }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const result = await saveAddress(new FormData(e.currentTarget));
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    e.currentTarget.reset();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
      {address && <input type="hidden" name="id" value={address.id} />}
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="fullName">Nom complet</Label>
        <Input id="fullName" name="fullName" required defaultValue={address?.fullName} />
      </div>
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="line1">Adresse</Label>
        <Input id="line1" name="line1" required defaultValue={address?.line1} />
      </div>
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="line2">Complément</Label>
        <Input id="line2" name="line2" defaultValue={address?.line2 ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="postalCode">Code postal</Label>
        <Input id="postalCode" name="postalCode" required defaultValue={address?.postalCode} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="city">Ville</Label>
        <Input id="city" name="city" required defaultValue={address?.city} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="country">Pays</Label>
        <Input id="country" name="country" defaultValue={address?.country ?? "FR"} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="phone">Téléphone</Label>
        <Input id="phone" name="phone" defaultValue={address?.phone ?? ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="label">Libellé</Label>
        <Input id="label" name="label" placeholder="Domicile" defaultValue={address?.label ?? ""} />
      </div>
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="isDefault" defaultChecked={address?.isDefault} />
        Adresse par défaut
      </label>
      {error && (
        <p className="text-sm text-destructive sm:col-span-2" role="alert">
          {error}
        </p>
      )}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Enregistrement…" : address ? "Mettre à jour" : "Ajouter l\u2019adresse"}
        </Button>
      </div>
    </form>
  );
}
