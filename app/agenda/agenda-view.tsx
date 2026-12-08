"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton } from "../components/action-button";
import { useGlobalPageSearch } from "../components/toolbar-search";
import { createAdminEventSession, deleteAdminEventSession, getAdminEventAgendaGrid, getAdminEventPasses, previewAdminEventAgenda, type AdminPass } from "../services/events-service";
import agendaStyles from "./agenda-styles";

type Session = { id?: string; trackId?: string; title: string; track: string; room: string; start: string; end: string; type: string; detail: string; state: "published" | "draft" | "cancelled" | "overlap"; dayIndex?: number; laneStartPercent?: number; widthPercent?: number; heightPixels?: number; showOverlapLabel?: boolean };

const rooms = ["HALL A · MAIN", "ROOM 2 · STARTUP", "ROOM 3 · INVEST", "LAB 1 · WORKSHOP", "FOYER"];
const days = [
  { label: "Thu 12 Mar", count: 16, date: "2026-03-12" },
  { label: "Fri 13 Mar", count: 15, date: "2026-03-13" },
  { label: "Sat 14 Mar", count: 11, date: "2026-03-14" },
];
const hourLabels = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"];
const hourPosition = (time: string) => {
  const [hour, minute] = time.split(":").map(Number);
  return (hour - 9 + minute / 60) * 72;
};
const duration = (session: Session) => hourPosition(session.end) - hourPosition(session.start);
const shiftTime = (value: string, amount: number) => {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  const minutes = match ? Number(match[1]) * 60 + Number(match[2]) : 600;
  const next = (minutes + amount + 1440) % 1440;
  return `${String(Math.floor(next / 60)).padStart(2, "0")}:${String(next % 60).padStart(2, "0")}`;
};

