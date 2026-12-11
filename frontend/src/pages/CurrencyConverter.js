import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

const POPULAR = ["USD","EUR","GBP","JPY","INR","AUD","CAD","CHF","CNY","AED","SAR","SGD","HKD","KRW","BRL","MXN","ZAR","NOK","SEK","NZD"];

export default function CurrencyConverter() {
  const { API } = useAuth();
  const [currencies, setCurrencies] = useState({});
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [amount, setAmount] = useState("1");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [rates, setRates] = useState(null);
  const [ratesLoading, setRatesLoading] = useState(false);

  useEffect(() => {
    API.get("/currency/list").then(res => setCurrencies(res.data.currencies)).catch(() => {});
  }, []);

  const convert = async () => {
    if (!amount || isNaN(amount)) return;
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await API.post("/currency/convert", { from, to, amount: parseFloat(amount) });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Conversion failed. Make sure backend is running.");
    } finally { setLoading(false); }
  };

  const loadRates = async () => {
    setRatesLoading(true);
    try {
      const res = await API.get(`/currency/rates/${from}`);
      setRates(res.data);
    } catch { setRates(null); }
    finally { setRatesLoading(false); }
  };

  const swap = () => { setFrom(to); setTo(from); setResult(null); };

  const allCurrencies = Object.entries(currencies);
  const filtered = search ? allCurrencies.filter(([code, info]) =>
    code.toLowerCase().includes(search.toLowerCase()) || info.name.toLowerCase().includes(search.toLowerCase())
  ) : allCurrencies;

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "Syne", fontSize: 26, fontWeight: 800 }}>Currency Converter</h1>
        <p style={{ color: "var(--muted)", marginTop: 4 }}>Real-time exchange rates · {Object.keys(currencies).length} currencies supported</p>
      </div>

      {/* Main Converter */}
      <div className="card" style={{ maxWidth: 600, marginBottom: 24, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -60, right: -60, width: 200, height: 200, background: "radial-gradient(circle,rgba(108,99,255,0.1),transparent)", borderRadius: "50%", pointerEvents: "none" }} />
        <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: 16 }}>💱 Live Currency Converter</h3>

        <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 20, flexWrap: "wrap" }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600, marginBottom: 6, display: "block" }}>FROM</label>
            <select className="input" value={from} onChange={e => { setFrom(e.target.value); setResult(null); }}>
              {allCurrencies.map(([code, info]) => (
                <option key={code} value={code}>{info.flag} {code} — {info.name}</option>
              ))}
            </select>
          </div>

          <button onClick={swap} style={{ marginTop: 18, background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: 10, width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", fontSize: 18, color: "var(--accent)", flexShrink: 0, transition: "all 0.2s" }} title="Swap currencies">⇄</button>

          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600, marginBottom: 6, display: "block" }}>TO</label>
            <select className="input" value={to} onChange={e => { setTo(e.target.value); setResult(null); }}>
              {allCurrencies.map(([code, info]) => (
                <option key={code} value={code}>{info.flag} {code} — {info.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 11, color: "var(--muted)", fontWeight: 600, marginBottom: 6, display: "block" }}>AMOUNT</label>
          <input className="input" type="number" placeholder="Enter amount..." value={amount} onChange={e => { setAmount(e.target.value); setResult(null); }} style={{ fontSize: 18, padding: "14px" }} />
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary" onClick={convert} disabled={loading} style={{ flex: 1, justifyContent: "center", padding: "13px" }}>
            {loading ? "Converting..." : "⟳ Convert Now"}
          </button>
          <button className="btn btn-ghost" onClick={loadRates} disabled={ratesLoading} style={{ padding: "13px 16px" }} title="View all rates">
            {ratesLoading ? "..." : "📊 Rates"}
          </button>
        </div>

        {error && <div style={{ marginTop: 14, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 10, padding: "12px 16px", color: "var(--red)", fontSize: 13 }}>⚠ {error}</div>}

        {result && (
          <div style={{ marginTop: 20, background: "linear-gradient(135deg,rgba(108,99,255,0.1),rgba(0,212,170,0.05))", border: "1px solid rgba(108,99,255,0.2)", borderRadius: 14, padding: "20px" }}>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>
              {result.fromCurrency?.flag} {result.amount} {result.from} =
            </div>
            <div style={{ fontSize: 36, fontWeight: 800, fontFamily: "Syne", color: "var(--accent)", marginBottom: 8 }}>
              {result.toCurrency?.symbol}{result.result?.toLocaleString(undefined, { maximumFractionDigits: 4 })}
            </div>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>
              {result.toCurrency?.flag} {result.to} — {result.toCurrency?.name}
            </div>
            <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid var(--border)", fontSize: 12, color: "var(--muted)", display: "flex", justifyContent: "space-between" }}>
              <span>1 {result.from} = {result.rate?.toFixed(6)} {result.to}</span>
              <span>{new Date(result.timestamp).toLocaleTimeString()}</span>
            </div>
          </div>
        )}
      </div>

      {/* Live Rates Table */}
      {rates && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Live Rates — Base: {rates.base} · {rates.date}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 10 }}>
            {Object.entries(rates.rates).slice(0, 40).map(([code, rate]) => (
              <div key={code} style={{ background: "var(--bg2)", borderRadius: 10, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{currencies[code]?.flag} {code}</span>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>{currencies[code]?.name}</div>
                </div>
                <span style={{ fontWeight: 700, color: "var(--accent2)", fontSize: 14 }}>{rate.toFixed(4)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Popular Quick Converts */}
      <div className="card" style={{ marginBottom: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 4 }}>Popular Currencies</h3>
        <p style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>Click to set as target</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {POPULAR.map(code => (
            <button key={code} onClick={() => { setTo(code); setResult(null); }} style={{
              background: to === code ? "rgba(108,99,255,0.2)" : "var(--bg2)",
              border: `1px solid ${to === code ? "var(--accent)" : "var(--border)"}`,
              borderRadius: 8, padding: "7px 12px", color: to === code ? "var(--accent)" : "var(--text)",
              fontWeight: 600, fontSize: 13, cursor: "pointer", transition: "all 0.2s"
            }}>
              {currencies[code]?.flag} {code}
            </button>
          ))}
        </div>
      </div>

      {/* All Currencies Browser */}
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
          <div>
            <h3 style={{ fontWeight: 700 }}>All Supported Currencies</h3>
            <p style={{ fontSize: 12, color: "var(--muted)" }}>{Object.keys(currencies).length} currencies worldwide</p>
          </div>
          <input className="input" style={{ maxWidth: 240 }} placeholder="🔍 Search currency..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 8, maxHeight: 480, overflowY: "auto" }}>
          {filtered.map(([code, info]) => (
            <div key={code} onClick={() => setTo(code)} style={{
              background: to === code ? "rgba(108,99,255,0.1)" : "var(--bg2)",
              border: `1px solid ${to === code ? "rgba(108,99,255,0.3)" : "var(--border)"}`,
              borderRadius: 10, padding: "10px 14px", cursor: "pointer", transition: "all 0.2s"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{info.flag} {code}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>{info.name}</div>
                </div>
                <span style={{ fontSize: 16, color: "var(--muted)" }}>{info.symbol}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}