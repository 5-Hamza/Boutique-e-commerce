import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AddressForm } from "@/components/account/address-form";
import { DeleteAddressButton } from "@/components/account/delete-address-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageFallback } from "@/components/layout/page-fallback";

export const metadata = { title: "Mes adresses" };

async function AddressesContent() {
  const session = await getSession();
  if (!session?.user) redirect("/connexion?callbackUrl=/compte/adresses");

  const addresses = await prisma.address.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isDefault: "desc" }, { fullName: "asc" }],
  });

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-semibold">Mes adresses</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {addresses.map((address) => (
          <Card key={address.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">{address.label || address.fullName}</CardTitle>
              {address.isDefault && <Badge>Par défaut</Badge>}
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                {address.fullName}
                <br />
                {address.line1}
                {address.line2 ? (
                  <>
                    <br />
                    {address.line2}
                  </>
                ) : null}
                <br />
                {address.postalCode} {address.city}
                <br />
                {address.country}
              </p>
              <DeleteAddressButton id={address.id} />
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Nouvelle adresse</CardTitle>
        </CardHeader>
        <CardContent>
          <AddressForm />
        </CardContent>
      </Card>
    </div>
  );
}

export default function AddressesPage() {
  return (
    <Suspense fallback={<PageFallback />}>
      <AddressesContent />
    </Suspense>
  );
}
