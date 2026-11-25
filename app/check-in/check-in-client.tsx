"use client";

import { useState } from "react";
import { ActionButton } from "../components/action-button";

const decisions = [
  { name: "Valid entry", count: "1,284", last: "14:31", tone: "success" },
  { name: "Duplicate", count: "41", last: "14:28", tone: "warning" },
  { name: "Revoked", count: "6", last: "13:50", tone: "error" },
  { name: "Wrong event", count: "20", last: "14:02", tone: "error" },
  { name: "Wrong zone", count: "12", last: "14:20", tone: "warning" },
  { name: "Quota reached", count: "5", last: "12:40", tone: "warning" },
] as const;

const zones = [
  { zone: "Main entrance · Z1", admitted: "1,140", devices: "6", status: "Online" },
  { zone: "Investor lounge", admitted: "62", devices: "1", status: "Online" },
  { zone: "Workshop Lab 1", admitted: "18", devices: "1", status: "Offline" },
  { zone: "Startup tent", admitted: "64", devices: "2", status: "Online" },
];

const devices = [
  { tone: "warning", text: "Gate B-02 · offline 31 min · 37 scans queued locally · bundle expires 16:00" },
  { tone: "warning", text: "Lab 1-01 · offline 6 min · 4 scans queued" },
  { tone: "info", text: "Gate A-05 · bundle expires in 20 min — refresh when online" },
];

const tabs = ["Overview", "Scan log", "Devices & assignment", "Offline sync & conflicts"] as const;
type Tab = typeof tabs[number];

