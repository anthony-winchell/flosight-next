// app/(admin)/admin/login/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { api } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const res = await api.post("/api/auth/login", {
        username,
        password,
      });

      const token = res.data.token;

      // store JWT (simple version for now)
      localStorage.setItem("token", token);

      router.push("/admin/leads");
    } catch (err) {
      setError(loginErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-md p-8 rounded-xl border border-border bg-card">
        <h1 className="text-3xl font-bold mb-4">FloSight</h1>
        <h2 className="text-xl font-bold mb-6">Admin Login</h2>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            className="w-full p-3 rounded-md bg-background border border-border"
            placeholder="Username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            className="w-full p-3 rounded-md bg-background border border-border"
            placeholder="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            disabled={loading}
            className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-md"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          {error && <p className="text-red-400 text-sm">{error}</p>}
        </form>
      </div>
    </div>
  );
}

// Tells apart "wrong password" from "server is down" so the admin knows
// whether to retype or to check the backend.
function loginErrorMessage(err: unknown): string {
  if (!axios.isAxiosError(err)) {
    return "Something went wrong. Please try again.";
  }

  // No response at all: network error, CORS failure, or backend not running.
  if (!err.response) {
    return "Can't reach the server. Please try again later.";
  }

  if (err.response.status === 401 || err.response.status === 403) {
    return "Invalid credentials";
  }

  return `Login failed (error ${err.response.status}). Please try again.`;
}
