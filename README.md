# Atelier — boutique e-commerce

Application e-commerce complète en **Next.js 16.5.2** (App Router, Turbopack, Cache Components), React 19.3, TypeScript strict, Prisma, PostgreSQL, NextAuth et Stripe (mode test).

## Fonctionnalités

- Catalogue avec recherche instantanée et filtres (prix, catégorie, disponibilité)
- Fiche produit : galerie, variantes, stock
- Panier persistant (Zustand + `localStorage`)
- Checkout Stripe Checkout (mode test) et gestion d'adresses
- Authentification NextAuth (e-mail / mot de passe)
- Espace client : historique des commandes
- Administration : CRUD produits, liste des commandes
- SEO : metadata dynamiques, sitemap, `robots.txt`, JSON-LD produit
- UI mobile-first, thème clair/sombre, skeletons, animations, accessibilité

## Prérequis

- Node.js 20.9+
- PostgreSQL 14+
- Compte Stripe **test** (optionnel pour parcourir le catalogue ; obligatoire pour payer)

PostgreSQL n'est pas fourni par l'environnement cloud par défaut. Installez-le localement, ou utilisez une instance managée (Neon, Supabase, Railway, etc.).

## Installation locale

```bash
npm install
cp .env.example .env
```

Renseignez `.env` :

| Variable | Rôle |
| --- | --- |
| `DATABASE_URL` | URL PostgreSQL, ex. `postgresql://boutique:boutique@localhost:5432/boutique?schema=public` |
| `NEXTAUTH_SECRET` | Secret de session. Générez-le avec `openssl rand -base64 32` |
| `NEXTAUTH_URL` | URL de l'app, `http://localhost:3000` en local |
| `STRIPE_SECRET_KEY` | Clé secrète Stripe **test** (`sk_test_...`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe **test** (`pk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | Secret du webhook (`whsec_...`) |
| `NEXT_PUBLIC_APP_URL` | URL publique, utilisée pour le SEO et les redirections Stripe |

N'inventez pas de vraies clés. Si `STRIPE_SECRET_KEY` est absent, le checkout affiche un message clair et **ne simule aucun paiement**.

Créez la base, appliquez le schéma et chargez les données de démo :

```bash
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

### Comptes de démonstration (seed local uniquement)

- Admin : `admin@atelier.fr` / `Admin123!`
- Client : `client@atelier.fr` / `Client123!`

Changez ces mots de passe hors développement.

## Stripe en local

1. Créez des clés **test** dans le dashboard Stripe.
2. Pour le webhook :

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

3. Copiez le secret `whsec_...` dans `STRIPE_WEBHOOK_SECRET`.

Carte de test : `4242 4242 4242 4242`, date future, CVC quelconque.

## Scripts

- `npm run dev` — serveur de développement (Turbopack)
- `npm run build` — build de production (Turbopack)
- `npm run start` — serveur de production
- `npm run lint` — ESLint
- `npm run db:setup` — migrations + seed
- `npm run db:studio` — Prisma Studio

## Déploiement Vercel

1. Poussez le dépôt sur GitHub / GitLab / Origin.
2. Importez le projet dans [Vercel](https://vercel.com/new).
3. Ajoutez une base PostgreSQL (Vercel Postgres, Neon, Supabase…).
4. Déclarez les variables d'environnement :

   - `DATABASE_URL`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` (URL `https://votre-domaine.vercel.app`)
   - `STRIPE_SECRET_KEY`
   - `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `NEXT_PUBLIC_APP_URL`

5. Build command : `prisma generate && prisma migrate deploy && next build`  
   (ou laissez `npm run build` puis lancez `prisma migrate deploy` dans un hook / job séparé).
6. Après le premier déploiement, exécutez le seed **une fois** si vous voulez le catalogue de démo :

   ```bash
   npx prisma db seed
   ```

7. Dans Stripe, ajoutez un endpoint webhook de production :  
   `https://votre-domaine.vercel.app/api/stripe/webhook`  
   événement `checkout.session.completed`.

Ne déployez pas de clés live : restez en mode test tant que la boutique n'est pas prête.

## Structure

```
prisma/                 schéma et seed
src/app/                routes App Router
src/actions/            Server Actions (Zod)
src/components/         UI, boutique, admin
src/lib/                Prisma, auth, Stripe, catalogue
src/store/              panier Zustand
```

## Accessibilité et perf

- Lien d'évitement, labels, rôles ARIA, navigation clavier
- `next/image` pour les visuels
- Skeletons + React Suspense
- Objectif Lighthouse > 90 sur les pages catalogue / produit lorsque la base et les images répondent correctement
