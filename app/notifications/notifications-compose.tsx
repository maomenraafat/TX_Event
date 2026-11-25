"use client";

import { useState } from "react";

const navy = "#0b1f45";
const muted = "#677189";
const border = "#e3e8ef";
const fieldStyle = { boxSizing: "border-box" as const, width: "100%", height: 44, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 12px", color: "#36405a", font: "400 14px var(--font-tajawal), sans-serif", outlineColor: "#0a3f8b" };
const panelStyle = { boxSizing: "border-box" as const, border: `1px solid ${border}`, borderRadius: 16, background: "#fff", padding: "20px 22px", boxShadow: "0 1px 3px rgba(15,23,41,.06)" };

function PanelHeading({ title, detail }: { title: string; detail: string }) {
  return <div style={{ display: "grid", gap: 6, marginBottom: 18 }}><h2 style={{ margin: 0, color: navy, fontSize: 16, fontWeight: 700, lineHeight: "20px" }}>{title}</h2><p style={{ margin: 0, color: muted, fontSize: 12, lineHeight: "18px" }}>{detail}</p></div>;
}

function Field({ label, value, hint, error, onChange, dir, placeholder }: { label: string; value: string; hint?: string; error?: string; onChange?: (value: string) => void; dir?: "rtl"; placeholder?: string }) {
  return <label style={{ display: "grid", minWidth: 0, gap: 7, color: "#36405a", fontSize: 13, fontWeight: 700, lineHeight: "18px" }}><span dir={dir}>{label}</span><input dir={dir} value={value} placeholder={placeholder} onChange={onChange ? (event) => onChange(event.target.value) : undefined} readOnly={!onChange} style={{ ...fieldStyle, borderColor: error ? "#ef2929" : "#c2cad6", color: "#101828", textAlign: dir ? "right" : "left" }} />{error ? <span style={{ color: "#dc2626", fontSize: 12, fontWeight: 400, lineHeight: "18px" }}>ⓘ {error}</span> : hint ? <span style={{ color: "#7a879f", fontSize: 12, fontWeight: 400, lineHeight: "18px" }}>{hint}</span> : null}</label>;
}

function ShieldIcon() {
  return <svg aria-hidden="true" viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="#0a3f8b" strokeWidth="1.5" strokeLinejoin="round"><path d="M9 2 14.5 4v4.2c0 3.2-2.2 5.4-5.5 7-3.3-1.6-5.5-3.8-5.5-7V4z"/></svg>;
}

export default function NotificationsCompose() {
  const [englishTitle, setEnglishTitle] = useState("Workshop seats available");
  const [arabicTitle, setArabicTitle] = useState("");
  const [englishMessage, setEnglishMessage] = useState("12 seats left in Hands-on: event analytics, 12:15 today.");
  const [arabicMessage, setArabicMessage] = useState("تبقى 12 مقعدًا في ورشة تحليلات الفعاليات اليوم 12:15.");
  const [push, setPush] = useState(true);
  const [email, setEmail] = useState(true);
  const [timing, setTiming] = useState("schedule");
  const [alertVisible, setAlertVisible] = useState(true);
  const [notice, setNotice] = useState("");
  const hasTitleError = !arabicTitle.trim();

  const save = (schedule: boolean) => {
    if (schedule && hasTitleError) { setAlertVisible(true); setNotice("Add the Arabic title before scheduling."); return; }
    setAlertVisible(false);
    setNotice(schedule ? "Notification scheduled for 13 Mar at 09:00." : "Draft saved.");
  };
  const discard = () => {
    setEnglishTitle("Workshop seats available"); setArabicTitle("");
    setEnglishMessage("12 seats left in Hands-on: event analytics, 12:15 today.");
    setArabicMessage("تبقى 12 مقعدًا في ورشة تحليلات الفعاليات اليوم 12:15.");
    setPush(true); setEmail(true); setTiming("schedule"); setAlertVisible(true); setNotice("Draft changes discarded.");
  };

  return <main style={{ color: "#101828", fontFamily: "var(--font-tajawal), sans-serif" }}>
    <header style={{ display: "flex", minHeight: 86, alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 16 }}>
      <div style={{ display: "grid", gap: 8 }}><p style={{ margin: 0, color: muted, fontSize: 13, lineHeight: "16px" }}>Notifications <span style={{ padding: "0 5px" }}>/</span> Compose</p><h1 style={{ margin: 0, color: navy, fontSize: 26, fontWeight: 700, lineHeight: "31px" }}>Compose message</h1><p style={{ margin: 0, color: muted, fontSize: 14, lineHeight: "18px" }}>Draft · Omar K. · recipients are counted after consent filters</p></div>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 7, flex: "0 0 auto", borderRadius: 999, background: "#f0f3f7", padding: "7px 12px", color: "#475569", fontSize: 13, fontWeight: 700 }}>✎ Draft</span>
    </header>

    {alertVisible && <section role="alert" style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: 20, borderRadius: 14, background: "#fee2e2", padding: "14px 16px", color: "#101828" }}><svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none" style={{ flex: "0 0 20px", marginTop: 1 }}><circle cx="10" cy="10" r="8.5" stroke="#B91C1C" strokeWidth="1.5"/><path d="m7 7 6 6m0-6-6 6" stroke="#B91C1C" strokeWidth="1.5" strokeLinecap="round"/></svg><div style={{ display: "grid", gap: 5, flex: 1 }}><strong style={{ fontSize: 14, lineHeight: "22px" }}>1 field needs attention</strong><span style={{ color: "#36405a", fontSize: 14, lineHeight: "22px" }}>Arabic title is missing — add it or choose English as fallback. Your input is kept.</span></div><button type="button" aria-label="Dismiss alert" onClick={() => setAlertVisible(false)} style={{ border: 0, background: "transparent", color: muted, fontSize: 20, lineHeight: "20px", cursor: "pointer" }}>×</button></section>}

    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.86fr) minmax(280px, 1fr)", alignItems: "start", gap: 20 }}>
      <div style={{ display: "grid", gap: 20, minWidth: 0 }}>
        <section style={panelStyle}><PanelHeading title="Audience" detail="OP-002 · consented segments only"/><div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", columnGap: 20, rowGap: 18 }}><Field label="Event" value="Future Founders Summit 2026" hint="Current event"/><Field label="Pass types" value="Engage, Business" hint="Any combination"/><Field label="Segment" value="Saved session: Hands-on analytics" hint="Consented segments only"/><Field label="Purpose *" value="Event operations" hint="Operations · Marketing – sets which consent applies (RG-006)"/></div></section>

        <section style={panelStyle}><PanelHeading title="Channels" detail="OP-001"/><div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 14 }}><label style={{ display: "flex", alignItems: "center", gap: 10, color: "#36405a", fontSize: 14, lineHeight: "20px", cursor: "pointer" }}><input type="checkbox" checked={push} onChange={(event) => setPush(event.target.checked)} style={{ width: 18, height: 18, accentColor: "#4a7a07" }}/>Push notification · opted-in devices only</label><label style={{ display: "flex", alignItems: "center", gap: 10, color: "#36405a", fontSize: 14, lineHeight: "20px", cursor: "pointer" }}><input type="checkbox" checked={email} onChange={(event) => setEmail(event.target.checked)} style={{ width: 18, height: 18, accentColor: "#4a7a07" }}/>Email · verified emails</label></div></section>

        <section style={panelStyle}><PanelHeading title="Content" detail="Arabic and English (EV-004)"/><div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", columnGap: 20, rowGap: 18 }}>
          <Field label="Title (English) *" value={englishTitle} onChange={setEnglishTitle} hint="Max 60 characters"/>
          <Field label="Title (Arabic) *" value={arabicTitle} onChange={setArabicTitle} placeholder="–" error={hasTitleError ? "Add the Arabic title or choose English fallback" : undefined} dir="rtl"/>
          <label style={{ display: "grid", minWidth: 0, gap: 7, color: "#36405a", fontSize: 13, fontWeight: 700, lineHeight: "18px" }}><span>Message (English) *</span><textarea value={englishMessage} maxLength={160} onChange={(event) => setEnglishMessage(event.target.value)} style={{ ...fieldStyle, height: 44, minHeight: 44, padding: "9px 12px", resize: "none" }}/><span style={{ color: muted, fontSize: 12, lineHeight: "18px", fontWeight: 400 }}>Max 160 characters · {englishMessage.length} / 160</span></label>
          <label dir="rtl" style={{ display: "grid", minWidth: 0, gap: 7, color: "#36405a", fontSize: 13, fontWeight: 700, lineHeight: "18px" }}><span>الرسالة (عربي) *</span><textarea value={arabicMessage} maxLength={160} onChange={(event) => setArabicMessage(event.target.value)} style={{ ...fieldStyle, height: 44, minHeight: 44, padding: "9px 12px", resize: "none", textAlign: "right" }}/><span style={{ color: muted, fontSize: 12, lineHeight: "18px", fontWeight: 400 }}>بحد أقصى 160 حرفًا · {arabicMessage.length} / 160</span></label>
        </div></section>

        <section style={panelStyle}><PanelHeading title="Timing" detail="OP-003"/><div style={{ display: "flex", flexWrap: "wrap", gap: 22, marginBottom: 16 }}><label style={{ display: "flex", alignItems: "center", gap: 8, color: "#36405a", fontSize: 14, cursor: "pointer" }}><input type="radio" name="notification-timing" checked={timing === "now"} onChange={() => setTiming("now")} style={{ width: 18, height: 18, accentColor: "#4a7a07" }}/>Send now</label><label style={{ display: "flex", alignItems: "center", gap: 8, color: "#36405a", fontSize: 14, cursor: "pointer" }}><input type="radio" name="notification-timing" checked={timing === "schedule"} onChange={() => setTiming("schedule")} style={{ width: 18, height: 18, accentColor: "#4a7a07" }}/>Schedule · 13 Mar 09:00</label></div><Field label="Time zone *" value="Africa/Cairo (GMT+2)" hint="Event time zone"/></section>
      </div>

      <aside style={{ display: "grid", gap: 20 }}>
        <section style={panelStyle}><PanelHeading title="Recipients" detail="After consent & duplicate filters"/><div style={{ display: "grid", gap: 0, color: "#36405a", fontSize: 14, lineHeight: "22px" }}><div style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "0 0 14px" }}><span>Matching pass / segment</span><b style={{ color: "#101828", fontSize: 14, lineHeight: "22px", fontWeight: 500 }}>412</b></div><div style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "14px 0", borderTop: `1px solid ${border}` }}><span>Without consent / opt-in</span><span style={{ color: muted }}>−62</span></div><div style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "14px 0", borderTop: `1px solid ${border}` }}><span>Duplicates removed</span><span style={{ color: muted }}>−0</span></div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, paddingTop: 14, borderTop: `1px solid ${border}`, color: navy }}><span style={{ fontWeight: 500 }}>Will receive</span><strong style={{ fontSize: 20 }}>350</strong></div></div></section>
        <section style={panelStyle}><PanelHeading title="Delivery rules" detail="OP-003 · always on"/><div style={{ display: "grid", gap: 17 }}>{["Queue retries on failure", "Duplicate suppression", "Rate limits per channel", "Delivery state tracked per recipient"].map((rule) => <div key={rule} style={{ display: "flex", alignItems: "center", gap: 10, color: "#36405a", fontSize: 14, lineHeight: "22px" }}><ShieldIcon/>{rule}</div>)}</div></section>
      </aside>
    </div>

    <footer style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 14, marginTop: 20, border: `1px solid ${border}`, borderRadius: 14, background: "#fff", padding: "14px 20px", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}><span style={{ color: hasTitleError ? "#dc2626" : muted, fontSize: 13 }}>{hasTitleError ? "⚠ 1 error · Arabic title missing" : "✓ Ready to send"}</span><div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}><button type="button" onClick={discard} style={{ height: 40, border: 0, borderRadius: 8, background: "transparent", padding: "0 14px", color: "#4a7a07", font: "700 13px var(--font-tajawal), sans-serif", cursor: "pointer" }}>Discard</button><button type="button" onClick={() => save(false)} style={{ height: 40, border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", padding: "0 16px", color: "#36405a", font: "700 13px var(--font-tajawal), sans-serif", cursor: "pointer" }}>Save draft</button><button type="button" onClick={() => save(true)} style={{ height: 40, border: 0, borderRadius: 9, background: "#4a7a07", padding: "0 18px", color: "#fff", font: "700 13px var(--font-tajawal), sans-serif", cursor: "pointer" }}>Schedule</button></div></footer>
    {notice && <button type="button" onClick={() => setNotice("")} style={{ position: "fixed", zIndex: 60, right: 24, bottom: 24, border: `1px solid ${border}`, borderRadius: 10, background: "#fff", padding: "12px 16px", color: "#36405a", font: "500 14px var(--font-tajawal), sans-serif", boxShadow: "0 4px 18px rgba(15,23,41,.12)", cursor: "pointer" }}>{notice} ×</button>}
    <style jsx>{`@media(max-width: 850px){main > div{grid-template-columns:minmax(0,1fr)!important}} @media(max-width: 580px){main > div > div > section > div[style*="grid-template-columns"]{grid-template-columns:minmax(0,1fr)!important} main > div > aside{grid-row:1}}`}</style>
  </main>;
}
