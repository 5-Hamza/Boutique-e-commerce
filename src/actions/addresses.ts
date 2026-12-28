"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { addressSchema } from "@/lib/validations";

export async function listAddresses() {
  const user = await requireUser();
  return prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { fullName: "asc" }],
  });
}

/** Crée ou met à jour une adresse du client connecté. */
export async function saveAddress(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");

  const parsed = addressSchema.safeParse({
    label: formData.get("label") || "",
    fullName: formData.get("fullName"),
    line1: formData.get("line1"),
    line2: formData.get("line2") || "",
    city: formData.get("city"),
    postalCode: formData.get("postalCode"),
    country: formData.get("country") || "FR",
    phone: formData.get("phone") || "",
    isDefault: formData.get("isDefault") === "on" || formData.get("isDefault") === "true",
  });

  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Adresse invalide." };
  }

  const data = {
    label: parsed.data.label || null,
    fullName: parsed.data.fullName,
    line1: parsed.data.line1,
    line2: parsed.data.line2 || null,
    city: parsed.data.city,
    postalCode: parsed.data.postalCode,
    country: parsed.data.country,
    phone: parsed.data.phone || null,
    isDefault: Boolean(parsed.data.isDefault),
  };

  if (data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: user.id },
      data: { isDefault: false },
    });
  }

  if (id) {
    const existing = await prisma.address.findFirst({ where: { id, userId: user.id } });
    if (!existing) return { ok: false as const, error: "Adresse introuvable." };
    await prisma.address.update({ where: { id }, data });
  } else {
    const count = await prisma.address.count({ where: { userId: user.id } });
    await prisma.address.create({
      data: { ...data, userId: user.id, isDefault: data.isDefault || count === 0 },
    });
  }

  revalidatePath("/compte/adresses");
  revalidatePath("/checkout");
  return { ok: true as const };
}

export async function deleteAddress(id: string) {
  const user = await requireUser();
  const existing = await prisma.address.findFirst({ where: { id, userId: user.id } });
  if (!existing) return { ok: false as const, error: "Adresse introuvable." };

  await prisma.address.delete({ where: { id } });

  if (existing.isDefault) {
    const next = await prisma.address.findFirst({ where: { userId: user.id } });
    if (next) {
      await prisma.address.update({ where: { id: next.id }, data: { isDefault: true } });
    }
  }

  revalidatePath("/compte/adresses");
  revalidatePath("/checkout");
  return { ok: true as const };
}
