import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAdminPage } from "@/lib/auth";
import { formatPrice, toNumber } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DeleteProductButton } from "@/components/admin/delete-product-button";
import { PageFallback } from "@/components/layout/page-fallback";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata = { title: "Produits admin" };

async function AdminProductsContent() {
  const admin = await requireAdminPage();
  if (!admin) return null;
  await requireAdmin();

  const products = await prisma.product.findMany({
    include: { category: true, variants: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Produits</h2>
        <Button asChild>
          <Link href="/admin/produits/nouveau">Nouveau produit</Link>
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nom</TableHead>
            <TableHead>Catégorie</TableHead>
            <TableHead>Prix</TableHead>
            <TableHead>Stock</TableHead>
            <TableHead>Statut</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map((product) => {
            const stock = product.variants.reduce((s, v) => s + v.stock, 0);
            return (
              <TableRow key={product.id}>
                <TableCell>{product.name}</TableCell>
                <TableCell>{product.category.name}</TableCell>
                <TableCell>{formatPrice(toNumber(product.price))}</TableCell>
                <TableCell>{stock}</TableCell>
                <TableCell>
                  <Badge variant={product.published ? "secondary" : "outline"}>
                    {product.published ? "Publié" : "Masqué"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/admin/produits/${product.id}`}>Modifier</Link>
                  </Button>
                  <DeleteProductButton id={product.id} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AdminProductsContent />
    </Suspense>
  );
}
