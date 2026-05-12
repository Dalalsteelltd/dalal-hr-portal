"use client";

import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import type { SalaryRecord } from "@/types";

function fmt(n: number) {
  return "₦" + n.toLocaleString();
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);

  useEffect(() => {
    fetch("/api/salary")
      .then((r) => r.json())
      .then((d) => d.success && setSalaries(d.data));
  }, []);

  if (!user) return null;
  const latest = salaries[salaries.length - 1];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div>
      {/* Welcome banner */}
      <div
        className="rounded-2xl p-8 text-white mb-7 shadow-lg"
        style={{ background: "linear-gradient(135deg, #0D2D5E 0%, #1a3f7a 100%)" }}
      >
        <h2 className="text-2xl font-bold mb-1">
          {greeting}, {user.full_name.split(" ")[0]}!
        </h2>
        <p className="text-sm text-white/60">Welcome to your Dalal Steel employee portal</p>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {[
          { label: "Department", value: user.department, icon: "🏢", color: "#0D2D5E" },
          { label: "Latest salary", value: latest ? fmt(latest.total_salary) : "N/A", icon: "💰", color: "#2E7D32" },
          { label: "Salary records", value: salaries.length, icon: "📊", color: "#E65100" },
          { label: "Employee ID", value: user.employee_id, icon: "🆔", color: "#6A1B9A" },
        ].map((c) => (
          <div key={c.label} className="card p-5" style={{ borderTop: `3px solid ${c.color}` }}>
            <div className="text-2xl mb-2">{c.icon}</div>
            <div className="text-xs text-gray-400 font-semibold uppercase mb-1">{c.label}</div>
            <div className="text-xl font-bold" style={{ color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Salary trend */}
      {salaries.length > 0 && (
        <div className="card p-6">
          <h3 className="text-base font-semibold text-navy-600 mb-5">Salary trend</h3>
          <div className="flex items-end gap-3" style={{ height: 160 }}>
            {salaries.map((s, i) => {
              const max = Math.max(...salaries.map((x) => x.total_salary));
              const h = (s.total_salary / max) * 140;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-navy-600">{fmt(s.total_salary)}</span>
                  <div
                    className="w-full max-w-[50px] rounded-t-md transition-all duration-500"
                    style={{ height: h, background: "linear-gradient(180deg, #0D2D5E 0%, #1a3f7a 100%)" }}
                  />
                  <span className="text-[10px] text-gray-400 whitespace-nowrap">
                    {s.month.split(" ")[0].slice(0, 3)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
