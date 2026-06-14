import React, { useState } from "react";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });

  async function loginUser(event) {
    event.preventDefault();
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("token") || ""}`
      },
      body: JSON.stringify(form)
    });
    return response.json();
  }

  return (
    <form onSubmit={loginUser}>
      <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
      <input value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
      <button type="submit">Login</button>
    </form>
  );
}
