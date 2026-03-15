import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import AddToCartButton from "@/components/AddToCartButton";

export default async function ProductDetailsPage({ params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({
    where: { id: params.id },
    include: { category: true }
  });

  if (!product || !product.isActive) {
    notFound();
  }

  return (
    <div className="grid">
      <Link href="/products" className="meta">
        Back to catalog
      </Link>
      <section className="panel" style={{ display: "grid", gap: 20, gridTemplateColumns: "1fr 1fr" }}>
        <img
          src={product.imageUrl || "https://placehold.co/600x400?text=Product"}
          alt={product.name}
          style={{ width: "100%", borderRadius: 12, border: "1px solid var(--line)" }}
        />
        <div>
          <span className="tag">{product.category.name}</span>
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <h3>{formatPrice(product.price)}</h3>
          <p className="meta">Stock: {product.stock}</p>
          <AddToCartButton
            item={{
              productId: product.id,
              name: product.name,
              price: product.price,
              imageUrl: product.imageUrl,
              quantity: 1
            }}
            disabled={product.stock <= 0}
          />
        </div>
      </section>
    </div>
  );
}