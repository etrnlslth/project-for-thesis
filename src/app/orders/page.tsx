"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";

type Order = {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: number;
    product: { id: string; name: string };
  }>;
};

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      const response = await fetch("/api/orders");
      if (!response.ok) {
        router.push("/login");
        return;
      }

      const data = await response.json();
      setOrders(data.orders);
      setLoading(false);
    }

    loadOrders();
  }, [router]);

  if (loading) {
    return <div className="panel">Loading orders...</div>;
  }

  return (
    <div className="grid">
      <h1>Order History</h1>
      {orders.length === 0 ? (
        <div className="panel">No orders yet.</div>
      ) : (
        orders.map((order) => (
          <article className="panel" key={order.id}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong>Order #{order.id.slice(-8)}</strong>
              <span className="tag">{order.status}</span>
            </div>
            <p className="meta">Placed: {new Date(order.createdAt).toLocaleString()}</p>
            <div>
              {order.items.map((item) => (
                <p key={item.id} className="meta">
                  {item.product.name} x {item.quantity} = {formatPrice(item.unitPrice * item.quantity)}
                </p>
              ))}
            </div>
            <h4>Total: {formatPrice(order.totalAmount)}</h4>
          </article>
        ))
      )}
    </div>
  );
}