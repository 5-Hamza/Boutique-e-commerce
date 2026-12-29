import Link from "next/link";
import { cacheLife } from "next/cache";
import { APP_NAME } from "@/lib/constants";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export function Footer() {
  return (
    <footer className="mt-auto border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          © <CopyrightYear /> {APP_NAME}. Tous droits réservés.
        </p>
        <nav className="flex gap-4" aria-label="Liens de pied de page">
          <Link href="/" className="hover:text-foreground">
            Catalogue
          </Link>
          <Link href="/compte/commandes" className="hover:text-foreground">
            Commandes
          </Link>
        </nav>
      </div>
    </footer>
  );
}
