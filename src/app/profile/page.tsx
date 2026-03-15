"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = {
  id: string;
  email: string;
  fullName: string;
  role: "CUSTOMER" | "ADMIN";
  createdAt: string;
};

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMe() {
      const response = await fetch("/api/users/me");
      if (!response.ok) {
        router.push("/login");
        return;
      }
      const data = await response.json();
      setUser(data.user);
      setLoading(false);
    }

    loadMe();
  }, [router]);

  async function saveProfile(formData: FormData) {
    setError("");
    const fullName = String(formData.get("fullName") || "");
    const response = await fetch("/api/users/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName })
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Could not update profile");
      return;
    }

    const data = await response.json();
    setUser(data.user);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return <div className="panel">Loading profile...</div>;
  }

  if (!user) {
    return null;
  }

  return (
    <div className="grid" style={{ maxWidth: 600 }}>
      <section className="panel">
        <h1>My Profile</h1>
        <p className="meta">Role: {user.role}</p>
        <form action={saveProfile}>
          <label htmlFor="fullName">Full name</label>
          <input id="fullName" name="fullName" defaultValue={user.fullName} required />

          <label htmlFor="email">Email</label>
          <input id="email" name="email" defaultValue={user.email} disabled />

          {error && <p style={{ color: "#b42318" }}>{error}</p>}
          <button type="submit">Save profile</button>
        </form>
        <button type="button" className="button button-ghost" onClick={logout}>
          Logout
        </button>
      </section>
    </div>
  );
}