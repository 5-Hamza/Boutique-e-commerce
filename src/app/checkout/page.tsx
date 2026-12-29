import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isStripeConfigured } from "@/lib/stripe";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { PageFallback } from "@/components/layout/page-fallback";

export const metadata = { title: "Paiement" };

async function CheckoutContent() {
  const session = await getSession();
  if (!session?.user) redirect("/connexion?callbackUrl=/checkout");

  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isDefault: "desc" }],
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Paiement</h1>
      <CheckoutForm
        stripeConfigured={isStripeConfigured()}
        addresses={addresses.map((a) => ({
          id: a.id,
          label: a.label,
          fullName: a.fullName,
          line1: a.line1,
          city: a.city,
          postalCode: a.postalCode,
          country: a.country,
          isDefault: a.isDefault,
        }))}
      />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<PageFallback label="Chargement du paiement…" />}>
      <CheckoutContent />
    </Suspense>
  );
}
