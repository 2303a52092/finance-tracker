import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const ICONS = { warning: "⚠️", success: "🎉", info: "📊", danger: "🚨", tip: "💡" };
const COLORS = { warning: "var(--gold)", success: "var(--green)", info: "var(--blue)", danger: "var(--red)", tip: "var(--accent)" };
const BG = { warning: "rgba(245,166,35,0.08)", success: "rgba(16,185,129,0.08)", info: "rgba(59,130,246,0.08)", danger: "rgba(239,68,68,0.08)", tip: "rgba(108,99,255,0.08)" };

export default function AIInsights() {
  const { API } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/ai/insights").then(res => setData(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display: "flex", justifyContent: "center", paddingTop: 80 }}><div className="spinner" /></div>;

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 800 }}>AI Financial Insights</h1>
        <p style={{ color: "var(--muted)", marginTop: 4 }}>Smart analysis of your spending patterns</p>
      </div>

      {data?.summary && (
        <div style={{ display: "flex", gap: 14, marginBottom: 28, flexWrap: "wrap" }}>
          {[
            { label: "Monthly Income", val: `$${data.summary.income?.toLocaleString()}`, color: "var(--green)" },
            { label: "Monthly Expenses", val: `$${data.summary.expenses?.toLocaleString()}`, color: "var(--red)" },
            { label: "Net Balance", val: `$${data.summary.balance?.toLocaleString()}`, color: data.summary.balance >= 0 ? "var(--green)" : "var(--red)" },
            { label: "Savings Rate", val: `${data.summary.savingsRate}%`, color: "var(--accent)" },
          ].map(s => (
            <div key={s.label} className="card" style={{ flex: 1, minWidth: 140 }}>
              <div style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600, marginBottom: 8, textTransform: "uppercase" }}>{s.label}</div>
              <div style={{ fontSize: 24, fontWeight: 800, fontFamily: "Syne", color: s.color }}>{s.val}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {(data?.insights || []).map((insight, i) => (
          <div key={i} style={{ background: BG[insight.type], border: `1px solid ${COLORS[insight.type]}30`, borderRadius: 14, padding: "20px 24px", display: "flex", gap: 16, alignItems: "flex-start" }}>
            <div style={{ fontSize: 28, flexShrink: 0 }}>{insight.icon}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: COLORS[insight.type], marginBottom: 6 }}>{insight.title}</div>
              <div style={{ color: "var(--text)", fontSize: 14, lineHeight: 1.6 }}>{insight.message}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 24, background: "linear-gradient(135deg,rgba(108,99,255,0.1),rgba(0,212,170,0.05))" }}>
        <h3 style={{ fontWeight: 700, marginBottom: 12 }}>💡 50/30/20 Budgeting Rule</h3>
        <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.7 }}>
          Allocate <b style={{ color: "var(--accent)" }}>50%</b> of your after-tax income to <b>needs</b> (housing, food, utilities),
          <b style={{ color: "var(--gold)" }}> 30%</b> to <b>wants</b> (entertainment, dining out, hobbies), and
          <b style={{ color: "var(--green)" }}> 20%</b> to <b>savings & debt repayment</b>.
          This simple framework helps build long-term financial stability.
        </p>
      </div>
    </div>
  );
}