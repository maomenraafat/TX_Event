"use client";

import { useMemo, useState } from "react";
import { ActionButton } from "../components/action-button";
import { useGlobalPageSearch } from "../components/toolbar-search";

type TicketStatus = "Active" | "Checked in" | "Pending" | "Refunded";
type Attendee = { initials: string; name: string; email: string; pass: string; status: TicketStatus; checkin: string; consents: string; registered: string; ticketId: string };

const attendees: Attendee[] = [
  { initials: "AS", name: "Ahmed Samir", email: "ahmed.samir@mail.example", pass: "Business", status: "Active", checkin: "Yes · 09:12", consents: "Mkt · Net · AI", registered: "2 Feb", ticketId: "TX-2026-2480" },
  { initials: "RY", name: "Rana Youssef", email: "rana.y@mail.example", pass: "Standard", status: "Active", checkin: "No", consents: "Net", registered: "4 Feb", ticketId: "TX-2026-2479" },
  { initials: "TM", name: "Tarek Mansour", email: "tarek@startup.example", pass: "Investor", status: "Checked in", checkin: "Yes · 10:03", consents: "Net · AI · Leads", registered: "5 Feb", ticketId: "TX-2026-2478" },
  { initials: "SI", name: "Salma Ibrahim", email: "salma.i@mail.example", pass: "Visitor", status: "Pending", checkin: "—", consents: "—", registered: "1 Mar", ticketId: "TX-2026-2477" },
  { initials: "HA", name: "Hossam Ali", email: "h.ali@mail.example", pass: "Standard", status: "Refunded", checkin: "—", consents: "Mkt", registered: "8 Feb", ticketId: "TX-2026-2476" },
];

const inputStyle = { boxSizing: "border-box" as const, height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 14, lineHeight: "22px" };

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>;
}

