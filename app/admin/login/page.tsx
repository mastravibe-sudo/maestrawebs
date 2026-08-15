// path: app/admin/login/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const ADMIN_EMAIL = "maestrawebsuites@gmail.com";

export default function AdminLoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [password, setPassword] = useState("maestra2025"); // TEMP: testing only — remove before launch
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");
    if (!password) {
      setError("Password required hai");
      return;
    }

    setLoading(true);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: ADMIN_EMAIL,
      password,
    });

    if (signInError) {
      setLoading(false);
      setError(`Invalid password (Supabase said: ${signInError.message})`);
      return;
    }

    const { data: adminRow, error: adminError } = await supabase
      .from("admins")
      .select("id")
      .eq("id", data.user.id)
      .single();

    if (adminError || !adminRow) {
      await supabase.auth.signOut();
      setLoading(false);
      setError("This account is not authorized as an admin");
      return;
    }

    setLoading(false);
    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="bg-[#1a1a1a] p-10 rounded-2xl border border-purple-500/30 w-96">
        <h2 className="text-3xl font-bold text-white text-center mb-8">Admin Login</h2>

        <input
          type="password"
          placeholder="Password"
          className="w-full bg-[#252525] text-white p-4 rounded-xl border border-gray-700 focus:border-purple-500 outline-none mb-4"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
          autoFocus
        />

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 py-4 rounded-xl font-semibold text-lg transition-all disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Login to Admin"}
        </button>
      </div>
    </div>
  );
}