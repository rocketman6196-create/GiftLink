import React, { useState } from "react";

export default function RegisterPage() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  async function registerUser(event) {
    event.preventDefault();
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify(form)
    });
    return response.json();
  }

  return (
    <form onSubmit={registerUser}>
      <input value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} />
      <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
      <input value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
      <button type="submit">Register</button>
    </form>
  );
}
