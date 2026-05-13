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
    <div className="min-h-screen flex flex-col lg:flex-row bg-gray-50">
      {/* ─── Left: branding panel ─── */}
      <div
        className="lg:w-[55%] relative flex flex-col justify-between p-8 lg:p-14 text-white overflow-hidden"
        style={{
          background:
            "linear-gradient(135deg, #061a3f 0%, #0D2D5E 45%, #1a3f7a 100%)",
        }}
      >
        {/* decorative shapes */}
        <div className="absolute top-[-160px] right-[-100px] w-[420px] h-[420px] rounded-full bg-white/[0.04]" />
        <div className="absolute bottom-[-100px] left-[-80px] w-[260px] h-[260px] rounded-full bg-white/[0.05]" />
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />

        {/* top: logo */}
        <div className="relative z-10 flex items-center gap-3">
          <DsiLogo width={170} />
        </div>

        {/* middle: hero copy */}
        <div className="relative z-10 max-w-xl py-12 lg:py-0">
          <div className="inline-block text-[11px] tracking-[0.25em] font-semibold text-amber-300/90 border border-amber-300/30 px-3 py-1 rounded-full mb-6">
            HUMAN RESOURCES PORTAL
          </div>
          <h1 className="text-3xl lg:text-5xl font-bold leading-tight mb-4">
            Welcome back to <span className="text-amber-300">Dalal Steel</span>
          </h1>
          <p className="text-white/70 text-base lg:text-lg leading-relaxed mb-8 max-w-md">
            Manage your payroll, lodge complaints, and stay connected with HR — all in one secure place.
          </p>

          <div className="grid grid-cols-2 gap-4 max-w-md">
            <Feature title="Payslips" desc="Access monthly records & history" />
            <Feature title="Complaints" desc="Submit & track in real time" />
            <Feature title="Profile" desc="View your employment details" />
            <Feature title="Secure" desc="Encrypted sessions, role-based" />
          </div>
        </div>

        {/* bottom: copyright */}
        <div className="relative z-10 text-xs text-white/40 flex flex-wrap gap-x-4">
          <span>© 2026 Dalal Steel Industries Ltd.</span>
          <span>All rights reserved.</span>
        </div>
      </div>

      {/* ─── Right: form panel ─── */}
      <div className="lg:w-[45%] flex items-center justify-center p-6 sm:p-10 lg:p-14 bg-gray-50">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sm:p-10">
            <div className="mb-7">
              <h2 className="text-2xl font-bold text-navy-600 mb-1">
                Sign in to your account
              </h2>
              <p className="text-sm text-gray-500">
                {isAdmin
                  ? "Administrator access — full HR controls"
                  : "Use your Employee ID and password"}
              </p>
            </div>

            {/* Role toggle */}
            <div className="grid grid-cols-2 gap-0 mb-6 rounded-xl overflow-hidden border border-gray-200 bg-gray-50 p-1">
              {[
                { label: "Employee", icon: "👤" },
                { label: "Admin", icon: "🛡" },
              ].map((opt, i) => {
                const active = i === 1 ? isAdmin : !isAdmin;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      setIsAdmin(i === 1);
                      setError("");
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                      active
                        ? "bg-navy-600 text-white shadow-sm"
                        : "text-gray-500 hover:text-navy-600"
                    }`}
                  >
                    <span aria-hidden>{opt.icon}</span>
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 mb-4 text-red-600 text-sm flex items-start gap-2">
                <span aria-hidden className="mt-[1px]">⚠</span>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block mb-1.5 text-xs font-semibold tracking-wide text-gray-600 uppercase">
                  {isAdmin ? "Username" : "Employee ID"}
                </label>
                <input
                  value={empId}
                  onChange={(e) => setEmpId(e.target.value)}
                  placeholder={isAdmin ? "admin" : "e.g. DSI001"}
                  className="input-field"
                  autoComplete="username"
                  required
                />
              </div>

              <div>
                <label className="block mb-1.5 text-xs font-semibold tracking-wide text-gray-600 uppercase">
                  Password
                </label>
                <input
                  type="password"
                  value={pwd}
                  onChange={(e) => setPwd(e.target.value)}
                  placeholder="Enter your password"
                  className="input-field"
                  autoComplete="current-password"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full !py-3 text-sm tracking-wide"
              >
                {loading ? "Signing in…" : isAdmin ? "Enter Admin Portal" : "Sign In"}
              </button>
            </form>

            <p className="text-center text-xs text-gray-400 mt-6">
              Trouble signing in? Contact HR at{" "}
              <span className="font-semibold text-navy-600">hr@dalalsteel.com</span>
            </p>
          </div>

          <p className="text-center mt-6 text-[11px] text-gray-400">
            Powered by Dalal Steel Industries · Secure HR System
          </p>
        </div>
      </div>
    </div>
  );
}

function Feature({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="bg-white/[0.06] border border-white/10 backdrop-blur-sm rounded-lg p-3">
      <div className="text-sm font-semibold text-white mb-0.5">{title}</div>
      <div className="text-[11px] text-white/55 leading-snug">{desc}</div>
    </div>
  );
}
