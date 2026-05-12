"use client";

import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import type { Worker } from "@/types";

function getInitials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Worker | null>(null);

  useEffect(() => {
    fetch("/api/workers")
      .then((r) => r.json())
      .then((d) => d.success && setProfile(d.data));
  }, []);

  if (!user || !profile) {
    return <div className="card p-12 text-center text-gray-400">Loading profile...</div>;
  }

  const fields = [
    { label: "Employee ID", value: profile.employee_id, icon: "🆔" },
    { label: "Full Name", value: profile.full_name, icon: "👤" },
    { label: "Telephone", value: profile.telephone, icon: "📞" },
    {
      label: "Date of Birth",
      value: new Date(profile.dob).toLocaleDateString("en-GB", {
        day: "numeric", month: "long", year: "numeric",
      }),
      icon: "📅",
    },
    { label: "Gender", value: profile.gender, icon: "⚧" },
    { label: "Department", value: profile.department, icon: "🏢" },
  ];

  return (
    <div>
      <h2 className="text-xl font-bold text-navy-600 mb-6">My Profile</h2>

      {/* Header card */}
      <div
        className="rounded-2xl p-8 text-white mb-7 shadow-lg"
        style={{ background: "linear-gradient(135deg, #0D2D5E 0%, #1a3f7a 100%)" }}
      >
        <div className="flex items-center gap-5 flex-wrap">
          <div className="w-20 h-20 rounded-full bg-white/15 border-[3px] border-white/30 flex items-center justify-center text-3xl font-bold">
            {getInitials(profile.full_name)}
          </div>
          <div>
            <h3 className="text-2xl font-bold">{profile.full_name}</h3>
            <p className="text-sm text-white/60">{profile.department} Department</p>
            <span className="inline-block mt-2 bg-white/15 rounded-full px-4 py-1 text-xs font-semibold">
              {profile.employee_id}
            </span>
          </div>
        </div>
      </div>

      {/* Detail cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {fields.map((f) => (
          <div key={f.label} className="card p-5">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="text-xl">{f.icon}</span>
              <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">{f.label}</span>
            </div>
            <div className="text-base font-semibold text-gray-800">{f.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
