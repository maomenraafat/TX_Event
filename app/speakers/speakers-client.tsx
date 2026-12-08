"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ActionButton } from "../components/action-button";
import { EventStatusBadge } from "../components/event-status-badge";
import { useGlobalPageSearch } from "../components/toolbar-search";
import type { EventStatus } from "../lib/design-tokens";

type Profile = { initials: string; name: string; role: "Mentor" | "Speaker" | "Exhibitor"; title: string; company: string; sessions: number; content: "EN · AR" | "EN only" | "AR only"; status: EventStatus; edited: string };

type Exhibitor = { initials: string; name: string; type: "Sponsor" | "Exhibitor" | "Investor partner"; category: string; booth: string; contacts: number; content: Profile["content"]; status: EventStatus };
const initialExhibitors: Exhibitor[] = [
  { initials: "PL", name: "PayLink", type: "Sponsor", category: "Gold", booth: "B-12", contacts: 3, content: "EN · AR", status: "published" },
  { initials: "NA", name: "Nile AI", type: "Exhibitor", category: "AI & Data", booth: "A-04", contacts: 2, content: "EN · AR", status: "published" },
  { initials: "DV", name: "Delta Ventures", type: "Investor partner", category: "—", booth: "—", contacts: 1, content: "EN only", status: "published" },
  { initials: "GG", name: "GreenGrid", type: "Exhibitor", category: "Climate tech", booth: "C-07", contacts: 0, content: "EN · AR", status: "draft" },
  { initials: "SL", name: "Souq Logistics", type: "Exhibitor", category: "Logistics", booth: "Unassigned", contacts: 1, content: "AR only", status: "draft" },
];

const initialProfiles: Profile[] = [
  { initials: "NS", name: "Nour Saleh", role: "Mentor", title: "Partner", company: "Delta Ventures", sessions: 2, content: "EN · AR", status: "published", edited: "Omar K. · 1 h" },
  { initials: "KF", name: "Karim Fawzy", role: "Speaker", title: "Founder", company: "PayLink", sessions: 1, content: "EN · AR", status: "published", edited: "Omar K. · 1 d" },
  { initials: "MH", name: "Mona Hassan", role: "Speaker", title: "CTO", company: "Nile AI", sessions: 3, content: "EN only", status: "published", edited: "Sara M. · 2 d" },
  { initials: "RN", name: "Rami Nabil", role: "Speaker", title: "Data lead", company: "Souq", sessions: 1, content: "EN · AR", status: "draft", edited: "Omar K. · 3 h" },
  { initials: "LA", name: "Layla Adel", role: "Mentor", title: "Investor", company: "Gulf Angels", sessions: 0, content: "AR only", status: "draft", edited: "Omar K. · 5 h" },
  { initials: "TA", name: "Transformix AI", role: "Exhibitor", title: "Booth A12", company: "Transformix Events", sessions: 0, content: "EN · AR", status: "published", edited: "Sara M. · 1 d" },
  { initials: "NL", name: "Nile Labs", role: "Exhibitor", title: "Booth B04", company: "Nile Labs", sessions: 0, content: "EN only", status: "draft", edited: "Omar K. · 2 d" },
  { initials: "FC", name: "Founders Capital", role: "Exhibitor", title: "Booth C08", company: "Founders Capital", sessions: 0, content: "EN · AR", status: "published", edited: "Sara M. · 3 d" },
];

const columns = "minmax(180px, 1.35fr) minmax(88px, .7fr) minmax(190px, 1.4fr) 90px 105px 110px 105px 24px";
const selectStyle = { boxSizing: "border-box" as const, height: 40, border: "1px solid #e3e8ef", borderRadius: 10, background: "#fff", padding: "0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 13, lineHeight: "17px" };

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>;
}

function UploadIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 10V2.5m0 0L5 5.5m3-3 3 3M3 9v4h10V9"/></svg>;
}

function PlusIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 2.5v11M2.5 8h11"/></svg>;
}

