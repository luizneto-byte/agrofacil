import { useState, useEffect, useCallback } from "react";

const firebaseConfig = {
  apiKey: "AIzaSyAr2ZO54tyD3qz4VmauEv0g13WN_VCWBaM",
  authDomain: "agrofacil-7f96d.firebaseapp.com",
  projectId: "agrofacil-7f96d",
  storageBucket: "agrofacil-7f96d.firebasestorage.app",
  messagingSenderId: "185985324158",
  appId: "1:185985324158:web:ffc569e0c500a97ef1f42f",
  measurementId: "G-BF5W7P74HG",
  databaseURL: "https://agrofacil-7f96d-default-rtdb.firebaseio.com"
};

// ─── Conta ADM ───────────────────────────────────────────────────────────────
const ADMIN_EMAIL = "admin@agrofacil.com.br"; // Troque pelo seu email

// ─── Firebase SDK ─────────────────────────────────────────────────────────────
let db, auth, firebase_auth, firebase_db;
let firebaseReady = false;

const loadFirebase = async () => {
  if (firebaseReady) return;
  const { initializeApp } = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js");
  const authMod = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js");
  const dbMod = await import("https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js");
  firebase_auth = authMod;
  firebase_db = dbMod;
  const app = initializeApp(firebaseConfig);
  auth = authMod.getAuth(app);
  db = dbMod.getDatabase(app);
  firebaseReady = true;
};

// ─── Cores & estilos globais ──────────────────────────────────────────────────
const G = {
  verde: "#1B5E20",
  verdeClaro: "#2E7D32",
  verdeMedio: "#388E3C",
  verdeLight: "#E8F5E9",
  amarelo: "#F9D46E",
  amareloEscuro: "#F9A825",
  branco: "#FFFFFF",
  cinzaClaro: "#F5F5F5",
  cinzaMedio: "#E0E0E0",
  cinza: "#9E9E9E",
  texto: "#1A1A1A",
  textoSecundario: "#555",
  danger: "#C62828",
  dangerLight: "#FFEBEE",
  info: "#0D47A1",
  infoLight: "#E3F2FD",
  warning: "#E65100",
  warningLight: "#FFF3E0",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&family=Roboto+Slab:wght@700&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Nunito', sans-serif; background: #F0F4F0; color: ${G.texto}; }
  :root { --verde: ${G.verde}; --verde-claro: ${G.verdeClaro}; --amarelo: ${G.amarelo}; }
  input, select, textarea { font-family: 'Nunito', sans-serif; }
  button { font-family: 'Nunito', sans-serif; cursor: pointer; }
  .scrollable { overflow-y: auto; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: ${G.cinzaMedio}; border-radius: 2px; }
  .badge-free { background: ${G.verdeLight}; color: ${G.verde}; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 20px; }
  .badge-premium { background: #FFF8E1; color: #E65100; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 20px; }
  .fade-in { animation: fadeIn 0.3s ease; }
  @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
  .spin { animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
`;

// ─── Ícones SVG inline ────────────────────────────────────────────────────────
const Icon = ({ name, size = 20, color = "currentColor", style = {} }) => {
  const icons = {
    home: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    production: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
    plus: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2.5" viewBox="0 0 24 24" style={style}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    payments: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/><path d="M9 12h6M10 9s0-2 2-2 2 2 2 2c0 1.5-2 2-2 3M12 16v.5"/></svg>,
    user: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    chart: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    workers: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    leaf: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>,
    qr: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><rect x="3" y="3" width="6" height="6"/><rect x="15" y="3" width="6" height="6"/><rect x="3" y="15" width="6" height="6"/><rect x="4" y="4" width="4" height="4" fill={color}/><rect x="16" y="4" width="4" height="4" fill={color}/><rect x="4" y="16" width="4" height="4" fill={color}/><path d="M15 15h2v2h-2zM17 17h2v2h-2zM19 15h2v2h-2zM15 19h2v2h-2zM19 19h2v2h-2z"/></svg>,
    star: <svg width={size} height={size} fill={color} stroke={color} strokeWidth="1.5" viewBox="0 0 24 24" style={style}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    trophy: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><polyline points="8 21 12 17 16 21"/><line x1="12" y1="17" x2="12" y2="7"/><path d="M17 4H7v6.5a5 5 0 0 0 10 0V4z"/><path d="M7 8H3v2a4 4 0 0 0 4 4"/><path d="M17 8h4v2a4 4 0 0 1-4 4"/></svg>,
    arrow_left: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2.5" viewBox="0 0 24 24" style={style}><polyline points="15 18 9 12 15 6"/></svg>,
    check: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2.5" viewBox="0 0 24 24" style={style}><polyline points="20 6 9 17 4 12"/></svg>,
    trash: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
    edit: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    download: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
    lock: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
    crown: <svg width={size} height={size} fill={color} stroke={color} strokeWidth="1.5" viewBox="0 0 24 24" style={style}><path d="M2 20h20M4 20L2 8l6 5 4-9 4 9 6-5-2 12z"/></svg>,
    calendar: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    farm: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/><path d="M9 7h6"/></svg>,
    alert: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
    list: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
    offline: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.56 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>,
    wifi: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>,
    search: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
    x: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2.5" viewBox="0 0 24 24" style={style}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    save: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
    pix: <svg width={size} height={size} fill={color} viewBox="0 0 24 24" style={style}><path d="M11.7 2.805a.75.75 0 0 1 .6 0A60.65 60.65 0 0 1 22.83 8.72a.75.75 0 0 1-.231 1.337 49.949 49.949 0 0 0-9.902 3.912l-.003.002-.34.18a.75.75 0 0 1-.707 0A50.009 50.009 0 0 0 7.5 12.174v-.224c0-.131.067-.248.172-.311a54.614 54.614 0 0 1 4.653-2.52.75.75 0 0 0-.65-1.352 56.129 56.129 0 0 0-4.78 2.589 1.858 1.858 0 0 0-.859 1.228 49.803 49.803 0 0 0-4.634-1.527.75.75 0 0 1-.231-1.337A60.653 60.653 0 0 1 11.7 2.805z"/><path d="M13.06 15.473a48.45 48.45 0 0 1 7.666-3.282c.134 1.414.22 2.843.255 4.285a.75.75 0 0 1-.46.71 47.878 47.878 0 0 0-8.105 4.342.75.75 0 0 1-.832 0 47.877 47.877 0 0 0-8.104-4.342.75.75 0 0 1-.461-.71c.035-1.442.121-2.87.255-4.286A48.4 48.4 0 0 1 6 13.18v1.27a1.5 1.5 0 0 0-.14 2.508c-.09.38-.222.753-.397 1.11.452.213.901.434 1.346.661a6.729 6.729 0 0 0 .551-1.608 1.5 1.5 0 0 0 .14-2.67v-.645a48.549 48.549 0 0 1 3.44 1.668 2.25 2.25 0 0 0 2.12 0z"/><path d="M4.462 19.462c.42-.419.753-.89 1-1.394.453.213.902.434 1.347.661a6.743 6.743 0 0 1-1.286 1.794.75.75 0 0 1-1.06-1.06z"/></svg>,
    report: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>,
    shield: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    settings: <svg width={size} height={size} fill="none" stroke={color} strokeWidth="2" viewBox="0 0 24 24" style={style}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  };
  return icons[name] || null;
};

// ─── Componentes UI base ──────────────────────────────────────────────────────
const Btn = ({ children, onClick, variant = "primary", style = {}, disabled = false, size = "md" }) => {
  const base = {
    border: "none", borderRadius: 12, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer",
    display: "flex", alignItems: "center", gap: 6, justifyContent: "center",
    transition: "all 0.15s", fontFamily: "'Nunito', sans-serif",
    padding: size === "sm" ? "8px 14px" : size === "lg" ? "16px 28px" : "12px 20px",
    fontSize: size === "sm" ? 13 : size === "lg" ? 16 : 14,
    opacity: disabled ? 0.6 : 1,
    ...style
  };
  const variants = {
    primary: { background: G.verde, color: "#fff" },
    secondary: { background: G.cinzaClaro, color: G.texto, border: `1px solid ${G.cinzaMedio}` },
    danger: { background: G.danger, color: "#fff" },
    outline: { background: "transparent", color: G.verde, border: `2px solid ${G.verde}` },
    premium: { background: `linear-gradient(135deg, ${G.amareloEscuro}, #FF8F00)`, color: "#fff" },
  };
  return <button style={{ ...base, ...variants[variant] }} onClick={disabled ? null : onClick}>{children}</button>;
};

const Input = ({ label, value, onChange, placeholder, type = "text", style = {} }) => (
  <div style={{ marginBottom: 12 }}>
    {label && <label style={{ fontSize: 13, fontWeight: 600, color: G.textoSecundario, marginBottom: 4, display: "block" }}>{label}</label>}
    <input
      type={type} value={value} onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: "100%", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${G.cinzaMedio}`,
        fontSize: 14, fontFamily: "'Nunito', sans-serif", background: "#fff", color: G.texto,
        outline: "none", transition: "border 0.2s", ...style
      }}
      onFocus={e => e.target.style.borderColor = G.verde}
      onBlur={e => e.target.style.borderColor = G.cinzaMedio}
    />
  </div>
);

const Select = ({ label, value, onChange, options, style = {} }) => (
  <div style={{ marginBottom: 12 }}>
    {label && <label style={{ fontSize: 13, fontWeight: 600, color: G.textoSecundario, marginBottom: 4, display: "block" }}>{label}</label>}
    <select
      value={value} onChange={e => onChange(e.target.value)}
      style={{
        width: "100%", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${G.cinzaMedio}`,
        fontSize: 14, fontFamily: "'Nunito', sans-serif", background: "#fff", color: G.texto,
        outline: "none", appearance: "none", ...style
      }}
    >
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const Card = ({ children, style = {}, onClick }) => (
  <div onClick={onClick} style={{
    background: "#fff", borderRadius: 16, padding: "16px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 12,
    cursor: onClick ? "pointer" : "default",
    transition: "transform 0.15s, box-shadow 0.15s",
    ...style
  }}
    onMouseEnter={e => { if (onClick) { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.1)"; } }}
    onMouseLeave={e => { if (onClick) { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.06)"; } }}
  >
    {children}
  </div>
);

const Avatar = ({ name = "", size = 40, color = G.verde }) => {
  const initials = name.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: color + "22",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.35, fontWeight: 700, color: color, flexShrink: 0
    }}>
      {initials || "?"}
    </div>
  );
};

const Badge = ({ label, type = "success" }) => {
  const colors = {
    success: { bg: G.verdeLight, text: G.verde },
    warning: { bg: G.warningLight, text: G.warning },
    danger: { bg: G.dangerLight, text: G.danger },
    info: { bg: G.infoLight, text: G.info },
    premium: { bg: "#FFF8E1", text: G.amareloEscuro },
  };
  const c = colors[type] || colors.success;
  return <span style={{ background: c.bg, color: c.text, fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>{label}</span>;
};

const Modal = ({ title, onClose, children }) => (
  <div style={{
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000,
    display: "flex", alignItems: "flex-end", justifyContent: "center"
  }} onClick={onClose}>
    <div onClick={e => e.stopPropagation()} className="fade-in" style={{
      background: "#fff", borderRadius: "20px 20px 0 0", padding: 24,
      width: "100%", maxWidth: 600, maxHeight: "90vh", overflowY: "auto"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: G.verde }}>{title}</h2>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}>
          <Icon name="x" size={22} color={G.cinza} />
        </button>
      </div>
      {children}
    </div>
  </div>
);

const Toast = ({ msg, type = "success" }) => {
  const colors = { success: G.verde, error: G.danger, info: G.info };
  return (
    <div style={{
      position: "fixed", top: 80, right: 16, background: colors[type], color: "#fff",
      padding: "10px 18px", borderRadius: 12, fontSize: 14, fontWeight: 600,
      zIndex: 2000, boxShadow: "0 4px 20px rgba(0,0,0,0.2)", maxWidth: 300
    }} className="fade-in">
      {msg}
    </div>
  );
};

const Loader = () => (
  <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
    <div className="spin" style={{
      width: 36, height: 36, borderRadius: "50%",
      border: `3px solid ${G.cinzaMedio}`, borderTopColor: G.verde
    }} />
  </div>
);

const PremiumLock = ({ feature, onUpgrade }) => (
  <div style={{
    background: "linear-gradient(135deg, #FFF8E1, #FFF3E0)", border: `1.5px solid ${G.amareloEscuro}22`,
    borderRadius: 16, padding: 20, textAlign: "center", margin: "12px 0"
  }}>
    <Icon name="crown" size={32} color={G.amareloEscuro} />
    <p style={{ fontWeight: 700, fontSize: 15, margin: "8px 0 4px", color: G.texto }}>{feature}</p>
    <p style={{ fontSize: 13, color: G.textoSecundario, marginBottom: 14 }}>Disponível no plano Premium</p>
    <Btn variant="premium" onClick={onUpgrade} size="sm">
      <Icon name="crown" size={14} color="#fff" /> Fazer upgrade
    </Btn>
  </div>
);

// ─── Logo ─────────────────────────────────────────────────────────────────────
const Logo = ({ size = "md" }) => {
  const s = size === "sm" ? { icon: 28, title: 18, sub: 10 } : { icon: 44, title: 26, sub: 12 };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{
        width: s.icon, height: s.icon, background: G.verde, borderRadius: 10,
        display: "flex", alignItems: "center", justifyContent: "center"
      }}>
        <Icon name="leaf" size={s.icon * 0.55} color={G.amarelo} />
      </div>
      <div>
        <div style={{ fontSize: s.title, fontFamily: "'Roboto Slab', serif", fontWeight: 700, color: G.verde, lineHeight: 1.1 }}>AgroFácil</div>
        {size !== "sm" && <div style={{ fontSize: s.sub, color: G.cinza, fontWeight: 600 }}>O campo mais simples</div>}
      </div>
    </div>
  );
};

// ─── Header ───────────────────────────────────────────────────────────────────
const Header = ({ title, onBack, actions, subtitle, isPremium }) => (
  <div style={{
    background: G.verde, padding: "14px 16px 14px", display: "flex",
    alignItems: "center", gap: 10, position: "sticky", top: 0, zIndex: 100,
    boxShadow: "0 2px 12px rgba(0,0,0,0.15)"
  }}>
    {onBack && (
      <button onClick={onBack} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}>
        <Icon name="arrow_left" size={22} color="#fff" />
      </button>
    )}
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 17, fontWeight: 800, color: "#fff", lineHeight: 1.2 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 12, color: "rgba(255,255,255,0.75)", marginTop: 1 }}>{subtitle}</div>}
    </div>
    {isPremium && <Badge label="Premium" type="premium" />}
    {actions}
  </div>
);

