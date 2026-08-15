// path: app/auth/reset-password/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createClient();

  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const establishSession = async () => {
      const hash = window.location.hash.startsWith("#")
        ? window.location.hash.substring(1)
        : window.location.hash;
      const params = new URLSearchParams(hash);
      const accessToken = params.get("access_token");
      const refreshToken = params.get("refresh_token");
      const hashError = params.get("error_description");

      if (hashError) {
        setError(decodeURIComponent(hashError.replace(/\+/g, " ")));
        setChecking(false);
        return;
      }

      if (accessToken && refreshToken) {
        const { error: setError2 } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (setError2) {
          setError(setError2.message);
          setChecking(false);
          return;
        }
        setReady(true);
        setChecking(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (data.session) {
        setReady(true);
      }
      setChecking(false);
    };

    establishSession();
  }, [supabase]);

  const handleReset = async () => {
    setError("");
    if (password.length < 6) {
      setError("Password kam se kam 6 characters ka hona chahiye");
      return;
    }
    if (password !== confirmPassword) {
      setError("Dono password match nahi kar rahe");
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setSuccess(true);
    setTimeout(() => router.push("/admin/login"), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="bg-[#1a1a1a] p-10 rounded-2xl border border-purple-500/30 w-96">
        <h2 className="text-3xl font-bold text-white text-center mb-8">Reset Password</h2>

        {checking ? (
          <p className="text-gray-400 text-center">Verifying reset link...</p>
        ) : success ? (
          <p className="text-emerald-400 text-center">Password updated! Redirecting to login...</p>
        ) : !ready ? (
          <p className="text-red-400 text-center">
            {error || "Reset link is invalid or expired. Please request a new one from Supabase."}
          </p>
        ) : (
          <>
            <input
              type="password"
              placeholder="New Password"
              className="w-full bg-[#252525] text-white p-4 rounded-xl border border-gray-700 focus:border-purple-500 outline-none mb-4"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <input
              type="password"
              placeholder="Confirm Password"
              className="w-full bg-[#252525] text-white p-4 rounded-xl border border-gray-700 focus:border-purple-500 outline-none mb-4"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleReset()}
            />

            {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

            <button
              onClick={handleReset}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 py-4 rounded-xl font-semibold text-lg transition-all disabled:opacity-60"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}