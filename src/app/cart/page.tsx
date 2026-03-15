"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { CartItem } from "@/types/cart";
import { formatPrice } from "@/lib/utils";

function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem("startup-store-cart");
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const sync = () => setItems(readCart());
    sync();
    window.addEventListener("cart-updated", sync);
    return () => window.removeEventListener("cart-updated", sync);
  }, []);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  function updateQuantity(productId: string, delta: number) {
    const next = items
      .map((item) => (item.productId === productId ? { ...item, quantity: item.quantity + delta } : item))
      .filter((item) => item.quantity > 0);

    setItems(next);
    localStorage.setItem("startup-store-cart", JSON.stringify(next));
  }

  function clearCart() {
    setItems([]);
    localStorage.setItem("startup-store-cart", "[]");
  }

  return (
    <div className="grid">
      <h1>Shopping Cart</h1>
      {items.length === 0 ? (
        <div className="panel">
          <p>Your cart is empty.</p>
          <Link href="/products" className="button button-primary">
            Browse products
          </Link>
        </div>
      ) : (
        <>
          <div className="panel">
            {items.map((item) => (
              <div
                key={item.productId}
                className="row"
                style={{ justifyContent: "space-between", borderBottom: "1px solid var(--line)", padding: "10px 0" }}
              >
                <div>
                  <strong>{item.name}</strong>
                  <p className="meta">
                    {formatPrice(item.price)} x {item.quantity}
                  </p>
                </div>
                <div className="row">
                  <button type="button" onClick={() => updateQuantity(item.productId, -1)}>
                    -
                  </button>
                  <button type="button" onClick={() => updateQuantity(item.productId, 1)}>
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="panel row" style={{ justifyContent: "space-between" }}>
            <strong>Total: {formatPrice(total)}</strong>
            <div className="row">
              <button type="button" className="button button-ghost" onClick={clearCart}>
                Clear cart
              </button>
              <Link href="/checkout" className="button button-primary">
                Proceed to checkout
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}