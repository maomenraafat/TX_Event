"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { getAdminEventAttendee, updateAdminEventAttendee, type AdminAttendee } from "../../services/events-service";

const css = String.raw`.attendee-profile{color:#101828;font-family:var(--font-tajawal),sans-serif}
.ap-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:16px}.ap-breadcrumb{margin:0 0 6px;color:#677189;font-size:12px;line-height:18px}.ap-head h1{margin:0;color:#0e1c3d;font-size:26px;font-weight:700;line-height:34px}.ap-meta{margin:4px 0 0;color:#677189;font-size:12px;line-height:18px}.ap-status{display:inline-flex;align-items:center;gap:6px;border-radius:999px;background:#dceaff;padding:5px 10px;color:#2563eb;font-size:13px;font-weight:700;line-height:18px}.ap-status:before{width:6px;height:6px;border-radius:50%;background:currentColor;content:""}.ap-tabs{display:flex;height:36px;gap:20px;overflow-x:auto;border-bottom:1px solid #e3e8ef;margin-bottom:20px}.ap-tabs button{height:36px;flex:0 0 auto;border:0;border-bottom:2px solid transparent;background:transparent;padding:0 4px 8px;color:#677189;font:500 14px/22px var(--font-tajawal),sans-serif;cursor:pointer;white-space:nowrap}.ap-tabs button[aria-current=page]{border-bottom-color:#db6714;color:#0e1c3d}.ap-grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(260px,1fr);align-items:start;gap:16px}.ap-main,.ap-side{display:grid;min-width:0;gap:16px}.ap-card{min-width:0;overflow:hidden;border:1px solid #e3e8ef;border-radius:14px;background:#fff;padding:16px;box-shadow:0 1px 3px rgba(15,23,41,.05)}.ap-card-title{display:grid;gap:3px;margin-bottom:14px}.ap-card-title h2{margin:0;color:#0e1c3d;font-size:16px;font-weight:700;line-height:24px}.ap-card-title p{margin:0;color:#7b879f;font-size:12px;line-height:18px}.ap-profile-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 20px}.ap-value{display:grid;gap:5px;min-width:0}.ap-value small{color:#7b879f;font-size:12px;line-height:18px}.ap-value span{color:#101828;font-size:14px;line-height:22px;overflow-wrap:anywhere}.ap-table{width:100%;border-collapse:collapse;text-align:left}.ap-table th{height:34px;border-bottom:1px solid #e3e8ef;background:#f7f9fb;padding:0 12px;color:#677189;font-size:11px;font-weight:700;line-height:16px;letter-spacing:.06em;text-align:left}.ap-table td{height:43px;border-bottom:1px solid #e3e8ef;padding:8px 12px;color:#101828;font-size:14px;line-height:22px}.ap-table tr:last-child td{border-bottom:0}.ap-consent{display:inline-flex;align-items:center;gap:6px;border-radius:999px;background:#dcfce7;padding:3px 9px;color:#15803d;font-size:13px;font-weight:700;line-height:18px}.ap-consent--off{background:#eef2f6;color:#475467}.ap-error{border:1px solid #f3c6c6;border-radius:10px;background:#fff5f5;padding:14px;color:#9f2525;font-size:14px;line-height:22px}.ap-loading{color:#677189;font-size:14px;line-height:22px}.ap-empty-tab{min-height:170px;display:grid;place-items:center;color:#677189;font-size:14px;line-height:22px}@media(max-width:850px){.ap-grid{grid-template-columns:1fr}}@media(max-width:600px){.ap-head{align-items:flex-start;flex-direction:column}.ap-profile-grid{grid-template-columns:1fr;gap:12px}}`;

