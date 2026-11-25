"use client";

import { useState } from "react";
import { ActionButton } from "../components/action-button";

const tabs = ["Status & guardrails", "Knowledge sources", "FAQ", "Fallback & handoff", "Diagnostics"] as const;
type Tab = typeof tabs[number];

function TinyIcon({ kind }: { kind: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" {...common}>
    {kind === "spark" && <><path d="m10 2 1.3 5.2L16 9l-4.7 1.7L10 16l-1.3-5.3L4 9l4.7-1.8L10 2Z"/><path d="m16 13 .7 2.3L19 16l-2.3.7L16 19l-.7-2.3L13 16l2.3-.7L16 13Z"/></>}
    {kind === "check" && <path d="m4 10 4 4 8-8"/>}
    {kind === "link" && <><path d="M8 12a4 4 0 0 0 5.7 0l2-2A4 4 0 0 0 10 4.3L8.8 5.5"/><path d="M12 8a4 4 0 0 0-5.7 0l-2 2A4 4 0 0 0 10 15.7l1.2-1.2"/></>}
    {kind === "clock" && <><circle cx="10" cy="10" r="7"/><path d="M10 6v4l2.5 1.5"/></>}
    {kind === "globe" && <><circle cx="10" cy="10" r="7"/><path d="M3 10h14M10 3a11 11 0 0 1 0 14M10 3a11 11 0 0 0 0 14"/></>}
    {kind === "shield" && <path d="m10 2 6 2v5c0 4-2.5 6.5-6 9-3.5-2.5-6-5-6-9V4l6-2Z"/>}
    {kind === "lock" && <><rect x="4" y="8" width="12" height="9" rx="1.5"/><path d="M6.5 8V6a3.5 3.5 0 0 1 7 0v2"/></>}
  </svg>;
}

function Toggle({ checked, onChange, disabled = false, label }: { checked: boolean; onChange: () => void; disabled?: boolean; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={onChange} style={{ position: "relative", width: 40, height: 24, flex: "0 0 40px", border: 0, borderRadius: 999, background: checked ? "#4a7a07" : "#e3e8ef", padding: 3, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? .7 : 1 }}><span style={{ position: "absolute", top: 3, left: checked ? 19 : 3, width: 18, height: 18, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 2px rgba(15,23,41,.18)", transition: "left 140ms ease" }}/></button>;
}

const cardStyle = { boxSizing: "border-box" as const, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" };

export default function CopilotClient() {
  const [tab, setTab] = useState<Tab>("Status & guardrails");
  const [copilotEnabled, setCopilotEnabled] = useState(true);
  const [personalContext, setPersonalContext] = useState(true);
  const [modal, setModal] = useState<"preview" | "budget" | null>(null);
  const [notice, setNotice] = useState("");

  return <main style={{ color: "#101828", fontFamily: "var(--font-tajawal), sans-serif" }}>
    <header style={{ display: "flex", minHeight: 86, alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <div style={{ display: "grid", minWidth: 0, gap: 4 }}><p style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#677189", fontSize: 13, fontWeight: 500, lineHeight: "16px" }}>Engagement &amp; AI <span>/</span> AI Copilot</p><h1 style={{ margin: 0, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "31px" }}>AI Copilot</h1><p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "17px" }}>In-app assistant for Future Founders Summit 2026. Answers only from published, event-scoped content with source links (AIC-002, AIC-003).</p></div>
      <ActionButton variant="secondary" onClick={() => setModal("preview")}>View in app (preview)</ActionButton>
    </header>

    <nav aria-label="Copilot settings" style={{ display: "flex", height: 36, gap: 18, overflowX: "auto", borderBottom: "1px solid #e3e8ef", marginBottom: 20 }}>
      {tabs.map((item) => <button key={item} type="button" onClick={() => setTab(item)} style={{ display: "inline-flex", flex: "0 0 auto", height: 36, alignItems: "center", border: 0, borderBottom: tab === item ? "2px solid #7cbc0e" : "2px solid transparent", background: "transparent", padding: "0 4px 8px", color: tab === item ? "#0b1f45" : "#677189", fontFamily: "inherit", fontSize: 14, lineHeight: "22px", fontWeight: 500, cursor: "pointer" }}>{item}</button>)}
    </nav>

    {tab === "Status & guardrails" ? <>
      <section aria-label="Copilot metrics" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 16, marginBottom: 20 }}>
        {[
          { title: "Questions today", value: "1,920", badge: "AR 58%", note: "Arabic / English (AIC-001)", icon: "spark" },
          { title: "Grounded answers", value: "96%", badge: "target", note: "cite a published source (§2.4)", icon: "check" },
          { title: "Fallbacks", value: "74", badge: "3.9%", note: "sent to Help page (DEC-M8-02)", icon: "link" },
          { title: "Latency p95", value: "6.2 s", badge: "≤ 10 s", note: "NFR-04", icon: "clock" },
        ].map((metric, index) => <article key={metric.title} style={{ ...cardStyle, minWidth: 0, minHeight: 132, padding: 18 }}><div style={{ display: "flex", alignItems: "center", gap: 9, color: "#677189", fontSize: 14, lineHeight: "22px" }}><span style={{ display: "grid", width: 36, height: 36, flex: "0 0 36px", placeItems: "center", borderRadius: 9, background: "#f0f3f7", color: "#0a3f8b" }}><TinyIcon kind={metric.icon}/></span>{metric.title}</div><strong style={{ display: "block", marginTop: 6, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "34px" }}>{metric.value}</strong><div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 6, color: "#677189", fontSize: 12, lineHeight: "18px", whiteSpace: "nowrap" }}><span style={{ borderRadius: 999, background: index === 1 || index === 3 ? "#dcfce7" : "#f0f3f7", padding: "3px 7px", color: index === 1 || index === 3 ? "#15803d" : "#475569", fontSize: 10.5, fontWeight: 700 }}>{index === 1 || index === 3 ? "● " : "● "}{metric.badge}</span><span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{metric.note}</span></div></article>)}
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.86fr) minmax(300px, 1fr)", alignItems: "start", gap: 16 }}>
        <article style={{ ...cardStyle, padding: 20 }}>
          <header style={{ marginBottom: 14 }}><h2 style={{ margin: 0, color: "#0b1f45", fontSize: 16, fontWeight: 700, lineHeight: "20px" }}>Copilot mode</h2><p style={{ margin: "5px 0 0", color: "#677189", fontSize: 12, lineHeight: "18px" }}>DEC-M8-01 · AIC-008, AIC-009</p></header>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center", gap: 12, minHeight: 62, borderBottom: "1px solid #e3e8ef", padding: "8px 0" }}><div><p style={{ margin: 0, color: "#101828", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}>Copilot enabled for this event</p><p style={{ margin: "4px 0 0", color: "#677189", fontSize: 12, lineHeight: "18px" }}>When off, attendees see regular app search instead (Proposed).</p></div><Toggle checked={copilotEnabled} onChange={() => setCopilotEnabled(!copilotEnabled)} label="Enable Copilot for this event"/></div>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center", gap: 12, minHeight: 58, borderBottom: "1px solid #e3e8ef", padding: "8px 0" }}><div><p style={{ display: "flex", alignItems: "center", gap: 6, margin: 0, color: "#101828", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}>Answer-only mode (first release) <TinyIcon kind="lock"/><span style={{ color: "#677189", fontSize: 11 }}>Locked</span></p><p style={{ margin: "4px 0 0", color: "#677189", fontSize: 12, lineHeight: "18px" }}>Copilot answers questions with sources. It does not save sessions, send meeting requests, buy tickets or issue refunds.</p></div><Toggle checked={false} onChange={() => {}} disabled label="Answer-only mode is locked"/></div>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center", gap: 12, minHeight: 70, borderBottom: "1px solid #e3e8ef", padding: "8px 0" }}><div><p style={{ margin: 0, color: "#101828", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}>Personal context (my ticket, agenda, meetings)</p><p style={{ margin: "4px 0 0", color: "#677189", fontSize: 12, lineHeight: "18px" }}>Read-only, identity-checked lookups (§7.2). Eligibility, prices and capacity come from backend APIs, not the model (AIC-004).</p></div><Toggle checked={personalContext} onChange={() => setPersonalContext(!personalContext)} label="Enable personal context"/></div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, paddingTop: 12, color: "#36405a", fontSize: 14, lineHeight: "22px" }}><span style={{ color: "#0a3f8b" }}><TinyIcon kind="globe"/></span>Arabic and English questions and answers (AIC-001). Answers follow the attendee’s app language.</div>
        </article>

        <div style={{ display: "grid", gap: 16 }}>
          <article style={{ ...cardStyle, padding: 20 }}><h2 style={{ margin: 0, color: "#0b1f45", fontSize: 16, fontWeight: 700, lineHeight: "20px" }}>AI budget for this event</h2><p style={{ margin: "5px 0 14px", color: "#677189", fontSize: 12, lineHeight: "18px" }}>Set by the platform team · changes need their approval</p><div style={{ display: "flex", gap: 24, marginBottom: 12 }}><div><small style={{ display: "block", color: "#677189", fontSize: 12, lineHeight: "18px" }}>Monthly cap</small><b style={{ display: "block", marginTop: 4, color: "#0b1f45", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}>EGP 12,000</b></div><div><small style={{ display: "block", color: "#677189", fontSize: 12, lineHeight: "18px" }}>Used this month</small><b style={{ display: "block", marginTop: 4, color: "#0b1f45", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}>EGP 7,450</b></div></div><div style={{ height: 8, overflow: "hidden", borderRadius: 999, background: "#e3e8ef" }}><span style={{ display: "block", width: "62%", height: "100%", borderRadius: 999, background: "#0a3f8b" }}/></div><p style={{ margin: "8px 0 14px", color: "#677189", fontSize: 12, lineHeight: "18px" }}>62% used · resets 1 Apr</p><button type="button" onClick={() => setModal("budget")} style={{ width: "100%", height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", color: "#36405a", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Request a change</button></article>
          <article style={{ ...cardStyle, padding: 20 }}><h2 style={{ margin: 0, color: "#0b1f45", fontSize: 16, fontWeight: 700, lineHeight: "20px" }}>Always enforced</h2><p style={{ margin: "5px 0 14px", color: "#677189", fontSize: 12, lineHeight: "18px" }}>Not configurable</p><div style={{ display: "grid", gap: 14 }}>{["Only published, event-scoped content", "Every answer links its source", "No payments, refunds or bookings from chat", "Handoff to Help page when unsure"].map((rule) => <div key={rule} style={{ display: "flex", alignItems: "center", gap: 9, color: "#36405a", fontSize: 14, lineHeight: "22px" }}><span style={{ display: "grid", color: "#0a3f8b" }}><TinyIcon kind="shield"/></span>{rule}</div>)}</div></article>
        </div>
      </section>
    </> : <section style={{ ...cardStyle, padding: 24 }}><h2 style={{ margin: 0, color: "#0b1f45", fontSize: 18 }}>{tab}</h2><p style={{ margin: "8px 0 0", color: "#677189", fontSize: 14 }}>Settings and records for {tab.toLowerCase()} will appear here.</p></section>}

    {modal && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }} style={{ position: "fixed", zIndex: 50, inset: 0, display: "grid", placeItems: "center", background: "rgba(11,31,69,.35)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="copilot-dialog-title" style={{ width: "min(100%, 440px)", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}><h2 id="copilot-dialog-title" style={{ margin: 0, color: "#0b1f45", fontSize: 20 }}>{modal === "preview" ? "Copilot preview" : "Request a budget change"}</h2><p style={{ color: "#677189", fontSize: 14, lineHeight: "20px" }}>{modal === "preview" ? "Preview the in-app assistant for Future Founders Summit 2026." : "Budget changes are reviewed by the platform team."}</p>{modal === "preview" ? <div style={{ borderRadius: 12, background: "#f7f9fb", padding: 16, color: "#36405a", fontSize: 14 }}>Hi! Ask me about published event information, sessions, venues, or your ticket.</div> : <label style={{ display: "grid", gap: 7, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Requested monthly cap<input placeholder="EGP amount" style={{ height: 42, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 10, padding: "0 12px", font: "400 14px var(--font-tajawal), sans-serif" }}/></label>}<div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 22 }}><button type="button" onClick={() => setModal(null)} style={{ height: 40, border: 0, background: "transparent", padding: "0 12px", color: "#4a7a07", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Close</button>{modal === "budget" && <ActionButton variant="primary" onClick={() => { setModal(null); setNotice("Budget change request submitted for review."); }}>Send request</ActionButton>}</div></section></div>}
    {notice && <button type="button" onClick={() => setNotice("")} style={{ position: "fixed", zIndex: 60, right: 24, bottom: 24, border: "1px solid #e3e8ef", borderRadius: 10, background: "#fff", padding: "12px 16px", color: "#36405a", font: "inherit", boxShadow: "0 4px 18px rgba(15,23,41,.12)", cursor: "pointer" }}>{notice} ×</button>}
  </main>;
}