function StatusPill({ label, tone }: { label: string; tone: "success" | "warning" | "error" | "info" | "neutral" }) {
  const colors = {
    success: ["#dcfce7", "#15803d"], warning: ["#fff2c2", "#b45309"], error: ["#fee2e2", "#dc2626"], info: ["#dbeafe", "#2563eb"], neutral: ["#f0f3f7", "#475569"],
  };
  const [background, color] = colors[tone];
  return <span style={{ display: "inline-flex", minHeight: 24, alignItems: "center", gap: 6, borderRadius: 999, background, padding: "2px 10px", color, fontSize: 13, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><i style={{ width: 6, height: 6, borderRadius: "50%", background: color }}/>{label}</span>;
}

function MetricIcon({ icon }: { icon: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" {...common}>
    {icon === "people" && <><circle cx="8" cy="6" r="2.5"/><path d="M3 16v-1a5 5 0 0 1 10 0v1M14 4a2.5 2.5 0 0 1 0 5m1 2a3.5 3.5 0 0 1 2 3v2"/></>}
    {icon === "scan" && <path d="M7 3H5a2 2 0 0 0-2 2v2m10-4h2a2 2 0 0 1 2 2v2M3 13v2a2 2 0 0 0 2 2h2m6 0h2a2 2 0 0 0 2-2v-2M6 10h8"/>}
    {icon === "x" && <path d="m5 5 10 10M15 5 5 15"/>}
    {icon === "wifi" && <><path d="M2.5 7a11 11 0 0 1 15 0M5.5 10a6.5 6.5 0 0 1 9 0M8.3 13a2.5 2.5 0 0 1 3.4 0"/><circle cx="10" cy="16" r=".7" fill="currentColor"/></>}
  </svg>;
}

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>;
}

export default function CheckInClient() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");

  const exportCsv = () => {
    const rows = [["Decision", "Count", "Last scan"], ...decisions.map((item) => [item.name, item.count, item.last])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "check-in-scan-log.csv"; anchor.click(); URL.revokeObjectURL(url);
  };

  return <main style={{ color: "#101828", fontFamily: "var(--font-tajawal), sans-serif" }}>
    <header style={{ display: "flex", minHeight: 86, alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
      <div style={{ display: "grid", minWidth: 0, gap: 8 }}>
        <p style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#677189", fontSize: 13, fontWeight: 500, lineHeight: "16px" }}>Audience &amp; commerce <span>/</span> Check-in</p>
        <h1 style={{ margin: 0, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "31px" }}>Check-in</h1>
        <p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "17px" }}>Day 1 of 3 · live · last updated 14:32. Scanning happens in the staff scanner app; this console monitors and resolves.</p>
      </div>
      <ActionButton variant="secondary" onClick={exportCsv}>Export scan log...</ActionButton>
    </header>

    <nav aria-label="Check-in sections" style={{ display: "flex", height: 36, gap: 20, borderBottom: "1px solid #e3e8ef", marginBottom: 20, overflowX: "auto" }}>
      {tabs.map((item) => <button key={item} type="button" onClick={() => setTab(item)} style={{ display: "inline-flex", flex: "0 0 auto", height: 36, alignItems: "center", gap: 8, border: 0, borderBottom: tab === item ? "2px solid #7cbc0e" : "2px solid transparent", background: "transparent", padding: "0 4px 8px", color: tab === item ? "#0b1f45" : "#677189", fontFamily: "inherit", fontSize: 14, lineHeight: "22px", fontWeight: 500, cursor: "pointer" }}>{item}{item === "Offline sync & conflicts" && <small style={{ borderRadius: 999, background: "#f0f3f7", padding: "2px 6px", color: "#677189", fontSize: 10.5 }}>3</small>}</button>)}
    </nav>

    {tab === "Overview" ? <>
      <section aria-label="Check-in overview" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 20, marginBottom: 20 }}>
        {[
          { title: "Admissions", value: "1,284", note: "of 2,105 active tickets", badge: "61%", icon: "people", tone: "neutral" as const },
          { title: "Scans", value: "1,368", note: "online + synced offline", badge: "", icon: "scan", tone: "neutral" as const },
          { title: "Denied", value: "84", note: "see decision codes", badge: "6%", icon: "x", tone: "error" as const },
          { title: "Conflicts to review", value: "3", note: "from 2 devices (CK-006)", badge: "Offline", icon: "wifi", tone: "warning" as const },
        ].map((item) => <article key={item.title} style={{ boxSizing: "border-box", minWidth: 0, minHeight: 159, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#677189", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}><span style={{ display: "grid", width: 40, height: 40, flex: "0 0 40px", placeItems: "center", borderRadius: 10, background: "#f0f3f7", color: "#0a3f8b" }}><MetricIcon icon={item.icon}/></span>{item.title}</div>
          <strong style={{ display: "block", marginTop: 8, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "31px" }}>{item.value}</strong>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, color: "#677189", fontSize: 12, lineHeight: "16px", whiteSpace: "nowrap" }}>{item.badge && <StatusPill label={item.badge} tone={item.tone}/>}<span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{item.note}</span></div>
        </article>)}
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", alignItems: "start", gap: 20, marginBottom: 20 }}>
        <article style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
          <header style={{ minHeight: 80, boxSizing: "border-box", borderBottom: "1px solid #e3e8ef", padding: "18px 22px" }}><h2 style={{ margin: 0, color: "#0b1f45", fontSize: 16, fontWeight: 700, lineHeight: "20px" }}>Scans by decision code</h2><p style={{ margin: "6px 0 0", color: "#677189", fontSize: 12, lineHeight: "16px" }}>CK-002</p></header>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}><thead><tr style={{ height: 42, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}><th style={{ padding: "0 16px" }}>DECISION</th><th style={{ padding: "0 16px" }}>COUNT</th><th style={{ padding: "0 16px" }}>LAST</th></tr></thead><tbody>{decisions.map((item) => <tr key={item.name} style={{ height: 41, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}><td style={{ padding: "0 16px" }}><StatusPill label={item.name} tone={item.tone}/></td><td style={{ padding: "0 16px" }}>{item.count}</td><td style={{ padding: "0 16px" }}>{item.last}</td></tr>)}</tbody></table>
        </article>
        <article style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
          <header style={{ minHeight: 80, boxSizing: "border-box", borderBottom: "1px solid #e3e8ef", padding: "18px 22px" }}><h2 style={{ margin: 0, color: "#0b1f45", fontSize: 16, fontWeight: 700, lineHeight: "20px" }}>By zone / session</h2><p style={{ margin: "6px 0 0", color: "#677189", fontSize: 12, lineHeight: "16px" }}>Assigned devices per zone (CK-001)</p></header>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}><thead><tr style={{ height: 42, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>{["ZONE / SESSION", "ADMITTED", "DEVICES", "STATUS"].map((heading) => <th key={heading} style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{heading}</th>)}</tr></thead><tbody>{zones.map((item) => <tr key={item.zone} style={{ height: 51, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{item.zone}</td><td style={{ padding: "0 14px" }}>{item.admitted}</td><td style={{ padding: "0 14px" }}>{item.devices}</td><td style={{ padding: "0 14px" }}><StatusPill label={item.status} tone={item.status === "Online" ? "success" : "warning"}/></td></tr>)}</tbody></table>
        </article>
      </section>

      <section style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: "20px 22px", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
        <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 14 }}><div><h2 style={{ margin: 0, color: "#0b1f45", fontSize: 16, fontWeight: 700, lineHeight: "20px" }}>Devices needing attention</h2><p style={{ margin: "6px 0 0", color: "#677189", fontSize: 12, lineHeight: "16px" }}>CK-005 · CK-006</p></div><button type="button" onClick={() => setTab("Devices & assignment")} style={{ border: 0, background: "transparent", color: "#4a7a07", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>View all&nbsp; →</button></header>
        {devices.map((device) => <div key={device.text} style={{ display: "flex", minHeight: 64, alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", color: "#101828", fontSize: 14, fontWeight: 400, lineHeight: "22px" }}><span style={{ color: device.tone === "info" ? "#2563eb" : "#b45309", fontSize: 16 }}>{device.tone === "info" ? "ⓘ" : "⚠"}</span><span style={{ flex: 1 }}>{device.text}</span><button type="button" onClick={() => setNotice(device.text)} style={{ border: 0, background: "transparent", color: "#4a7a07", fontFamily: "inherit", fontSize: 13, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap", cursor: "pointer" }}>Open device</button></div>)}
      </section>
    </> : <section style={{ border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 }}><label style={{ display: "flex", width: 300, height: 40, alignItems: "center", gap: 10, borderRadius: 10, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label="Search check-in records" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${tab.toLowerCase()}...`} style={{ width: "100%", border: 0, outline: 0, background: "transparent", color: "#36405a", font: "400 14px var(--font-tajawal), sans-serif" }}/></label><ActionButton variant="secondary" onClick={exportCsv}>Export</ActionButton></div>
      <p style={{ margin: 0, color: "#677189", fontSize: 14 }}>{tab === "Scan log" ? "Scan decisions are monitored in real time. Use the overview to review the latest decision codes." : tab === "Devices & assignment" ? "Assigned scanner devices and zone coverage are shown in the overview." : "Three sync conflicts need review across two offline devices."}</p>
    </section>}
    {notice && <button type="button" onClick={() => setNotice("")} style={{ position: "fixed", zIndex: 30, right: 24, bottom: 24, border: "1px solid #e3e8ef", borderRadius: 10, background: "#fff", padding: "12px 16px", color: "#36405a", font: "inherit", boxShadow: "0 4px 18px rgba(15,23,41,.12)", cursor: "pointer" }}>{notice} ×</button>}
  </main>;
}
