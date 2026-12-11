import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["Food & Dining","Shopping","Transportation","Housing","Healthcare","Entertainment","Education","Travel","Utilities","Investment","Salary","Freelance","Business","Gift","Other"];

const INITIAL = { type: "expense", amount: "", currency: "USD", category: "", description: "", date: new Date().toISOString().split("T")[0] };

export default function Transactions() {
  const { API } = useAuth();
  const [txs, setTxs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL);
  const [filter, setFilter] = useState({ type: "", category: "" });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const load = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filter.type) params.append("type", filter.type);
    if (filter.category) params.append("category", filter.category);
    const res = await API.get(`/transactions?${params}&limit=100`);
    setTxs(res.data.transactions);
    setLoading(false);
  };

  useEffect(() => { load(); }, [filter]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.post("/transactions", { ...form, amount: parseFloat(form.amount) });
      setShowForm(false); setForm(INITIAL); load();
    } catch (err) { alert(err.response?.data?.message || "Error saving"); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this transaction?")) return;
    await API.delete(`/transactions/${id}`);
    load();
  };

  const totalIncome = txs.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = txs.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 800 }}>Transactions</h1>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 2 }}>{txs.length} records found</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Add Transaction</button>
      </div>

      {/* Summary pills */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
        <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", borderRadius: 12, padding: "10px 18px" }}>
          <div style={{ fontSize: 11, color: "var(--green)", fontWeight: 600, marginBottom: 2 }}>TOTAL INCOME</div>
          <div style={{ fontWeight: 700, color: "var(--green)" }}>${totalIncome.toLocaleString()}</div>
        </div>
        <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 12, padding: "10px 18px" }}>
          <div style={{ fontSize: 11, color: "var(--red)", fontWeight: 600, marginBottom: 2 }}>TOTAL EXPENSES</div>
          <div style={{ fontWeight: 700, color: "var(--red)" }}>${totalExpense.toLocaleString()}</div>
        </div>
        <div style={{ background: "rgba(108,99,255,0.1)", border: "1px solid rgba(108,99,255,0.2)", borderRadius: 12, padding: "10px 18px" }}>
          <div style={{ fontSize: 11, color: "var(--accent)", fontWeight: 600, marginBottom: 2 }}>NET BALANCE</div>
          <div style={{ fontWeight: 700, color: (totalIncome - totalExpense) >= 0 ? "var(--green)" : "var(--red)" }}>${(totalIncome - totalExpense).toLocaleString()}</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <select className="input" style={{ maxWidth: 160 }} value={filter.type} onChange={e => setFilter(f => ({ ...f, type: e.target.value }))}>
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <select className="input" style={{ maxWidth: 200 }} value={filter.category} onChange={e => setFilter(f => ({ ...f, category: e.target.value }))}>
          <option value="">All Categories</option>
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "var(--bg2)", borderBottom: "1px solid var(--border)" }}>
              {["Type","Category","Description","Amount","Date",""].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, color: "var(--muted)", fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding: 40, textAlign: "center" }}><div className="spinner" style={{ margin: "0 auto" }} /></td></tr>
            ) : txs.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: 40, textAlign: "center", color: "var(--muted)" }}>No transactions found. Add your first one!</td></tr>
            ) : txs.map(tx => (
              <tr key={tx._id} style={{ borderBottom: "1px solid var(--border)", transition: "background 0.2s" }} onMouseEnter={e => e.currentTarget.style.background = "var(--bg3)"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                <td style={{ padding: "12px 16px" }}><span className={`tag-${tx.type}`}>{tx.type}</span></td>
                <td style={{ padding: "12px 16px", fontSize: 13 }}>{tx.category}</td>
                <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--muted)" }}>{tx.description || "—"}</td>
                <td style={{ padding: "12px 16px", fontWeight: 700, color: tx.type === "income" ? "var(--green)" : "var(--red)" }}>
                  {tx.type === "income" ? "+" : "-"}{tx.currency} {tx.amount.toLocaleString()}
                </td>
                <td style={{ padding: "12px 16px", fontSize: 12, color: "var(--muted)" }}>{new Date(tx.date).toLocaleDateString()}</td>
                <td style={{ padding: "12px 16px" }}>
                  <button onClick={() => handleDelete(tx._id)} style={{ background: "none", border: "none", color: "var(--red)", cursor: "pointer", fontSize: 16, opacity: 0.6 }} title="Delete">🗑</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }} onClick={e => e.target === e.currentTarget && setShowForm(false)}>
          <div className="card" style={{ width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <h2 style={{ fontFamily: "Syne", fontWeight: 700 }}>Add Transaction</h2>
              <button onClick={() => setShowForm(false)} style={{ background: "none", border: "none", color: "var(--muted)", fontSize: 20, cursor: "pointer" }}>✕</button>
            </div>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", gap: 8 }}>
                {["income","expense"].map(t => (
                  <button key={t} type="button" onClick={() => set("type", t)} style={{
                    flex: 1, padding: "10px", borderRadius: 10, border: `2px solid ${form.type === t ? (t === "income" ? "var(--green)" : "var(--red)") : "var(--border)"}`,
                    background: form.type === t ? (t === "income" ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)") : "transparent",
                    color: form.type === t ? (t === "income" ? "var(--green)" : "var(--red)") : "var(--muted)",
                    fontWeight: 600, cursor: "pointer"
                  }}>{t === "income" ? "⬆ Income" : "⬇ Expense"}</button>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, display: "block", marginBottom: 6 }}>AMOUNT</label>
                  <input className="input" type="number" step="0.01" placeholder="0.00" value={form.amount} onChange={e => set("amount", e.target.value)} required />
                </div>
                <div>
                  <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, display: "block", marginBottom: 6 }}>CURRENCY</label>
                  <select className="input" value={form.currency} onChange={e => set("currency", e.target.value)}>
                    {["USD","EUR","GBP","INR","JPY","AUD","CAD","CHF","CNY","AED","SAR"].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, display: "block", marginBottom: 6 }}>CATEGORY</label>
                <select className="input" value={form.category} onChange={e => set("category", e.target.value)} required>
                  <option value="">Select category...</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, display: "block", marginBottom: 6 }}>DESCRIPTION</label>
                <input className="input" placeholder="Add a note..." value={form.description} onChange={e => set("description", e.target.value)} />
              </div>
              <div>
                <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, display: "block", marginBottom: 6 }}>DATE</label>
                <input className="input" type="date" value={form.date} onChange={e => set("date", e.target.value)} required />
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                <button type="button" className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: "center" }} disabled={saving}>{saving ? "Saving..." : "Add Transaction"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}