import { prisma } from "@/lib/prisma";
import { getStripe } from "@/lib/stripe";

type StockLine = { variantId: string; quantity: number; name: string };

async function decrementStock(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  items: StockLine[],
) {
  for (const item of items) {
    const updated = await tx.productVariant.updateMany({
      where: { id: item.variantId, stock: { gte: item.quantity } },
      data: { stock: { decrement: item.quantity } },
    });
    if (updated.count !== 1) {
      throw new Error(`Stock insuffisant pour ${item.name}`);
    }
  }
}

async function restoreStock(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  items: { variantId: string | null; quantity: number }[],
) {
  for (const item of items) {
    if (!item.variantId) continue;
    await tx.productVariant.update({
      where: { id: item.variantId },
      data: { stock: { increment: item.quantity } },
    });
  }
}

/**
 * Réserve le stock et crée la commande PENDING dans une seule transaction,
 * pour éviter que deux paiements simultanés vendent le dernier article.
 */
export async function createPendingOrderWithReservation(input: {
  userId: string;
  total: number;
  shippingAddress: {
    fullName: string;
    line1: string;
    line2: string | null;
    city: string;
    postalCode: string;
    country: string;
    phone: string | null;
  };
  items: {
    productId: string;
    variantId: string;
    name: string;
    variantName: string;
    quantity: number;
    unitPrice: number;
    image: string | null;
  }[];
}) {
  return prisma.$transaction(async (tx) => {
    await decrementStock(
      tx,
      input.items.map((item) => ({
        variantId: item.variantId,
        quantity: item.quantity,
        name: item.name,
      })),
    );

    return tx.order.create({
      data: {
        userId: input.userId,
        status: "PENDING",
        total: input.total,
        shippingAddress: input.shippingAddress,
        items: {
          create: input.items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            name: item.name,
            variantName: item.variantName,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            image: item.image,
          })),
        },
      },
    });
  });
}

/** Annule une commande encore en attente et rend le stock réservé. */
export async function cancelPendingOrder(orderId: string, userId?: string) {
  await prisma.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: userId
        ? { id: orderId, userId, status: "PENDING" }
        : { id: orderId, status: "PENDING" },
      data: { status: "CANCELLED" },
    });
    if (updated.count !== 1) return;
    const items = await tx.orderItem.findMany({ where: { orderId } });
    await restoreStock(tx, items);
  });

  return prisma.order.findUnique({ where: { id: orderId } });
}

/**
 * Marque une commande comme payée. Le stock a déjà été réservé à la création.
 * Idempotent : une commande déjà payée n'est pas retraitée.
 */
export async function fulfillPaidOrder(orderId: string, paymentId?: string | null) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) return;
  if (order.status === "PAID" || order.status === "SHIPPED" || order.status === "DELIVERED") {
    return;
  }
  if (order.status !== "PENDING") {
    throw new Error("Cette commande ne peut plus être marquée comme payée.");
  }

  await prisma.order.updateMany({
    where: { id: orderId, status: "PENDING" },
    data: {
      status: "PAID",
      stripePaymentId: paymentId ?? order.stripePaymentId,
    },
  });
}

/** Relit la session Stripe au retour succès, utile si le webhook n'est pas encore arrivé. */
export async function syncCheckoutSession(sessionId: string, userId: string) {
  const stripe = getStripe();
  if (!stripe) return null;

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const orderId = session.metadata?.orderId;
  if (!orderId) return null;

  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { items: true },
  });
  if (!order) return null;

  if (session.payment_status === "paid") {
    const paymentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id;
    await fulfillPaidOrder(order.id, paymentId);
    return prisma.order.findUnique({
      where: { id: order.id },
      include: { items: true },
    });
  }

  return order;
}
