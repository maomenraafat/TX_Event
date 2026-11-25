"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton } from "../components/action-button";
import { EventStatusBadge } from "../components/event-status-badge";
import { useGlobalPageSearch } from "../components/toolbar-search";
import { eventStatuses, type EventStatus } from "../lib/design-tokens";

type EventRecord = {
  slug: string;
  initials: string;
  name: string;
  kind: string;
  dates: string;
  year: string;
  venue: string;
  city: string;
  languages: string;
  status: EventStatus;
  registrations: number | null;
  capacity: number | null;
  tint: string;
};

const events: EventRecord[] = [
  { slug: "future-founders-summit-2026", initials: "FF", name: "Future Founders Summit 2026", kind: "Conference · 3 days", dates: "12-14 Mar 2026", year: "2026", venue: "CICC", city: "Cairo", languages: "EN · AR", status: "open", registrations: 2480, capacity: 3000, tint: "#f0f3f7" },
  { slug: "alexandria-startup-day", initials: "AS", name: "Alexandria Startup Day", kind: "Startup event", dates: "18 Apr 2026", year: "2026", venue: "Bibliotheca", city: "Alexandria", languages: "AR · EN", status: "published", registrations: 312, capacity: 800, tint: "#d9f4f6" },
  { slug: "investor-connect-riyadh", initials: "IC", name: "Investor Connect Riyadh", kind: "Investor meetings", dates: "6-7 May 2026", year: "2026", venue: "KAFD", city: "Riyadh", languages: "EN · AR", status: "draft", registrations: null, capacity: null, tint: "#dfe7f1" },
  { slug: "dubai-fintech-workshop", initials: "DF", name: "Dubai FinTech Workshop", kind: "Workshop", dates: "22 Jun 2026", year: "2026", venue: "DIFC", city: "Dubai", languages: "EN", status: "draft", registrations: null, capacity: null, tint: "#ecdeef" },
  { slug: "future-founders-summit-2025", initials: "FF", name: "Future Founders Summit 2025", kind: "Conference · 3 days", dates: "10-12 Mar 2025", year: "2025", venue: "CICC", city: "Cairo", languages: "EN · AR", status: "closed", registrations: 4105, capacity: 4200, tint: "#f0f3f7" },
  { slug: "cairo-founders-meetup-2024", initials: "CF", name: "Cairo Founders Meetup 2024", kind: "Networking", dates: "3 Oct 2024", year: "2024", venue: "GrEEK Campus", city: "Cairo", languages: "AR", status: "archived", registrations: 860, capacity: 900, tint: "#e3e8ef" },
];

const filters: { key: "All" | EventStatus; label: string }[] = [
  { key: "All", label: "All" },
  { key: "draft", label: "Draft" },
  { key: "published", label: "Published" },
  { key: "open", label: "Open" },
  { key: "closed", label: "Closed" },
  { key: "archived", label: "Archived" },
];

const numberFormat = new Intl.NumberFormat("en-US");

