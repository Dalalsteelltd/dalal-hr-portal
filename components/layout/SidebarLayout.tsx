"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import DsiLogo from "@/components/ui/DsiLogo";
import type { AuthUser } from "@/types";

interface SidebarLayoutProps {
  user: AuthUser;
  onLogout: () => void;
  children: React.ReactNode;
}

function getInitials(name: string) {
  return name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}

export default function SidebarLayout({ user, onLogout, children }: SidebarLayoutProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = user.role === "admin";

  const navItems = isAdmin
    ? [
        { href: "/admin", label: "Overview", icon: "⊞" },
        { href: "/admin/workers", label: "Workers", icon: "👥" },
        { href: "/admin/salary", label: "Salaries", icon: "💰" },
        { href: "/admin/complaints", label: "Complaints", icon: "📋" },
      ]
    : [
        { href: "/dashboard", label: "Dashboard", icon: "⊞" },
        { href: "/dashboard/profile", label: "Profile", icon: "👤" },
        { href: "/dashboard/salary", label: "Salary", icon: "💰" },
        { href: "/dashboard/complaints", label: "Complaints", icon: "📋" },
      ];

  const sidebarContent = (
    <div
      className="h-screen flex flex-col transition-all duration-300"
      style={{
        width: collapsed ? 72 : 260,
        background: "#0D2D5E",
        color: "white",
      }}
    >
      {/* Logo */}
      <div className="border-b border-white/10" style={{ padding: collapsed ? "16px 8px" : "20px 16px" }}>
        {collapsed ? (
          <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-lg font-black mx-auto">
            D
          </div>
        ) : (
          <div className="bg-white/95 rounded-lg p-3 inline-block">
            <DsiLogo width={160} />
          </div>
        )}
      </div>

      {/* User info */}
      {!collapsed && (
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#CC0000] flex items-center justify-center text-sm font-bold">
              {getInitials(user.full_name)}
            </div>
            <div>
              <div className="text-sm font-semibold">{user.full_name}</div>
              <div className="text-xs text-white/50">
                {isAdmin ? "System Admin" : user.department}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <div className="flex-1 p-2.5 space-y-1">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`sidebar-item ${active ? "sidebar-item-active" : "sidebar-item-inactive"}`}
              style={{ justifyContent: collapsed ? "center" : "flex-start" }}
            >
              <span className="text-lg w-6 text-center">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </div>

      {/* Bottom actions */}
      <div className="p-2.5 border-t border-white/10 space-y-1">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="sidebar-item sidebar-item-inactive w-full"
          style={{ justifyContent: collapsed ? "center" : "flex-start" }}
        >
          <span className="text-base">{collapsed ? "→" : "←"}</span>
          {!collapsed && <span>Collapse</span>}
        </button>
        <button
          onClick={onLogout}
          className="sidebar-item w-full bg-red-500/10 text-red-300 hover:bg-red-500/20"
          style={{ justifyContent: collapsed ? "center" : "flex-start" }}
        >
          <span className="text-base">⏻</span>
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile menu button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 bg-navy-600 text-white p-2 rounded-lg"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        ☰
      </button>

      {/* Sidebar - desktop */}
      <div className="hidden lg:block flex-shrink-0">{sidebarContent}</div>

      {/* Sidebar - mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-50">{sidebarContent}</div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="bg-white px-8 py-4 border-b border-gray-200 flex justify-between items-center sticky top-0 z-30">
          <div className="lg:ml-0 ml-10">
            <h1 className="text-lg font-bold text-navy-600">
              {isAdmin ? "Admin Dashboard" : "Employee Dashboard"}
            </h1>
            <p className="text-xs text-gray-400">
              {new Date().toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
          <div className="w-9 h-9 rounded-full bg-navy-600 text-white flex items-center justify-center text-xs font-bold">
            {getInitials(user.full_name)}
          </div>
        </div>

        {/* Page content */}
        <div className="flex-1 overflow-auto p-6 lg:p-8 max-w-6xl animate-fade-in">
          {children}
        </div>

        {/* Footer */}
        <div className="px-8 py-4 border-t border-gray-200 text-center text-xs text-gray-400">
          © 2026 Dalal Steel Industries. All rights reserved. | HR Management Portal v1.0
        </div>
      </div>
    </div>
  );
}
