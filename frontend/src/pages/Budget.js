import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["Food & Dining","Shopping","Transportation","Housing","Healthcare","Entertainment","Education","Travel","Utilities","Other"];

export default function Budget() {
  const { API } = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ category: "", limit: "", currency: "USD" });

  const load = async () => {
    const now = new Date();
    const res = await API.get(`/budget?month=${now.getMonth()+1}&year=${now.getFullYear()}`);
    setBudgets(res.data.budgets);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await API.post("/budget", { ...form, limit: parseFloat(form.limit) });
    setShowForm(false); setForm({ category: "", limit: "", currency: "USD" }); load();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete budget?")) { await API.delete(`/budget/${id}`); load(); }
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 800 }}>Budget Manager</h1>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 2 }}>Track spending limits for {new Date().toLocaleString("default",{month:"long",year:"numeric"})}</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Set Budget</button>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", paddingTop: 60 }}><div className="spinner" /></div>
      ) : budgets.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📊</div>
          <h3 style={{ fontFamily: "Syne", fontWeight: 700, marginBottom: 8 }}>No budgets set yet</h3>
          <p style={{ color: "var(--muted)", marginBottom: 20 }}>Set spending limits to track your finances better</p>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>Create Your First Budget</button>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 16 }}>
          {budgets.map(b => {
            const pct = b.limit > 0 ? Math.min((b.spent / b.limit) * 100, 100) : 0;
            const over = b.spent > b.limit;
            const color = over ? "var(--red)" : pct > 80 ? "var(--gold)" : "var(--green)";
            return (
              <div key={b._id} className="card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>{b.category}</div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>{b.currency}</div>
                  </div>
                  <button onClick={() => handleDelete(b._id)} style={{ background: "none", border: "none", color: "var(--red)", cursor: "pointer", opacity: 0.5, fontSize: 16 }}>🗑</button>
                </div>
                <div style={{ marginBottom: 10 }}>
                  <div style={{ height: 6, background: "var(--bg2)", borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 4, transition: "width 0.8s ease" }} />
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                  <span style={{ color: "var(--muted)" }}>Spent: <b style={{ color }}>{b.currency} {b.spent.toLocaleString()}</b></span>
                  <span style={{ color: "var(--muted)" }}>Limit: <b>{b.currency} {b.limit.toLocaleString()}</b></span>
                </div>
                <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color }}>
                  {over ? `⚠ Over budget by ${b.currency} ${(b.spent - b.limit).toLocaleString()}` : `${pct.toFixed(0)}% used · ${b.currency} ${(b.limit - b.spent).toLocaleString()} remaining`}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="card" style={{ width: "100%", maxWidth: 420 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h2 style={{ fontFamily: "Syne", fontWeight: 700 }}>Set Budget</h2>
              <button onClick={() => setShowForm(false)} style={{ background: "none", border: "none", color: "var(--muted)", fontSize: 20, cursor: "pointer" }}>✕</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, display: "block", marginBottom: 6 }}>CATEGORY</label>
                <select className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} required>
                  <option value="">Select category...</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, display: "block", marginBottom: 6 }}>MONTHLY LIMIT</label>
                <input className="input" type="number" step="0.01" placeholder="0.00" value={form.limit} onChange={e => setForm(f => ({ ...f, limit: e.target.value }))} required />
              </div>
              <div>
                <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, display: "block", marginBottom: 6 }}>CURRENCY</label>
                <select className="input" value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}>
                  {["USD","EUR","GBP","INR","JPY","AUD","CAD","SGD","AED"].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                <button type="button" className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: "center" }}>Save Budget</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}