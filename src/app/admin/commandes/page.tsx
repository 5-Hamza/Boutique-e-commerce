import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAdminPage } from "@/lib/auth";
import { formatDate, formatPrice, toNumber } from "@/lib/format";
import { OrderStatusForm } from "@/components/admin/order-status-form";
import { PageFallback } from "@/components/layout/page-fallback";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata = { title: "Commandes admin" };

async function AdminOrdersContent() {
  const admin = await requireAdminPage();
  if (!admin) return null;
  await requireAdmin();

  const orders = await prisma.order.findMany({
    include: { user: true, items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Commandes</h2>
      {orders.length === 0 ? (
        <p className="text-muted-foreground">Aucune commande pour le moment.</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Articles</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Statut</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{formatDate(order.createdAt)}</TableCell>
                <TableCell>{order.user.email}</TableCell>
                <TableCell>{order.items.reduce((n, i) => n + i.quantity, 0)}</TableCell>
                <TableCell>{formatPrice(toNumber(order.total))}</TableCell>
                <TableCell>
                  <OrderStatusForm orderId={order.id} status={order.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AdminOrdersContent />
    </Suspense>
  );
}
