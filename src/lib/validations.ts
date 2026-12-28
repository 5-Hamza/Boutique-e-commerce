import { z } from "zod";

/** Inscription client */
export const registerSchema = z.object({
  name: z.string().min(2, "Le nom doit contenir au moins 2 caractères."),
  email: z.string().email("Adresse e-mail invalide."),
  password: z
    .string()
    .min(8, "Le mot de passe doit contenir au moins 8 caractères."),
});

/** Connexion */
export const loginSchema = z.object({
  email: z.string().email("Adresse e-mail invalide."),
  password: z.string().min(1, "Le mot de passe est requis."),
});

/** Adresse de livraison */
export const addressSchema = z.object({
  label: z.string().max(40).optional().or(z.literal("")),
  fullName: z.string().min(2, "Le nom complet est requis."),
  line1: z.string().min(3, "L'adresse est requise."),
  line2: z.string().optional().or(z.literal("")),
  city: z.string().min(2, "La ville est requise."),
  postalCode: z.string().min(3, "Le code postal est requis."),
  country: z.string().min(2).default("FR"),
  phone: z.string().optional().or(z.literal("")),
  isDefault: z.boolean().optional(),
});

/** Ligne de panier envoyée au checkout */
export const cartItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
});

export const checkoutSchema = z.object({
  addressId: z.string().min(1, "Choisissez une adresse de livraison."),
  items: z.array(cartItemSchema).min(1, "Votre panier est vide."),
});

/** Création / édition produit (admin) */
export const productSchema = z.object({
  name: z.string().min(2, "Le nom est requis."),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (minuscules et tirets)."),
  description: z.string().min(10, "La description est trop courte."),
  price: z.coerce.number().positive("Le prix doit être positif."),
  categoryId: z.string().min(1, "La catégorie est requise."),
  images: z.string().min(8, "Au moins une URL d'image est requise."),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  variantsJson: z.string().min(2, "Ajoutez au moins une variante."),
});

export const variantInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  sku: z.string().min(1),
  stock: z.coerce.number().int().min(0),
  price: z.coerce.number().positive().optional().nullable(),
  attributes: z.record(z.string()).optional(),
});

export const orderStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"]),
});
