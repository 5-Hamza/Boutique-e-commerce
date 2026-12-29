"use server";

import { revalidatePath, updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productSchema, variantInputSchema } from "@/lib/validations";
import { z } from "zod";

function parseImages(raw: string) {
  return raw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseVariants(raw: string) {
  const json = JSON.parse(raw) as unknown;
  return z.array(variantInputSchema).min(1).parse(json);
}

/** Crée un produit et ses variantes. */
export async function createProduct(formData: FormData) {
  await requireAdmin();

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    price: formData.get("price"),
    categoryId: formData.get("categoryId"),
    images: formData.get("images"),
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    variantsJson: formData.get("variantsJson"),
  });

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Produit invalide." };
  }

  try {
    const variants = parseVariants(parsed.data.variantsJson);
    const images = parseImages(parsed.data.images);
    if (images.length === 0) {
      return { ok: false as const, error: "Au moins une image est requise." };
    }

    await prisma.product.create({
      data: {
        name: parsed.data.name,
        slug: parsed.data.slug,
        description: parsed.data.description,
        price: parsed.data.price,
        categoryId: parsed.data.categoryId,
        images,
        featured: Boolean(parsed.data.featured),
        published: parsed.data.published !== false,
        variants: {
          create: variants.map((v) => ({
            name: v.name,
            sku: v.sku,
            stock: v.stock,
            price: v.price ?? null,
            attributes: v.attributes ?? {},
          })),
        },
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur lors de la création.";
    return { ok: false as const, error: message };
  }

  revalidatePath("/");
  revalidatePath("/admin/produits");
  updateTag("catalog");
  return { ok: true as const };
}

/** Met à jour un produit et synchronise ses variantes. */
export async function updateProduct(productId: string, formData: FormData) {
  await requireAdmin();

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    price: formData.get("price"),
    categoryId: formData.get("categoryId"),
    images: formData.get("images"),
    featured: formData.get("featured") === "on",
    published: formData.get("published") === "on",
    variantsJson: formData.get("variantsJson"),
  });

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Produit invalide." };
  }

  try {
    const variants = parseVariants(parsed.data.variantsJson);
    const images = parseImages(parsed.data.images);

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: productId },
        data: {
          name: parsed.data.name,
          slug: parsed.data.slug,
          description: parsed.data.description,
          price: parsed.data.price,
          categoryId: parsed.data.categoryId,
          images,
          featured: Boolean(parsed.data.featured),
          published: Boolean(parsed.data.published),
        },
      });

      const keepIds = variants.map((v) => v.id).filter(Boolean) as string[];
      await tx.productVariant.deleteMany({
        where: { productId, id: { notIn: keepIds.length ? keepIds : ["_none_"] } },
      });

      for (const v of variants) {
        if (v.id) {
          await tx.productVariant.update({
            where: { id: v.id },
            data: {
              name: v.name,
              sku: v.sku,
              stock: v.stock,
              price: v.price ?? null,
              attributes: v.attributes ?? {},
            },
          });
        } else {
          await tx.productVariant.create({
            data: {
              productId,
              name: v.name,
              sku: v.sku,
              stock: v.stock,
              price: v.price ?? null,
              attributes: v.attributes ?? {},
            },
          });
        }
      }
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur lors de la mise à jour.";
    return { ok: false as const, error: message };
  }

  revalidatePath("/");
  revalidatePath(`/produits/${parsed.data.slug}`);
  revalidatePath("/admin/produits");
  updateTag("catalog");
  updateTag(`product-${parsed.data.slug}`);
  return { ok: true as const };
}

export async function deleteProduct(productId: string) {
  await requireAdmin();
  const used = await prisma.orderItem.count({ where: { productId } });
  if (used > 0) {
    // On dépublie plutôt que de casser l'historique des commandes
    await prisma.product.update({
      where: { id: productId },
      data: { published: false },
    });
  } else {
    await prisma.product.delete({ where: { id: productId } });
  }
  revalidatePath("/");
  revalidatePath("/admin/produits");
  updateTag("catalog");
  return { ok: true as const };
}
