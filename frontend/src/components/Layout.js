import React, { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV = [
  { path: "/dashboard", icon: "◈", label: "Dashboard" },
  { path: "/transactions", icon: "⇄", label: "Transactions" },
  { path: "/budget", icon: "◎", label: "Budget" },
  { path: "/currency", icon: "⟳", label: "Currency" },
  { path: "/insights", icon: "✦", label: "AI Insights" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate("/auth"); };

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      {/* Sidebar */}
      <aside style={{
        width: collapsed ? 68 : 240, minHeight: "100vh", background: "var(--card)",
        borderRight: "1px solid var(--border)", display: "flex", flexDirection: "column",
        transition: "width 0.3s", position: "fixed", zIndex: 100, top: 0, left: 0, bottom: 0,
        overflow: "hidden"
      }}>
        {/* Logo */}
        <div style={{ padding: "20px 16px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#6c63ff,#00d4aa)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>₿</div>
          {!collapsed && <span style={{ fontFamily: "Syne", fontWeight: 800, fontSize: 18, background: "linear-gradient(90deg,#6c63ff,#00d4aa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>FinanceAI</span>}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "16px 8px" }}>
          {NAV.map(({ path, icon, label }) => (
            <NavLink key={path} to={path} style={({ isActive }) => ({
              display: "flex", alignItems: "center", gap: 12, padding: "11px 12px", borderRadius: 10,
              marginBottom: 4, textDecoration: "none", transition: "all 0.2s", fontWeight: 500, fontSize: 14,
              background: isActive ? "linear-gradient(90deg,rgba(108,99,255,0.2),transparent)" : "transparent",
              color: isActive ? "#6c63ff" : "var(--muted)", borderLeft: isActive ? "3px solid #6c63ff" : "3px solid transparent"
            })}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>{icon}</span>
              {!collapsed && label}
            </NavLink>
          ))}
          {user?.role === "admin" && (
            <NavLink to="/admin" style={({ isActive }) => ({
              display: "flex", alignItems: "center", gap: 12, padding: "11px 12px", borderRadius: 10,
              marginBottom: 4, textDecoration: "none", fontWeight: 500, fontSize: 14, transition: "all 0.2s",
              background: isActive ? "rgba(245,166,35,0.1)" : "transparent",
              color: isActive ? "var(--gold)" : "var(--muted)", borderLeft: isActive ? "3px solid var(--gold)" : "3px solid transparent"
            })}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>⚙</span>
              {!collapsed && "Admin Panel"}
            </NavLink>
          )}
        </nav>

        {/* User */}
        <div style={{ padding: "16px", borderTop: "1px solid var(--border)" }}>
          {!collapsed && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{user?.name}</div>
              <span className={`badge badge-${user?.role}`}>{user?.role}</span>
            </div>
          )}
          <button onClick={handleLogout} className="btn btn-ghost" style={{ width: "100%", justifyContent: "center", fontSize: 12, padding: "8px" }}>
            {collapsed ? "⏏" : "⏏ Logout"}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, marginLeft: collapsed ? 68 : 240, transition: "margin 0.3s", minHeight: "100vh", background: "var(--bg)" }}>
        {/* Topbar */}
        <header style={{ background: "var(--card)", borderBottom: "1px solid var(--border)", padding: "12px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
          <button onClick={() => setCollapsed(!collapsed)} style={{ background: "none", border: "none", color: "var(--muted)", fontSize: 20, cursor: "pointer" }}>
            {collapsed ? "▶" : "◀"}
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>{new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>
            <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#6c63ff,#00d4aa)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </header>
        <div style={{ padding: "28px" }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}