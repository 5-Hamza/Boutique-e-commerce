import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getSession } from "@/lib/auth";
import { cancelPendingOrder } from "@/lib/orders";

export const metadata = { title: "Paiement annulé" };

export default async function CheckoutCancelPage({
  searchParams,
}: {
  searchParams: { order_id?: string };
}) {
  const session = await getSession();
  if (session?.user?.id && searchParams.order_id) {
    await cancelPendingOrder(searchParams.order_id, session.user.id);
  }

  return (
    <div className="mx-auto max-w-lg space-y-4 text-center">
      <h1 className="text-3xl font-semibold">Paiement annulé</h1>
      <p className="text-muted-foreground">Votre panier a été conservé. Vous pouvez réessayer quand vous le souhaitez.</p>
      <div className="flex justify-center gap-2">
        <Button asChild>
          <Link href="/panier">Retour au panier</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Catalogue</Link>
        </Button>
      </div>
    </div>
  );
}
