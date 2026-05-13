"use client";

import { useState, useEffect } from "react";
import type { Complaint } from "@/types";

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filter, setFilter] = useState("All");
  const [updating, setUpdating] = useState<string | null>(null);

  const loadComplaints = () => {
    fetch("/api/complaints", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => d.success && setComplaints(d.data || []));
  };

  useEffect(() => { loadComplaints(); }, []);

  const updateStatus = async (c: Complaint, newStatus: string) => {
    const key = c.employee_id + c.date_submitted;
    setUpdating(key);
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_status",
          employee_id: c.employee_id,
          full_name: c.full_name,
          complaint: c.complaint,
          date_submitted: c.date_submitted,
          new_status: newStatus,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        alert("Failed to update status: " + (data.error || res.statusText));
        return;
      }
      loadComplaints();
    } catch (e) {
      alert("Failed to update status: " + (e instanceof Error ? e.message : String(e)));
    } finally {
      setUpdating(null);
    }
  };

  const filtered = filter === "All" ? complaints : complaints.filter((c) => c.status === filter);

  const statusButtons = ["All", "Pending", "In Review", "Resolved"];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-bold text-navy-600">Manage Complaints</h2>
        <span className="text-sm text-gray-400">{complaints.length} total</span>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {statusButtons.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              filter === s
                ? "bg-navy-600 text-white"
                : "bg-white text-gray-500 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {s} ({s === "All" ? complaints.length : complaints.filter((c) => c.status === s).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-gray-400">No complaints found</div>
      ) : (
        <div className="space-y-4">
          {filtered.map((c, i) => {
            const key = c.employee_id + c.date_submitted;
            const isUpdating = updating === key;
            return (
              <div key={i} className="card p-5">
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-navy-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                    {c.full_name.split(" ").map((w) => w[0]).join("").slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-800">{c.full_name}</div>
                    <div className="text-xs text-gray-400">{c.employee_id} · {c.date_submitted}</div>
                  </div>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    c.status === "Resolved" ? "bg-green-50 text-green-700"
                    : c.status === "In Review" ? "bg-orange-50 text-orange-700"
                    : "bg-yellow-50 text-yellow-700"
                  }`}>{c.status}</span>
                </div>

                <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg mb-4">
                  {c.complaint}
                </p>

                <div className="flex gap-2 flex-wrap">
                  {c.status !== "Pending" && (
                    <button
                      onClick={() => updateStatus(c, "Pending")}
                      disabled={isUpdating}
                      className="px-3 py-1.5 text-xs font-semibold border border-yellow-300 text-yellow-700 rounded-md hover:bg-yellow-50 transition-all disabled:opacity-50"
                    >
                      Set Pending
                    </button>
                  )}
                  {c.status !== "In Review" && (
                    <button
                      onClick={() => updateStatus(c, "In Review")}
                      disabled={isUpdating}
                      className="px-3 py-1.5 text-xs font-semibold border border-orange-300 text-orange-700 rounded-md hover:bg-orange-50 transition-all disabled:opacity-50"
                    >
                      Set In Review
                    </button>
                  )}
                  {c.status !== "Resolved" && (
                    <button
                      onClick={() => updateStatus(c, "Resolved")}
                      disabled={isUpdating}
                      className="px-3 py-1.5 text-xs font-semibold border border-green-300 text-green-700 rounded-md hover:bg-green-50 transition-all disabled:opacity-50"
                    >
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
