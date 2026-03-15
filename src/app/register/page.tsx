"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError("");

    const payload = {
      fullName: String(formData.get("fullName") || ""),
      email: String(formData.get("email") || ""),
      password: String(formData.get("password") || "")
    };

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Registration failed");
      setSubmitting(false);
      return;
    }

    router.push("/profile");
    router.refresh();
  }

  return (
    <section className="panel" style={{ maxWidth: 460 }}>
      <h1>Create account</h1>
      <form action={handleSubmit}>
        <label htmlFor="fullName">Full name</label>
        <input id="fullName" name="fullName" required />

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required />

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required minLength={8} />

        {error && <p style={{ color: "#b42318" }}>{error}</p>}
        <button type="submit" disabled={submitting}>
          {submitting ? "Creating account..." : "Register"}
        </button>
      </form>
      <p className="meta">
        Already have an account? <Link href="/login">Login</Link>
      </p>
    </section>
  );
}