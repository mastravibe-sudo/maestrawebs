// path: app/auth/login/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CustomerLoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");
    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="bg-[#1a1a1a] p-10 rounded-2xl border border-purple-500/30 w-96">
        <h2 className="text-3xl font-bold text-white text-center mb-8">Log In</h2>

        <input
          type="email"
          placeholder="Email"
          className="w-full bg-[#252525] text-white p-4 rounded-xl border border-gray-700 focus:border-purple-500 outline-none mb-4"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full bg-[#252525] text-white p-4 rounded-xl border border-gray-700 focus:border-purple-500 outline-none mb-4"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
        />

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 py-4 rounded-xl font-semibold text-lg text-white transition-all disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Log In"}
        </button>

        <p className="text-gray-400 text-sm text-center mt-6">
          New here? <Link href="/auth/signup" className="text-purple-400 hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}