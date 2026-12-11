import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AdminPanel() {
  const { API } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("overview");

  const load = async () => {
    const [s, u] = await Promise.all([API.get("/admin/stats"), API.get("/admin/users")]);
    setStats(s.data.stats); setUsers(u.data.users); setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggleUser = async (id) => {
    await API.patch(`/admin/users/${id}/toggle`); load();
  };

  const deleteUser = async (id, name) => {
    if (window.confirm(`Delete user "${name}" and all their data? This cannot be undone.`)) {
      await API.delete(`/admin/users/${id}`); load();
    }
  };

  if (loading) return <div style={{ display: "flex", justifyContent: "center", paddingTop: 80 }}><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
          <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 800 }}>Admin Panel</h1>
          <span className="badge badge-admin">⚙ Admin</span>
        </div>
        <p style={{ color: "var(--muted)", fontSize: 13 }}>System overview and user management</p>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 14, marginBottom: 24, flexWrap: "wrap" }}>
        {[
          { label: "Total Users", value: stats?.totalUsers, icon: "👥", color: "var(--accent)" },
          { label: "Admins", value: stats?.adminUsers, icon: "⚙", color: "var(--gold)" },
          { label: "Regular Users", value: stats?.userCount, icon: "👤", color: "var(--green)" },
          { label: "Total Transactions", value: stats?.totalTransactions, icon: "💳", color: "var(--blue)" },
        ].map(s => (
          <div key={s.label} className="card" style={{ flex: 1, minWidth: 150 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase" }}>{s.label}</span>
              <span style={{ fontSize: 20 }}>{s.icon}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, fontFamily: "Syne", color: s.color }}>{s.value || 0}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20 }}>
        {["overview","users"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: "9px 18px", borderRadius: 8, border: "none", fontWeight: 600, fontSize: 13,
            background: tab === t ? "var(--accent)" : "var(--card)", color: tab === t ? "#fff" : "var(--muted)", cursor: "pointer"
          }}>{t === "overview" ? "📊 Overview" : "👥 User Management"}</button>
        ))}
      </div>

      {tab === "overview" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 14 }}>Recent Users</h3>
            {(stats?.recentUsers || []).map(u => (
              <div key={u._id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#6c63ff,#00d4aa)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>{u.name[0]}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{u.name}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>{u.email}</div>
                </div>
                <span className={`badge badge-${u.role}`} style={{ marginLeft: "auto" }}>{u.role}</span>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 14 }}>Recent Transactions</h3>
            {(stats?.recentTransactions || []).map(tx => (
              <div key={tx._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{tx.category}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>{tx.user?.name} · {new Date(tx.date).toLocaleDateString()}</div>
                </div>
                <div style={{ fontWeight: 700, color: tx.type === "income" ? "var(--green)" : "var(--red)", fontSize: 13 }}>
                  {tx.type === "income" ? "+" : "-"}{tx.amount}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="card" style={{ padding: 0, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--bg2)", borderBottom: "1px solid var(--border)" }}>
                {["User","Email","Role","Status","Joined","Actions"].map(h => (
                  <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, color: "var(--muted)", fontWeight: 700, textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#6c63ff,#00d4aa)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>{u.name[0]}</div>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "var(--muted)" }}>{u.email}</td>
                  <td style={{ padding: "12px 16px" }}><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: u.isActive ? "var(--green)" : "var(--red)" }}>
                      {u.isActive ? "● Active" : "○ Inactive"}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 12, color: "var(--muted)" }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => toggleUser(u._id)} className="btn btn-ghost" style={{ padding: "5px 10px", fontSize: 11 }}>
                        {u.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button onClick={() => deleteUser(u._id, u.name)} className="btn btn-danger" style={{ padding: "5px 10px", fontSize: 11 }}>Del</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}