export default function EventsClient() {
  const router = useRouter();
  const [statusTab, setStatusTab] = useState<"All" | EventStatus>("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [cityFilter, setCityFilter] = useState("All");
  const [yearFilter, setYearFilter] = useState("Any");
  const [search, setSearch] = useState("");
  useGlobalPageSearch(setSearch);
  const [notice, setNotice] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const visibleEvents = useMemo(() => events.filter((event) => {
    const query = search.trim().toLowerCase();
    return (statusTab === "All" || event.status === statusTab)
      && (statusFilter === "All" || event.status === statusFilter)
      && (cityFilter === "All" || event.city === cityFilter)
      && (yearFilter === "Any" || event.year === yearFilter)
      && (!query || `${event.name} ${event.city} ${event.venue}`.toLowerCase().includes(query));
  }), [cityFilter, search, statusFilter, statusTab, yearFilter]);

  const exportEvents = () => {
    const rows = [["Event", "Dates", "Venue", "City", "Languages", "Status", "Registrations", "Capacity"], ...visibleEvents.map((event) => [event.name, event.dates, event.venue, event.city, event.languages, event.status, event.registrations ?? "", event.capacity ?? ""])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "tx-events.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const countFor = (status: "All" | EventStatus) => status === "All" ? events.length : events.filter((event) => event.status === status).length;

  return <>
    <div style={{ display: "flex", minHeight: 68, alignItems: "center", justifyContent: "space-between", gap: 16 }}>
      <div style={{ display: "grid", gap: 3 }}>
        <div style={{ color: "#677189", fontSize: 13, fontWeight: 500, lineHeight: "16px" }}>Event setup&nbsp; / &nbsp;Events</div>
        <h1 style={{ margin: 0, color: "var(--brand-navy-900)", fontSize: 26, fontWeight: 700, lineHeight: "31px" }}>Events</h1>
        <p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "17px" }}>All events in Transformix Events</p>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <input ref={fileInput} type="file" accept=".csv" hidden onChange={(event) => event.target.files?.[0] && setNotice(`Selected ${event.target.files[0].name}`)} />
        <ActionButton variant="secondary" onClick={() => fileInput.current?.click()} icon={<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 10V2.5m0 0L5 5.5m3-3 3 3M3 9v4h10V9"/></svg>}>Import</ActionButton>
        <ActionButton variant="primary" onClick={() => router.push("/events/create")} icon={<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 2.5v11M2.5 8h11"/></svg>}>Create event</ActionButton>
      </div>
    </div>

    <div role="tablist" aria-label="Filter events by status" style={{ display: "flex", width: "max-content", maxWidth: "100%", height: 40, alignItems: "center", gap: 6, overflowX: "auto", marginTop: 24, borderRadius: 12, background: "#f0f3f7", padding: 4 }}>
      {filters.map(({ key, label }) => <button key={key} type="button" role="tab" aria-selected={statusTab === key} onClick={() => setStatusTab(key)} style={{ display: "inline-flex", height: 32, flex: "0 0 auto", alignItems: "center", justifyContent: "center", gap: 6, border: 0, borderRadius: 9, background: statusTab === key ? "#fff" : "transparent", padding: "0 12px", color: statusTab === key ? "var(--brand-navy-900)" : "#677189", fontFamily: "inherit", fontSize: 13, fontWeight: statusTab === key ? 700 : 500, cursor: "pointer", whiteSpace: "nowrap" }}>
        {label}<span style={{ display: "grid", minWidth: 16, height: 16, placeItems: "center", borderRadius: 999, background: statusTab === key ? "#edf2f8" : "#e3e8ef", padding: "0 4px", color: "#677189", fontSize: 9.5, fontWeight: 700 }}>{countFor(key)}</span>
      </button>)}
    </div>

    {notice && <div role="status" style={{ marginTop: 12, color: "#677189", fontSize: 12 }}>{notice}</div>}

    <section aria-label="Events list" style={{ overflow: "hidden", marginTop: 20, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15, 23, 41, .04)" }}>
      <div style={{ display: "flex", minHeight: 68, flexWrap: "wrap", alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", padding: "12px 18px" }}>
        <label style={{ display: "flex", width: 302, maxWidth: "100%", height: 38, flex: "1 1 240px", alignItems: "center", gap: 8, borderRadius: 10, background: "#f0f3f7", padding: "0 14px", color: "#677189" }}>
          <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search events by name or city..." aria-label="Search events by name or city" style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", fontFamily: "inherit", fontSize: 14 }} />
        </label>
        <select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} style={{ ...selectStyle, width: 96 }}><option value="All">Status: All</option>{Object.entries(eventStatuses).map(([key, value]) => <option key={key} value={key}>{value.label.en}</option>)}</select>
        <select aria-label="Filter by city" value={cityFilter} onChange={(event) => setCityFilter(event.target.value)} style={{ ...selectStyle, width: 84 }}><option value="All">City: All</option>{["Cairo", "Alexandria", "Riyadh", "Dubai"].map((city) => <option key={city}>{city}</option>)}</select>
        <select aria-label="Filter by year" value={yearFilter} onChange={(event) => setYearFilter(event.target.value)} style={{ ...selectStyle, width: 98 }}><option value="Any">Dates: Any</option>{["2026", "2025", "2024"].map((year) => <option key={year}>{year}</option>)}</select>
        <ActionButton variant="secondary" width={70} onClick={exportEvents}>Export</ActionButton>
      </div>

      <div style={{ overflowX: "auto" }}>
        <div style={{ minWidth: 790 }}>
          <div style={{ display: "grid", height: 33, gridTemplateColumns: "2.2fr .85fr 1.15fr .65fr .85fr 1fr 28px", alignItems: "center", borderBottom: "1px solid #e3e8ef", background: "#f7f9fb", padding: "0 16px", color: "#677189", fontSize: 11, fontWeight: 700, letterSpacing: ".05em" }}>
            {["EVENT", "DATES", "VENUE", "CONTENT", "STATUS", "REGISTRATIONS", ""].map((heading, index) => <span key={`${heading}-${index}`}>{heading}</span>)}
          </div>
          {visibleEvents.map((event) => {
            const ratio = event.registrations && event.capacity ? Math.min(100, event.registrations / event.capacity * 100) : 0;
            return <div key={event.name} role="link" tabIndex={0} onClick={() => router.push("/events/" + event.slug)} onKeyDown={(keyEvent) => { if (keyEvent.key === "Enter" || keyEvent.key === " ") { keyEvent.preventDefault(); router.push("/events/" + event.slug); } }} style={{ display: "grid", minHeight: 54, gridTemplateColumns: "2.2fr .85fr 1.15fr .65fr .85fr 1fr 28px", alignItems: "center", borderBottom: "1px solid #eef1f5", background: event.status === "open" ? "#f7f9fb" : "#fff", padding: "0 16px", color: "#36405a", fontSize: 13, cursor: "pointer" }}>
              <div style={{ display: "flex", minWidth: 0, alignItems: "center", gap: 10 }}><span style={{ display: "grid", width: 32, height: 32, flex: "0 0 32px", placeItems: "center", borderRadius: 9, background: event.tint, color: event.tint === "#d9f4f6" ? "#0093a2" : event.tint === "#ecdeef" ? "#762d8c" : "#0a3f8b", fontSize: 10, fontWeight: 700 }}>{event.initials}</span><span style={{ display: "grid", minWidth: 0, gap: 2 }}><strong style={{ overflow: "hidden", color: "#101828", fontSize: 14, fontWeight: 700, textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{event.name}</strong><small style={{ overflow: "hidden", color: "#677189", fontSize: 12, textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{event.kind}</small></span></div>
              <span style={{ fontSize: 13.5 }}>{event.dates}</span>
              <span style={{ display: "flex", minWidth: 0, alignItems: "center", gap: 5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 13 }}><svg aria-hidden="true" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="#677189" strokeWidth="1.3"><path d="M13 6.7c0 3.3-5 7-5 7s-5-3.7-5-7a5 5 0 1 1 10 0Z"/><circle cx="8" cy="6.5" r="1.5"/></svg>{event.venue} · {event.city}</span>
              <span style={{ fontSize: 13 }}>{event.languages}</span>
              <EventStatusBadge status={event.status}/>
              <span style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 500, lineHeight: "16px" }}><span>{event.registrations === null ? "—" : `${numberFormat.format(event.registrations)} / ${numberFormat.format(event.capacity!)}`}</span><i style={{ display: "block", width: 122, height: 6, overflow: "hidden", borderRadius: 999, background: "#e3e8ef" }}><i style={{ display: "block", width: `${ratio}%`, height: "100%", borderRadius: 999, background: event.status === "open" ? "var(--brand-navy-800)" : "#c2cad6" }}/></i></span>
              <button type="button" aria-label={`More actions for ${event.name}`} onClick={(clickEvent) => clickEvent.stopPropagation()} style={{ display: "grid", width: 28, height: 28, placeItems: "center", border: 0, borderRadius: 6, background: "transparent", color: "#677189", cursor: "pointer" }}><svg aria-hidden="true" viewBox="0 0 18 18" width="18" height="18" fill="currentColor"><circle cx="4.5" cy="9" r="1.5"/><circle cx="9" cy="9" r="1.5"/><circle cx="13.5" cy="9" r="1.5"/></svg></button>
            </div>;
          })}
          {visibleEvents.length === 0 && <div style={{ display: "grid", height: 100, placeItems: "center", color: "#677189", fontSize: 13 }}>No events match these filters.</div>}
        </div>
      </div>

      <footer style={{ display: "flex", minHeight: 48, alignItems: "center", justifyContent: "space-between", gap: 12, padding: "0 14px", color: "#677189", fontSize: 10.5 }}>
        <span>Showing {visibleEvents.length ? 1 : 0}-{visibleEvents.length} of {visibleEvents.length} events</span>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}><button type="button" aria-label="Previous page" disabled style={paginationButton}>‹</button><button type="button" aria-current="page" style={{ ...paginationButton, borderColor: "var(--brand-navy-900)", background: "var(--brand-navy-900)", color: "#fff" }}>1</button><button type="button" aria-label="Next page" disabled style={paginationButton}>›</button></div>
      </footer>
    </section>
  </>;
}

const selectStyle = { height: 38, border: "1px solid #e3e8ef", borderRadius: 10, background: "#fff", padding: "0 10px", color: "#36405a", fontFamily: "inherit", fontSize: 13.5, outline: "none" } as const;
const paginationButton = { display: "grid", width: 28, height: 28, placeItems: "center", border: "1px solid #e3e8ef", borderRadius: 7, background: "#fff", color: "#36405a", fontFamily: "inherit", fontSize: 12, fontWeight: 700 } as const;
