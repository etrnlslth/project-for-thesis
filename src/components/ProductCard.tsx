"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { CartItem } from "@/types/cart";
import { formatPrice } from "@/lib/utils";

type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string | null;
  category: { name: string; slug: string };
};

function getCart(): CartItem[] {
  try {
    const raw = localStorage.getItem("startup-store-cart");
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export default function ProductCard({ product }: { product: Product }) {
  const stockLabel = useMemo(() => {
    if (product.stock <= 0) return "Out of stock";
    if (product.stock < 10) return `Only ${product.stock} left`;
    return "In stock";
  }, [product.stock]);

  function addToCart() {
    const cart = getCart();
    const existing = cart.find((item) => item.productId === product.id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity: 1
      });
    }

    localStorage.setItem("startup-store-cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
  }

  return (
    <article className="panel product-card">
      <img src={product.imageUrl || "https://placehold.co/600x400?text=Product"} alt={product.name} />
      <h3>{product.name}</h3>
      <p className="meta">{product.category.name}</p>
      <p>{product.description}</p>
      <div className="row">
        <strong>{formatPrice(product.price)}</strong>
        <span className="meta">{stockLabel}</span>
      </div>
      <div className="row">
        <Link className="button button-ghost" href={`/products/${product.id}`}>
          Details
        </Link>
        <button className="button button-primary" onClick={addToCart} disabled={product.stock <= 0}>
          Add to cart
        </button>
      </div>
    </article>
  );
}