function Modal({ onClose, onSave }: { onClose: () => void; onSave: (profile: Profile) => void }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState<"Speaker" | "Mentor" | "Exhibitor">("Speaker");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) { setError("Enter a name to continue."); return; }
    const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
    onSave({ initials, name: name.trim(), role, title: title.trim() || "—", company: company.trim() || "—", sessions: 0, content: "EN · AR", status: "draft", edited: "You · just now" });
  };
  return <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} style={{ position: "fixed", zIndex: 60, inset: 0, display: "grid", placeItems: "center", background: "rgba(11,31,69,.35)", padding: 20 }}>
    <form onSubmit={submit} aria-labelledby="speaker-modal-title" style={{ position: "relative", boxSizing: "border-box", width: "min(100%, 480px)", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}>
      <button type="button" aria-label="Close" onClick={onClose} style={{ position: "absolute", top: 12, right: 14, border: 0, background: "transparent", color: "#677189", fontSize: 22, cursor: "pointer" }}>×</button>
      <h2 id="speaker-modal-title" style={{ margin: 0, color: "#0b1f45", fontSize: 20, lineHeight: "26px" }}>Add speaker or exhibitor</h2>
      <p style={{ margin: "6px 0 20px", color: "#677189", fontSize: 14, lineHeight: "20px" }}>Create a draft profile for this event.</p>
      <label style={modalLabel}>Name<input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" style={modalInput}/></label>
      <label style={modalLabel}>Role<select value={role} onChange={(event) => setRole(event.target.value as typeof role)} style={modalInput}><option>Speaker</option><option>Mentor</option><option>Exhibitor</option></select></label>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <label style={modalLabel}>Title<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Founder" style={modalInput}/></label>
        <label style={modalLabel}>Company<input value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Company" style={modalInput}/></label>
      </div>
      {error && <p role="alert" style={{ margin: "10px 0 0", color: "#dc2626", fontSize: 13 }}>{error}</p>}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 22 }}><button type="button" onClick={onClose} style={modalCancel}>Cancel</button><ActionButton variant="primary" type="submit">Save draft</ActionButton></div>
    </form>
  </div>;
}

