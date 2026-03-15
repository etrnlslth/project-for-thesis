"use client";

import type { CartItem } from "@/types/cart";

function getCart(): CartItem[] {
  try {
    const raw = localStorage.getItem("startup-store-cart");
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export default function AddToCartButton({ item, disabled }: { item: CartItem; disabled?: boolean }) {
  function addToCart() {
    const cart = getCart();
    const existing = cart.find((cartItem) => cartItem.productId === item.productId);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push(item);
    }

    localStorage.setItem("startup-store-cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart-updated"));
  }

  return (
    <button type="button" className="button button-primary" onClick={addToCart} disabled={disabled}>
      Add to cart
    </button>
  );
}