function TicketBadge({ status }: { status: TicketStatus }) {
  const styles: Record<TicketStatus, { bg: string; color: string; dot: string }> = {
    Active: { bg: "#dcfce7", color: "#15803d", dot: "#15803d" },
    "Checked in": { bg: "#dbeafe", color: "#2563eb", dot: "#2563eb" },
    Pending: { bg: "#fff2c2", color: "#b45309", dot: "#b45309" },
    Refunded: { bg: "#f0f3f7", color: "#475569", dot: "#475569" },
  };
  const style = styles[status];
  return <span style={{ display: "inline-flex", minWidth: status === "Checked in" ? 96 : 72, height: 24, boxSizing: "border-box", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 999, background: style.bg, padding: "0 9px", color: style.color, fontSize: 13, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><i style={{ width: 6, height: 6, borderRadius: "50%", background: style.dot }}/>{status}</span>;
}

export default function AttendeesClient() {
  const [tab, setTab] = useState<"attendees" | "forms">("attendees");
  const [search, setSearch] = useState("");
  useGlobalPageSearch(setSearch);
  const [pass, setPass] = useState("All");
  const [ticketStatus, setTicketStatus] = useState("All");
  const [consent, setConsent] = useState("Any");
  const [page, setPage] = useState(1);
  const [menuFor, setMenuFor] = useState("");
  const [notice, setNotice] = useState("");

  const visible = useMemo(() => attendees.filter((person) => {
    const query = search.trim().toLowerCase();
    return (!query || `${person.name} ${person.email} ${person.ticketId} ${person.pass}`.toLowerCase().includes(query))
      && (pass === "All" || person.pass === pass)
      && (ticketStatus === "All" || person.status === ticketStatus)
      && (consent === "Any" || (consent === "Has consent" ? person.consents !== "—" : person.consents === "—"));
  }), [consent, pass, search, ticketStatus]);

  const exportCsv = () => {
    const rows = [["Name", "Email", "Pass", "Ticket status", "Checked in", "Consents", "Registered", "Ticket ID"], ...visible.map((person) => [person.name, person.email, person.pass, person.status, person.checkin, person.consents, person.registered, person.ticketId])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "attendees.csv"; anchor.click(); URL.revokeObjectURL(url);
  };

  return <main style={{ color: "#101828", fontFamily: "var(--font-tajawal), sans-serif" }}>
    <header style={{ display: "flex", minHeight: 86, alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
      <div style={{ display: "grid", minWidth: 0, gap: 8 }}>
        <p style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#677189", fontSize: 13, fontWeight: 500, lineHeight: "16px" }}>Audience &amp; commerce <span>/</span> Registration &amp; Attendees</p>
        <h1 style={{ margin: 0, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "31px" }}>Registration &amp; Attendees</h1>
        <p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "17px" }}>People registered for Future Founders Summit 2026. Personal data shown per your role; exports are scoped, masked and audited (OP-006).</p>
      </div>
      <ActionButton variant="secondary" onClick={exportCsv}>Export...</ActionButton>
    </header>

    <nav aria-label="Registration sections" style={{ display: "flex", height: 36, gap: 20, borderBottom: "1px solid #e3e8ef", marginBottom: 20 }}>
      <button type="button" onClick={() => setTab("attendees")} style={{ display: "inline-flex", height: 36, alignItems: "center", gap: 8, border: 0, borderBottom: tab === "attendees" ? "2px solid #7cbc0e" : "2px solid transparent", background: "transparent", padding: "0 4px 8px", color: tab === "attendees" ? "#0b1f45" : "#677189", fontFamily: "inherit", fontSize: 14, fontWeight: 500, cursor: "pointer" }}>Attendees <small style={{ borderRadius: 999, background: "#f3f9e6", padding: "2px 7px", color: "#4a7a07", fontSize: 11 }}>2,480</small></button>
      <button type="button" onClick={() => setTab("forms")} style={{ height: 36, border: 0, borderBottom: tab === "forms" ? "2px solid #7cbc0e" : "2px solid transparent", background: "transparent", padding: "0 4px 8px", color: tab === "forms" ? "#0b1f45" : "#677189", fontFamily: "inherit", fontSize: 14, fontWeight: 500, cursor: "pointer" }}>Registration forms</button>
    </nav>

    {tab === "attendees" ? <section aria-label="Attendee list" style={{ overflow: "visible", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <div style={{ boxSizing: "border-box", display: "flex", minHeight: 66, flexWrap: "wrap", alignItems: "center", gap: 8, borderBottom: "1px solid #e3e8ef", padding: "14px 16px" }}>
        <label style={{ boxSizing: "border-box", display: "flex", width: 262, maxWidth: "100%", height: 36, flex: "0 1 262px", alignItems: "center", gap: 8, borderRadius: 9, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input className="attendee-search-input" aria-label="Search by name, email or ticket ID" placeholder="Search by name, email or ticket ID..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", fontFamily: "inherit", fontSize: 12.5, fontWeight: 400, lineHeight: "18px" }}/></label>
        <select aria-label="Filter by pass" value={pass} onChange={(event) => setPass(event.target.value)} style={{ ...inputStyle, width: 120, height: 40, flex: "0 0 120px", borderRadius: 10, padding: "0 10px 0 12px", fontSize: 13, lineHeight: "18px" }}><option value="All">Pass: All</option>{[...new Set(attendees.map((person) => person.pass))].map((item) => <option key={item} value={item}>Pass: {item}</option>)}</select>
        <select aria-label="Filter by ticket status" value={ticketStatus} onChange={(event) => setTicketStatus(event.target.value)} style={{ ...inputStyle, width: 140, height: 40, flex: "0 0 140px", borderRadius: 10, padding: "0 10px 0 12px", fontSize: 13, lineHeight: "18px" }}><option value="All">Ticket status: All</option>{["Active", "Checked in", "Pending", "Refunded"].map((item) => <option key={item} value={item}>Ticket status: {item}</option>)}</select>
        <select aria-label="Filter by consent" value={consent} onChange={(event) => setConsent(event.target.value)} style={{ ...inputStyle, width: 90, height: 40, flex: "0 0 90px", borderRadius: 10, padding: "0 10px 0 12px", fontSize: 13, lineHeight: "18px" }}><option value="Any">Consent: Any</option><option value="Has consent">Consent: Yes</option><option value="No consent">Consent: No</option></select>
        <button type="button" onClick={exportCsv} style={{ display: "inline-flex", width: 64, height: 36, flex: "0 0 64px", alignItems: "center", justifyContent: "center", marginLeft: "auto", border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", color: "#36405a", fontFamily: "inherit", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Export</button>
      </div>

      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 900, borderCollapse: "collapse", textAlign: "left" }}>
        <thead><tr style={{ height: 44, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, letterSpacing: ".06em" }}>{["ATTENDEE", "EMAIL", "PASS", "TICKET", "CHECKED IN", "CONSENTS", "REGISTERED", ""].map((title) => <th key={title} style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{title}</th>)}</tr></thead>
        <tbody>{visible.map((person) => <tr key={person.ticketId} style={{ height: 66, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 14, lineHeight: "22px" }}>
          <td style={{ padding: "0 16px", whiteSpace: "nowrap" }}><span style={{ display: "inline-grid", width: 36, height: 36, placeItems: "center", marginRight: 10, borderRadius: "50%", background: "#f0f3f7", color: "#0a3f8b", fontSize: 11, fontWeight: 700, verticalAlign: "middle" }}>{person.initials}</span><b style={{ color: "#101828", fontWeight: 500, lineHeight: "22px" }}>{person.name}</b></td>
          <td style={{ padding: "0 16px", color: "#36405a", whiteSpace: "nowrap" }}>{person.email}</td><td style={{ padding: "0 16px", color: "#101828", whiteSpace: "nowrap" }}>{person.pass}</td><td style={{ padding: "0 16px" }}><TicketBadge status={person.status}/></td><td style={{ padding: "0 16px", color: "#101828", whiteSpace: "nowrap" }}>{person.checkin}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{person.consents}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{person.registered}</td>
          <td style={{ position: "relative", padding: "0 12px", textAlign: "center" }}><button type="button" aria-label={`Actions for ${person.name}`} onClick={() => setMenuFor(menuFor === person.ticketId ? "" : person.ticketId)} style={{ border: 0, background: "transparent", color: "#677189", fontSize: 19, cursor: "pointer" }}>···</button>{menuFor === person.ticketId && <div style={{ position: "absolute", zIndex: 5, top: 48, right: 8, display: "grid", minWidth: 140, border: "1px solid #e3e8ef", borderRadius: 8, background: "#fff", padding: 5, boxShadow: "0 4px 14px rgba(15,23,41,.12)" }}><button type="button" onClick={() => { setNotice(`Attendee ${person.name} · ${person.ticketId}`); setMenuFor(""); }} style={{ border: 0, background: "transparent", padding: 8, color: "#36405a", font: "inherit", textAlign: "left", cursor: "pointer" }}>View attendee</button><button type="button" onClick={() => { navigator.clipboard?.writeText(person.ticketId); setNotice(`Ticket ID ${person.ticketId} copied.`); setMenuFor(""); }} style={{ border: 0, background: "transparent", padding: 8, color: "#36405a", font: "inherit", textAlign: "left", cursor: "pointer" }}>Copy ticket ID</button></div>}</td>
        </tr>)}{visible.length === 0 && <tr><td colSpan={8} style={{ padding: 30, color: "#677189", textAlign: "center" }}>No attendees match these filters.</td></tr>}</tbody>
      </table></div>
      <footer style={{ display: "flex", minHeight: 68, alignItems: "center", justifyContent: "space-between", gap: 12, borderTop: "1px solid #e3e8ef", padding: "12px 18px", color: "#677189", fontSize: 12 }}><span>Showing {visible.length ? (page - 1) * 5 + 1 : 0}-{(page - 1) * 5 + visible.length} of {search || pass !== "All" || ticketStatus !== "All" || consent !== "Any" ? visible.length.toLocaleString("en-US") : "2,480"}</span><div style={{ display: "flex", gap: 6 }}>{["‹", "1", "2", "3", "…", "25", "›"].map((item, index) => <button key={`${item}-${index}`} type="button" disabled={item === "…"} onClick={() => { if (item === "‹") setPage(Math.max(1, page - 1)); else if (item === "›") setPage(Math.min(25, page + 1)); else if (/^\d+$/.test(item)) setPage(Number(item)); }} style={{ display: "grid", width: 36, height: 36, placeItems: "center", border: "1px solid #e3e8ef", borderRadius: 8, background: Number(item) === page ? "#4e830a" : "#fff", color: Number(item) === page ? "#fff" : "#36405a", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: item === "…" ? "default" : "pointer" }}>{item}</button>)}</div></footer>
    </section> : <section style={{ border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, color: "#677189", fontSize: 14 }}>Registration forms for Future Founders Summit 2026 will appear here.</section>}
    {notice && <button type="button" onClick={() => setNotice("")} style={{ position: "fixed", zIndex: 30, right: 24, bottom: 24, border: "1px solid #e3e8ef", borderRadius: 10, background: "#fff", padding: "12px 16px", color: "#36405a", font: "inherit", boxShadow: "0 4px 18px rgba(15,23,41,.12)", cursor: "pointer" }}>{notice} ×</button>}
  </main>;
}
