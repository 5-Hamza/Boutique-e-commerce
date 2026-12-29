/** Formate un montant en euros selon la locale française. */
export function formatPrice(amount: number | string) {
  const value = typeof amount === "string" ? Number(amount) : amount;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

/** Formate une date lisible en français. */
export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

/** Convertit un Decimal Prisma (ou string) en nombre JS. */
export function toNumber(value: { toString(): string } | number | string) {
  return Number(value.toString());
}

/** Sérialise du JSON-LD en échappant les caractères qui casseraient une balise script. */
export function serializeJsonLd(data: unknown) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
