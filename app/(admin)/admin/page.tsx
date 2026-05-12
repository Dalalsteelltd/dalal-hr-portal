"use client";

import { useState, useEffect } from "react";
import type { Worker, SalaryRecord, Complaint } from "@/types";

function fmt(n: number) {
  return "₦" + n.toLocaleString();
}

export default function AdminOverview() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    fetch("/api/workers").then((r) => r.json()).then((d) => d.success && setWorkers(d.data || []));
    fetch("/api/salary").then((r) => r.json()).then((d) => d.success && setSalaries(d.data || []));
    fetch("/api/complaints").then((r) => r.json()).then((d) => d.success && setComplaints(d.data || []));
  }, []);

  const totalPayroll = salaries.reduce((s, r) => s + r.total_salary, 0);
  const pendingComplaints = complaints.filter((c) => c.status === "Pending").length;
  const inReview = complaints.filter((c) => c.status === "In Review").length;
  const resolved = complaints.filter((c) => c.status === "Resolved").length;

  // Department breakdown
  const deptMap: Record<string, number> = {};
  workers.forEach((w) => { deptMap[w.department] = (deptMap[w.department] || 0) + 1; });
  const departments = Object.entries(deptMap).sort((a, b) => b[1] - a[1]);
  const maxDept = Math.max(...departments.map(([, v]) => v), 1);

  return (
    <div>
      <h2 className="text-xl font-bold text-navy-600 mb-6">Admin Overview</h2>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {[
          { label: "Total employees", value: workers.length, icon: "👥", color: "#0D2D5E" },
          { label: "Total payroll", value: fmt(totalPayroll), icon: "💰", color: "#2E7D32" },
          { label: "Pending complaints", value: pendingComplaints, icon: "⏳", color: "#E65100" },
          { label: "Resolved complaints", value: resolved, icon: "✅", color: "#2E7D32" },
        ].map((c) => (
          <div key={c.label} className="card p-5" style={{ borderTop: `3px solid ${c.color}` }}>
            <div className="text-2xl mb-2">{c.icon}</div>
            <div className="text-xs text-gray-400 font-semibold uppercase mb-1">{c.label}</div>
            <div className="text-xl font-bold" style={{ color: c.color }}>{c.value}</div>
          </div>
        ))}
      </div>

      {/* Department breakdown + Complaints overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-7">
        {/* Departments */}
        <div className="card p-6">
          <h3 className="text-base font-semibold text-navy-600 mb-5">Department distribution</h3>
          <div className="space-y-3">
            {departments.map(([dept, count]) => (
              <div key={dept}>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-600">{dept}</span>
                  <span className="text-sm font-semibold text-navy-600">{count}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${(count / maxDept) * 100}%`,
                      background: "linear-gradient(90deg, #0D2D5E 0%, #1a3f7a 100%)",
                    }}
                  />
                </div>
              </div>
            ))}
            {departments.length === 0 && (
              <p className="text-gray-400 text-sm text-center py-4">No data</p>
            )}
          </div>
        </div>

        {/* Complaint status */}
        <div className="card p-6">
          <h3 className="text-base font-semibold text-navy-600 mb-5">Complaint status overview</h3>
          <div className="space-y-4">
            {[
              { label: "Pending", val: pendingComplaints, color: "#EAB308" },
              { label: "In Review", val: inReview, color: "#EA580C" },
              { label: "Resolved", val: resolved, color: "#16A34A" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-4">
                <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                <span className="text-sm text-gray-600 flex-1">{item.label}</span>
                <span className="text-lg font-bold" style={{ color: item.color }}>{item.val}</span>
              </div>
            ))}
            <div className="pt-3 border-t border-gray-100 flex items-center gap-4">
              <div className="w-3 h-3 rounded-full bg-navy-600" />
              <span className="text-sm text-gray-600 flex-1 font-semibold">Total</span>
              <span className="text-lg font-bold text-navy-600">{complaints.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent complaints */}
      <div className="card p-6">
        <h3 className="text-base font-semibold text-navy-600 mb-4">Recent complaints</h3>
        {complaints.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">No complaints</p>
        ) : (
          <div className="space-y-3">
            {complaints.slice(0, 5).map((c, i) => (
              <div key={i} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                <div className="w-9 h-9 bg-navy-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {c.full_name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-gray-800">{c.full_name}</div>
                  <div className="text-xs text-gray-400 truncate">{c.complaint}</div>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap ${
                  c.status === "Resolved" ? "bg-green-50 text-green-700"
                  : c.status === "In Review" ? "bg-orange-50 text-orange-700"
                  : "bg-yellow-50 text-yellow-700"
                }`}>{c.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