const agendaRecord = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const agendaText = (value: unknown): string => {
  if (typeof value === "string" || typeof value === "number") return String(value);
  const localized = agendaRecord(value);
  return String(localized.en ?? localized.name ?? localized.title ?? localized.id ?? "");
};
const agendaTime = (value: unknown): string => {
  const text = agendaText(value);
  if (/^\d{2}:\d{2}/.test(text)) return text.slice(0, 5);
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? "09:00" : `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>;
}

function PlusIcon() {
  return <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 2.5v11M2.5 8h11"/></svg>;
}

function DownloadIcon() {
  return <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v8m0 0 3-3m-3 3L5 7M3 11v2h10v-2"/></svg>;
}

export default function AgendaClient() {
  const router = useRouter();
  const [day, setDay] = useState(-1);
  const [search, setSearch] = useState("");
  useGlobalPageSearch(setSearch);
  const [track, setTrack] = useState("All");
  const [type, setType] = useState("All");
  const [status, setStatus] = useState("All");
  const [eventId, setEventId] = useState("");
  const [agendaDate, setAgendaDate] = useState("");
  const [gridLoading, setGridLoading] = useState(false);
  const [gridError, setGridError] = useState("");
  const [gridRooms, setGridRooms] = useState<string[]>(rooms);
  const [gridCounts, setGridCounts] = useState<Record<string, unknown>>({});
  const [previewPasses, setPreviewPasses] = useState<AdminPass[]>([]);
  const [previewPassTypeId, setPreviewPassTypeId] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [agendaPreview, setAgendaPreview] = useState<Record<string, unknown> | null>(null);
  const [modal, setModal] = useState<"session" | "tracks" | null>(null);
  const [notice, setNotice] = useState("");
  const [agendaSessions, setAgendaSessions] = useState<Session[]>([]);
  const [sessionTitle, setSessionTitle] = useState("");
  const [sessionStart, setSessionStart] = useState("10:00");
  const [sessionEnd, setSessionEnd] = useState("10:45");
  const [sessionTimeError, setSessionTimeError] = useState("");
  const [sessionSaving, setSessionSaving] = useState(false);
  const [deletingSessionId, setDeletingSessionId] = useState("");

  useEffect(() => {
    setEventId(window.sessionStorage.getItem("tx-events-active-event-id") ?? "");
  }, []);

  useEffect(() => {
    if (!eventId) return;
    let active = true;
    getAdminEventPasses(eventId, {}).then((result) => {
      if (!active) return;
      if (result.status === "loaded") setPreviewPasses(result.passes);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [eventId]);

  const runAgendaPreview = async () => {
    if (!eventId || !previewPassTypeId || previewLoading) return;
    setPreviewLoading(true);
    setPreviewError("");
    setAgendaPreview(null);
    const result = await previewAdminEventAgenda(eventId, previewPassTypeId);
    setPreviewLoading(false);
    if (result.status === "loaded") {
      setAgendaPreview(result.preview);
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in to preview the agenda.", session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event agenda.", forbidden: "Your role does not allow previewing this agenda.",
      validation_error: "Choose a pass type to simulate.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the agenda preview service. Please try again.", error: "We couldn’t preview the agenda. Please try again.",
    };
    setPreviewError(messages[result.status]);
  };

  const saveSessionDraft = async () => {
    const validTime = (value: string) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
    const title = sessionTitle.trim();
    if (!title) { setSessionTimeError("Enter a session name."); return; }
    if (!validTime(sessionStart) || !validTime(sessionEnd)) { setSessionTimeError("Enter time in 24-hour HH:MM format."); return; }
    if (sessionEnd <= sessionStart) { setSessionTimeError("End time must be later than start time."); return; }
    if (!eventId) { setSessionTimeError("Choose an event before creating a session."); return; }
    const date = agendaDate || (day === -1 ? days[0].date : days[day]?.date);
    if (!date) { setSessionTimeError("Choose a valid session date."); return; }
    setSessionSaving(true);
    setSessionTimeError("");
    const result = await createAdminEventSession(eventId, {
      title: { en: title, ar: null },
      description: {},
      startsAt: `${date}T${sessionStart}:00+02:00`,
      endsAt: `${date}T${sessionEnd}:00+02:00`,
      roomId: null,
      trackId: null,
      sessionTypeId: null,
      speakers: [],
    });
    setSessionSaving(false);
    if (result.status !== "created") {
      const messages: Record<string, string> = {
        not_signed_in: "Sign in to create a session.", session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event.", forbidden: "Your role does not allow creating sessions.",
        validation_error: "Check the session details, event dates, and linked resources.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the sessions service. Please try again.", error: "We couldn’t create the session. Please try again.",
      };
      setSessionTimeError(messages[result.status]);
      return;
    }
    const created = result.session ?? {};
    const startsAt = agendaText(created.startsAt ?? created.startTime);
    const endsAt = agendaText(created.endsAt ?? created.endTime);
    const overlapErrors = result.validationErrors ?? [];
    const overlap = overlapErrors.some((item) => /ROOM_OVERLAP|SPEAKER_OVERLAP/.test(JSON.stringify(item)));
    setAgendaSessions((current) => [...current, {
      id: agendaText(created.id) || undefined,
      title: agendaText(created.title ?? { en: title }) || title,
      track: agendaText(agendaRecord(created.room).name ?? created.roomName) || "—",
      room: agendaText(agendaRecord(created.room).name ?? created.roomName) || "—",
      start: agendaTime(startsAt),
      end: agendaTime(endsAt),
      type: agendaText(created.type ?? created.sessionType) || "—",
      detail: "",
      state: overlap ? "overlap" : "draft",
      ...(day === -1 ? {} : { dayIndex: day }),
      showOverlapLabel: overlap,
    }]);
    setSessionTitle("");
    setSessionStart("10:00");
    setSessionEnd("10:45");
    setSessionTimeError("");
    setModal(null);
    setNotice(overlap ? `${title} was saved as a draft with an overlap warning.` : `${title} was added to the agenda as a draft.`);
  };

  const removeSession = async (session: Session) => {
    if (!eventId || !session.id || deletingSessionId) return;
    if (!window.confirm(`Delete “${session.title}”?`)) return;
    setDeletingSessionId(session.id);
    const result = await deleteAdminEventSession(eventId, session.id);
    setDeletingSessionId("");
    if (result.status === "deleted") {
      setAgendaSessions((current) => current.filter((item) => item.id !== session.id));
      setNotice(`${session.title} was deleted.`);
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in to delete a session.", session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or session.", forbidden: "Your role does not allow deleting sessions.",
      published: "Published sessions cannot be deleted. Cancel the session instead.",
      has_savers: "This session has savers and cannot be deleted.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the sessions service. Please try again.", error: "We couldn’t delete the session. Please try again.",
    };
    setNotice(messages[result.status]);
  };

  useEffect(() => {
    if (!eventId) {
      setAgendaSessions([]);
      setGridError("Choose an event before viewing its agenda.");
      setGridLoading(false);
      return;
    }
    let active = true;
    setGridLoading(true);
    const apiStatus = status === "All" || status === "Overlap" ? undefined : status.toLowerCase() as "draft" | "published" | "cancelled";
    const selectedTrackId = track === "All" ? undefined : agendaSessions.find((session) => session.track === track)?.trackId;
    getAdminEventAgendaGrid(eventId, {
      date: agendaDate || undefined,
      trackId: selectedTrackId,
      type: type === "All" ? undefined : type,
      status: apiStatus,
    }).then((result) => {
      if (!active) return;
      if (result.status !== "loaded") {
        const messages: Record<string, string> = {
          not_signed_in: "Sign in to view the agenda.", session_expired: "Your session expired. Sign in again.",
          no_event_role: "You do not have access to this event agenda.", forbidden: "Your role does not allow reading this agenda.",
          validation_error: "The agenda filters are invalid.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t reach the agenda service. Please try again.", error: "We couldn’t load the agenda. Please try again.",
        };
        setAgendaSessions([]);
        setGridError(messages[result.status]);
        setGridLoading(false);
        return;
      }
      const grid = result.grid;
      const header = agendaRecord(grid.header ?? grid.counts ?? grid.summary);
      const roomRows = Array.isArray(grid.rooms) ? grid.rooms : Array.isArray(grid.columns) ? grid.columns : [];
      const roomNames = roomRows.map((item) => agendaText(agendaRecord(item).name ?? agendaRecord(item).label ?? item)).filter(Boolean);
      const roomById = new Map(roomRows.map((item) => [agendaText(agendaRecord(item).id ?? agendaRecord(item).roomId), agendaText(agendaRecord(item).name ?? agendaRecord(item).label ?? item)]));
      const sessionRows = Array.isArray(grid.sessions) ? grid.sessions : Array.isArray(grid.items) ? grid.items : [];
      const normalized = sessionRows.map((item): Session => {
        const row = agendaRecord(item);
        const roomValue = row.room ?? row.roomId ?? row.roomName;
        const roomObject = agendaRecord(roomValue);
        const roomId = agendaText(roomObject.id ?? roomValue);
        const room = roomById.get(roomId) || agendaText(roomObject.name ?? roomValue) || roomNames[0] || "—";
        const statusValue = agendaText(row.status).toLowerCase();
        const overlap = row.hasOverlap === true || row.overlap === true || (Array.isArray(row.overlaps) && row.overlaps.length > 0);
        const state: Session["state"] = overlap ? "overlap" : statusValue === "published" ? "published" : statusValue === "cancelled" ? "cancelled" : "draft";
        return {
          id: agendaText(row.id ?? row.sessionId),
          trackId: agendaText(agendaRecord(row.track).id ?? row.trackId) || undefined,
          title: agendaText(row.title ?? row.name ?? row.sessionName) || "Untitled session",
          track: agendaText(agendaRecord(row.track).name ?? row.trackName ?? row.track) || "—",
          room,
          start: agendaTime(row.startsAt ?? row.startAt ?? row.startTime ?? row.start),
          end: agendaTime(row.endsAt ?? row.endAt ?? row.endTime ?? row.end),
          type: agendaText(row.type ?? row.sessionType) || "—",
          detail: agendaText(row.detail ?? row.description ?? row.speakerNames),
          state,
          showOverlapLabel: overlap,
        };
      });
      setGridRooms(roomNames.length ? roomNames : rooms);
      setGridCounts(header);
      setAgendaSessions(normalized);
      setGridError("");
      setGridLoading(false);
    }).catch(() => {
      if (!active) return;
      setAgendaSessions([]);
      setGridError("We couldn’t load the agenda. Please try again.");
      setGridLoading(false);
    });
    return () => { active = false; };
  }, [agendaDate, eventId, status, track, type]);

  const visibleSessions = useMemo(() => agendaSessions.filter((session) => {
    const query = search.trim().toLowerCase();
    const sessionStatus = session.state;
    return (day === -1 || session.dayIndex === undefined || session.dayIndex === day)
      && (!query || `${session.title} ${session.track} ${session.detail}`.toLowerCase().includes(query))
      && (track === "All" || session.track === track)
      && (type === "All" || session.type === type)
      && (status === "All" || (status === "Published" ? sessionStatus === "published" : status === "Draft" ? sessionStatus === "draft" : status === "Cancelled" ? sessionStatus === "cancelled" : sessionStatus === "overlap"));
  }), [agendaSessions, day, search, status, track, type]);

  const exportAgenda = () => {
    const rows = [["Session", "Date", "Start", "End", "Room", "Type", "Status"], ...visibleSessions.map((session) => [session.title, day === -1 ? "All days" : days[day].label, session.start, session.end, session.track, session.type, session.state])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `agenda-${day === -1 ? "all-days" : days[day].label.toLowerCase().replaceAll(" ", "-")}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return <main className="agenda-page">
    <style>{agendaStyles}</style>
    <header className="agenda-page-header">
      <div className="agenda-page-heading">
        <p className="agenda-breadcrumb"><span>Event setup</span><span>/</span>Agenda &amp; Sessions</p>
        <h1>Agenda</h1>
      <p className="agenda-summary">{agendaText(gridCounts.sessions ?? gridCounts.total ?? agendaSessions.length)} sessions · {agendaText(gridCounts.tracks ?? new Set(agendaSessions.map((item) => item.track)).size)} tracks · {agendaText(gridCounts.rooms ?? gridRooms.length)} rooms · times in Africa/Cairo (GMT+2)</p>
      </div>
      <div className="agenda-header-actions">
        <ActionButton variant="secondary" onClick={() => router.push("/agenda/resources")}>Tracks, rooms &amp; types</ActionButton>
        <ActionButton variant="secondary" onClick={() => { setPreviewOpen((open) => !open); setPreviewError(""); }}>Preview agenda</ActionButton>
        <ActionButton variant="primary" onClick={() => setModal("session")} icon={<PlusIcon/>}>Create session</ActionButton>
      </div>
    </header>

    <nav className="agenda-day-tabs" aria-label="Agenda day">
      <button type="button" aria-current="date" onClick={() => setDay(-1)}><span>All dates</span><small>{agendaSessions.length}</small></button>
    </nav>

    {previewOpen && <section aria-label="Agenda pass preview" style={{ display: "grid", gap: 12, marginBottom: 20, border: "1px solid #e3e8ef", borderRadius: 12, background: "#fff", padding: 16 }}><div><h2 style={{ margin: 0, color: "#101828", fontSize: 16, lineHeight: "24px" }}>Preview by pass type</h2><p style={{ margin: "3px 0 0", color: "#677189", fontSize: 12, lineHeight: "18px" }}>See which agenda sessions this pass can access.</p></div><div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}><select aria-label="Pass type to simulate" value={previewPassTypeId} onChange={(event) => { setPreviewPassTypeId(event.target.value); setAgendaPreview(null); setPreviewError(""); }} style={{ minWidth: 220, height: 40, border: "1px solid #c2cad6", borderRadius: 8, background: "#fff", padding: "0 10px", color: "#36405a", font: "inherit" }}><option value="">Choose a pass type</option>{previewPasses.map((pass, index) => <option key={String(pass.id ?? index)} value={String(pass.id ?? "")}>{agendaText(pass.name ?? pass.title) || `Pass ${index + 1}`}</option>)}</select><ActionButton variant="primary" type="button" disabled={!previewPassTypeId || previewLoading} onClick={() => { void runAgendaPreview(); }}>{previewLoading ? "Previewing…" : "Preview"}</ActionButton></div>{previewError && <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{previewError}</p>}{previewLoading && <p role="status" style={{ margin: 0, color: "#677189", fontSize: 13, lineHeight: "18px" }}>Loading pass-specific agenda…</p>}{agendaPreview && <div style={{ display: "grid", gap: 8 }}><p style={{ margin: 0, color: "#36405a", fontSize: 13, lineHeight: "18px" }}>{agendaText(agendaPreview.total ?? agendaPreview.sessionCount ?? (Array.isArray(agendaPreview.sessions) ? agendaPreview.sessions.length : 0))} sessions available for this pass.</p>{(Array.isArray(agendaPreview.sessions) ? agendaPreview.sessions : Array.isArray(agendaPreview.items) ? agendaPreview.items : []).map((item, index) => { const row = agendaRecord(item); return <article key={agendaText(row.id ?? row.sessionId) || index} style={{ border: "1px solid #eef1f5", borderRadius: 8, padding: 10 }}><strong style={{ color: "#101828", fontSize: 14 }}>{agendaText(row.title ?? row.name) || "Session"}</strong><p style={{ margin: "3px 0 0", color: "#677189", fontSize: 12, lineHeight: "18px" }}>{[agendaText(row.startsAt ?? row.startTime ?? row.start), agendaText(agendaRecord(row.room).name ?? row.roomName ?? row.room), agendaText(agendaRecord(row.track).name ?? row.trackName ?? row.track)].filter((value) => value && value !== "—").join(" · ")}</p></article>; })}</div>}</section>}

    <section className={`agenda-board-card${day === -1 ? " agenda-board-card--list" : ""}`} aria-label="Session schedule">
      <div className="agenda-toolbar">
        <label className="agenda-search"><SearchIcon/><input aria-label="Search sessions or speakers" placeholder="Search sessions or speakers..." value={search} onChange={(event) => setSearch(event.target.value)}/></label>
        <label style={{ display: "flex", alignItems: "center", gap: 6, color: "#677189", fontSize: 12 }}>Date<input aria-label="Filter agenda by date" type="date" value={agendaDate} onChange={(event) => { setAgendaDate(event.target.value); setDay(-1); }} style={{ height: 36, border: "1px solid #e3e8ef", borderRadius: 8, padding: "0 8px", color: "#36405a", font: "inherit" }}/></label>
        <select aria-label="Filter by track" value={track} onChange={(event) => setTrack(event.target.value)}><option value="All">Track: All</option>{[...new Set(agendaSessions.map((session) => session.track))].map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="Filter by session type" value={type} onChange={(event) => setType(event.target.value)}><option value="All">Type: All</option>{[...new Set(agendaSessions.map((session) => session.type))].map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="All">Status: All</option><option value="Published">Published</option><option value="Draft">Draft</option><option value="Cancelled">Cancelled</option><option value="Overlap">Overlap</option></select>
        <ActionButton variant="secondary" onClick={exportAgenda}>Export</ActionButton>
      </div>

      {day === -1 ? <div className="agenda-all-days"><table className="agenda-all-days-table"><thead><tr><th>Session</th><th>Date · Time</th><th>Room · Track</th><th>Type</th><th>Status</th><th>Action</th></tr></thead><tbody>{visibleSessions.sort((a, b) => a.start.localeCompare(b.start)).map((session) => <tr key={`${session.id ?? session.title}-${session.start}`}><td><button className="agenda-row-open" onClick={() => router.push(`/agenda/session/${encodeURIComponent(session.id ?? session.title)}/edit`)}>{session.title}</button>{session.showOverlapLabel && <small>Overlapping session</small>}</td><td>{agendaDate || "All dates"} · {session.start}-{session.end}</td><td>{session.room} · {session.track}</td><td>{session.type}</td><td><span className={`agenda-state agenda-state--${session.state}`}>{session.state.replaceAll("_", " ")}</span></td><td><button type="button" disabled={!session.id || deletingSessionId === session.id} onClick={() => { void removeSession(session); }}>{deletingSessionId === session.id ? "Deleting…" : "Delete"}</button></td></tr>)}</tbody></table>{gridLoading && <p className="agenda-empty">Loading agenda…</p>}{!gridLoading && gridError && <p role="alert" className="agenda-empty">{gridError}</p>}{!gridLoading && !gridError && !visibleSessions.length && <p className="agenda-empty">No sessions match these filters.</p>}</div> : <>
      <div className="agenda-schedule">
        <div className="agenda-room-heading" style={{ gridTemplateColumns: `56px repeat(${Math.max(1, gridRooms.length)}, minmax(0, 1fr))` }}><span/>{gridRooms.map((room) => <span key={room}>{room}</span>)}</div>
        <div className="agenda-calendar">
          <div className="agenda-time-axis">{hourLabels.map((hour) => <span key={hour} style={{ top: `${hourPosition(hour)}px` }}>{hour}</span>)}</div>
          <div className="agenda-grid">
            {gridRooms.map((room, index) => <div className="agenda-room-column" key={room} style={{ left: `${index * (100 / Math.max(1, gridRooms.length))}%`, width: `${100 / Math.max(1, gridRooms.length)}%`, borderRight: index === gridRooms.length - 1 ? "1px solid #e3e8ef" : undefined }}/>) }
            {hourLabels.map((hour, index) => <div className="agenda-hour-line" key={hour} style={{ top: `${index * 72}px` }}/>) }
            {visibleSessions.map((session) => {
              const roomIndex = gridRooms.indexOf(session.room);
              const widthPercent = session.widthPercent ?? 100 / Math.max(1, gridRooms.length);
              const leftPercent = session.laneStartPercent ?? Math.max(0, roomIndex) * widthPercent;
              return <button key={`${session.title}-${session.start}`} type="button" className={`agenda-session agenda-session--${session.state}`} style={{ left: `calc(${leftPercent}% + 3px)`, width: `calc(${widthPercent}% - ${session.widthPercent === 10 ? 2 : 6}px)`, top: `${hourPosition(session.start)}px`, height: `${session.heightPixels ?? duration(session)}px` }} onClick={() => router.push(`/agenda/session/${encodeURIComponent(session.title)}/edit`)}>
                <strong>{session.title}</strong>{session.state !== "overlap" && <span>{session.start}-{session.end} · {session.detail}</span>}{session.showOverlapLabel && <b className="agenda-overlap-label"><i/>Overlap</b>}
              </button>;
            })}
            {visibleSessions.length === 0 && <p className="agenda-empty">No sessions match these filters.</p>}
          </div>
        </div>
      </div>

      <footer className="agenda-legend">
        <span><i className="agenda-legend-published"/>Published</span>
        <span><i className="agenda-legend-draft"/>Draft (dashed)</span>
        <span><i className="agenda-legend-overlap"/>Room/time overlap — blocks publishing (UAT-04)</span>
        <span className="agenda-drag-note">Drag to reschedule — proposed</span>
      </footer>
      </>}
    </section>

    {notice && <button className="agenda-session-notice" type="button" onClick={() => setNotice("")}>{notice}<span>×</span></button>}
    {modal && <div className="agenda-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
      <section className="agenda-modal" role="dialog" aria-modal="true" aria-labelledby="agenda-modal-title">
        <button className="agenda-modal-close" type="button" aria-label="Close" onClick={() => setModal(null)}>×</button>
        {modal === "session" ? <>
          <h2 id="agenda-modal-title">Create session</h2>
          <p>Add a session to {day === -1 ? "All days" : days[day].label}. It will be saved as a draft.</p>
          <label>Session name<input placeholder="Enter session name" value={sessionTitle} onChange={(event) => setSessionTitle(event.target.value)}/></label>
          <div className="agenda-modal-fields">{([ ["Start time", sessionStart, setSessionStart], ["End time", sessionEnd, setSessionEnd] ] as const).map(([label, value, setValue]) => <label key={label}>{label}<div className="agenda-time-control" onWheel={(event) => { event.preventDefault(); setValue(shiftTime(value, event.deltaY < 0 ? 15 : -15)); setSessionTimeError(""); }}><input type="text" inputMode="numeric" autoComplete="off" placeholder="HH:MM" value={value} onChange={(event) => { setValue(event.target.value); setSessionTimeError(""); }} onKeyDown={(event) => { if (event.key === "ArrowUp" || event.key === "ArrowDown") { event.preventDefault(); setValue(shiftTime(value, event.key === "ArrowUp" ? 15 : -15)); setSessionTimeError(""); } }} aria-label={`${label}, 24-hour format`}/><span className="agenda-time-stepper"><button type="button" aria-label={`Increase ${label.toLowerCase()} by 15 minutes`} onClick={() => { setValue(shiftTime(value, 15)); setSessionTimeError(""); }}>+</button><button type="button" aria-label={`Decrease ${label.toLowerCase()} by 15 minutes`} onClick={() => { setValue(shiftTime(value, -15)); setSessionTimeError(""); }}>−</button></span></div></label>)}</div>
          {sessionTimeError && <p role="alert" style={{ margin: "10px 0 0", color: "#dc2626", fontSize: 13, lineHeight: "18px" }}>{sessionTimeError}</p>}
          <div className="agenda-modal-actions"><button type="button" disabled={sessionSaving} onClick={() => setModal(null)}>Cancel</button><ActionButton variant="primary" disabled={sessionSaving} onClick={() => { void saveSessionDraft(); }}>{sessionSaving ? "Saving…" : "Save draft"}</ActionButton></div>
        </> : <>
          <h2 id="agenda-modal-title">Tracks, rooms &amp; types</h2>
          <p>Manage the resources used to organize sessions.</p>
          <div className="agenda-resource-list"><b>Tracks <span>5</span></b><b>Rooms <span>14</span></b><b>Session types <span>8</span></b></div>
          <div className="agenda-modal-actions"><button type="button" onClick={() => setModal(null)}>Close</button></div>
        </>}
      </section>
    </div>}
  </main>;
}
