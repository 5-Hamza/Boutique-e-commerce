/**
 * Jeu de données initial : catégories, produits, variantes et comptes de démo.
 * Les mots de passe ci-dessous sont uniquement destinés au développement local.
 */
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

async function main() {
  // Idempotent: never wipe orders, accounts, or catalog already in the database.
  const existingProducts = await prisma.product.count();
  if (existingProducts > 0) {
    console.log("Seed: catalogue déjà présent, aucune modification.");
    return;
  }

  const passwordAdmin = await bcrypt.hash("Admin123!", 12);
  const passwordClient = await bcrypt.hash("Client123!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@atelier.fr" },
    update: {},
    create: {
      name: "Admin Atelier",
      email: "admin@atelier.fr",
      passwordHash: passwordAdmin,
      role: Role.ADMIN,
    },
  });

  const client = await prisma.user.upsert({
    where: { email: "client@atelier.fr" },
    update: {},
    create: {
      name: "Camille Martin",
      email: "client@atelier.fr",
      passwordHash: passwordClient,
      role: Role.CUSTOMER,
      addresses: {
        create: {
          label: "Domicile",
          fullName: "Camille Martin",
          line1: "12 rue des Lilas",
          city: "Lyon",
          postalCode: "69003",
          country: "FR",
          phone: "0601020304",
          isDefault: true,
        },
      },
    },
  });

  const categories = await Promise.all(
    [
      { name: "Mode", slug: "mode" },
      { name: "Maison", slug: "maison" },
      { name: "Électronique", slug: "electronique" },
      { name: "Beauté", slug: "beaute" },
      { name: "Sport", slug: "sport" },
    ].map((c) =>
      prisma.category.upsert({
        where: { slug: c.slug },
        update: {},
        create: c,
      }),
    ),
  );

  const bySlug = Object.fromEntries(categories.map((c) => [c.slug, c.id]));

  type VariantSeed = {
    name: string;
    sku: string;
    stock: number;
    price?: number;
    attributes: Record<string, string>;
  };

  type ProductSeed = {
    name: string;
    slug: string;
    description: string;
    price: number;
    images: string[];
    featured?: boolean;
    category: string;
    variants: VariantSeed[];
  };

  const products: ProductSeed[] = [
    {
      name: "T-shirt en lin lavé",
      slug: "t-shirt-lin-lave",
      description:
        "T-shirt coupe droite en lin lavé, respirant et durable. Col rond, finitions soignées, teinture douce.",
      price: 49,
      featured: true,
      category: "mode",
      images: [
        img("photo-1521572163474-6864f9cf17ab"),
        img("photo-1581655353564-df123a1eb820"),
      ],
      variants: [
        { name: "S / Naturel", sku: "TSH-LIN-S-NAT", stock: 12, attributes: { taille: "S", couleur: "Naturel" } },
        { name: "M / Naturel", sku: "TSH-LIN-M-NAT", stock: 18, attributes: { taille: "M", couleur: "Naturel" } },
        { name: "L / Naturel", sku: "TSH-LIN-L-NAT", stock: 8, attributes: { taille: "L", couleur: "Naturel" } },
        { name: "M / Encre", sku: "TSH-LIN-M-ENC", stock: 0, attributes: { taille: "M", couleur: "Encre" } },
      ],
    },
    {
      name: "Jean slim brut",
      slug: "jean-slim-brut",
      description:
        "Jean slim en denim brut 13 oz. Coupe contemporaine, rivets discrets, se patine avec le temps.",
      price: 89,
      category: "mode",
      images: [img("photo-1542272604-787c3835535d"), img("photo-1541099649105-f69ad21f3246")],
      variants: [
        { name: "30", sku: "JEAN-SLIM-30", stock: 6, attributes: { taille: "30" } },
        { name: "32", sku: "JEAN-SLIM-32", stock: 10, attributes: { taille: "32" } },
        { name: "34", sku: "JEAN-SLIM-34", stock: 4, attributes: { taille: "34" } },
      ],
    },
    {
      name: "Sneakers cuir minimal",
      slug: "sneakers-cuir-minimal",
      description:
        "Sneakers en cuir pleine fleur, semelle cousue et doublure coton. Un essentiel urbain, facile à entretenir.",
      price: 129,
      featured: true,
      category: "mode",
      images: [img("photo-1549298916-b41d501d3772"), img("photo-1460353581641-37baddab0fa2")],
      variants: [
        { name: "40 / Blanc", sku: "SNK-40-BLA", stock: 5, attributes: { pointure: "40", couleur: "Blanc" } },
        { name: "42 / Blanc", sku: "SNK-42-BLA", stock: 7, attributes: { pointure: "42", couleur: "Blanc" } },
        { name: "42 / Noir", sku: "SNK-42-NOI", stock: 3, attributes: { pointure: "42", couleur: "Noir" } },
        { name: "44 / Noir", sku: "SNK-44-NOI", stock: 0, attributes: { pointure: "44", couleur: "Noir" } },
      ],
    },
    {
      name: "Sac cabas toile cirée",
      slug: "sac-cabas-toile-ciree",
      description:
        "Cabas en toile cirée et anses cuir. Assez grand pour le quotidien, assez léger pour voyager.",
      price: 74,
      category: "mode",
      images: [img("photo-1548036328-c9fa89d128fa"), img("photo-1590874103328-eac38a683ce7")],
      variants: [
        { name: "Kaki", sku: "SAC-CAB-KAKI", stock: 9, attributes: { couleur: "Kaki" } },
        { name: "Marine", sku: "SAC-CAB-MAR", stock: 6, attributes: { couleur: "Marine" } },
      ],
    },
    {
      name: "Montre minimaliste",
      slug: "montre-minimaliste",
      description:
        "Boîtier 38 mm, cadran épuré et bracelet interchangeable. Mouvement quartz, étanchéité 5 ATM.",
      price: 159,
      featured: true,
      category: "mode",
      images: [img("photo-1523275335684-37898b6baf30"), img("photo-1524592094714-0f0654e20314")],
      variants: [
        { name: "Cuir cognac", sku: "MNT-CUIR-COG", stock: 4, attributes: { bracelet: "Cuir cognac" } },
        { name: "Acier", sku: "MNT-ACIER", stock: 5, price: 179, attributes: { bracelet: "Acier" } },
      ],
    },
    {
      name: "Lampe céramique",
      slug: "lampe-ceramique",
      description:
        "Lampe de table en céramique émaillée, abat-jour lin. Lumière chaude pour un salon ou une chambre.",
      price: 98,
      featured: true,
      category: "maison",
      images: [img("photo-1507473885765-e6ed057f782c"), img("photo-1513506003901-1e6a229e2d15")],
      variants: [
        { name: "Sable", sku: "LMP-CER-SAB", stock: 7, attributes: { couleur: "Sable" } },
        { name: "Olive", sku: "LMP-CER-OLI", stock: 3, attributes: { couleur: "Olive" } },
      ],
    },
    {
      name: "Plaid laine mérinos",
      slug: "plaid-laine-merinos",
      description:
        "Plaid tissé en laine mérinos, bordure frangée. Chaud sans être lourd, 130 × 180 cm.",
      price: 85,
      category: "maison",
      images: [img("photo-1616627451515-cbc80e5ece35"), img("photo-1631049307264-da0ec9d70304")],
      variants: [
        { name: "Écru", sku: "PLD-MER-ECR", stock: 11, attributes: { couleur: "Écru" } },
        { name: "Graphite", sku: "PLD-MER-GRA", stock: 2, attributes: { couleur: "Graphite" } },
      ],
    },
    {
      name: "Vase en grès",
      slug: "vase-gres",
      description:
        "Vase tourné à la main, émail mat. Chaque pièce présente de légères variations, signature de l'atelier.",
      price: 42,
      category: "maison",
      images: [img("photo-1610701596007-11502861dcfa"), img("photo-1578500494198-246f612d3b3d")],
      variants: [
        { name: "Petit", sku: "VAS-GRES-P", stock: 14, attributes: { taille: "Petit" } },
        { name: "Grand", sku: "VAS-GRES-G", stock: 0, price: 58, attributes: { taille: "Grand" } },
      ],
    },
    {
      name: "Carnet cuir cousu",
      slug: "carnet-cuir-cousu",
      description:
        "Carnet A5 couverture cuir, papier ivoire 90 g. Couture apparente, marque-page intégré.",
      price: 28,
      category: "maison",
      images: [img("photo-1517842645767-c639042777db"), img("photo-1455390582262-044cdead277a")],
      variants: [
        { name: "Miel", sku: "CAR-CUIR-MIEL", stock: 20, attributes: { couleur: "Miel" } },
        { name: "Noir", sku: "CAR-CUIR-NOIR", stock: 16, attributes: { couleur: "Noir" } },
      ],
    },
    {
      name: "Écouteurs sans fil",
      slug: "ecouteurs-sans-fil",
      description:
        "Réduction de bruit active, 28 h d'autonomie avec le boîtier, charge USB-C. Son équilibré pour le quotidien.",
      price: 119,
      featured: true,
      category: "electronique",
      images: [img("photo-1590658268037-6bf12165a8df"), img("photo-1606220588913-b3aacb4d2f46")],
      variants: [
        { name: "Blanc", sku: "ECO-SF-BLA", stock: 15, attributes: { couleur: "Blanc" } },
        { name: "Noir", sku: "ECO-SF-NOI", stock: 13, attributes: { couleur: "Noir" } },
      ],
    },
    {
      name: "Enceinte portable",
      slug: "enceinte-portable",
      description:
        "Enceinte Bluetooth résistante aux éclaboussures, 12 h d'autonomie, format compact pour l'extérieur.",
      price: 79,
      category: "electronique",
      images: [img("photo-1608043152269-423dbba4e7e1"), img("photo-1545454675-3531b543be5d")],
      variants: [
        { name: "Sable", sku: "ENC-PORT-SAB", stock: 8, attributes: { couleur: "Sable" } },
        { name: "Noir", sku: "ENC-PORT-NOI", stock: 8, attributes: { couleur: "Noir" } },
      ],
    },
    {
      name: "Chargeur USB-C 65 W",
      slug: "chargeur-usb-c-65w",
      description:
        "Chargeur GaN compact deux ports, compatible ordinateurs et téléphones. Câble USB-C inclus.",
      price: 39,
      category: "electronique",
      images: [img("photo-1583863788434-e58a36330cf0"), img("photo-1609091839311-d5365f9ff1c5")],
      variants: [
        { name: "Blanc", sku: "CHG-65-BLA", stock: 25, attributes: { couleur: "Blanc" } },
        { name: "Noir", sku: "CHG-65-NOI", stock: 22, attributes: { couleur: "Noir" } },
      ],
    },
    {
      name: "Sérum visage hydratant",
      slug: "serum-visage-hydratant",
      description:
        "Sérum à l'acide hyaluronique et niacinamide. Texture légère, sans parfum, flacon 30 ml.",
      price: 32,
      category: "beaute",
      images: [img("photo-1620916566398-39f1143ab7be"), img("photo-1571781926291-c477ebfd024b")],
      variants: [{ name: "30 ml", sku: "SER-HYD-30", stock: 30, attributes: { contenance: "30 ml" } }],
    },
    {
      name: "Huile corps nourrissante",
      slug: "huile-corps-nourrissante",
      description:
        "Huile sèche aux huiles végétales bio. Pénètre rapidement, laisse un fini satiné, 100 ml.",
      price: 26,
      category: "beaute",
      images: [img("photo-1608248543803-ba4f8c70ae0b"), img("photo-1556228720-195a672e8a03")],
      variants: [{ name: "100 ml", sku: "HUI-COR-100", stock: 18, attributes: { contenance: "100 ml" } }],
    },
    {
      name: "Tapis de yoga antidérapant",
      slug: "tapis-yoga-antiderapant",
      description:
        "Tapis 5 mm en caoutchouc naturel, surface antidérapante, sangle de transport fournie.",
      price: 54,
      featured: true,
      category: "sport",
      images: [img("photo-1601925260368-ae2f83cf8b7f"), img("photo-1544367567-0f2fcb009e0b")],
      variants: [
        { name: "Sauge", sku: "TAP-YOGA-SAU", stock: 9, attributes: { couleur: "Sauge" } },
        { name: "Terracotta", sku: "TAP-YOGA-TER", stock: 6, attributes: { couleur: "Terracotta" } },
      ],
    },
    {
      name: "Gourde isotherme 750 ml",
      slug: "gourde-isotherme-750",
      description:
        "Gourde inox double paroi, garde le froid 24 h et le chaud 12 h. Bouchon étanche, 750 ml.",
      price: 29,
      category: "sport",
      images: [img("photo-1602143407151-7111542de6e8")],
      variants: [
        { name: "Acier", sku: "GOU-ISO-ACI", stock: 0, attributes: { couleur: "Acier" } },
        { name: "Forêt", sku: "GOU-ISO-FOR", stock: 0, attributes: { couleur: "Forêt" } },
      ],
    },
  ];

  for (const p of products) {
    await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        price: p.price,
        images: p.images,
        featured: p.featured ?? false,
        published: true,
        categoryId: bySlug[p.category],
        variants: {
          create: p.variants.map((v) => ({
            name: v.name,
            sku: v.sku,
            stock: v.stock,
            price: v.price,
            attributes: v.attributes,
          })),
        },
      },
    });
  }

  console.log("Seed terminé.");
  console.log(`Admin : ${admin.email} / Admin123!`);
  console.log(`Client : ${client.email} / Client123!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
