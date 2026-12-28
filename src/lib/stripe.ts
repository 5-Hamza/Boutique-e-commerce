import Stripe from "stripe";

/**
 * Client Stripe. Retourne null si la clé secrète n'est pas configurée :
 * le checkout doit alors échouer clairement, sans simuler de paiement.
 */
export function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key, {
    apiVersion: "2026-12-16.endive",
    typescript: true,
  });
}

export function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
