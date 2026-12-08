"use client";

import { useEffect, useState, type FormEvent } from "react";
import { getAdminEvents, type AdminEvent, type AdminEventsPage } from "../services/events-service";

type OrganizationRow = {
  initials: string;
  name: string;
  owner: string;
  events: number;
  team: number;
  account: "Active" | "Not signed in yet";
  created: string;
};

const initialOrganizations: OrganizationRow[] = [
  { initials: "TE", name: "Transformix Events", owner: "Karim Adel", events: 4, team: 18, account: "Active", created: "Jan 2026" },
  { initials: "NE", name: "Nile Expo Co.", owner: "Hany Samy", events: 1, team: 6, account: "Active", created: "Mar 2026" },
  { initials: "GS", name: "Giza Startups", owner: "maha@gizastartups.example", events: 0, team: 0, account: "Not signed in yet", created: "Today" },
];

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function displayValue(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value;
    if (typeof value === "number") return String(value);
  }
  return "—";
}

function eventName(event: AdminEvent): string {
  return displayValue(event.name, event.title, event.eventName);
}

function eventId(event: AdminEvent): string {
  return displayValue(event.id, event._id, event.uuid, event.eventId);
}

function eventOrganization(event: AdminEvent): string {
  const organization = asRecord(event.organization);
  return displayValue(organization?.name, event.organizationName, event.organizerName, typeof event.organization === "string" ? event.organization : undefined);
}

function eventDateRange(event: AdminEvent): string {
  const start = event.startDate ?? event.startsAt ?? event.startAt ?? event.date;
  const end = event.endDate ?? event.endsAt ?? event.endAt;
  const format = (value: unknown) => {
    if (typeof value !== "string" && typeof value !== "number") return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(date);
  };
  const startText = format(start);
  const endText = format(end);
  if (!startText) return "—";
  return endText && endText !== startText ? `${startText} – ${endText}` : startText;
}

function eventStatus(event: AdminEvent): string {
  return displayValue(event.status, event.state).toLowerCase();
}

function eventRegistrations(event: AdminEvent): { completed: string; capacity: string } {
  const registrations = asRecord(event.registrations);
  const completed = displayValue(registrations?.completed, event.completedRegistrations, event.registrationCount, 0);
  const capacity = displayValue(registrations?.capacity, event.capacity, "—");
  return { completed, capacity };
}

function eventCity(event: AdminEvent): string {
  const location = asRecord(event.location);
  return displayValue(event.city, location?.city, asRecord(event.venue)?.city);
}

