"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/utils";

type OrderStatus = "PENDING" | "PAID" | "SHIPPED" | "DELIVERED" | "CANCELLED";
const ORDER_STATUSES: OrderStatus[] = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"];

type Category = { id: string; name: string; slug: string };
type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  imageUrl?: string | null;
  isActive: boolean;
  categoryId: string;
  category: { id: string; name: string };
};
type AdminOrder = {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  user: { fullName: string; email: string };
};

const EMPTY_PRODUCT = {
  name: "",
  slug: "",
  description: "",
  price: 0,
  stock: 0,
  imageUrl: "",
  categoryId: "",
  isActive: true
};

export default function AdminPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const [meRes, categoriesRes, productsRes, ordersRes] = await Promise.all([
        fetch("/api/users/me"),
        fetch("/api/categories"),
        fetch("/api/products?includeInactive=1"),
        fetch("/api/admin/orders")
      ]);

      if (!meRes.ok) {
        router.push("/login");
        return;
      }

      const meData = await meRes.json();
      if (meData.user.role !== "ADMIN") {
        router.push("/");
        return;
      }

      const categoriesData = await categoriesRes.json();
      const productsData = await productsRes.json();
      const ordersData = await ordersRes.json();

      setCategories(categoriesData.categories);
      setProducts(productsData.products);
      setOrders(ordersData.orders);
      if (categoriesData.categories[0]) {
        setProductForm((current) => ({ ...current, categoryId: categoriesData.categories[0].id }));
      }
    }

    load();
  }, [router]);

  async function refreshProducts() {
    const response = await fetch("/api/products?includeInactive=1");
    const data = await response.json();
    setProducts(data.products);
  }

  async function handleSaveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const payload = {
      ...productForm,
      price: Number(productForm.price),
      stock: Number(productForm.stock)
    };

    const response = await fetch(editingId ? `/api/products/${editingId}` : "/api/products", {
      method: editingId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Could not save product");
      return;
    }

    setProductForm({ ...EMPTY_PRODUCT, categoryId: categories[0]?.id || "" });
    setEditingId(null);
    await refreshProducts();
  }

  async function deleteProduct(id: string) {
    const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (response.ok) {
      await refreshProducts();
    }
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setProductForm({
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: product.price,
      stock: product.stock,
      imageUrl: product.imageUrl || "",
      categoryId: product.categoryId,
      isActive: product.isActive
    });
  }

  async function updateOrderStatus(orderId: string, status: OrderStatus) {
    const response = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });

    if (response.ok) {
      const listResponse = await fetch("/api/admin/orders");
      const data = await listResponse.json();
      setOrders(data.orders);
    }
  }

  return (
    <div className="grid">
      <h1>Admin Panel</h1>

      <section className="panel">
        <h2>{editingId ? "Edit Product" : "Create Product"}</h2>
        <form onSubmit={handleSaveProduct}>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            value={productForm.name}
            onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
            required
          />

          <label htmlFor="slug">Slug</label>
          <input
            id="slug"
            value={productForm.slug}
            onChange={(e) => setProductForm({ ...productForm, slug: e.target.value })}
            required
          />

          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            rows={4}
            value={productForm.description}
            onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
            required
          />

          <div className="row">
            <div style={{ flex: 1 }}>
              <label htmlFor="price">Price (cents)</label>
              <input
                id="price"
                type="number"
                min={1}
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                required
              />
            </div>
            <div style={{ flex: 1 }}>
              <label htmlFor="stock">Stock</label>
              <input
                id="stock"
                type="number"
                min={0}
                value={productForm.stock}
                onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                required
              />
            </div>
          </div>

          <label htmlFor="imageUrl">Image URL</label>
          <input
            id="imageUrl"
            value={productForm.imageUrl}
            onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
          />

          <label htmlFor="categoryId">Category</label>
          <select
            id="categoryId"
            value={productForm.categoryId}
            onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
            required
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label>
            <input
              type="checkbox"
              checked={productForm.isActive}
              onChange={(e) => setProductForm({ ...productForm, isActive: e.target.checked })}
              style={{ width: "auto", marginRight: 8 }}
            />
            Active product
          </label>

          {error && <p style={{ color: "#b42318" }}>{error}</p>}
          <div className="row">
            <button type="submit">{editingId ? "Update product" : "Create product"}</button>
            {editingId && (
              <button
                type="button"
                className="button button-ghost"
                onClick={() => {
                  setEditingId(null);
                  setProductForm({ ...EMPTY_PRODUCT, categoryId: categories[0]?.id || "" });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>Product Management</h2>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.name}</td>
                <td>{product.category.name}</td>
                <td>{formatPrice(product.price)}</td>
                <td>{product.stock}</td>
                <td>{product.isActive ? "Active" : "Hidden"}</td>
                <td>
                  <div className="row">
                    <button type="button" onClick={() => startEdit(product)}>
                      Edit
                    </button>
                    <button type="button" className="button button-ghost" onClick={() => deleteProduct(product.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h2>Order Management</h2>
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>{order.id.slice(-8)}</td>
                <td>
                  {order.user.fullName}
                  <br />
                  <span className="meta">{order.user.email}</span>
                </td>
                <td>{formatPrice(order.totalAmount)}</td>
                <td>{order.status}</td>
                <td>
                  <select
                    value={order.status}
                    onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}