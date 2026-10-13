// path: app/auth/signup/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CustomerSignupPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    setError("");
    setNotice("");

    if (!email || password.length < 8) {
      setError("Enter a valid email and a password of at least 8 characters.");
      return;
    }

    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    setLoading(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    if (data.session) {
      router.push("/dashboard");
      router.refresh();
      return;
    }

    setNotice("Account created. Check your email to confirm, then log in.");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="bg-[#1a1a1a] p-10 rounded-2xl border border-purple-500/30 w-96">
        <h2 className="text-3xl font-bold text-white text-center mb-8">Create Account</h2>

        <input
          type="email"
          placeholder="Email"
          className="w-full bg-[#252525] text-white p-4 rounded-xl border border-gray-700 focus:border-purple-500 outline-none mb-4"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password (min 8 characters)"
          className="w-full bg-[#252525] text-white p-4 rounded-xl border border-gray-700 focus:border-purple-500 outline-none mb-4"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSignup()}
        />

        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
        {notice && <p className="text-green-400 text-sm mb-4">{notice}</p>}

        <button
          onClick={handleSignup}
          disabled={loading}
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 py-4 rounded-xl font-semibold text-lg text-white transition-all disabled:opacity-60"
        >
          {loading ? "Creating..." : "Sign Up"}
        </button>

        <p className="text-gray-400 text-sm text-center mt-6">
          Already have an account? <Link href="/auth/login" className="text-purple-400 hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}