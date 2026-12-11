import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const PIE_COLORS = ["#6c63ff","#00d4aa","#f5a623","#ff6b6b","#3b82f6","#10b981","#ec4899","#8b5cf6"];

const StatCard = ({ label, value, sub, color, icon }) => (
  <div className="card" style={{ flex: 1 }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
      <span style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: 1 }}>{label}</span>
      <span style={{ fontSize: 22 }}>{icon}</span>
    </div>
    <div style={{ fontSize: 28, fontWeight: 700, color: color || "var(--text)", fontFamily: "Syne", marginBottom: 4 }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: "var(--muted)" }}>{sub}</div>}
  </div>
);

export default function Dashboard() {
  const { API, user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [trend, setTrend] = useState([]);
  const [recentTx, setRecentTx] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get("/transactions/analytics/summary"),
      API.get("/transactions/analytics/trend"),
      API.get("/transactions?limit=5")
    ]).then(([s, t, tx]) => {
      setSummary(s.data.summary);
      setTrend(t.data.trend);
      setRecentTx(tx.data.transactions);
    }).finally(() => setLoading(false));
  }, []);

  const fmt = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: user?.currency || "USD", notation: "compact" }).format(n || 0);

  if (loading) return <div style={{ display: "flex", justifyContent: "center", paddingTop: 80 }}><div className="spinner" /></div>;

  const pieData = (summary?.byCategory || []).slice(0, 6).map(c => ({ name: c._id, value: c.total }));

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "Syne", fontSize: 28, fontWeight: 800 }}>Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
        <p style={{ color: "var(--muted)", marginTop: 4 }}>Here's your financial overview for this month</p>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
        <StatCard label="Total Income" value={fmt(summary?.totalIncome)} icon="💰" color="var(--green)" sub="This month" />
        <StatCard label="Total Expenses" value={fmt(summary?.totalExpenses)} icon="💸" color="var(--red)" sub="This month" />
        <StatCard label="Net Balance" value={fmt(summary?.balance)} icon="⚖" color={summary?.balance >= 0 ? "var(--green)" : "var(--red)"} sub={summary?.balance >= 0 ? "You're in the green!" : "Overspending alert"} />
        <StatCard label="Savings Rate" value={summary?.totalIncome > 0 ? `${((summary.balance / summary.totalIncome) * 100).toFixed(0)}%` : "—"} icon="📈" color="var(--accent)" sub="Of income saved" />
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 20, marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>6-Month Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" stroke="var(--muted)" fontSize={12} />
              <YAxis stroke="var(--muted)" fontSize={12} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 10 }} />
              <Line type="monotone" dataKey="income" stroke="#00d4aa" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="expenses" stroke="#ff6b6b" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 20, marginTop: 12, justifyContent: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--muted)" }}><div style={{ width: 12, height: 2, background: "#00d4aa" }} />Income</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--muted)" }}><div style={{ width: 12, height: 2, background: "#ff6b6b" }} />Expenses</div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Spending by Category</h3>
          {pieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" stroke="none">
                    {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 10 }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                {pieData.map((d, i) => (
                  <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "var(--muted)" }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i % PIE_COLORS.length] }} />{d.name}
                  </div>
                ))}
              </div>
            </>
          ) : <div style={{ color: "var(--muted)", textAlign: "center", paddingTop: 60 }}>No expense data yet</div>}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Recent Transactions</h3>
        {recentTx.length === 0 ? (
          <div style={{ color: "var(--muted)", textAlign: "center", padding: "40px 0" }}>No transactions yet. Add your first one!</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {recentTx.map(tx => (
              <div key={tx._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", background: "var(--bg2)", borderRadius: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: tx.type === "income" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
                    {tx.type === "income" ? "⬆" : "⬇"}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{tx.description || tx.category}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>{tx.category} · {new Date(tx.date).toLocaleDateString()}</div>
                  </div>
                </div>
                <div style={{ fontWeight: 700, color: tx.type === "income" ? "var(--green)" : "var(--red)" }}>
                  {tx.type === "income" ? "+" : "-"}{tx.currency} {tx.amount.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}