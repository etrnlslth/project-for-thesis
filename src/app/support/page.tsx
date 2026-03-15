"use client";

import { useState } from "react";

export default function SupportPage() {
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function submitSupport(formData: FormData) {
    setSuccess("");
    setError("");

    const payload = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      subject: String(formData.get("subject") || ""),
      message: String(formData.get("message") || "")
    };

    const response = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Could not submit message");
      return;
    }

    setSuccess("Message submitted. Our team will reach out soon.");
  }

  return (
    <section className="panel" style={{ maxWidth: 680 }}>
      <h1>Support & Contact</h1>
      <p className="meta">For order issues, bulk pricing, or product questions, send us a message.</p>
      <form action={submitSupport}>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" required />

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required />

        <label htmlFor="subject">Subject</label>
        <input id="subject" name="subject" required />

        <label htmlFor="message">Message</label>
        <textarea id="message" name="message" rows={6} required />

        {success && <p style={{ color: "#067647" }}>{success}</p>}
        {error && <p style={{ color: "#b42318" }}>{error}</p>}

        <button type="submit">Send message</button>
      </form>
    </section>
  );
}