// ─── Bottom Nav ───────────────────────────────────────────────────────────────
const BottomNav = ({ tab, setTab, isPremium }) => {
  const tabs = [
    { id: "home", icon: "home", label: "Início" },
    { id: "production", icon: "production", label: "Produção" },
    { id: "new", icon: "plus", label: "Novo" },
    { id: "payments", icon: "payments", label: "Pagamentos" },
    { id: "profile", icon: "user", label: "Perfil" },
  ];
  return (
    <div style={{
      position: "fixed", bottom: 0, left: 0, right: 0, background: "#fff",
      borderTop: `1px solid ${G.cinzaMedio}`, display: "flex", zIndex: 200,
      maxWidth: 480, margin: "0 auto", boxShadow: "0 -4px 20px rgba(0,0,0,0.08)"
    }}>
      {tabs.map(t => {
        const active = tab === t.id;
        if (t.id === "new") return (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", background: "none", border: "none", padding: "8px 0", cursor: "pointer"
          }}>
            <div style={{
              width: 48, height: 48, background: G.verde, borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              marginTop: -20, boxShadow: "0 4px 16px rgba(27,94,32,0.4)"
            }}>
              <Icon name="plus" size={24} color="#fff" />
            </div>
            <span style={{ fontSize: 10, fontWeight: 700, color: G.verde, marginTop: 2 }}>Novo</span>
          </button>
        );
        return (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", background: "none", border: "none", padding: "10px 0",
            cursor: "pointer", gap: 2
          }}>
            <Icon name={t.icon} size={20} color={active ? G.verde : G.cinza} />
            <span style={{ fontSize: 10, fontWeight: active ? 700 : 500, color: active ? G.verde : G.cinza }}>{t.label}</span>
          </button>
        );
      })}
    </div>
  );
};

