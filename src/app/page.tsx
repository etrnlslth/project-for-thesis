import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/ProductCard";

export default async function HomePage() {
  const featured = await prisma.product.findMany({
    where: { isActive: true },
    include: { category: true },
    orderBy: { createdAt: "desc" },
    take: 4
  });

  return (
    <div className="grid">
      <section className="hero">
        <div className="panel">
          <h1>Launch-ready ecommerce MVP for modern product teams</h1>
          <p>
            Startup Store is a practical full-stack storefront with search, category filtering, checkout,
            authentication, order tracking, and admin product operations.
          </p>
          <div className="row">
            <Link href="/products" className="button button-primary">
              Browse Products
            </Link>
            <Link href="/admin" className="button button-ghost">
              Open Admin Panel
            </Link>
          </div>
        </div>
        <div className="panel">
          <h3>Why teams use this template</h3>
          <ul>
            <li>Fast onboarding with common stack and clear structure</li>
            <li>API routes + database models for real business flows</li>
            <li>Ready for iterative MVP delivery and feature expansion</li>
          </ul>
        </div>
      </section>

      <section>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <h2>Featured Products</h2>
          <Link href="/products" className="meta">
            View all
          </Link>
        </div>
        <div className="grid product-grid">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}