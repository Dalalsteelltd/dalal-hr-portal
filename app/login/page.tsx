"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DsiLogo from "@/components/ui/DsiLogo";

export default function LoginPage() {
  const router = useRouter();
  const [empId, setEmpId] = useState("");
  const [pwd, setPwd] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employee_id: empId,
          password: pwd,
          is_admin: isAdmin,
        }),
      });
      const data = await res.json();

      if (data.success) {
        router.push(data.user.role === "admin" ? "/admin" : "/dashboard");
        router.refresh();
      } else {
        setError(data.error || "Login failed.");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5"
      style={{ background: "linear-gradient(135deg, #0D2D5E 0%, #1a3f7a 50%, #1e4d8f 100%)" }}>

      {/* Background decoration */}
      <div className="fixed top-[-120px] right-[-120px] w-[350px] h-[350px] rounded-full bg-white/[0.03]" />
      <div className="fixed bottom-[-80px] left-[-80px] w-[250px] h-[250px] rounded-full bg-white/[0.02]" />

      <div className="w-full max-w-[420px] animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-block bg-white px-8 py-5 rounded-2xl shadow-2xl">
            <DsiLogo width={220} />
          </div>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl p-8 shadow-2xl">
          <h2 className="text-navy-600 text-xl font-bold mb-1">
            {isAdmin ? "Admin Portal" : "Employee Portal"}
          </h2>
          <p className="text-gray-400 text-sm mb-7">
            Sign in to access your dashboard
          </p>

          {/* Toggle */}
          <div className="flex mb-6 rounded-lg overflow-hidden border-2 border-gray-100">
            {["Employee", "Admin"].map((label, i) => (
              <button
                key={label}
                type="button"
                onClick={() => { setIsAdmin(i === 1); setError(""); }}
                className={`flex-1 py-2.5 text-sm font-semibold transition-all ${
                  (i === 0 ? !isAdmin : isAdmin)
                    ? "bg-navy-600 text-white"
                    : "bg-white text-gray-400"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-4 text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block mb-1.5 text-sm font-semibold text-gray-700">
                {isAdmin ? "Username" : "Employee ID"}
              </label>
              <input
                value={empId}
                onChange={(e) => setEmpId(e.target.value)}
                placeholder={isAdmin ? "admin" : "e.g. DSI001"}
                className="input-field"
                required
              />
            </div>

            <div className="mb-6">
              <label className="block mb-1.5 text-sm font-semibold text-gray-700">
                Password
              </label>
              <input
                type="password"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                placeholder="Enter password"
                className="input-field"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>

        <p className="text-center mt-5 text-xs text-white/40">
          © 2026 Dalal Steel Industries. All rights reserved.
        </p>
      </div>
    </div>
  );
}
