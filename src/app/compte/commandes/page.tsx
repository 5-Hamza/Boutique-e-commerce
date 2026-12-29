import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate, formatPrice, toNumber } from "@/lib/format";
import { ORDER_STATUS_LABELS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageFallback } from "@/components/layout/page-fallback";

export const metadata = { title: "Mes commandes" };

async function OrdersContent() {
  const session = await getSession();
  if (!session?.user) redirect("/connexion?callbackUrl=/compte/commandes");

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Mes commandes</h1>
      {orders.length === 0 ? (
        <p className="text-muted-foreground">Vous n&apos;avez pas encore passé de commande.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Card key={order.id}>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-base">Commande {order.id.slice(-8)}</CardTitle>
                <Badge variant="secondary">{ORDER_STATUS_LABELS[order.status]}</Badge>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p className="text-muted-foreground">{formatDate(order.createdAt)}</p>
                <ul className="list-disc pl-5">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.name} {item.variantName ? `(${item.variantName})` : ""} × {item.quantity}
                    </li>
                  ))}
                </ul>
                <p className="font-medium">Total : {formatPrice(toNumber(order.total))}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <OrdersContent />
    </Suspense>
  );
}