// ─── Tela: Login ──────────────────────────────────────────────────────────────
const LoginScreen = ({ onLogin, onRegister }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");

  const handle = async () => {
    setLoading(true); setError("");
    try {
      await loadFirebase();
      if (mode === "login") {
        const cred = await firebase_auth.signInWithEmailAndPassword(auth, email, password);
        const snap = await firebase_db.get(firebase_db.ref(db, `users/${cred.user.uid}`));
        onLogin({ uid: cred.user.uid, email, ...(snap.exists() ? snap.val() : {}) });
      } else {
        const cred = await firebase_auth.createUserWithEmailAndPassword(auth, email, password);
        const userData = { name, email, plan: "free", createdAt: Date.now() };
        await firebase_db.set(firebase_db.ref(db, `users/${cred.user.uid}`), userData);
        onLogin({ uid: cred.user.uid, ...userData });
      }
    } catch (e) {
      const msgs = {
        "auth/user-not-found": "Usuário não encontrado",
        "auth/wrong-password": "Senha incorreta",
        "auth/email-already-in-use": "Email já cadastrado",
        "auth/invalid-email": "Email inválido",
        "auth/weak-password": "Senha muito fraca (min. 6 caracteres)",
        "auth/invalid-credential": "Credenciais inválidas",
      };
      setError(msgs[e.code] || e.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: `linear-gradient(160deg, ${G.verde} 40%, #1B5E20 100%)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div className="fade-in" style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 72, height: 72, background: G.amarelo, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
            <Icon name="leaf" size={40} color={G.verde} />
          </div>
          <h1 style={{ fontFamily: "'Roboto Slab', serif", fontSize: 32, color: "#fff", fontWeight: 700 }}>AgroFácil</h1>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, marginTop: 4 }}>O campo mais simples</p>
        </div>

        <div style={{ background: "#fff", borderRadius: 20, padding: 24, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
          <div style={{ display: "flex", background: G.cinzaClaro, borderRadius: 12, padding: 4, marginBottom: 20 }}>
            {["login", "register"].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                flex: 1, padding: "8px 0", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 700,
                background: mode === m ? G.verde : "transparent", color: mode === m ? "#fff" : G.cinza, transition: "all 0.2s"
              }}>
                {m === "login" ? "Entrar" : "Criar conta"}
              </button>
            ))}
          </div>

          {mode === "register" && <Input label="Nome completo" value={name} onChange={setName} placeholder="Seu nome" />}
          <Input label="Email" value={email} onChange={setEmail} placeholder="seu@email.com" type="email" />
          <Input label="Senha" value={password} onChange={setPassword} placeholder="••••••••" type="password" />

          {error && <div style={{ background: G.dangerLight, color: G.danger, padding: "10px 14px", borderRadius: 10, fontSize: 13, fontWeight: 600, marginBottom: 12 }}>{error}</div>}

          <Btn onClick={handle} disabled={loading} style={{ width: "100%", marginTop: 4 }} size="lg">
            {loading ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta"}
          </Btn>

          {mode === "login" && (
            <p style={{ textAlign: "center", fontSize: 12, color: G.cinza, marginTop: 16 }}>
              Novo por aqui? <span onClick={() => setMode("register")} style={{ color: G.verde, fontWeight: 700, cursor: "pointer" }}>Crie sua conta grátis</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Tela: Home / Dashboard ───────────────────────────────────────────────────
const HomeScreen = ({ user, setTab, data, isPremium }) => {
  const today = new Date().toLocaleDateString("pt-BR");
  const totalBalaios = Object.values(data.apontamentos || {}).reduce((s, a) => s + (a.totalBalaios || 0), 0);
  const totalValor = Object.values(data.apontamentos || {}).reduce((s, a) => s + (a.totalValor || 0), 0);
  const totalWorkers = Object.values(data.workers || {}).length;
  const apontamentosHoje = Object.values(data.apontamentos || {}).filter(a => a.data === new Date().toISOString().split("T")[0]).length;

  return (
    <div style={{ paddingBottom: 80 }}>
      <div style={{ background: G.verde, padding: "20px 16px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <Logo size="sm" />
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {isPremium ? <Badge label="Premium" type="premium" /> : <Badge label="Gratuito" type="success" />}
          </div>
        </div>
        <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 14 }}>Bom dia, <strong style={{ color: "#fff" }}>{user.name?.split(" ")[0] || "Produtor"}</strong>! 👋</p>
        <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 12, marginTop: 2 }}>{today}</p>
      </div>

      <div style={{ padding: "0 16px", marginTop: -20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
          {[
            { label: "Total balaios", value: totalBalaios, icon: "production", color: G.verde },
            { label: "Valor total", value: `R$ ${totalValor.toFixed(2).replace(".", ",")}`, icon: "payments", color: "#1565C0" },
            { label: "Trabalhadores", value: totalWorkers, icon: "workers", color: "#6A1B9A" },
            { label: "Apontamentos hoje", value: apontamentosHoje, icon: "calendar", color: G.warning },
          ].map(m => (
            <Card key={m.label} style={{ padding: 14, marginBottom: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <div style={{ background: m.color + "18", borderRadius: 8, padding: 6 }}>
                  <Icon name={m.icon} size={16} color={m.color} />
                </div>
                <span style={{ fontSize: 11, color: G.cinza, fontWeight: 600 }}>{m.label}</span>
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: m.color }}>{m.value}</div>
            </Card>
          ))}
        </div>

        <Card style={{ background: `linear-gradient(135deg, ${G.verde}, ${G.verdeMedio})`, cursor: "pointer" }} onClick={() => setTab("new")}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ background: "rgba(255,255,255,0.2)", borderRadius: 12, padding: 10 }}>
              <Icon name="plus" size={24} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#fff" }}>Novo apontamento</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.75)" }}>Registre a produção agora</div>
            </div>
          </div>
        </Card>

        <h3 style={{ fontSize: 15, fontWeight: 800, color: G.texto, margin: "16px 0 10px" }}>Últimos apontamentos</h3>
        {Object.entries(data.apontamentos || {}).slice(-3).reverse().map(([id, a]) => (
          <Card key={id} style={{ padding: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{a.talhao || "Talhão"} — {a.cultura || "Cultura"}</div>
                <div style={{ fontSize: 12, color: G.cinza }}>{a.data} · {a.totalBalaios || 0} balaios</div>
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, color: G.verde }}>R$ {(a.totalValor || 0).toFixed(2).replace(".", ",")}</div>
            </div>
          </Card>
        ))}

        {!isPremium && (
          <div style={{
            background: `linear-gradient(135deg, #FFF8E1, #FFFDE7)`, border: `1.5px solid ${G.amareloEscuro}33`,
            borderRadius: 16, padding: 16, marginTop: 8
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <Icon name="crown" size={20} color={G.amareloEscuro} />
              <span style={{ fontWeight: 800, fontSize: 15, color: G.amareloEscuro }}>Upgrade para Premium</span>
            </div>
            <p style={{ fontSize: 13, color: G.textoSecundario, marginBottom: 12 }}>
              Acesse relatórios avançados, QR Code, exportar PDF/Excel, PIX e muito mais.
            </p>
            <Btn variant="premium" size="sm" onClick={() => setTab("profile")}>
              <Icon name="crown" size={14} color="#fff" /> Ver planos
            </Btn>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Tela: Novo Apontamento ───────────────────────────────────────────────────
const NewApontamento = ({ user, data, refreshData, isPremium, showToast }) => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    data: new Date().toISOString().split("T")[0],
    talhao: "", cultura: "Café Arábica", equipe: "Equipe A",
    encarregado: "", valorUnidade: 20, unidade: "Balaio (60 litros)", obs: ""
  });
  const [selectedWorkers, setSelectedWorkers] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const workers = Object.entries(data.workers || {});
  const filtered = workers.filter(([, w]) => w.name?.toLowerCase().includes(search.toLowerCase()));

  const totalBalaios = selectedWorkers.reduce((s, id) => s + (quantities[id] || 0), 0);
  const totalValor = totalBalaios * form.valorUnidade;

  const save = async (draft = false) => {
    if (!form.talhao) { showToast("Informe o talhão", "error"); return; }
    setSaving(true);
    try {
      await loadFirebase();
      const ap = {
        ...form, workers: selectedWorkers, quantities,
        totalBalaios, totalValor, userId: user.uid,
        createdAt: Date.now(), draft
      };
      await firebase_db.push(firebase_db.ref(db, `apontamentos/${user.uid}`), ap);
      showToast(draft ? "Rascunho salvo!" : "Apontamento finalizado!");
      setStep(1);
      setForm({ data: new Date().toISOString().split("T")[0], talhao: "", cultura: "Café Arábica", equipe: "Equipe A", encarregado: "", valorUnidade: 20, unidade: "Balaio (60 litros)", obs: "" });
      setSelectedWorkers([]); setQuantities({});
      refreshData();
    } catch (e) { showToast("Erro ao salvar", "error"); }
    setSaving(false);
  };

  const stepLabel = ["Detalhes", "Trabalhadores", "Quantidades", "Resumo"];

  return (
    <div style={{ paddingBottom: 100 }}>
      <Header title="Novo Apontamento" subtitle="Registre a produção dos trabalhadores" />

      {/* Stepper */}
      <div style={{ background: "#fff", padding: "16px", display: "flex", alignItems: "center", justifyContent: "center", gap: 0, boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
        {stepLabel.map((l, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                background: step > i + 1 ? G.verde : step === i + 1 ? G.verde : G.cinzaMedio,
                color: step >= i + 1 ? "#fff" : G.cinza, fontSize: 12, fontWeight: 700
              }}>
                {step > i + 1 ? <Icon name="check" size={14} color="#fff" /> : i + 1}
              </div>
              <span style={{ fontSize: 9, color: step === i + 1 ? G.verde : G.cinza, fontWeight: step === i + 1 ? 700 : 500, whiteSpace: "nowrap" }}>{l}</span>
            </div>
            {i < 3 && <div style={{ width: 28, height: 2, background: step > i + 1 ? G.verde : G.cinzaMedio, marginBottom: 16 }} />}
          </div>
        ))}
      </div>

      <div style={{ padding: 16 }}>
        {/* Step 1: Detalhes */}
        {step === 1 && (
          <div className="fade-in">
            <Card>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: G.verde, marginBottom: 14 }}>1. Informações gerais</h3>
              <Input label="Data do apontamento" value={form.data} onChange={v => setForm({ ...form, data: v })} type="date" />
              <Input label="Talhão" value={form.talhao} onChange={v => setForm({ ...form, talhao: v })} placeholder="Ex: Talhão 07" />
              <Select label="Cultura" value={form.cultura} onChange={v => setForm({ ...form, cultura: v })} options={[
                { value: "Café Arábica", label: "Café Arábica" },
                { value: "Café Conilon", label: "Café Conilon" },
                { value: "Soja", label: "Soja" },
                { value: "Milho", label: "Milho" },
                { value: "Outra", label: "Outra" },
              ]} />
              <Select label="Equipe / Turma" value={form.equipe} onChange={v => setForm({ ...form, equipe: v })} options={[
                { value: "Equipe A", label: "Equipe A" },
                { value: "Equipe B", label: "Equipe B" },
                { value: "Equipe C", label: "Equipe C" },
              ]} />
              <Input label="Encarregado" value={form.encarregado} onChange={v => setForm({ ...form, encarregado: v })} placeholder="Nome do encarregado" />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <Input label="Valor por unidade (R$)" value={form.valorUnidade} onChange={v => setForm({ ...form, valorUnidade: parseFloat(v) || 0 })} type="number" />
                <Input label="Unidade de medida" value={form.unidade} onChange={v => setForm({ ...form, unidade: v })} placeholder="Ex: Balaio" />
              </div>
              <Input label="Observações (opcional)" value={form.obs} onChange={v => setForm({ ...form, obs: v })} placeholder="Digite uma observação..." />
            </Card>
            <Btn onClick={() => setStep(2)} style={{ width: "100%" }} size="lg">Próximo: Trabalhadores</Btn>
          </div>
        )}

        {/* Step 2: Trabalhadores */}
        {step === 2 && (
          <div className="fade-in">
            <Card>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: G.verde, marginBottom: 14 }}>2. Adicionar trabalhadores</h3>
              <div style={{ position: "relative", marginBottom: 12 }}>
                <Icon name="search" size={16} color={G.cinza} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar trabalhador..."
                  style={{ width: "100%", padding: "10px 14px 10px 36px", borderRadius: 10, border: `1.5px solid ${G.cinzaMedio}`, fontSize: 14, fontFamily: "'Nunito', sans-serif", outline: "none" }} />
              </div>

              {isPremium && (
                <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                  <Btn variant="secondary" size="sm" onClick={() => showToast("QR Code disponível no app mobile", "info")} style={{ flex: 1 }}>
                    <Icon name="qr" size={14} color={G.verde} /> QR Code
                  </Btn>
                  <Btn variant="secondary" size="sm" onClick={() => {}} style={{ flex: 1 }}>
                    <Icon name="list" size={14} color={G.verde} /> Lista
                  </Btn>
                </div>
              )}

              {filtered.length === 0 && (
                <div style={{ textAlign: "center", padding: 20, color: G.cinza }}>
                  <Icon name="workers" size={32} color={G.cinzaMedio} />
                  <p style={{ marginTop: 8, fontSize: 13 }}>Nenhum trabalhador cadastrado.<br />Acesse Perfil → Trabalhadores.</p>
                </div>
              )}

              {filtered.map(([id, w]) => {
                const sel = selectedWorkers.includes(id);
                return (
                  <div key={id} onClick={() => {
                    setSelectedWorkers(sel ? selectedWorkers.filter(x => x !== id) : [...selectedWorkers, id]);
                    if (!sel) setQuantities({ ...quantities, [id]: 0 });
                  }} style={{
                    display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                    borderRadius: 12, border: `1.5px solid ${sel ? G.verde : G.cinzaMedio}`,
                    background: sel ? G.verdeLight : "#fff", cursor: "pointer", marginBottom: 8, transition: "all 0.15s"
                  }}>
                    <Avatar name={w.name} size={36} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{w.name}</div>
                      <div style={{ fontSize: 12, color: G.cinza }}>Cód: {w.code || "—"}</div>
                    </div>
                    {sel && <Icon name="check" size={18} color={G.verde} />}
                  </div>
                );
              })}
            </Card>

            <div style={{ display: "flex", gap: 10 }}>
              <Btn variant="secondary" onClick={() => setStep(1)} style={{ flex: 1 }}>Voltar</Btn>
              <Btn onClick={() => setStep(3)} style={{ flex: 2 }} disabled={selectedWorkers.length === 0}>Próximo ({selectedWorkers.length})</Btn>
            </div>
          </div>
        )}

        {/* Step 3: Quantidades */}
        {step === 3 && (
          <div className="fade-in">
            <Card>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: G.verde, marginBottom: 4 }}>3. Quantidades colhidas</h3>
              <p style={{ fontSize: 12, color: G.cinza, marginBottom: 14 }}>Valor: R$ {form.valorUnidade.toFixed(2)} por {form.unidade}</p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 4, paddingBottom: 8, borderBottom: `1px solid ${G.cinzaMedio}`, marginBottom: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: G.cinza }}>Trabalhador</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: G.verde, textAlign: "center" }}>Qtd</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: G.cinza, textAlign: "right" }}>Valor</span>
              </div>

              {selectedWorkers.map(id => {
                const w = data.workers?.[id];
                const qty = quantities[id] || 0;
                const val = qty * form.valorUnidade;
                return (
                  <div key={id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 0", borderBottom: `1px solid ${G.cinzaMedio}` }}>
                    <Avatar name={w?.name} size={32} />
                    <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{w?.name}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button onClick={() => setQuantities({ ...quantities, [id]: Math.max(0, qty - 1) })}
                        style={{ width: 28, height: 28, borderRadius: 8, border: `1.5px solid ${G.cinzaMedio}`, background: "#fff", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
                      <span style={{ fontSize: 16, fontWeight: 800, minWidth: 28, textAlign: "center" }}>{qty}</span>
                      <button onClick={() => setQuantities({ ...quantities, [id]: qty + 1 })}
                        style={{ width: 28, height: 28, borderRadius: 8, border: `1.5px solid ${G.verde}`, background: G.verdeLight, cursor: "pointer", fontSize: 16, color: G.verde, display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
                    </div>
                    <div style={{ minWidth: 72, textAlign: "right", fontSize: 13, fontWeight: 700, color: G.verde }}>R$ {val.toFixed(2).replace(".", ",")}</div>
                    <button onClick={() => {
                      setSelectedWorkers(selectedWorkers.filter(x => x !== id));
                      const q = { ...quantities }; delete q[id]; setQuantities(q);
                    }} style={{ background: "none", border: "none", cursor: "pointer" }}>
                      <Icon name="trash" size={16} color={G.danger} />
                    </button>
                  </div>
                );
              })}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0 0", background: G.verdeLight, borderRadius: 10, padding: 12, marginTop: 12 }}>
                <div>
                  <div style={{ fontSize: 12, color: G.cinza, fontWeight: 600 }}>Total de balaios</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: G.verde }}>{totalBalaios}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 12, color: G.cinza, fontWeight: 600 }}>Valor total</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: G.verde }}>R$ {totalValor.toFixed(2).replace(".", ",")}</div>
                </div>
              </div>
            </Card>

            <div style={{ display: "flex", gap: 10 }}>
              <Btn variant="secondary" onClick={() => setStep(2)} style={{ flex: 1 }}>Voltar</Btn>
              <Btn onClick={() => setStep(4)} style={{ flex: 2 }}>Revisar</Btn>
            </div>
          </div>
        )}

        {/* Step 4: Resumo */}
        {step === 4 && (
          <div className="fade-in">
            <Card>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: G.verde, marginBottom: 14 }}>4. Resumo do apontamento</h3>
              {[
                ["Data", form.data], ["Talhão", form.talhao], ["Cultura", form.cultura],
                ["Equipe", form.equipe], ["Encarregado", form.encarregado],
                ["Valor/unidade", `R$ ${form.valorUnidade.toFixed(2)}`],
              ].map(([l, v]) => v ? (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${G.cinzaMedio}` }}>
                  <span style={{ fontSize: 13, color: G.cinza }}>{l}</span>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{v}</span>
                </div>
              ) : null)}
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: G.cinza, marginBottom: 8 }}>Trabalhadores:</div>
                {selectedWorkers.map(id => {
                  const w = data.workers?.[id];
                  return (
                    <div key={id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0" }}>
                      <span style={{ fontSize: 13 }}>{w?.name}</span>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>{quantities[id] || 0} balaios · R$ {((quantities[id] || 0) * form.valorUnidade).toFixed(2)}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{ background: G.verdeLight, borderRadius: 12, padding: 14, marginTop: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontWeight: 800, fontSize: 14, color: G.verde }}>Total: {totalBalaios} balaios</span>
                  <span style={{ fontWeight: 800, fontSize: 14, color: G.verde }}>R$ {totalValor.toFixed(2).replace(".", ",")}</span>
                </div>
              </div>
            </Card>

            <div style={{ display: "flex", gap: 10, flexDirection: "column" }}>
              <div style={{ display: "flex", gap: 10 }}>
                <Btn variant="secondary" onClick={() => save(true)} style={{ flex: 1 }} disabled={saving}>
                  <Icon name="save" size={14} color={G.verde} /> Rascunho
                </Btn>
                <Btn onClick={() => save(false)} style={{ flex: 2 }} disabled={saving}>
                  {saving ? "Salvando..." : <><Icon name="check" size={14} color="#fff" /> Finalizar</>}
                </Btn>
              </div>
              <Btn variant="secondary" onClick={() => setStep(3)}>Voltar e editar</Btn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Tela: Produção / Apontamentos ───────────────────────────────────────────
const ProductionScreen = ({ user, data, refreshData, isPremium, showToast, onUpgrade }) => {
  const [tab, setTab] = useState("apontamentos");
  const apontamentos = Object.entries(data.apontamentos || {}).reverse();

  return (
    <div style={{ paddingBottom: 80 }}>
      <Header title="Produção" subtitle="Histórico de apontamentos" />
      <div style={{ background: "#fff", display: "flex", padding: "8px 16px", gap: 8, borderBottom: `1px solid ${G.cinzaMedio}` }}>
        {["apontamentos", "ranking"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: "8px 0", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700,
            background: tab === t ? G.verde : G.cinzaClaro, color: tab === t ? "#fff" : G.cinza
          }}>
            {t === "apontamentos" ? "Apontamentos" : "Ranking"}
          </button>
        ))}
      </div>

      <div style={{ padding: 16 }}>
        {tab === "apontamentos" && (
          <>
            {apontamentos.length === 0 && (
              <div style={{ textAlign: "center", padding: 40, color: G.cinza }}>
                <Icon name="production" size={48} color={G.cinzaMedio} />
                <p style={{ marginTop: 12, fontWeight: 600 }}>Nenhum apontamento ainda</p>
                <p style={{ fontSize: 13, marginTop: 4 }}>Clique em "+" para criar o primeiro</p>
              </div>
            )}
            {apontamentos.map(([id, a]) => (
              <Card key={id} style={{ padding: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{a.talhao} — {a.cultura}</div>
                    <div style={{ fontSize: 12, color: G.cinza }}>{a.data} · {a.equipe}</div>
                    <div style={{ fontSize: 12, color: G.cinza }}>{a.totalBalaios || 0} balaios · {Object.keys(a.quantities || {}).length} trabalhadores</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: G.verde }}>R$ {(a.totalValor || 0).toFixed(2).replace(".", ",")}</div>
                    {a.draft && <Badge label="Rascunho" type="warning" />}
                  </div>
                </div>
              </Card>
            ))}
          </>
        )}

        {tab === "ranking" && <RankingView data={data} isPremium={isPremium} onUpgrade={onUpgrade} />}
      </div>
    </div>
  );
};

// ─── Ranking ──────────────────────────────────────────────────────────────────
const RankingView = ({ data, isPremium, onUpgrade }) => {
  const workers = data.workers || {};
  const apontamentos = Object.values(data.apontamentos || {});

  const stats = Object.entries(workers).map(([id, w]) => {
    const total = apontamentos.reduce((s, a) => s + ((a.quantities || {})[id] || 0), 0);
    const valor = apontamentos.reduce((s, a) => s + (((a.quantities || {})[id] || 0) * (a.valorUnidade || 20)), 0);
    return { id, name: w.name, equipe: w.equipe, total, valor };
  }).sort((a, b) => b.total - a.total);

  const medals = ["🥇", "🥈", "🥉"];
  const colors = [G.amareloEscuro, G.cinza, "#CD7F32"];

  return (
    <div>
      {stats.length === 0 && (
        <div style={{ textAlign: "center", padding: 40, color: G.cinza }}>
          <Icon name="trophy" size={48} color={G.cinzaMedio} />
          <p style={{ marginTop: 12, fontWeight: 600 }}>Sem dados de ranking ainda</p>
        </div>
      )}

      {stats.length >= 3 && (
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, marginBottom: 20, justifyContent: "center" }}>
          {[stats[1], stats[0], stats[2]].map((w, i) => {
            const rank = i === 1 ? 0 : i === 0 ? 1 : 2;
            const heights = [100, 120, 90];
            return (
              <div key={w?.id || i} style={{ flex: 1, textAlign: "center" }}>
                {w && (
                  <div style={{
                    background: rank === 0 ? `linear-gradient(135deg, #FFF8E1, #FFE082)` : "#fff",
                    border: `2px solid ${colors[rank]}33`, borderRadius: 16, padding: "12px 8px",
                    height: heights[i], display: "flex", flexDirection: "column", justifyContent: "center"
                  }}>
                    <div style={{ fontSize: 20 }}>{medals[rank]}</div>
                    <Avatar name={w.name} size={36} color={colors[rank]} />
                    <div style={{ fontSize: 11, fontWeight: 700, marginTop: 4, color: G.texto }}>{w.name?.split(" ")[0]}</div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: colors[rank] }}>{w.total} balaios</div>
                    <div style={{ fontSize: 11, color: G.cinza }}>R$ {w.valor.toFixed(2)}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {stats.slice(3).map((w, i) => (
        <Card key={w.id} style={{ padding: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 16, fontWeight: 800, color: G.cinza, minWidth: 24 }}>{i + 4}</span>
            <Avatar name={w.name} size={36} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{w.name}</div>
              <div style={{ fontSize: 12, color: G.cinza }}>{w.equipe}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: G.verde }}>{w.total} balaios</div>
              <div style={{ fontSize: 11, color: G.cinza }}>R$ {w.valor.toFixed(2)}</div>
            </div>
          </div>
        </Card>
      ))}

      {!isPremium && <PremiumLock feature="Ranking por talhão e por equipe" onUpgrade={onUpgrade} />}
    </div>
  );
};

