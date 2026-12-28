import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { syncCheckoutSession } from "@/lib/orders";
import { formatPrice, toNumber } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { ClearCart } from "@/components/checkout/clear-cart";

export const metadata = { title: "Commande confirmée" };

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { session_id?: string };
}) {
  const session = await getSession();
  if (!session?.user) redirect("/connexion");

  const sessionId = searchParams.session_id;
  const order = sessionId ? await syncCheckoutSession(sessionId, session.user.id) : null;

  return (
    <div className="mx-auto max-w-lg space-y-4 text-center">
      <ClearCart />
      <h1 className="text-3xl font-semibold">Merci pour votre commande</h1>
      {order ? (
        <p className="text-muted-foreground">
          Commande {order.id.slice(-8)} — {formatPrice(toNumber(order.total))} — statut mis à jour.
        </p>
      ) : (
        <p className="text-muted-foreground">
          Votre paiement est en cours de confirmation. Vous retrouverez la commande dans votre historique.
        </p>
      )}
      <Button asChild>
        <Link href="/compte/commandes">Voir mes commandes</Link>
      </Button>
    </div>
  );
}
