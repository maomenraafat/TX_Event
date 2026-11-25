"use client";

import { useMemo, useState } from "react";
import { ActionButton } from "../components/action-button";
import { useGlobalPageSearch } from "../components/toolbar-search";
import agendaStyles from "./agenda-styles";

type Session = { title: string; track: string; room: string; start: string; end: string; type: string; detail: string; state: "published" | "draft" | "overlap"; laneStartPercent?: number; widthPercent?: number; heightPixels?: number; showOverlapLabel?: boolean };

const rooms = ["HALL A · MAIN", "ROOM 2 · STARTUP", "ROOM 3 · INVEST", "LAB 1 · WORKSHOP", "FOYER"];
const days = [
  { label: "Thu 12 Mar", count: 16 },
  { label: "Fri 13 Mar", count: 15 },
  { label: "Sat 14 Mar", count: 11 },
];
const sessions: Session[] = [
  { title: "Opening keynote: AI in events", track: "Hall A · Main", room: rooms[0], start: "10:00", end: "10:45", type: "Keynote", detail: "Keynote · 1,200 seats", state: "published" },
  { title: "Future of Gulf fintech", track: "Hall A · Main", room: rooms[0], start: "11:00", end: "12:30", type: "Panel", detail: "Panel · 3 speakers", state: "published" },
  { title: "Scaling startup ops", track: "Room 2 · Startup", room: rooms[1], start: "10:45", end: "11:30", type: "Talk", detail: "Talk · 120 seats", state: "published" },
  { title: "Pitch competition — heats", track: "Room 2 · Startup", room: rooms[1], start: "13:00", end: "14:00", type: "Competition", detail: "Competition", state: "draft", heightPixels: 72 },
  { title: "Investor panel: Series A", track: "Room 3 · Invest", room: rooms[2], start: "11:40", end: "12:30", type: "Panel", detail: "Panel · 4 speakers", state: "overlap", widthPercent: 10, heightPixels: 62 },
  { title: "Founder office hours", track: "Lab 1 · Workshop", room: rooms[3], start: "11:50", end: "12:45", type: "Workshop", detail: "Office hours", state: "overlap", laneStartPercent: 50, widthPercent: 10, heightPixels: 72, showOverlapLabel: true },
  { title: "Hands-on: event analytics", track: "Lab 1 · Workshop", room: rooms[3], start: "12:15", end: "13:45", type: "Workshop", detail: "Workshop · booking required", state: "published", heightPixels: 110 },
  { title: "Networking lunch", track: "Foyer", room: rooms[4], start: "13:00", end: "14:00", type: "Networking", detail: "Open seating", state: "published" },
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
  const [day, setDay] = useState(0);
  const [search, setSearch] = useState("");
  useGlobalPageSearch(setSearch);
  const [track, setTrack] = useState("All");
  const [type, setType] = useState("All");
  const [status, setStatus] = useState("All");
  const [modal, setModal] = useState<"session" | "tracks" | null>(null);
  const [notice, setNotice] = useState("");
  const [agendaSessions, setAgendaSessions] = useState<Session[]>(sessions);
  const [sessionTitle, setSessionTitle] = useState("");
  const [sessionRoom, setSessionRoom] = useState(rooms[0]);
  const [sessionStart, setSessionStart] = useState("10:00");
  const [sessionEnd, setSessionEnd] = useState("10:45");
  const [sessionTimeError, setSessionTimeError] = useState("");

  const visibleSessions = useMemo(() => agendaSessions.filter((session) => {
    const query = search.trim().toLowerCase();
    return (!query || `${session.title} ${session.track} ${session.detail}`.toLowerCase().includes(query))
      && (track === "All" || session.track === track)
      && (type === "All" || session.type === type)
      && (status === "All" || (status === "Published" ? session.state === "published" : status === "Draft" ? session.state === "draft" : session.state === "overlap"));
  }), [agendaSessions, search, status, track, type]);

  const exportAgenda = () => {
    const rows = [["Session", "Date", "Start", "End", "Room", "Type", "Status"], ...visibleSessions.map((session) => [session.title, days[day].label, session.start, session.end, session.track, session.type, session.state])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `agenda-${days[day].label.toLowerCase().replaceAll(" ", "-")}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return <main className="agenda-page">
    <style>{agendaStyles}</style>
    <header className="agenda-page-header">
      <div className="agenda-page-heading">
        <p className="agenda-breadcrumb"><span>Event setup</span><span>/</span>Agenda &amp; Sessions</p>
        <h1>Agenda</h1>
        <p className="agenda-summary">42 sessions · 5 tracks · 14 rooms · times in Africa/Cairo (GMT+2)</p>
      </div>
      <div className="agenda-header-actions">
        <ActionButton variant="secondary" onClick={() => setModal("tracks")}>Tracks, rooms &amp; types</ActionButton>
        <ActionButton variant="primary" onClick={() => setModal("session")} icon={<PlusIcon/>}>Create session</ActionButton>
      </div>
    </header>

    <nav className="agenda-day-tabs" aria-label="Agenda day">
      {days.map(({ label, count }, index) => <button key={label} type="button" aria-current={day === index ? "date" : undefined} onClick={() => setDay(index)}>
        <span>{label}</span><small>{count}</small>
      </button>)}
    </nav>

    <section className="agenda-board-card" aria-label="Session schedule">
      <div className="agenda-toolbar">
        <label className="agenda-search"><SearchIcon/><input aria-label="Search sessions or speakers" placeholder="Search sessions or speakers..." value={search} onChange={(event) => setSearch(event.target.value)}/></label>
        <select aria-label="Filter by track" value={track} onChange={(event) => setTrack(event.target.value)}><option value="All">Track: All</option>{[...new Set(agendaSessions.map((session) => session.track))].map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="Filter by type" value={type} onChange={(event) => setType(event.target.value)}><option value="All">Type: All</option>{[...new Set(agendaSessions.map((session) => session.type))].map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="All">Status: All</option><option>Published</option><option>Draft</option><option>Overlap</option></select>
        <ActionButton variant="secondary" onClick={exportAgenda}>Export</ActionButton>
      </div>

      <div className="agenda-schedule">
        <div className="agenda-room-heading"><span/>{rooms.map((room) => <span key={room}>{room}</span>)}</div>
        <div className="agenda-calendar">
          <div className="agenda-time-axis">{hourLabels.map((hour) => <span key={hour} style={{ top: `${hourPosition(hour)}px` }}>{hour}</span>)}</div>
          <div className="agenda-grid">
            {rooms.map((room, index) => <div className="agenda-room-column" key={room} style={{ left: `${index * 20}%`, borderRight: index === rooms.length - 1 ? "1px solid #e3e8ef" : undefined }}/>) }
            {hourLabels.map((hour, index) => <div className="agenda-hour-line" key={hour} style={{ top: `${index * 72}px` }}/>) }
            {visibleSessions.map((session) => {
              const roomIndex = rooms.indexOf(session.room);
              const leftPercent = session.laneStartPercent ?? roomIndex * 20;
              const widthPercent = session.widthPercent ?? 20;
              return <button key={`${session.title}-${session.start}`} type="button" className={`agenda-session agenda-session--${session.state}`} style={{ left: `calc(${leftPercent}% + 3px)`, width: `calc(${widthPercent}% - ${session.widthPercent === 10 ? 2 : 6}px)`, top: `${hourPosition(session.start)}px`, height: `${session.heightPixels ?? duration(session)}px` }} onClick={() => setNotice(`${session.title} · ${session.start}–${session.end} · ${session.track}`)}>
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
    </section>

    {notice && <button className="agenda-session-notice" type="button" onClick={() => setNotice("")}>{notice}<span>×</span></button>}
    {modal && <div className="agenda-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}>
      <section className="agenda-modal" role="dialog" aria-modal="true" aria-labelledby="agenda-modal-title">
        <button className="agenda-modal-close" type="button" aria-label="Close" onClick={() => setModal(null)}>×</button>
        {modal === "session" ? <>
          <h2 id="agenda-modal-title">Create session</h2>
          <p>Add a session to {days[day].label}. It will be saved as a draft.</p>
          <label>Session name<input placeholder="Enter session name" value={sessionTitle} onChange={(event) => setSessionTitle(event.target.value)}/></label>
          <div className="agenda-modal-fields">{([ ["Start time", sessionStart, setSessionStart], ["End time", sessionEnd, setSessionEnd] ] as const).map(([label, value, setValue]) => <label key={label}>{label}<div className="agenda-time-control" onWheel={(event) => { event.preventDefault(); setValue(shiftTime(value, event.deltaY < 0 ? 15 : -15)); setSessionTimeError(""); }}><input type="text" inputMode="numeric" autoComplete="off" placeholder="HH:MM" value={value} onChange={(event) => { setValue(event.target.value); setSessionTimeError(""); }} onKeyDown={(event) => { if (event.key === "ArrowUp" || event.key === "ArrowDown") { event.preventDefault(); setValue(shiftTime(value, event.key === "ArrowUp" ? 15 : -15)); setSessionTimeError(""); } }} aria-label={`${label}, 24-hour format`}/><span className="agenda-time-stepper"><button type="button" aria-label={`Increase ${label.toLowerCase()} by 15 minutes`} onClick={() => { setValue(shiftTime(value, 15)); setSessionTimeError(""); }}>+</button><button type="button" aria-label={`Decrease ${label.toLowerCase()} by 15 minutes`} onClick={() => { setValue(shiftTime(value, -15)); setSessionTimeError(""); }}>−</button></span></div></label>)}</div>
          {sessionTimeError && <p role="alert" style={{ margin: "10px 0 0", color: "#dc2626", fontSize: 13, lineHeight: "18px" }}>{sessionTimeError}</p>}
          <label>Room<select value={sessionRoom} onChange={(event) => setSessionRoom(event.target.value)}>{rooms.map((room) => <option key={room}>{room}</option>)}</select></label>
          <div className="agenda-modal-actions"><button type="button" onClick={() => setModal(null)}>Cancel</button><ActionButton variant="primary" onClick={() => { const validTime = (value: string) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value); if (!sessionTitle.trim()) { setSessionTimeError("Enter a session name."); return; } if (!validTime(sessionStart) || !validTime(sessionEnd)) { setSessionTimeError("Enter time in 24-hour HH:MM format."); return; } if (sessionEnd <= sessionStart) { setSessionTimeError("End time must be later than start time."); return; } setAgendaSessions((current) => [...current, { title: sessionTitle.trim(), track: sessionRoom, room: sessionRoom, start: sessionStart, end: sessionEnd, type: "Talk", detail: "Talk", state: "draft" }]); setSessionTitle(""); setSessionStart("10:00"); setSessionEnd("10:45"); setSessionTimeError(""); setModal(null); setNotice(`“${sessionTitle.trim()}” was added to the agenda as a draft.`); }}>Save draft</ActionButton></div>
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
