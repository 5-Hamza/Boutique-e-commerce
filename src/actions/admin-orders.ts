"use server";

import { revalidatePath, updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { cancelPendingOrder, fulfillPaidOrder } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";
import { orderStatusSchema } from "@/lib/validations";

async function confirmStripePayment(order: {
  stripeSessionId: string | null;
}): Promise<string | null> {
  const stripe = getStripe();
  if (!stripe) {
    throw new Error("Le paiement Stripe n'est pas configuré.");
  }
  if (!order.stripeSessionId) {
    throw new Error("Cette commande n'a pas de paiement Stripe à vérifier.");
  }

  const session = await stripe.checkout.sessions.retrieve(order.stripeSessionId);
  if (session.payment_status !== "paid") {
    throw new Error("Le paiement de cette commande n'est pas confirmé.");
  }

  return typeof session.payment_intent === "string"
    ? session.payment_intent
    : (session.payment_intent?.id ?? null);
}

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  PENDING: ["PAID", "CANCELLED"],
  PAID: ["SHIPPED", "DELIVERED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

/** Met à jour le statut d'une commande (admin). */
export async function updateOrderStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = orderStatusSchema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
  });
  if (!parsed.success) {
    throw new Error("Statut invalide.");
  }

  const order = await prisma.order.findUnique({
    where: { id: parsed.data.orderId },
  });
  if (!order) {
    throw new Error("Commande introuvable.");
  }
  if (order.status === parsed.data.status) {
    return;
  }

  const allowed = ALLOWED_TRANSITIONS[order.status] ?? [];
  if (!allowed.includes(parsed.data.status)) {
    throw new Error("Ce changement de statut n'est pas autorisé.");
  }

  if (parsed.data.status === "PAID") {
    const paymentId = await confirmStripePayment(order);
    await fulfillPaidOrder(order.id, paymentId);
  } else if (parsed.data.status === "CANCELLED") {
    await cancelPendingOrder(order.id);
  } else {
    await prisma.order.update({
      where: { id: order.id },
      data: { status: parsed.data.status },
    });
  }

  revalidatePath("/admin/commandes");
  revalidatePath("/compte/commandes");
  updateTag("catalog");
}
