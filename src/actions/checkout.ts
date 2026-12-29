"use server";

import { updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { getAppUrl } from "@/lib/constants";
import { toNumber } from "@/lib/format";
import { cancelPendingOrder, createPendingOrderWithReservation } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";
import { checkoutSchema } from "@/lib/validations";

export type CheckoutResult =
  | { ok: true; url: string }
  | { ok: false; error: string };

/**
 * Crée une commande PENDING puis une session Stripe Checkout (mode test).
 * Les prix et stocks sont relus en base : on ne fait pas confiance au client.
 */
export async function createCheckoutSession(input: unknown): Promise<CheckoutResult> {
  const user = await requireUser();
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Panier invalide." };
  }

  const stripe = getStripe();
  if (!stripe) {
    return {
      ok: false,
      error:
        "Le paiement Stripe n'est pas configuré. Ajoutez STRIPE_SECRET_KEY (mode test) dans les variables d'environnement.",
    };
  }

  const address = await prisma.address.findFirst({
    where: { id: parsed.data.addressId, userId: user.id },
  });
  if (!address) {
    return { ok: false, error: "Adresse de livraison introuvable." };
  }

  const variantIds = parsed.data.items.map((i) => i.variantId);
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: { product: true },
  });

  const lineItems: {
    productId: string;
    variantId: string;
    name: string;
    variantName: string;
    quantity: number;
    unitPrice: number;
    image: string | null;
  }[] = [];

  for (const item of parsed.data.items) {
    const variant = variants.find((v) => v.id === item.variantId);
    if (!variant || variant.productId !== item.productId || !variant.product.published) {
      return { ok: false, error: "Un article du panier n'est plus disponible." };
    }
    if (variant.stock < item.quantity) {
      return {
        ok: false,
        error: `Stock insuffisant pour ${variant.product.name} (${variant.name}).`,
      };
    }
    const unitPrice = variant.price
      ? toNumber(variant.price)
      : toNumber(variant.product.price);
    lineItems.push({
      productId: variant.productId,
      variantId: variant.id,
      name: variant.product.name,
      variantName: variant.name,
      quantity: item.quantity,
      unitPrice,
      image: variant.product.images[0] ?? null,
    });
  }

  const total = lineItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  let order;
  try {
    order = await createPendingOrderWithReservation({
      userId: user.id,
      total,
      shippingAddress: {
        fullName: address.fullName,
        line1: address.line1,
        line2: address.line2,
        city: address.city,
        postalCode: address.postalCode,
        country: address.country,
        phone: address.phone,
      },
      items: lineItems,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Stock insuffisant.";
    return { ok: false, error: message };
  }

  const appUrl = getAppUrl();

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: user.email ?? undefined,
      success_url: `${appUrl}/checkout/succes?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/checkout/annule?order_id=${order.id}`,
      metadata: { orderId: order.id, userId: user.id },
      line_items: lineItems.map((i) => ({
        quantity: i.quantity,
        price_data: {
          currency: "eur",
          unit_amount: Math.round(i.unitPrice * 100),
          product_data: {
            name: `${i.name} — ${i.variantName}`,
            images: i.image ? [i.image] : undefined,
          },
        },
      })),
    });

    if (!session.url) {
      await cancelPendingOrder(order.id, user.id);
      return { ok: false, error: "Stripe n'a pas renvoyé d'URL de paiement." };
    }

    await prisma.order.update({
      where: { id: order.id },
      data: { stripeSessionId: session.id },
    });

    updateTag("catalog");
    return { ok: true, url: session.url };
  } catch (error) {
    await cancelPendingOrder(order.id, user.id);
    const message = error instanceof Error ? error.message : "Erreur Stripe.";
    return { ok: false, error: `Impossible de créer la session de paiement : ${message}` };
  }
}