const tabs = ["Profile", "Tickets & orders", "Check-ins", "Consents", "Meetings", "Activity log"];
const editInputStyle = {
  boxSizing: "border-box" as const,
  width: "100%",
  minHeight: 40,
  border: "1px solid #c2cad6",
  borderRadius: 9,
  background: "#fff",
  padding: "9px 11px",
  color: "#101828",
  font: "400 14px/22px var(--font-tajawal),sans-serif",
};

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function display(value: unknown, fallback = "—"): string {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map((item) => display(item, "")).filter(Boolean).join(", ") || fallback;
  const nested = record(value);
  return nested ? display(nested.name ?? nested.label ?? nested.title ?? nested.key ?? nested.value, fallback) : fallback;
}

function getArray(source: AdminAttendee, ...keys: string[]): unknown[] {
  for (const key of keys) if (Array.isArray(source[key])) return source[key] as unknown[];
  return [];
}

export default function AttendeeProfile({ userId }: { userId: string }) {
  const [activeTab, setActiveTab] = useState("Profile");
  const [eventId, setEventId] = useState("");
  const [attendee, setAttendee] = useState<AdminAttendee | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [notice, setNotice] = useState("");
  const [reason, setReason] = useState("");
  const [editFullName, setEditFullName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editHeadline, setEditHeadline] = useState("");
  const [editLanguage, setEditLanguage] = useState<"en" | "ar">("en");
  const [editAnswers, setEditAnswers] = useState("{}");

  useEffect(() => setEventId(window.sessionStorage.getItem("tx-events-active-event-id") ?? ""), []);
  useEffect(() => {
    if (!eventId || !userId) {
      setLoading(false);
      if (!eventId) setError("Choose an event before viewing attendee details.");
      return;
    }
    let active = true;
    setLoading(true);
    getAdminEventAttendee(eventId, userId).then((result) => {
      if (!active) return;
      if (result.status === "loaded") {
        setAttendee(result.attendee);
        setError("");
      } else {
        const messages: Record<string, string> = {
          not_signed_in: "Sign in to view attendee details.",
          session_expired: "Your session expired. Sign in again.",
          no_event_role: "You do not have access to this attendee or event.",
          forbidden: "Your role does not allow you to view attendee details.",
          not_configured: "The API is not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t reach the attendee service. Please try again.",
          error: "We couldn’t load attendee details. Please try again.",
        };
        setAttendee(null);
        setError(messages[result.status]);
      }
      setLoading(false);
    }).catch(() => {
      if (!active) return;
      setAttendee(null);
      setError("We couldn’t load attendee details. Please try again.");
      setLoading(false);
    });
    return () => { active = false; };
  }, [eventId, userId]);

  const user = useMemo(() => record(attendee?.user) ?? record(attendee?.profile) ?? attendee, [attendee]);
  const fullName = display(user?.fullName ?? user?.name, "Attendee");
  const consents = getArray(attendee ?? {}, "consents", "consentStates");
  const tickets = getArray(attendee ?? {}, "tickets", "passes", "registrations");
  const fields = [
    ["Full name", user?.fullName ?? user?.name], ["Email", user?.email],
    ["Phone", user?.phoneNumber ?? user?.phone], ["Headline", user?.headline], ["Company", user?.company],
    ["Role", user?.jobTitle ?? user?.role], ["Interests", user?.interests],
    ["Preferred language", user?.preferredLanguage ?? user?.language],
  ] as const;

  function startCorrection() {
    setEditFullName(display(user?.fullName ?? user?.name, ""));
    setEditPhone(display(user?.phoneNumber ?? user?.phone, ""));
    setEditHeadline(display(user?.headline, ""));
    setEditLanguage((user?.preferredLanguage ?? user?.language) === "ar" ? "ar" : "en");
    const currentAnswers = user?.answers ?? user?.registrationAnswers ?? attendee?.answers ?? {};
    setEditAnswers(JSON.stringify(record(currentAnswers) ?? {}, null, 2));
    setReason("");
    setSaveError("");
    setNotice("");
    setEditing(true);
  }

  async function saveCorrection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!eventId || !attendee) return;
    let answers: Record<string, unknown>;
    try {
      const parsedAnswers: unknown = JSON.parse(editAnswers || "{}");
      const objectAnswers = record(parsedAnswers);
      if (!objectAnswers) throw new Error("Answers must be an object.");
      answers = objectAnswers;
    } catch {
      setSaveError("Registration answers must be valid JSON in an object.");
      return;
    }

    setSaving(true);
    setSaveError("");
    const result = await updateAdminEventAttendee(eventId, userId, {
      reason: reason.trim(),
      fullName: editFullName.trim(),
      phone: editPhone.trim() || null,
      headline: editHeadline.trim() || null,
      preferredLanguage: editLanguage,
      answers,
    });
    setSaving(false);
    if (result.status !== "updated") {
      const messages: Record<string, string> = {
        not_signed_in: "Sign in before correcting this profile.",
        session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this attendee or event.",
        forbidden: "Your role does not allow profile corrections.",
        validation_error: "Check the reason and profile fields, then try again.",
        not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the attendee service. Please try again.",
        error: "The profile could not be updated. Please try again.",
      };
      setSaveError(messages[result.status]);
      return;
    }

    const currentUser = record(attendee.user) ?? record(attendee.profile);
    const updatedUser = {
      ...(currentUser ?? attendee), fullName: editFullName.trim(), phone: editPhone.trim() || null, phoneNumber: editPhone.trim() || null,
      headline: editHeadline.trim() || null, preferredLanguage: editLanguage, answers,
    };
    setAttendee(result.attendee ?? (currentUser ? { ...attendee, user: updatedUser } : { ...attendee, ...updatedUser }));
    setEditing(false);
    setNotice("Profile correction saved. The change was audited.");
  }

  return <main className="attendee-profile">
    <style>{css + ".ap-button{display:inline-flex;min-height:38px;align-items:center;justify-content:center;border:1px solid #c2cad6;border-radius:9px;background:#fff;padding:0 14px;color:#36405a;font:700 13px/18px var(--font-tajawal),sans-serif;cursor:pointer}.ap-button:disabled{opacity:.6;cursor:wait}"}</style>
    <header className="ap-head"><div><p className="ap-breadcrumb">Registration &amp; Attendees&nbsp; / &nbsp;{fullName}</p><h1>{fullName}</h1><p className="ap-meta">{display(user?.email)}</p></div><div style={{ display: "flex", alignItems: "center", gap: 10 }}>{attendee && <span className="ap-status">{display(attendee.ticketStatus ?? attendee.status, "Attendee")}</span>}{attendee && activeTab === "Profile" && !editing && <button type="button" className="ap-button" onClick={startCorrection}>Correct profile…</button>}</div></header>
    <nav className="ap-tabs" aria-label="Attendee details">{tabs.map((tab) => <button key={tab} type="button" aria-current={activeTab === tab ? "page" : undefined} onClick={() => setActiveTab(tab)}>{tab}</button>)}</nav>
    {loading && <p className="ap-loading" role="status">Loading attendee details…</p>}
    {!loading && error && <p className="ap-error" role="alert">{error}</p>}
    {notice && <p role="status" style={{ border: "1px solid #b7e4c7", borderRadius: 10, background: "#f0fff4", padding: "12px 14px", color: "#176b3a", fontSize: 14, lineHeight: "22px" }}>{notice}</p>}
    {!loading && attendee && activeTab === "Profile" && editing && <section className="ap-card"><div className="ap-card-title"><h2>Correct attendee profile</h2><p>Corrections are audited. Consent records cannot be changed here.</p></div>
      <form onSubmit={saveCorrection} style={{ display: "grid", gap: 14 }}>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Reason for correction *<input required minLength={3} maxLength={300} value={reason} onChange={(event) => setReason(event.target.value)} style={editInputStyle}/></label>
        <div className="ap-profile-grid">
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Full name<input required minLength={1} maxLength={160} value={editFullName} onChange={(event) => setEditFullName(event.target.value)} style={editInputStyle}/></label>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Phone<input maxLength={40} value={editPhone} onChange={(event) => setEditPhone(event.target.value)} style={editInputStyle}/></label>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Headline<input maxLength={160} value={editHeadline} onChange={(event) => setEditHeadline(event.target.value)} style={editInputStyle}/></label>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Preferred language<select value={editLanguage} onChange={(event) => setEditLanguage(event.target.value as "en" | "ar")} style={editInputStyle}><option value="en">English</option><option value="ar">Arabic</option></select></label>
        </div>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Registration answers (JSON object)<textarea value={editAnswers} onChange={(event) => setEditAnswers(event.target.value)} rows={6} style={{ ...editInputStyle, height: "auto", fontFamily: "monospace", resize: "vertical" }}/></label>
        {saveError && <p className="ap-error" role="alert">{saveError}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}><button type="button" className="ap-button" disabled={saving} onClick={() => setEditing(false)}>Cancel</button><button type="submit" className="ap-button" disabled={saving} style={{ borderColor: "#9a460e", background: "#9a460e", color: "#fff" }}>{saving ? "Saving…" : "Save correction"}</button></div>
      </form>
    </section>}
    {!loading && attendee && activeTab === "Profile" && !editing && <div className="ap-grid"><div className="ap-main">
      <section className="ap-card"><div className="ap-card-title"><h2>Profile</h2><p>Attendee profile details</p></div><div className="ap-profile-grid">{fields.filter(([, value]) => value !== undefined).map(([label, value]) => <div className="ap-value" key={label}><small>{label}</small><span>{display(value)}</span></div>)}</div></section>
      <section className="ap-card"><div className="ap-card-title"><h2>Consent states</h2></div>{consents.length ? <div style={{ overflowX: "auto" }}><table className="ap-table"><thead><tr><th>PURPOSE</th><th>STATE</th><th>SINCE</th><th>SOURCE</th></tr></thead><tbody>{consents.map((item, index) => { const consent = record(item) ?? {}; const granted = consent.granted === true || consent.accepted === true || consent.status === "granted"; return <tr key={String(consent.id ?? consent.consent ?? index)}><td>{display(consent.consent ?? consent.type ?? consent.purpose)}</td><td><span className={`ap-consent${granted ? "" : " ap-consent--off"}`}>{display(consent.status, granted ? "Granted" : "Not granted")}</span></td><td>{display(consent.createdAt ?? consent.updatedAt ?? consent.grantedAt)}</td><td>{display(consent.source)}</td></tr>; })}</tbody></table></div> : <p className="ap-loading">No consent records were returned.</p>}</section>
    </div><aside className="ap-side"><section className="ap-card"><div className="ap-card-title"><h2>Event access</h2><p>Attendee ID</p></div><div className="ap-value"><span>{userId}</span></div></section></aside></div>}
    {!loading && attendee && activeTab === "Tickets & orders" && <section className="ap-card"><div className="ap-card-title"><h2>Tickets &amp; orders</h2></div>{tickets.length ? <div style={{ overflowX: "auto" }}><table className="ap-table"><thead><tr><th>TICKET</th><th>PASS</th><th>STATUS</th><th>ORDER</th></tr></thead><tbody>{tickets.map((item, index) => { const ticket = record(item) ?? {}; return <tr key={String(ticket.id ?? index)}><td>{display(ticket.ticketNumber ?? ticket.code ?? ticket.id)}</td><td>{display(ticket.passType ?? ticket.pass ?? ticket.passName)}</td><td>{display(ticket.status)}</td><td>{display(ticket.orderNumber ?? ticket.orderId)}</td></tr>; })}</tbody></table></div> : <p className="ap-loading">No tickets were returned.</p>}</section>}
    {!loading && attendee && activeTab === "Consents" && <section className="ap-card"><div className="ap-card-title"><h2>Consents</h2></div>{consents.length ? <ul>{consents.map((item, index) => <li key={index}>{display(record(item)?.consent ?? record(item)?.type ?? item)}</li>)}</ul> : <p className="ap-loading">No consent records were returned.</p>}</section>}
    {!loading && attendee && !["Profile", "Tickets & orders", "Consents"].includes(activeTab) && <section className="ap-card ap-empty-tab">{activeTab} information is not included in this API response.</section>}
  </main>;
}