// ─── Tela: Pagamentos ─────────────────────────────────────────────────────────
const PaymentsScreen = ({ user, data, isPremium, onUpgrade }) => {
  const workers = data.workers || {};
  const apontamentos = Object.values(data.apontamentos || {});

  const workerStats = Object.entries(workers).map(([id, w]) => {
    const valor = apontamentos.reduce((s, a) => s + (((a.quantities || {})[id] || 0) * (a.valorUnidade || 20)), 0);
    return { id, name: w.name, valor, pago: w.pago || 0, pix: w.pix };
  });

  const totalPagar = workerStats.reduce((s, w) => s + Math.max(0, w.valor - w.pago), 0);

  return (
    <div style={{ paddingBottom: 80 }}>
      <Header title="Pagamentos" subtitle="Controle financeiro" isPremium={isPremium} />
      <div style={{ padding: 16 }}>
        <Card style={{ background: `linear-gradient(135deg, ${G.verde}, ${G.verdeMedio})`, padding: 20, marginBottom: 16 }}>
          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", fontWeight: 600 }}>Total a pagar</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: "#fff", margin: "4px 0" }}>R$ {totalPagar.toFixed(2).replace(".", ",")}</div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)" }}>{workerStats.filter(w => w.valor - w.pago > 0).length} trabalhadores pendentes</div>
        </Card>

        {!isPremium ? (
          <>
            <PremiumLock feature="Controle financeiro completo" onUpgrade={onUpgrade} />
            <PremiumLock feature="Pagamento via PIX integrado" onUpgrade={onUpgrade} />
          </>
        ) : (
          workerStats.map(w => (
            <Card key={w.id} style={{ padding: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Avatar name={w.name} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{w.name}</div>
                  {w.pix && <div style={{ fontSize: 11, color: G.cinza }}>PIX: {w.pix}</div>}
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 14, fontWeight: 800, color: G.verde }}>R$ {Math.max(0, w.valor - w.pago).toFixed(2)}</div>
                  <Badge label={w.valor <= w.pago ? "Pago" : "Pendente"} type={w.valor <= w.pago ? "success" : "warning"} />
                </div>
              </div>
              {w.valor > w.pago && (
                <Btn variant="secondary" size="sm" style={{ marginTop: 10, width: "100%" }}>
                  <Icon name="pix" size={14} color={G.verde} /> Pagar via PIX
                </Btn>
              )}
            </Card>
          ))
        )}

        {!isPremium && (
          <div style={{ marginTop: 8 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: G.texto, marginBottom: 10 }}>Resumo básico</h3>
            {workerStats.slice(0, 3).map(w => (
              <Card key={w.id} style={{ padding: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Avatar name={w.name} size={32} />
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{w.name}</span>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 800, color: G.verde }}>R$ {w.valor.toFixed(2)}</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Tela: Perfil ─────────────────────────────────────────────────────────────
const ProfileScreen = ({ user, data, onLogout, isPremium, setIsPremium, refreshData, showToast }) => {
  const [section, setSection] = useState(null);
  const [workerForm, setWorkerForm] = useState({ name: "", code: "", equipe: "Equipe A", pix: "" });
  const [saving, setSaving] = useState(false);

  const addWorker = async () => {
    if (!workerForm.name) { showToast("Informe o nome", "error"); return; }
    const workers = Object.values(data.workers || {});
    if (!isPremium && workers.length >= 10) {
      showToast("Limite de 10 trabalhadores no plano gratuito", "error"); return;
    }
    setSaving(true);
    try {
      await loadFirebase();
      await firebase_db.push(firebase_db.ref(db, `workers/${user.uid}`), { ...workerForm, createdAt: Date.now() });
      setWorkerForm({ name: "", code: "", equipe: "Equipe A", pix: "" });
      refreshData();
      showToast("Trabalhador adicionado!");
    } catch (e) { showToast("Erro ao salvar", "error"); }
    setSaving(false);
  };

  const deleteWorker = async (id) => {
    try {
      await loadFirebase();
      await firebase_db.remove(firebase_db.ref(db, `workers/${user.uid}/${id}`));
      refreshData(); showToast("Trabalhador removido");
    } catch { showToast("Erro", "error"); }
  };

  const workers = Object.entries(data.workers || {});

  return (
    <div style={{ paddingBottom: 80 }}>
      <Header title="Perfil" subtitle={user.email} />
      <div style={{ padding: 16 }}>

        {/* User card */}
        <Card style={{ padding: 20, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Avatar name={user.name || user.email} size={56} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 17, fontWeight: 800 }}>{user.name || "Produtor"}</div>
              <div style={{ fontSize: 12, color: G.cinza }}>{user.email}</div>
              <div style={{ marginTop: 6 }}>
                {isPremium ? <Badge label="✨ Premium" type="premium" /> : <Badge label="Gratuito" type="success" />}
              </div>
            </div>
          </div>
        </Card>

        {/* Trabalhadores */}
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: G.verde }}>
              Trabalhadores ({workers.length}{!isPremium ? "/10" : ""})
            </h3>
            <Btn size="sm" onClick={() => setSection(section === "workers" ? null : "workers")}>
              <Icon name="plus" size={14} color="#fff" /> Adicionar
            </Btn>
          </div>

          {section === "workers" && (
            <div style={{ background: G.verdeLight, borderRadius: 12, padding: 14, marginBottom: 14 }}>
              <Input label="Nome completo" value={workerForm.name} onChange={v => setWorkerForm({ ...workerForm, name: v })} placeholder="Nome do trabalhador" />
              <Input label="Código" value={workerForm.code} onChange={v => setWorkerForm({ ...workerForm, code: v })} placeholder="Ex: 001" />
              <Select label="Equipe" value={workerForm.equipe} onChange={v => setWorkerForm({ ...workerForm, equipe: v })} options={[
                { value: "Equipe A", label: "Equipe A" },
                { value: "Equipe B", label: "Equipe B" },
                { value: "Equipe C", label: "Equipe C" },
              ]} />
              {isPremium && <Input label="Chave PIX" value={workerForm.pix} onChange={v => setWorkerForm({ ...workerForm, pix: v })} placeholder="CPF, email ou telefone" />}
              <Btn onClick={addWorker} disabled={saving} style={{ width: "100%" }}>
                {saving ? "Salvando..." : "Salvar trabalhador"}
              </Btn>
            </div>
          )}

          {workers.map(([id, w]) => (
            <div key={id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: `1px solid ${G.cinzaMedio}` }}>
              <Avatar name={w.name} size={32} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{w.name}</div>
                <div style={{ fontSize: 11, color: G.cinza }}>Cód: {w.code} · {w.equipe}</div>
              </div>
              <button onClick={() => deleteWorker(id)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <Icon name="trash" size={16} color={G.danger} />
              </button>
            </div>
          ))}
          {workers.length === 0 && <p style={{ color: G.cinza, fontSize: 13, textAlign: "center", padding: "12px 0" }}>Nenhum trabalhador cadastrado</p>}
        </Card>

        {/* Planos */}
        <Card>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: G.verde, marginBottom: 14 }}>Planos</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{
              borderRadius: 12, border: `2px solid ${!isPremium ? G.verde : G.cinzaMedio}`,
              padding: 14, background: !isPremium ? G.verdeLight : "#fff"
            }}>
              <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 4 }}>Gratuito</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: G.verde, marginBottom: 10 }}>R$ 0</div>
              {["Até 10 trabalhadores", "Apontamento manual", "Histórico básico", "1 fazenda"].map(f => (
                <div key={f} style={{ fontSize: 11, color: G.textoSecundario, display: "flex", alignItems: "center", gap: 4, marginBottom: 4 }}>
                  <Icon name="check" size={12} color={G.verde} /> {f}
                </div>
              ))}
            </div>
            <div style={{
              borderRadius: 12, border: `2px solid ${isPremium ? G.amareloEscuro : G.cinzaMedio}`,
              padding: 14, background: isPremium ? "#FFF8E1" : "#fff"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 4, fontWeight: 800, fontSize: 14, marginBottom: 4 }}>
                <Icon name="crown" size={14} color={G.amareloEscuro} /> Premium
              </div>
              <div style={{ fontSize: 22, fontWeight: 800, color: G.amareloEscuro, marginBottom: 10 }}>R$ 49<span style={{ fontSize: 12 }}>/mês</span></div>
              {["Ilimitado", "QR Code", "Relatórios avançados", "PDF/Excel", "PIX", "Multi fazendas"].map(f => (
                <div key={f} style={{ fontSize: 11, color: G.textoSecundario, display: "flex", alignItems: "center", gap: 4, marginBottom: 4 }}>
                  <Icon name="check" size={12} color={G.amareloEscuro} /> {f}
                </div>
              ))}
              {!isPremium && (
                <Btn variant="premium" size="sm" style={{ width: "100%", marginTop: 8 }} onClick={() => {
                  setIsPremium(true);
                  showToast("Bem-vindo ao Premium! 🎉");
                }}>
                  Assinar
                </Btn>
              )}
              {isPremium && <Badge label="✅ Ativo" type="success" />}
            </div>
          </div>
        </Card>

        {/* Relatórios (Premium) */}
        {isPremium ? (
          <Card>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: G.verde, marginBottom: 14 }}>Relatórios e Exportação</h3>
            {[
              { label: "Exportar PDF", icon: "download", action: () => showToast("PDF gerado! (demo)") },
              { label: "Exportar Excel", icon: "download", action: () => showToast("Excel gerado! (demo)") },
              { label: "Relatório de safra", icon: "report", action: () => showToast("Em breve!") },
            ].map(item => (
              <Btn key={item.label} variant="secondary" onClick={item.action} style={{ width: "100%", marginBottom: 8, justifyContent: "flex-start" }}>
                <Icon name={item.icon} size={16} color={G.verde} /> {item.label}
              </Btn>
            ))}
          </Card>
        ) : (
          <PremiumLock feature="Exportar PDF e Excel" onUpgrade={() => setIsPremium(true)} />
        )}

        <Btn variant="secondary" onClick={onLogout} style={{ width: "100%", color: G.danger, borderColor: G.danger }}>
          Sair da conta
        </Btn>
      </div>
    </div>
  );
};

