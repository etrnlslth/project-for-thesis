"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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

export default function CheckoutPage() {
  const router = useRouter();
  const [items] = useState<CartItem[]>(readCart());
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  async function handleSubmit(formData: FormData) {
    setIsSubmitting(true);
    setError("");

    const payload = {
      items: items.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      shippingName: String(formData.get("shippingName") || ""),
      shippingEmail: String(formData.get("shippingEmail") || ""),
      shippingPhone: String(formData.get("shippingPhone") || ""),
      shippingStreet: String(formData.get("shippingStreet") || ""),
      shippingCity: String(formData.get("shippingCity") || ""),
      shippingState: String(formData.get("shippingState") || ""),
      shippingZip: String(formData.get("shippingZip") || ""),
      notes: String(formData.get("notes") || "")
    };

    const response = await fetch("/api/orders/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Checkout failed");
      setIsSubmitting(false);
      return;
    }

    localStorage.setItem("startup-store-cart", "[]");
    router.push("/orders");
  }

  if (items.length === 0) {
    return (
      <div className="panel">
        <h1>Checkout</h1>
        <p>Your cart is empty.</p>
      </div>
    );
  }

  return (
    <div className="grid" style={{ gridTemplateColumns: "1.1fr 0.9fr" }}>
      <section className="panel">
        <h1>Checkout</h1>
        <form action={handleSubmit}>
          <label htmlFor="shippingName">Full name</label>
          <input id="shippingName" name="shippingName" required />

          <label htmlFor="shippingEmail">Email</label>
          <input id="shippingEmail" name="shippingEmail" type="email" required />

          <label htmlFor="shippingPhone">Phone</label>
          <input id="shippingPhone" name="shippingPhone" required />

          <label htmlFor="shippingStreet">Street</label>
          <input id="shippingStreet" name="shippingStreet" required />

          <label htmlFor="shippingCity">City</label>
          <input id="shippingCity" name="shippingCity" required />

          <label htmlFor="shippingState">State</label>
          <input id="shippingState" name="shippingState" required />

          <label htmlFor="shippingZip">ZIP</label>
          <input id="shippingZip" name="shippingZip" required />

          <label htmlFor="notes">Order notes</label>
          <textarea id="notes" name="notes" rows={4} />

          {error && <p style={{ color: "#b42318" }}>{error}</p>}
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Placing order..." : "Place order"}
          </button>
        </form>
      </section>

      <aside className="panel">
        <h2>Order Summary</h2>
        {items.map((item) => (
          <p key={item.productId} className="meta">
            {item.name} x {item.quantity} = {formatPrice(item.price * item.quantity)}
          </p>
        ))}
        <h3>Total: {formatPrice(total)}</h3>
      </aside>
    </div>
  );
}