export default function EventsClient() {
  const [tab, setTab] = useState<"Organizations" | "All events">("All events");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [city, setCity] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [eventsPage, setEventsPage] = useState<AdminEventsPage | null>(null);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventsError, setEventsError] = useState("");
  const [organizationQuery, setOrganizationQuery] = useState("");
  const [organizationStatus, setOrganizationStatus] = useState("All");
  const [organizations, setOrganizations] = useState(initialOrganizations);
  const [createOrganizerOpen, setCreateOrganizerOpen] = useState(false);
  const [organizationName, setOrganizationName] = useState("Giza Startups");
  const [ownerEmail, setOwnerEmail] = useState("maha@gizastartups.example");
  const [temporaryPassword, setTemporaryPassword] = useState("Tx-7Q4p-29ka");
  const [ownerName, setOwnerName] = useState("Maha Fathy");
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [notice, setNotice] = useState("");

  const visibleOrganizations = organizations.filter((item) => (!organizationQuery || `${item.name} ${item.owner}`.toLowerCase().includes(organizationQuery.trim().toLowerCase())) && (organizationStatus === "All" || item.account === organizationStatus));
  const currentPage = page;
  const pageCount = eventsPage?.totalPages ?? 1;
  const updateFilter = (setter: (value: string) => void) => (value: string) => { setter(value); setPage(1); };

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (tab !== "All events") return;
    let active = true;
    setEventsLoading(true);
    setEventsError("");
    const filters = {
      q: debouncedQuery,
      status: status === "All" ? undefined : status,
      city: city.trim() || undefined,
      from: from ? new Date(`${from}T00:00:00`).toISOString() : undefined,
      to: to ? new Date(`${to}T23:59:59.999`).toISOString() : undefined,
      organizationId: organizationId.trim() || undefined,
      page,
      pageSize,
    };
    getAdminEvents(filters).then((result) => {
      if (!active) return;
      if (result.status === "loaded") {
        setEventsPage(result.result);
        setPage(result.result.page);
      } else {
        const messages = {
          not_signed_in: "Sign in to load events you can manage.",
          session_expired: "Your session has expired. Sign in again, then retry.",
          not_configured: "Event management is not configured. Set API_BASE_URL and try again.",
          validation_error: "Check the event filters and try again.",
          service_unavailable: "We couldn’t connect to the events service. Please try again shortly.",
          error: "We couldn’t load events. Please try again.",
        };
        setEventsError(messages[result.status]);
        setEventsPage(null);
      }
      setEventsLoading(false);
    }).catch(() => {
      if (!active) return;
      setEventsError("We couldn’t load events. Please try again.");
      setEventsPage(null);
      setEventsLoading(false);
    });
    return () => { active = false; };
  }, [tab, debouncedQuery, status, city, from, to, organizationId, page]);
  const createOrganizer = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = organizationName.trim();
    const email = ownerEmail.trim();
    setOrganizations((current) => {
      const exists = current.some((item) => item.name.toLowerCase() === name.toLowerCase());
      if (exists) return current.map((item) => item.name.toLowerCase() === name.toLowerCase() ? { ...item, owner: ownerName.trim() || email, team: Math.max(item.team, 1), account: "Active" } : item);
      return [...current, { initials: name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(), name, owner: ownerName.trim() || email, events: 0, team: 1, account: "Active", created: "Today" }];
    });
    setCreateOrganizerOpen(false);
    setNotice(`Organizer account created for ${email}.`);
  };

  return <div className="platform-events">
    <header className={`platform-events__header ${tab === "Organizations" ? "platform-events__header--organizations" : ""}`}>
      <div>
      <p className="platform-events__breadcrumb">Platform <span>/</span> {tab}</p>
      <h1>{tab}</h1>
      <p className="platform-events__description">{tab === "All events" ? "Events you can manage, with registration totals and status filters." : "Each organization manages only its own events. You create the Organizer owner’s account; the owner creates accounts for their team."}</p>
      </div>
      {tab === "Organizations" && <button type="button" className="platform-events__create" onClick={() => setCreateOrganizerOpen(true)}>＋ <span>Create organizer account</span></button>}
    </header>

    <nav className="platform-events__tabs" role="tablist" aria-label="Platform records">
      {(["Organizations", "All events"] as const).map((label) => <button key={label} type="button" role="tab" aria-selected={tab === label} onClick={() => { setTab(label); setPage(1); }}>{label}<span>{label === "Organizations" ? organizations.length : eventsPage?.statusCounts.all ?? 0}</span></button>)}
    </nav>

    {tab === "All events" ? <section className="platform-events__card" aria-label="All platform events">
      <div className="platform-events__filters">
        <label className="platform-events__search"><SearchIcon/><input aria-label="Search events" placeholder="Search events..." maxLength={100} value={query} onChange={(event) => updateFilter(setQuery)(event.target.value)}/></label>
        <select aria-label="Filter by status" value={status} onChange={(event) => updateFilter(setStatus)(event.target.value)}><option value="All">Status: All</option>{["draft", "published", "open", "closed", "archived"].map((value) => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}</select>
        <input className="platform-events__filter-input" aria-label="Filter by city" placeholder="City" value={city} onChange={(event) => updateFilter(setCity)(event.target.value)}/>
        <label className="platform-events__date-filter"><span>From</span><input aria-label="From date" type="date" value={from} onChange={(event) => updateFilter(setFrom)(event.target.value)}/></label>
        <label className="platform-events__date-filter"><span>To</span><input aria-label="To date" type="date" value={to} onChange={(event) => updateFilter(setTo)(event.target.value)}/></label>
        <input className="platform-events__filter-input platform-events__organization-id" aria-label="Filter by organization ID" placeholder="Organization ID" value={organizationId} onChange={(event) => updateFilter(setOrganizationId)(event.target.value)}/>
      </div>
      <div className="platform-events__status-counts" aria-label="Event counts by status">{(["all", "draft", "published", "open", "closed", "archived"] as const).map((key) => <span key={key}><b>{eventsPage?.statusCounts[key] ?? 0}</b> {key}</span>)}</div>
      {eventsLoading && <p className="platform-events__events-feedback" role="status">Loading events…</p>}
      {!eventsLoading && eventsError && <p className="platform-events__events-feedback" role="alert">{eventsError}{(eventsError.includes("Sign in") || eventsError.includes("session has expired")) && <> <a href="/login">Go to sign in</a></>}</p>}
      <div className="platform-events__table-scroll"><table className="platform-events__table"><thead><tr><th>EVENT</th><th>ORGANIZATION</th><th>CITY</th><th>DATES</th><th>STATUS</th><th>REGISTRATIONS</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>{(eventsPage?.events ?? []).map((event, index) => {
          const name = eventName(event);
          const statusValue = eventStatus(event);
          const registrations = eventRegistrations(event);
          const id = eventId(event);
          return <tr key={id !== "—" ? id : name + "-" + index}>
            <td className="platform-events__event-name">{name}</td><td>{eventOrganization(event)}</td><td>{eventCity(event)}</td><td>{eventDateRange(event)}</td>
            <td><span className={"platform-events__badge platform-events__badge--" + statusValue.replaceAll(" ", "-")}><i/>{statusValue ? statusValue[0].toUpperCase() + statusValue.slice(1) : "Unknown"}</span></td>
            <td>{registrations.completed} / {registrations.capacity}</td>
            <td className="platform-events__actions">{id !== "—" && <a href={"/events/" + encodeURIComponent(id)}>View</a>}</td>
          </tr>;
        })}{!eventsLoading && !eventsError && !(eventsPage?.events.length) && <tr><td className="platform-events__empty" colSpan={7}>No events match these filters.</td></tr>}</tbody>
      </table></div>
      <footer className="platform-events__footer"><span>Showing {eventsPage?.total ? (currentPage - 1) * pageSize + 1 : 0}-{Math.min(currentPage * pageSize, eventsPage?.total ?? 0)} of {eventsPage?.total ?? 0}</span><div className="platform-events__pagination"><button type="button" aria-label="Previous page" disabled={currentPage === 1 || eventsLoading} onClick={() => setPage(currentPage - 1)}>‹</button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button type="button" aria-current={number === currentPage ? "page" : undefined} className={number === currentPage ? "is-current" : undefined} key={number} disabled={eventsLoading} onClick={() => setPage(number)}>{number}</button>)}<button type="button" aria-label="Next page" disabled={currentPage === pageCount || eventsLoading} onClick={() => setPage(currentPage + 1)}>›</button></div></footer></section> : <section className="platform-events__card" aria-label="Organizations">
      <div className="platform-events__filters platform-events__organization-filters">
        <label className="platform-events__search"><SearchIcon/><input aria-label="Search organizations" placeholder="Search organizations..." value={organizationQuery} onChange={(event) => { setOrganizationQuery(event.target.value); setPage(1); }}/></label>
        <select aria-label="Filter organizations by owner account status" value={organizationStatus} onChange={(event) => { setOrganizationStatus(event.target.value); setPage(1); }}><option value="All">Status: All</option><option>Active</option><option>Not signed in yet</option></select>
      </div>
      <div className="platform-events__table-scroll"><table className="platform-events__table platform-events__organization-table"><thead><tr><th>ORGANIZATION</th><th>ORGANIZER OWNER</th><th>EVENTS</th><th>TEAM</th><th>OWNER ACCOUNT</th><th>CREATED</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
        {visibleOrganizations.map((item) => <tr key={item.name}><td><span className="platform-events__org-name"><i>{item.initials}</i>{item.name}</span></td><td>{item.owner}</td><td>{item.events}</td><td>{item.team}</td><td><span className={`platform-events__badge platform-events__org-account ${item.account === "Active" ? "is-active" : "is-pending"}`}><i/>{item.account}</span></td><td>{item.created}</td><td className="platform-events__org-menu"><button type="button" aria-label={`Actions for ${item.name}`} onClick={() => setNotice(`Actions for ${item.name}`)}>•••</button></td></tr>)}
        {!visibleOrganizations.length && <tr><td className="platform-events__empty" colSpan={7}>No organizations match these filters.</td></tr>}
      </tbody></table></div>
      <footer className="platform-events__footer"><span>Showing {visibleOrganizations.length ? 1 : 0}-{visibleOrganizations.length} of {visibleOrganizations.length}</span><div className="platform-events__pagination"><button type="button" aria-label="Previous page" disabled>‹</button><button type="button" aria-current="page" className="is-current">1</button><button type="button" aria-label="Next page" disabled>›</button></div></footer>
    </section>}
    {createOrganizerOpen && <div className="organizer-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateOrganizerOpen(false); }}>
      <section className="organizer-modal" role="dialog" aria-modal="true" aria-labelledby="organizer-modal-title">
        <header className="organizer-modal__heading"><span aria-hidden="true" className="organizer-modal__key"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="15" r="5"/><path d="m11.5 11.5 8-8 2 2-2 2 1.5 1.5-2 2-1.5-1.5-2.5 2.5"/></svg></span><div><h2 id="organizer-modal-title">Create an organizer account</h2><p>This person becomes the Owner of the organization. They see only their organization’s events and create accounts for their own team.</p></div><button type="button" aria-label="Close dialog" onClick={() => setCreateOrganizerOpen(false)}>×</button></header>
        <form onSubmit={createOrganizer}>
          <label className="organizer-modal__field"><span>Organization name *</span><input required value={organizationName} onChange={(event) => setOrganizationName(event.target.value)}/><small>Shown on their events</small></label>
          <label className="organizer-modal__field"><span>Owner email *</span><input type="email" required value={ownerEmail} onChange={(event) => setOwnerEmail(event.target.value)}/><small>Used to sign in</small></label>
          <label className="organizer-modal__field"><span>Temporary password *</span><input type="text" required value={temporaryPassword} onChange={(event) => setTemporaryPassword(event.target.value)}/><small>We email them their sign-in email and this password. They set a new one at first sign-in.</small></label>
          <label className="organizer-modal__field organizer-modal__field--last"><span>Owner name</span><input value={ownerName} onChange={(event) => setOwnerName(event.target.value)}/></label>
          <footer className="organizer-modal__actions"><button type="button" onClick={() => setCreateOrganizerOpen(false)}>Cancel</button><button type="submit">Create account</button></footer>
        </form>
      </section>
    </div>}
    {notice && <button type="button" className="platform-events__notice" role="status" onClick={() => setNotice("")}>{notice} · Dismiss</button>}
  </div>;
}