const modalLabel = { display: "grid", gap: 7, marginTop: 14, color: "#36405a", fontSize: 13, fontWeight: 700, lineHeight: "18px" } as const;
const modalInput = { boxSizing: "border-box" as const, width: "100%", height: 42, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 12px", color: "#101828", fontFamily: "inherit", fontSize: 14, fontWeight: 400 };
const modalCancel = { height: 40, border: 0, background: "transparent", padding: "0 12px", color: "#9A460E", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" } as const;

export default function SpeakersClient() {
  const router = useRouter();
  const [profiles, setProfiles] = useState(initialProfiles);
  const [exhibitors, setExhibitors] = useState(initialExhibitors);
  const [section, setSection] = useState<"speakers" | "exhibitors" | "categories">("exhibitors");
  const [search, setSearch] = useState("");
  useGlobalPageSearch(setSearch);
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [languageFilter, setLanguageFilter] = useState("Any");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [showModal, setShowModal] = useState(false);

  const sectionProfiles = section === "exhibitors" ? profiles.filter((profile) => profile.role === "Exhibitor") : section === "categories" ? [] : profiles.filter((profile) => profile.role !== "Exhibitor");
  const filteredProfiles = useMemo(() => sectionProfiles.filter((profile) => {
    const query = search.trim().toLowerCase();
    return (!query || `${profile.name} ${profile.title} ${profile.company}`.toLowerCase().includes(query))
      && (roleFilter === "All" || profile.role === roleFilter)
      && (statusFilter === "All" || profile.status === statusFilter.toLowerCase())
      && (languageFilter === "Any" || (languageFilter === "Has gaps" ? profile.content !== "EN · AR" : profile.content === "EN · AR"));
  }), [languageFilter, roleFilter, sectionProfiles, search, statusFilter]);

  const filteredExhibitors = useMemo(() => exhibitors.filter((item) => {
    const query = search.trim().toLowerCase();
    return (!query || `${item.name} ${item.type} ${item.category} ${item.booth}`.toLowerCase().includes(query))
      && (roleFilter === "All" || item.type === roleFilter)
      && (statusFilter === "All" || item.status === statusFilter.toLowerCase())
      && (languageFilter === "Any" || item.category === languageFilter);
  }), [exhibitors, languageFilter, roleFilter, search, statusFilter]);

  const exportProfiles = () => {
    const rows = section === "exhibitors"
      ? [["Company", "Type", "Category / tier", "Booth", "Contacts", "Content", "Status"], ...filteredExhibitors.map((item) => [item.name, item.type, item.category, item.booth, item.contacts, item.content, item.status])]
      : [["Name", "Role", "Title", "Company", "Sessions", "Content", "Status", "Edited"], ...filteredProfiles.map((profile) => [profile.name, profile.role, profile.title, profile.company, profile.sessions, profile.content, profile.status, profile.edited])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "speakers-exhibitors.csv"; anchor.click(); URL.revokeObjectURL(url);
  };

  const tabs = [
    { id: "speakers" as const, label: "Speakers & mentors", count: 38 },
    { id: "exhibitors" as const, label: "Exhibitors & sponsors", count: 24 },
    { id: "categories" as const, label: "Categories & booths" },
  ];

  return <main style={{ color: "#101828", fontFamily: "var(--font-tajawal), sans-serif" }}>
    <header style={{ display: "flex", minHeight: 86, alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <div style={{ display: "grid", minWidth: 0, gap: 4 }}>
        <p style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#677189", fontSize: 13, fontWeight: 500, lineHeight: "16px" }}>Event setup <span>/</span> Speakers &amp; Exhibitors</p>
        <h1 style={{ margin: 0, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "31px" }}>Speakers &amp; Exhibitors</h1>
        <p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "17px" }}>Published profiles appear in the attendee app and web (EV-002, EX-001). Bilingual with fallback (EV-004).</p>
      </div>
      <div style={{ display: "flex", flex: "0 0 auto", alignItems: "center", gap: 12 }}>
        <ActionButton variant="secondary" icon={<UploadIcon/>} onClick={() => router.push("/speakers/import")}>Import</ActionButton>
        <ActionButton variant="primary" icon={<PlusIcon/>} onClick={() => setShowModal(true)}>{section === "exhibitors" ? "Add partner" : "Add speaker"}</ActionButton>
      </div>
    </header>

    <nav aria-label="Speaker and exhibitor sections" style={{ display: "flex", height: 36, alignItems: "stretch", gap: 20, overflowX: "auto", borderBottom: "1px solid #e3e8ef", margin: "10px 0 20px" }}>
      {tabs.map((tab) => <button key={tab.id} type="button" aria-current={section === tab.id ? "page" : undefined} onClick={() => { setSection(tab.id); setPage(1); setRoleFilter("All"); setStatusFilter("All"); setLanguageFilter("Any"); }} style={{ display: "inline-flex", height: 36, flex: "0 0 auto", alignItems: "center", gap: 8, border: 0, borderBottom: section === tab.id ? "2px solid #DB6714" : "2px solid transparent", background: "transparent", padding: "0 4px 8px", color: section === tab.id ? "#0b1f45" : "#677189", fontFamily: "inherit", fontSize: 14, fontWeight: 500, lineHeight: "22px", cursor: "pointer", whiteSpace: "nowrap" }}>
        {tab.label}{tab.count !== undefined && <small style={{ display: "grid", minWidth: 20, height: 20, placeItems: "center", borderRadius: 999, background: "#f0f3f7", padding: "0 5px", color: "#677189", fontSize: 11, lineHeight: "14px" }}>{tab.count}</small>}
      </button>)}
    </nav>

    {notice && <div role="status" style={{ margin: "-8px 0 12px", color: "#677189", fontSize: 12.5, lineHeight: "18px" }}>{notice}</div>}

    {section === "categories" ? <section style={{ ...panelStyle, minHeight: 220 }}><h2 style={{ margin: 0, color: "#101828", fontSize: 16, lineHeight: "19px" }}>Categories &amp; booths</h2><p style={{ color: "#677189", fontSize: 14 }}>Manage exhibitor categories and booth assignments for this event.</p><ActionButton variant="primary" onClick={() => setNotice("Category management is ready to connect to the event API.")}>Manage categories</ActionButton></section> : <section aria-label="Speaker and exhibitor list" style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <div style={{ display: "flex", minHeight: 72, flexWrap: "wrap", alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", padding: "16px" }}>
        <label style={{ boxSizing: "border-box", display: "flex", width: 302, maxWidth: "100%", height: 40, flex: "1 1 240px", alignItems: "center", gap: 10, borderRadius: 10, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label={section === "exhibitors" ? "Search companies" : "Search speakers by name or company"} placeholder={section === "exhibitors" ? "Search companies..." : "Search speakers by name or company..."} value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", fontFamily: "inherit", fontSize: 14 }}/></label>
        <select aria-label={section === "exhibitors" ? "Filter by type" : "Filter by role"} value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} style={{ ...selectStyle, width: section === "exhibitors" ? 100 : 100 }}><option value="All">{section === "exhibitors" ? "Type: All" : "Role: All"}</option>{(section === "exhibitors" ? ["Sponsor", "Exhibitor", "Investor partner"] : ["Speaker", "Mentor", "Exhibitor"]).map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} style={{ ...selectStyle, width: 100 }}><option>All</option><option>Published</option><option>Draft</option></select>
        <select aria-label={section === "exhibitors" ? "Filter by category" : "Filter by language gaps"} value={languageFilter} onChange={(event) => setLanguageFilter(event.target.value)} style={{ ...selectStyle, width: 150 }}>{section === "exhibitors" ? <><option value="Any">Category: All</option>{[...new Set(exhibitors.map((item) => item.category).filter((category) => category !== "—"))].map((category) => <option key={category}>{category}</option>)}</> : <><option value="Any">Language gaps: Any</option><option value="Has gaps">Has gaps</option><option value="No gaps">No gaps</option></>}</select>
        <ActionButton variant="secondary" width={74} onClick={exportProfiles}>Export</ActionButton>
      </div>

      {section === "exhibitors" ? <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: 950 }}>
          <div style={{ display: "grid", height: 42, gridTemplateColumns: "minmax(210px,1.35fr) minmax(120px,.8fr) minmax(140px,.9fr) 120px 80px 130px 110px 24px", alignItems: "center", borderBottom: "1px solid #e3e8ef", background: "#f7f9fb", padding: "0 16px", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>
            { ["COMPANY", "TYPE", "CATEGORY / TIER", "BOOTH", "CONTACTS", "CONTENT", "STATUS", ""].map((heading, index) => <span key={`${heading}-${index}`}>{heading}</span>)}
          </div>
          {filteredExhibitors.length ? filteredExhibitors.slice((page - 1) * 5, page * 5).map((item) => <div key={item.name} style={{ display: "grid", minHeight: 62, gridTemplateColumns: "minmax(210px,1.35fr) minmax(120px,.8fr) minmax(140px,.9fr) 120px 80px 130px 110px 24px", alignItems: "center", borderBottom: "1px solid #e3e8ef", padding: "0 16px", color: "#101828", fontSize: 14, lineHeight: "22px" }}>
            <span style={{ display: "flex", minWidth: 0, alignItems: "center", gap: 10 }}><i style={{ display: "grid", width: 34, height: 34, flex: "0 0 34px", placeItems: "center", borderRadius: "50%", background: "#f0f3f7", color: "#182f63", fontSize: 13, fontStyle: "normal", fontWeight: 700, lineHeight: "18px" }}>{item.initials}</i><button type="button" onClick={() => router.push(`/speakers/partners/${encodeURIComponent(item.name.toLowerCase().replaceAll(" ", "-"))}/edit`)} style={{ overflow: "hidden", border: 0, background: "transparent", padding: 0, color: "#101828", font: "500 14px/22px var(--font-tajawal), sans-serif", textAlign: "left", textOverflow: "ellipsis", whiteSpace: "nowrap", cursor: "pointer" }}>{item.name}</button></span>
            <span>{item.type}</span><span>{item.category}</span><span>{item.booth === "Unassigned" ? <i style={{ display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 999, background: "#fff1c2", padding: "4px 10px", color: "#a64b00", fontSize: 12, fontStyle: "normal", fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><b style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }}/>Unassigned</i> : item.booth}</span><span>{item.contacts}</span>
            <span>{item.content === "EN · AR" ? item.content : <i style={{ display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 999, background: "#fff1c2", padding: "4px 10px", color: "#a64b00", fontSize: 12, fontStyle: "normal", fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><b style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }}/>{item.content}</i>}</span><EventStatusBadge status={item.status}/><button type="button" aria-label={`More actions for ${item.name}`} onClick={() => setNotice(`Actions for ${item.name} are ready.`)} style={{ display: "grid", width: 24, height: 28, placeItems: "center", border: 0, borderRadius: 6, background: "transparent", color: "#677189", cursor: "pointer" }}><svg viewBox="0 0 18 18" width="18" height="18" fill="currentColor"><circle cx="4.5" cy="9" r="1.5"/><circle cx="9" cy="9" r="1.5"/><circle cx="13.5" cy="9" r="1.5"/></svg></button>
          </div>) : <div style={{ display: "grid", minHeight: 120, placeItems: "center", color: "#677189", fontSize: 14 }}>No companies match these filters.</div>}
        </div>
        <footer style={{ display: "flex", minHeight: 62, alignItems: "center", justifyContent: "space-between", gap: 12, padding: "0 16px", color: "#677189", fontSize: 12, lineHeight: "18px" }}><span>Showing {filteredExhibitors.length ? (page - 1) * 5 + 1 : 0}-{Math.min(page * 5, filteredExhibitors.length)} of 24</span><div style={{ display: "flex", alignItems: "center", gap: 6 }}>{["‹", "1", "2", "3", "…", "5", "›"].map((label, index) => <button key={`${label}-${index}`} type="button" aria-current={label === String(page) ? "page" : undefined} onClick={() => { if (label === "‹") setPage(Math.max(1, page - 1)); else if (label === "›") setPage(Math.min(5, page + 1)); else if (/^\d$/.test(label)) setPage(Number(label)); }} style={{ display: "grid", width: 36, height: 36, placeItems: "center", border: `1px solid ${label === String(page) ? "#9A460E" : "#e3e8ef"}`, borderRadius: 8, background: label === String(page) ? "#9A460E" : "#fff", color: label === String(page) ? "#fff" : "#36405a", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: label === "…" ? "default" : "pointer" }}>{label}</button>)}</div></footer>
      </div> : <>
      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: 950 }}>
          <div style={{ display: "grid", height: 42, gridTemplateColumns: columns, alignItems: "center", borderBottom: "1px solid #e3e8ef", background: "#f7f9fb", padding: "0 16px", color: "#677189", fontSize: 10.5, fontWeight: 700, letterSpacing: ".06em" }}>
            {["NAME", "ROLE", "TITLE · COMPANY", "SESSIONS", "CONTENT", "STATUS", "EDITED", ""].map((heading, index) => <span key={`${heading}-${index}`}>{heading}</span>)}
          </div>
          {filteredProfiles.length > 0 ? filteredProfiles.map((profile) => <div key={`${profile.name}-${profile.role}`} style={{ display: "grid", minHeight: 61, gridTemplateColumns: columns, alignItems: "center", borderBottom: "1px solid #e3e8ef", padding: "0 16px", color: "#36405a", fontSize: 13.5, lineHeight: "17px" }}>
            <span style={{ display: "flex", minWidth: 0, alignItems: "center", gap: 10 }}><i style={{ display: "grid", width: 34, height: 34, flex: "0 0 34px", placeItems: "center", borderRadius: "50%", background: "#f0f3f7", color: "#0a3f8b", fontSize: 10.5, fontStyle: "normal", fontWeight: 700 }}>{profile.initials}</i><button type="button" onClick={() => router.push(`/speakers/${encodeURIComponent(profile.name.toLowerCase().replaceAll(" ", "-"))}/edit`)} style={{ overflow: "hidden", border: 0, background: "transparent", padding: 0, color: "#101828", font: "500 13.5px/17px var(--font-tajawal), sans-serif", textAlign: "left", textOverflow: "ellipsis", whiteSpace: "nowrap", cursor: "pointer" }}>{profile.name}</button></span>
            <span>{profile.role}</span><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profile.title} · {profile.company}</span><span>{profile.sessions}</span>
            <span>{profile.content === "EN · AR" ? profile.content : <i style={{ display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 999, background: "#fff2c7", padding: "4px 10px", color: "#b45309", fontSize: 11, fontStyle: "normal", fontWeight: 700, lineHeight: "16px", whiteSpace: "nowrap" }}><b style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }}/>{profile.content}</i>}</span>
            <EventStatusBadge status={profile.status}/><span style={{ overflow: "hidden", color: "#36405a", fontSize: 12.5, textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profile.edited}</span>
            <button type="button" aria-label={`More actions for ${profile.name}`} onClick={() => setNotice(`Actions for ${profile.name} are ready to connect.`)} style={{ display: "grid", width: 24, height: 28, placeItems: "center", border: 0, borderRadius: 6, background: "transparent", color: "#677189", cursor: "pointer" }}><svg viewBox="0 0 18 18" width="18" height="18" fill="currentColor"><circle cx="4.5" cy="9" r="1.5"/><circle cx="9" cy="9" r="1.5"/><circle cx="13.5" cy="9" r="1.5"/></svg></button>
          </div>) : <div style={{ display: "grid", minHeight: 120, placeItems: "center", color: "#677189", fontSize: 14 }}>No profiles match these filters.</div>}
        </div>
      </div>

      <footer style={{ display: "flex", minHeight: 62, alignItems: "center", justifyContent: "space-between", gap: 12, padding: "0 16px", color: "#677189", fontSize: 11.5 }}>
        <span>Showing {filteredProfiles.length ? 1 : 0}-{filteredProfiles.length} of {section === "speakers" ? 38 : 24}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {["‹", "1", "2", "3", "…", "8", "›"].map((label, index) => <button key={`${label}-${index}`} type="button" aria-current={label === String(page) ? "page" : undefined} disabled={label === "‹" && page === 1 || label === "›" && page === 8 || label === "…"} onClick={() => { if (label === "‹") setPage(Math.max(1, page - 1)); else if (label === "›") setPage(Math.min(8, page + 1)); else if (/^\d$/.test(label)) setPage(Number(label)); }} style={{ display: "grid", width: label === "…" ? 36 : 36, height: 36, placeItems: "center", border: `1px solid ${label === String(page) ? "#9A460E" : "#e3e8ef"}`, borderRadius: 8, background: label === String(page) ? "#9A460E" : "#fff", color: label === String(page) ? "#fff" : "#36405a", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: label === "…" ? "default" : "pointer" }}>{label}</button>)}
        </div>
      </footer>
      </>}
    </section>}
    {showModal && <Modal onClose={() => setShowModal(false)} onSave={(profile) => { setProfiles((current) => [profile, ...current]); if (profile.role === "Exhibitor") setExhibitors((current) => [{ initials: profile.initials, name: profile.name, type: "Exhibitor", category: "—", booth: profile.title.startsWith("Booth") ? profile.title.replace("Booth ", "") : "Unassigned", contacts: 0, content: profile.content, status: profile.status }, ...current]); setSection(profile.role === "Exhibitor" ? "exhibitors" : "speakers"); setShowModal(false); setNotice(`${profile.name} was saved as a draft.`); }} />}
  </main>;
}

const panelStyle = { border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15,23,41,.06)" } as const;
