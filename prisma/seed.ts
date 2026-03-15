import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash("admin12345", 10);
  const userPassword = await bcrypt.hash("password123", 10);

  const [electronics, apparel, home] = await Promise.all([
    prisma.category.upsert({
      where: { slug: "electronics" },
      update: {},
      create: { name: "Electronics", slug: "electronics" }
    }),
    prisma.category.upsert({
      where: { slug: "apparel" },
      update: {},
      create: { name: "Apparel", slug: "apparel" }
    }),
    prisma.category.upsert({
      where: { slug: "home-living" },
      update: {},
      create: { name: "Home & Living", slug: "home-living" }
    })
  ]);

  await prisma.user.upsert({
    where: { email: "admin@startupstore.dev" },
    update: {},
    create: {
      email: "admin@startupstore.dev",
      fullName: "Store Admin",
      passwordHash: adminPassword,
      role: "ADMIN"
    }
  });

  await prisma.user.upsert({
    where: { email: "customer@example.com" },
    update: {},
    create: {
      email: "customer@example.com",
      fullName: "Sample Customer",
      passwordHash: userPassword
    }
  });

  const products = [
    {
      name: "Nova Wireless Headphones",
      slug: "nova-wireless-headphones",
      description: "Over-ear headphones with active noise cancellation and 30-hour battery life.",
      price: 12999,
      stock: 42,
      imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
      categoryId: electronics.id
    },
    {
      name: "Orbit Smartwatch S2",
      slug: "orbit-smartwatch-s2",
      description: "Health tracking smartwatch with GPS, sleep analytics, and quick charging.",
      price: 18999,
      stock: 25,
      imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30",
      categoryId: electronics.id
    },
    {
      name: "Everyday Cotton Hoodie",
      slug: "everyday-cotton-hoodie",
      description: "Soft brushed cotton hoodie for daily wear, available in multiple sizes.",
      price: 4999,
      stock: 70,
      imageUrl: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633",
      categoryId: apparel.id
    },
    {
      name: "Minimal Desk Lamp",
      slug: "minimal-desk-lamp",
      description: "Adjustable LED lamp with warm and cool light presets for workspace comfort.",
      price: 3999,
      stock: 33,
      imageUrl: "https://images.unsplash.com/photo-1524484485831-a92ffc0de03f",
      categoryId: home.id
    },
    {
      name: "Ceramic Coffee Set",
      slug: "ceramic-coffee-set",
      description: "Hand-finished 4-piece ceramic mug set designed for everyday brewing.",
      price: 3499,
      stock: 18,
      imageUrl: "https://images.unsplash.com/photo-1514228742587-6b1558fcf93a",
      categoryId: home.id
    }
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        imageUrl: product.imageUrl,
        categoryId: product.categoryId
      },
      create: product
    });
  }

  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });