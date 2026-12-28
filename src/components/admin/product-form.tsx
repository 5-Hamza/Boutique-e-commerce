"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createProduct, updateProduct } from "@/actions/admin-products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Category = { id: string; name: string };

type ProductFormValues = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  categoryId: string;
  images: string[];
  featured: boolean;
  published: boolean;
  variantsJson: string;
};

const defaultVariants = JSON.stringify(
  [{ name: "Standard", sku: "SKU-001", stock: 10, attributes: {} }],
  null,
  2,
);

export function ProductForm({
  categories,
  product,
}: {
  categories: Category[];
  product?: ProductFormValues;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const formData = new FormData(e.currentTarget);
    const result = product?.id
      ? await updateProduct(product.id, formData)
      : await createProduct(formData);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push("/admin/produits");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-2xl gap-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nom</Label>
        <Input id="name" name="name" required defaultValue={product?.name} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="slug">Slug</Label>
        <Input id="slug" name="slug" required defaultValue={product?.slug} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" required defaultValue={product?.description} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="price">Prix (€)</Label>
        <Input id="price" name="price" type="number" step="0.01" min="0.01" required defaultValue={product?.price} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="categoryId">Catégorie</Label>
        <select
          id="categoryId"
          name="categoryId"
          required
          defaultValue={product?.categoryId}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="images">Images (une URL par ligne)</Label>
        <Textarea id="images" name="images" required defaultValue={product?.images.join("\n")} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="variantsJson">Variantes (JSON)</Label>
        <Textarea
          id="variantsJson"
          name="variantsJson"
          required
          className="min-h-[160px] font-mono text-xs"
          defaultValue={product?.variantsJson ?? defaultVariants}
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="featured" defaultChecked={product?.featured} />
        Mis en avant
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="published" defaultChecked={product?.published ?? true} />
        Publié
      </label>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" disabled={pending}>
        {pending ? "Enregistrement…" : product?.id ? "Mettre à jour" : "Créer le produit"}
      </Button>
    </form>
  );
}
