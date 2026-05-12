"use client";

import { useState, useEffect } from "react";
import type { Complaint } from "@/types";

function statusStyle(s: string) {
  if (s === "Resolved") return { bg: "bg-green-50", text: "text-green-700", border: "border-green-700" };
  if (s === "In Review") return { bg: "bg-orange-50", text: "text-orange-700", border: "border-orange-700" };
  return { bg: "bg-yellow-50", text: "text-yellow-700", border: "border-yellow-700" };
}

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const loadComplaints = () => {
    fetch("/api/complaints")
      .then((r) => r.json())
      .then((d) => d.success && setComplaints(d.data));
  };

  useEffect(() => { loadComplaints(); }, []);

  const handleSubmit = async () => {
    if (!text.trim() || text.trim().length < 10) {
      setMessage("Complaint must be at least 10 characters.");
      return;
    }
    setSubmitting(true);
    setMessage("");
    try {
      const res = await fetch("/api/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ complaint: text }),
      });
      const data = await res.json();
      if (data.success) {
        setMessage("Complaint submitted successfully!");
        setText("");
        loadComplaints();
      } else {
        setMessage(data.error || "Failed to submit.");
      }
    } catch {
      setMessage("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold text-navy-600 mb-6">Complaints</h2>

      {/* Submit form */}
      <div className="card p-6 mb-7">
        <h3 className="text-base font-semibold text-navy-600 mb-4">Submit a complaint</h3>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Describe your complaint in detail (minimum 10 characters)..."
          rows={4}
          className="input-field resize-y mb-3"
        />
        {message && (
          <p className={`text-sm mb-3 ${message.includes("success") ? "text-green-600" : "text-red-600"}`}>
            {message}
          </p>
        )}
        <button
          onClick={handleSubmit}
          disabled={submitting || text.trim().length < 10}
          className="btn-primary"
        >
          {submitting ? "Submitting..." : "Submit Complaint"}
        </button>
      </div>

      {/* History */}
      <h3 className="text-base font-semibold text-navy-600 mb-4">Complaint history</h3>
      {complaints.length === 0 ? (
        <div className="card p-10 text-center text-gray-400">No complaints submitted yet</div>
      ) : (
        <div className="space-y-3">
          {complaints.map((c, i) => {
            const st = statusStyle(c.status);
            return (
              <div key={i} className={`card p-5 border-l-4 ${st.border}`}>
                <div className="flex justify-between items-center mb-2.5 flex-wrap gap-2">
                  <span className="text-sm text-gray-400">
                    {new Date(c.date_submitted).toLocaleDateString("en-GB", {
                      day: "numeric", month: "long", year: "numeric",
                    })}
                  </span>
                  <span className={`${st.bg} ${st.text} px-3 py-1 rounded-full text-xs font-semibold`}>
                    {c.status}
                  </span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{c.complaint}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
