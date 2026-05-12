"use client";

import { useState, useEffect } from "react";
import type { Worker } from "@/types";

export default function AdminWorkersPage() {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/workers")
      .then((r) => r.json())
      .then((d) => d.success && Array.isArray(d.data) && setWorkers(d.data));
  }, []);

  const filtered = search
    ? workers.filter(
        (w) =>
          w.full_name.toLowerCase().includes(search.toLowerCase()) ||
          w.employee_id.toLowerCase().includes(search.toLowerCase()) ||
          w.department.toLowerCase().includes(search.toLowerCase())
      )
    : workers;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-bold text-navy-600">All Workers</h2>
        <span className="text-sm text-gray-400">{workers.length} employees</span>
      </div>

      <input
        placeholder="Search by name, ID, or department..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="input-field max-w-md mb-5"
      />

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-navy-600 text-white">
                {["Employee ID", "Full Name", "Department", "Telephone", "Gender", "DOB"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-400">No workers found</td></tr>
              ) : filtered.map((w, i) => (
                <tr key={w.employee_id} className={`border-b border-gray-100 hover:bg-gray-50 ${i % 2 ? "bg-gray-50/50" : ""}`}>
                  <td className="px-4 py-3 font-semibold text-navy-600">{w.employee_id}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-navy-600 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {w.full_name.split(" ").map((x) => x[0]).join("").slice(0, 2)}
                      </div>
                      {w.full_name}
                    </div>
                  </td>
                  <td className="px-4 py-3">{w.department}</td>
                  <td className="px-4 py-3">{w.telephone}</td>
                  <td className="px-4 py-3">{w.gender}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{w.dob}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