// ─── Painel ADM ───────────────────────────────────────────────────────────────
const AdminPanel = ({ adminUser, onLogout }) => {
  const [users, setUsers] = useState({});
  const [farms, setFarms] = useState({});
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("fazendas");
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserData, setSelectedUserData] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [newFarmName, setNewFarmName] = useState("");

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      await loadFirebase();
      const [uSnap, fSnap] = await Promise.all([
        firebase_db.get(firebase_db.ref(db, "users")),
        firebase_db.get(firebase_db.ref(db, "farms")),
      ]);
      setUsers(uSnap.exists() ? uSnap.val() : {});
      setFarms(fSnap.exists() ? fSnap.val() : {});
    } catch (e) {
      showToast("Erro ao carregar dados", "error");
    }
    setLoading(false);
  };

  const loadUserDetails = async (uid) => {
    try {
      await loadFirebase();
      const [apSnap, wSnap] = await Promise.all([
        firebase_db.get(firebase_db.ref(db, `apontamentos/${uid}`)),
        firebase_db.get(firebase_db.ref(db, `workers/${uid}`)),
      ]);
      setSelectedUserData({
        apontamentos: apSnap.exists() ? apSnap.val() : {},
        workers: wSnap.exists() ? wSnap.val() : {},
      });
    } catch {}
  };

  const togglePlan = async (uid, currentPlan) => {
    const newPlan = currentPlan === "premium" ? "free" : "premium";
    try {
      await loadFirebase();
      await firebase_db.set(firebase_db.ref(db, `users/${uid}/plan`), newPlan);
      setUsers(prev => ({ ...prev, [uid]: { ...prev[uid], plan: newPlan } }));
      showToast(`Plano alterado para ${newPlan === "premium" ? "Premium ✨" : "Gratuito"}`);
    } catch {
      showToast("Erro ao alterar plano", "error");
    }
  };

  const toggleAccess = async (uid, currentBlocked) => {
    try {
      await loadFirebase();
      await firebase_db.set(firebase_db.ref(db, `users/${uid}/blocked`), !currentBlocked);
      setUsers(prev => ({ ...prev, [uid]: { ...prev[uid], blocked: !currentBlocked } }));
      showToast(currentBlocked ? "Acesso liberado" : "Acesso bloqueado");
    } catch {
      showToast("Erro", "error");
    }
  };

  const addFarm = async (uid, farmName) => {
    if (!farmName.trim()) return;
    try {
      await loadFirebase();
      const ref = firebase_db.ref(db, `farms/${uid}`);
      await firebase_db.push(ref, { name: farmName, createdAt: Date.now(), owner: uid });
      const snap = await firebase_db.get(firebase_db.ref(db, "farms"));
      setFarms(snap.exists() ? snap.val() : {});
      showToast("Fazenda adicionada!");
    } catch {
      showToast("Erro ao adicionar fazenda", "error");
    }
  };

  const removeFarm = async (uid, farmId) => {
    try {
      await loadFirebase();
      await firebase_db.remove(firebase_db.ref(db, `farms/${uid}/${farmId}`));
      setFarms(prev => {
        const copy = { ...prev };
        if (copy[uid]) { const u = { ...copy[uid] }; delete u[farmId]; copy[uid] = u; }
        return copy;
      });
      showToast("Fazenda removida");
    } catch {
      showToast("Erro", "error");
    }
  };

  useEffect(() => { loadAll(); }, []);

  useEffect(() => {
    if (selectedUser) loadUserDetails(selectedUser);
  }, [selectedUser]);

  const filteredUsers = Object.entries(users).filter(([, u]) =>
    u.email !== ADMIN_EMAIL &&
    (u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()))
  );

  const totalUsers = filteredUsers.length;
  const premiumUsers = filteredUsers.filter(([, u]) => u.plan === "premium").length;
  const totalFarms = Object.values(farms).reduce((s, f) => s + Object.keys(f || {}).length, 0);

  if (loading) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: G.verde }}>
      <Icon name="shield" size={48} color={G.amarelo} />
      <div className="spin" style={{ width: 32, height: 32, borderRadius: "50%", border: "3px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", marginTop: 24 }} />
      <p style={{ color: "rgba(255,255,255,0.7)", marginTop: 12, fontSize: 13 }}>Carregando painel ADM...</p>
    </div>
  );

  // Tela de detalhe do usuário
  if (selectedUser) {
    const u = users[selectedUser] || {};
    const workerList = Object.entries(selectedUserData?.workers || {});
    const apontList = Object.entries(selectedUserData?.apontamentos || {});
    const userFarms = Object.entries(farms[selectedUser] || {});

    return (
      <div style={{ maxWidth: 480, margin: "0 auto", minHeight: "100vh", background: G.cinzaClaro }}>
        <style>{css}</style>
        {toast && <Toast msg={toast.msg} type={toast.type} />}
        <Header
          title={u.name || "Usuário"}
          subtitle={u.email}
          onBack={() => { setSelectedUser(null); setSelectedUserData(null); setNewFarmName(""); }}
        />
        <div style={{ padding: 16, paddingBottom: 40 }}>
          {/* Status cards */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
            {[
              { label: "Fazendas", value: userFarms.length, color: G.verde },
              { label: "Trabalhadores", value: workerList.length, color: "#6A1B9A" },
              { label: "Apontamentos", value: apontList.length, color: "#1565C0" },
            ].map(m => (
              <Card key={m.label} style={{ padding: 12, marginBottom: 0, textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: m.color }}>{m.value}</div>
                <div style={{ fontSize: 11, color: G.cinza, fontWeight: 600 }}>{m.label}</div>
              </Card>
            ))}
          </div>

          {/* Plano & Acesso */}
          <Card>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: G.verde, marginBottom: 14 }}>Conta & Acesso</h3>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${G.cinzaMedio}` }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>Plano atual</div>
                <div style={{ marginTop: 4 }}>{u.plan === "premium" ? <Badge label="✨ Premium" type="premium" /> : <Badge label="Gratuito" type="success" />}</div>
              </div>
              <Btn size="sm" variant={u.plan === "premium" ? "secondary" : "premium"} onClick={() => togglePlan(selectedUser, u.plan)}>
                {u.plan === "premium" ? "Rebaixar" : <><Icon name="crown" size={13} color="#fff" /> Dar Premium</>}
              </Btn>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>Acesso ao app</div>
                <div style={{ marginTop: 4 }}>{u.blocked ? <Badge label="🚫 Bloqueado" type="danger" /> : <Badge label="✅ Liberado" type="success" />}</div>
              </div>
              <Btn size="sm" variant={u.blocked ? "primary" : "danger"} onClick={() => toggleAccess(selectedUser, u.blocked || false)}>
                {u.blocked ? "Liberar" : "Bloquear"}
              </Btn>
            </div>
          </Card>

          {/* Fazendas */}
          <Card>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: G.verde, marginBottom: 14 }}>Fazendas ({userFarms.length})</h3>
            <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
              <input
                value={newFarmName} onChange={e => setNewFarmName(e.target.value)}
                placeholder="Nome da fazenda..."
                style={{ flex: 1, padding: "8px 12px", borderRadius: 10, border: `1.5px solid ${G.cinzaMedio}`, fontSize: 13, fontFamily: "'Nunito', sans-serif", outline: "none" }}
              />
              <Btn size="sm" onClick={() => { addFarm(selectedUser, newFarmName); setNewFarmName(""); }}>
                <Icon name="plus" size={14} color="#fff" />
              </Btn>
            </div>
            {userFarms.length === 0 && <p style={{ color: G.cinza, fontSize: 13, textAlign: "center" }}>Nenhuma fazenda cadastrada</p>}
            {userFarms.map(([fid, f]) => (
              <div key={fid} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: `1px solid ${G.cinzaMedio}` }}>
                <Icon name="farm" size={18} color={G.verde} />
                <span style={{ flex: 1, fontSize: 13, fontWeight: 700 }}>{f.name}</span>
                <span style={{ fontSize: 11, color: G.cinza }}>{new Date(f.createdAt).toLocaleDateString("pt-BR")}</span>
                <button onClick={() => removeFarm(selectedUser, fid)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                  <Icon name="trash" size={15} color={G.danger} />
                </button>
              </div>
            ))}
          </Card>

          {/* Trabalhadores */}
          {workerList.length > 0 && (
            <Card>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: G.verde, marginBottom: 10 }}>Trabalhadores</h3>
              {workerList.map(([wid, w]) => (
                <div key={wid} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 0", borderBottom: `1px solid ${G.cinzaMedio}` }}>
                  <Avatar name={w.name} size={30} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{w.name}</div>
                    <div style={{ fontSize: 11, color: G.cinza }}>Cód: {w.code} · {w.equipe}</div>
                  </div>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", minHeight: "100vh", background: G.cinzaClaro, position: "relative" }}>
      <style>{css}</style>
      {toast && <Toast msg={toast.msg} type={toast.type} />}

      {/* Header ADM */}
      <div style={{ background: `linear-gradient(135deg, #0D47A1, #1565C0)`, padding: "16px 16px 28px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, background: "rgba(255,255,255,0.15)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="shield" size={20} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#fff" }}>Painel ADM</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)" }}>AgroFácil</div>
            </div>
          </div>
          <Btn size="sm" variant="secondary" onClick={onLogout} style={{ color: "#fff", background: "rgba(255,255,255,0.15)", border: "none" }}>
            Sair
          </Btn>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {[
            { label: "Usuários", value: totalUsers, icon: "workers" },
            { label: "Premium", value: premiumUsers, icon: "crown" },
            { label: "Fazendas", value: totalFarms, icon: "farm" },
          ].map(m => (
            <div key={m.label} style={{ background: "rgba(255,255,255,0.12)", borderRadius: 12, padding: "10px 12px", textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#fff" }}>{m.value}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.7)", fontWeight: 600 }}>{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ background: "#fff", display: "flex", padding: "8px 16px", gap: 8, borderBottom: `1px solid ${G.cinzaMedio}`, marginTop: -10, position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
        {[
          { id: "fazendas", label: "Fazendas" },
          { id: "usuarios", label: "Usuários" },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: "8px 0", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700,
            background: tab === t.id ? "#0D47A1" : G.cinzaClaro, color: tab === t.id ? "#fff" : G.cinza
          }}>
            {t.label}
          </button>
        ))}
      </div>

      <div style={{ padding: 16, paddingBottom: 40 }}>
        {/* Busca */}
        <div style={{ position: "relative", marginBottom: 14 }}>
          <Icon name="search" size={16} color={G.cinza} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar usuário ou email..."
            style={{ width: "100%", padding: "10px 14px 10px 36px", borderRadius: 10, border: `1.5px solid ${G.cinzaMedio}`, fontSize: 13, fontFamily: "'Nunito', sans-serif", outline: "none" }} />
        </div>

        {/* Aba Fazendas */}
        {tab === "fazendas" && (
          <div className="fade-in">
            {filteredUsers.length === 0 && (
              <div style={{ textAlign: "center", padding: 40, color: G.cinza }}>
                <Icon name="farm" size={48} color={G.cinzaMedio} />
                <p style={{ marginTop: 12, fontWeight: 600 }}>Nenhum usuário encontrado</p>
              </div>
            )}
            {filteredUsers.map(([uid, u]) => {
              const userFarms = Object.entries(farms[uid] || {});
              return (
                <Card key={uid} style={{ padding: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: userFarms.length > 0 ? 10 : 0 }}>
                    <Avatar name={u.name || u.email} size={38} color="#1565C0" />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{u.name || "—"}</div>
                      <div style={{ fontSize: 11, color: G.cinza }}>{u.email}</div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                      {u.plan === "premium" ? <Badge label="Premium" type="premium" /> : <Badge label="Free" type="success" />}
                      {u.blocked && <Badge label="Bloqueado" type="danger" />}
                    </div>
                  </div>
                  {userFarms.length > 0 && (
                    <div style={{ background: G.cinzaClaro, borderRadius: 10, padding: "8px 12px" }}>
                      {userFarms.map(([fid, f]) => (
                        <div key={fid} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 0" }}>
                          <Icon name="farm" size={14} color={G.verde} />
                          <span style={{ fontSize: 12, fontWeight: 600, flex: 1 }}>{f.name}</span>
                          <button onClick={() => removeFarm(uid, fid)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                            <Icon name="trash" size={13} color={G.danger} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {userFarms.length === 0 && (
                    <p style={{ fontSize: 12, color: G.cinza, fontStyle: "italic" }}>Sem fazendas cadastradas</p>
                  )}
                  <Btn size="sm" variant="secondary" style={{ marginTop: 10, width: "100%" }} onClick={() => setSelectedUser(uid)}>
                    <Icon name="farm" size={13} color={G.verde} /> Gerenciar fazendas
                  </Btn>
                </Card>
              );
            })}
          </div>
        )}

        {/* Aba Usuários */}
        {tab === "usuarios" && (
          <div className="fade-in">
            {filteredUsers.length === 0 && (
              <div style={{ textAlign: "center", padding: 40, color: G.cinza }}>
                <Icon name="workers" size={48} color={G.cinzaMedio} />
                <p style={{ marginTop: 12, fontWeight: 600 }}>Nenhum usuário cadastrado ainda</p>
              </div>
            )}
            {filteredUsers.map(([uid, u]) => {
              const userFarms = Object.keys(farms[uid] || {}).length;
              return (
                <Card key={uid} style={{ padding: 14 }} onClick={() => setSelectedUser(uid)}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Avatar name={u.name || u.email} size={42} color="#1565C0" />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 700 }}>{u.name || "—"}</div>
                      <div style={{ fontSize: 11, color: G.cinza, marginBottom: 4 }}>{u.email}</div>
                      <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                        {u.plan === "premium" ? <Badge label="✨ Premium" type="premium" /> : <Badge label="Free" type="success" />}
                        {u.blocked && <Badge label="🚫 Bloqueado" type="danger" />}
                        <Badge label={`${userFarms} fazenda${userFarms !== 1 ? "s" : ""}`} type="info" />
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <Btn size="sm" variant={u.plan === "premium" ? "secondary" : "premium"}
                        onClick={e => { e.stopPropagation(); togglePlan(uid, u.plan); }}
                        style={{ fontSize: 11, padding: "5px 10px" }}>
                        {u.plan === "premium" ? "Rebaixar" : "Premium"}
                      </Btn>
                      <Btn size="sm" variant={u.blocked ? "primary" : "danger"}
                        onClick={e => { e.stopPropagation(); toggleAccess(uid, u.blocked || false); }}
                        style={{ fontSize: 11, padding: "5px 10px" }}>
                        {u.blocked ? "Liberar" : "Bloquear"}
                      </Btn>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// ─── App principal ────────────────────────────────────────────────────────────
export default function AgroFacil() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("home");
  const [data, setData] = useState({ apontamentos: {}, workers: {} });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [isPremium, setIsPremium] = useState(false);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const refreshData = useCallback(async () => {
    if (!user) return;
    try {
      await loadFirebase();
      const [apSnap, wSnap] = await Promise.all([
        firebase_db.get(firebase_db.ref(db, `apontamentos/${user.uid}`)),
        firebase_db.get(firebase_db.ref(db, `workers/${user.uid}`)),
      ]);
      setData({
        apontamentos: apSnap.exists() ? apSnap.val() : {},
        workers: wSnap.exists() ? wSnap.val() : {},
      });
    } catch {}
  }, [user]);

  useEffect(() => {
    const initAuth = async () => {
      await loadFirebase();
      firebase_auth.onAuthStateChanged(auth, async (u) => {
        if (u) {
          const snap = await firebase_db.get(firebase_db.ref(db, `users/${u.uid}`));
          const userData = { uid: u.uid, email: u.email, ...(snap.exists() ? snap.val() : {}) };
          setUser(userData);
          setIsPremium(userData.plan === "premium");
        }
        setLoading(false);
      });
    };
    initAuth().catch(() => setLoading(false));
  }, []);

  useEffect(() => { if (user) refreshData(); }, [user, refreshData]);

  const onLogin = (u) => {
    setUser(u);
    setIsPremium(u.plan === "premium");
  };

  const onLogout = async () => {
    await loadFirebase();
    await firebase_auth.signOut(auth);
    setUser(null);
    setData({ apontamentos: {}, workers: {} });
    setTab("home");
  };

  if (loading) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: G.verde }}>
      <Icon name="leaf" size={48} color={G.amarelo} />
      <div className="spin" style={{ width: 32, height: 32, borderRadius: "50%", border: "3px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", marginTop: 24 }} />
    </div>
  );

  if (!user) return <LoginScreen onLogin={onLogin} onRegister={onLogin} />;

  // Painel ADM
  if (user.email === ADMIN_EMAIL) return <AdminPanel adminUser={user} onLogout={onLogout} />;

  // Bloquear acesso se conta bloqueada pelo ADM
  if (user.blocked) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: G.verde, padding: 32, textAlign: "center" }}>
      <style>{css}</style>
      <Icon name="lock" size={56} color={G.amarelo} />
      <h2 style={{ color: "#fff", marginTop: 20, fontSize: 22, fontWeight: 800 }}>Acesso bloqueado</h2>
      <p style={{ color: "rgba(255,255,255,0.75)", marginTop: 10, fontSize: 14 }}>Sua conta foi suspensa pelo administrador. Entre em contato para mais informações.</p>
      <Btn variant="secondary" onClick={onLogout} style={{ marginTop: 24 }}>Sair</Btn>
    </div>
  );

  const screens = {
    home: <HomeScreen user={user} setTab={setTab} data={data} isPremium={isPremium} />,
    production: <ProductionScreen user={user} data={data} refreshData={refreshData} isPremium={isPremium} showToast={showToast} onUpgrade={() => setIsPremium(true)} />,
    new: <NewApontamento user={user} data={data} refreshData={refreshData} isPremium={isPremium} showToast={showToast} />,
    payments: <PaymentsScreen user={user} data={data} isPremium={isPremium} onUpgrade={() => setIsPremium(true)} />,
    profile: <ProfileScreen user={user} data={data} onLogout={onLogout} isPremium={isPremium} setIsPremium={setIsPremium} refreshData={refreshData} showToast={showToast} />,
  };

  return (
    <>
      <style>{css}</style>
      <div style={{ maxWidth: 480, margin: "0 auto", minHeight: "100vh", background: G.cinzaClaro, position: "relative" }}>
        {toast && <Toast msg={toast.msg} type={toast.type} />}
        <div className="scrollable" style={{ paddingBottom: 80 }}>
          {screens[tab]}
        </div>
        <BottomNav tab={tab} setTab={setTab} isPremium={isPremium} />
      </div>
    </>
  );
}
