import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ADMIN_CODE = "ADMIN2024";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("user");
  const [form, setForm] = useState({ name: "", email: "", password: "", adminCode: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      if (mode === "login") {
        await login(form.email, form.password);
      } else {
        if (!form.name.trim()) throw new Error("Name is required");
        if (form.password.length < 6) throw new Error("Password must be at least 6 characters");
        if (role === "admin" && form.adminCode !== ADMIN_CODE) throw new Error("Invalid admin registration code");
        await register({ ...form, role });
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Something went wrong");
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center",
      position: "relative", overflow: "hidden"
    }}>
      {/* Background orbs */}
      <div style={{ position: "fixed", top: -200, left: -200, width: 600, height: 600, background: "radial-gradient(circle,rgba(108,99,255,0.15),transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: -200, right: -200, width: 600, height: 600, background: "radial-gradient(circle,rgba(0,212,170,0.1),transparent 70%)", borderRadius: "50%", pointerEvents: "none" }} />

      <div style={{ width: "100%", maxWidth: 460, padding: "0 20px", position: "relative", zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 64, height: 64, background: "linear-gradient(135deg,#6c63ff,#00d4aa)", borderRadius: 18, fontSize: 28, marginBottom: 16, boxShadow: "0 0 40px rgba(108,99,255,0.4)" }}>₿</div>
          <h1 style={{ fontFamily: "Syne", fontSize: 32, fontWeight: 800, background: "linear-gradient(90deg,#6c63ff,#00d4aa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: 6 }}>FinanceAI</h1>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>Smart AI-powered personal finance manager</p>
        </div>

        <div className="card" style={{ boxShadow: "0 0 60px rgba(0,0,0,0.5)" }}>
          {/* Mode toggle */}
          <div style={{ display: "flex", background: "var(--bg)", borderRadius: 10, padding: 4, marginBottom: 24 }}>
            {["login","register"].map(m => (
              <button key={m} onClick={() => { setMode(m); setError(""); }} style={{
                flex: 1, padding: "9px", borderRadius: 8, border: "none", fontWeight: 600, fontSize: 14,
                background: mode === m ? "var(--accent)" : "transparent",
                color: mode === m ? "#fff" : "var(--muted)", transition: "all 0.2s"
              }}>{m === "login" ? "Sign In" : "Register"}</button>
            ))}
          </div>

          {/* Role selector (register only) */}
          {mode === "register" && (
            <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
              {["user","admin"].map(r => (
                <button key={r} onClick={() => setRole(r)} style={{
                  flex: 1, padding: "10px", borderRadius: 10, border: `2px solid ${role === r ? (r === "admin" ? "var(--gold)" : "var(--accent)") : "var(--border)"}`,
                  background: role === r ? (r === "admin" ? "rgba(245,166,35,0.1)" : "rgba(108,99,255,0.1)") : "transparent",
                  color: role === r ? (r === "admin" ? "var(--gold)" : "var(--accent)") : "var(--muted)",
                  fontWeight: 600, fontSize: 13, cursor: "pointer", transition: "all 0.2s"
                }}>
                  {r === "admin" ? "⚙ Admin" : "👤 User"}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {mode === "register" && (
              <div>
                <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, marginBottom: 6, display: "block" }}>FULL NAME</label>
                <input className="input" placeholder="John Doe" value={form.name} onChange={e => set("name", e.target.value)} required />
              </div>
            )}
            <div>
              <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, marginBottom: 6, display: "block" }}>EMAIL ADDRESS</label>
              <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => set("email", e.target.value)} required />
            </div>
            <div>
              <label style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, marginBottom: 6, display: "block" }}>PASSWORD</label>
              <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e => set("password", e.target.value)} required />
            </div>
            {mode === "register" && role === "admin" && (
              <div>
                <label style={{ fontSize: 12, color: "var(--gold)", fontWeight: 600, marginBottom: 6, display: "block" }}>ADMIN REGISTRATION CODE</label>
                <input className="input" style={{ borderColor: "rgba(245,166,35,0.4)" }} placeholder="Enter admin code" value={form.adminCode} onChange={e => set("adminCode", e.target.value)} />
                <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>Default code: ADMIN2024 (change in .env)</div>
              </div>
            )}

            {error && (
              <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 10, padding: "10px 14px", color: "#ef4444", fontSize: 13 }}>
                ⚠ {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: "100%", justifyContent: "center", padding: "13px", fontSize: 15, marginTop: 4 }}>
              {loading ? "Please wait..." : mode === "login" ? "Sign In →" : "Create Account →"}
            </button>
          </form>
        </div>

        <p style={{ textAlign: "center", marginTop: 16, color: "var(--muted)", fontSize: 13 }}>
          {mode === "login" ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }} style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", fontWeight: 600 }}>
            {mode === "login" ? "Register here" : "Sign in"}
          </button>
        </p>
      </div>
    </div>
  );
}