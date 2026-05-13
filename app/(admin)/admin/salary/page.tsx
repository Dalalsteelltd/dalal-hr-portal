"use client";

import { useState, useEffect } from "react";
import type { SalaryRecord } from "@/types";

function fmt(n: number) {
  return "₦" + n.toLocaleString();
}

export default function AdminSalaryPage() {
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/salary")
      .then((r) => r.json())
      .then((d) => d.success && Array.isArray(d.data) && setSalaries(d.data));
  }, []);

  const filtered = search
    ? salaries.filter(
        (s) =>
          s.full_name.toLowerCase().includes(search.toLowerCase()) ||
          s.employee_id.toLowerCase().includes(search.toLowerCase()) ||
          s.month.toLowerCase().includes(search.toLowerCase())
      )
    : salaries;

  const totalPayroll = filtered.reduce((s, r) => s + r.netpay, 0);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-bold text-navy-600">All Salary Records</h2>
        <span className="text-sm text-gray-400">
          {salaries.length} records · Total payroll: {fmt(totalPayroll)}
        </span>
      </div>

      <input
        placeholder="Search by name, ID, or month..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="input-field max-w-md mb-5"
      />

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-navy-600 text-white">
                {["ID", "Name", "Month", "Basic", "Allowances", "Overtime", "Bonus", "Gross", "Deductions", "Net Pay"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={10} className="px-4 py-10 text-center text-gray-400">No records found</td></tr>
              ) : filtered.map((r, i) => (
                <tr key={i} className={`border-b border-gray-100 hover:bg-gray-50 ${i % 2 ? "bg-gray-50/50" : ""}`}>
                  <td className="px-4 py-3 font-semibold text-navy-600">{r.employee_id}</td>
                  <td className="px-4 py-3">{r.full_name}</td>
                  <td className="px-4 py-3">{r.month}</td>
                  <td className="px-4 py-3">{fmt(r.basic)}</td>
                  <td className="px-4 py-3">{fmt(r.total_allowances)}</td>
                  <td className="px-4 py-3">{fmt(r.overtime)}</td>
                  <td className="px-4 py-3 text-green-700">{fmt(r.bonus)}</td>
                  <td className="px-4 py-3">{fmt(r.gross)}</td>
                  <td className="px-4 py-3 text-red-600">{fmt(r.total_deductions)}</td>
                  <td className="px-4 py-3 font-bold text-navy-600">{fmt(r.netpay)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
