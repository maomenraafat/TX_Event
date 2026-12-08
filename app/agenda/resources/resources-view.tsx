"use client";

import { useEffect, useState } from "react";
import { createAdminEventSessionType, deleteAdminEventSessionType, getAdminEventAgendaReference, getAdminEventSessionType, getAdminEventSessionTypes, updateAdminEventSessionType } from "../../services/events-service";

type Track = { id?: string; name: string; sessions: number };
type Room = { id?: string; name: string; zone: string; capacity: string };
type SessionType = { id?: string; name: string; rule: string; tone: "neutral" | "info" };

const record = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const text = (value: unknown, fallback = "—"): string => {
  if (typeof value === "string" || typeof value === "number") return String(value);
  const localized = record(value);
  return String(localized.en ?? localized.name ?? localized.label ?? localized.id ?? fallback);
};

const styles = String.raw`.agenda-resources { color:#101828; font-family:var(--font-tajawal),sans-serif; }
.ar-heading { display:grid; gap:7px; margin-bottom:28px; }
.ar-breadcrumb { display:flex; gap:8px; margin:0; color:#677189; font-size:12px; font-weight:400; line-height:18px; }
.ar-heading h1 { margin:0; color:#0e1c3d; font-size:26px; font-weight:700; line-height:34px; }
.ar-heading > p:last-child { margin:0; color:#677189; font-size:14px; line-height:22px; }
.ar-cards { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:20px; align-items:start; }
.ar-card { overflow:hidden; border:1px solid #e3e8ef; border-radius:16px; background:#fff; box-shadow:0 1px 3px rgba(15,23,41,.06); }
.ar-card-header { display:flex; min-height:78px; align-items:center; justify-content:space-between; gap:12px; padding:16px 22px; }
.ar-card-header h2 { margin:0; color:#101828; font-size:16px; font-weight:700; line-height:24px; }
.ar-card-header p { margin:4px 0 0; color:#677189; font-size:12px; line-height:18px; }
.ar-add { height:40px; flex:0 0 auto; border:1px solid #c2cad6; border-radius:10px; background:#fff; padding:0 16px; color:#36405a; font:inherit; font-size:13px; font-weight:700; cursor:pointer; }
.ar-add:hover { background:#f7f9fb; box-shadow:0 2px 5px rgba(15,23,41,.08); }
.ar-table { width:100%; border-collapse:collapse; table-layout:fixed; }
.ar-table th { height:42px; border-top:1px solid #e3e8ef; border-bottom:1px solid #e3e8ef; background:#f7f9fb; padding:0 16px; color:#677189; font-size:11px; font-weight:700; letter-spacing:.06em; text-align:left; }
.ar-table td { height:50px; border-bottom:1px solid #e3e8ef; padding:0 16px; color:#101828; font-size:14px; line-height:22px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.ar-table tr:last-child td { border-bottom:0; }
.ar-badge { display:inline-flex; align-items:center; gap:7px; border-radius:999px; background:#eef2f6; padding:4px 10px; color:#475467; font-size:13px; font-weight:700; line-height:18px; }
.ar-badge:before { width:7px; height:7px; border-radius:50%; background:currentColor; content:""; }
.ar-badge--info { background:#dceaff; color:#2563eb; }
.ar-notice { display:flex; min-height:76px; align-items:flex-start; gap:14px; margin-top:24px; border-radius:14px; background:#dceaff; padding:14px 18px; color:#101828; }
.ar-notice-icon { display:grid; width:18px; height:18px; flex:0 0 18px; place-items:center; margin-top:2px; border:1.5px solid #2563eb; border-radius:50%; color:#2563eb; font-size:12px; font-weight:700; }
.ar-notice div { display:grid; gap:4px; font-size:14px; line-height:20px; }
.ar-notice div span { color:#36405a; }
.ar-notice-close { margin-left:auto; border:0; background:transparent; color:#677189; font-size:20px; cursor:pointer; }
.ar-modal-backdrop { position:fixed; z-index:50; inset:0; display:grid; place-items:center; background:rgba(11,31,69,.35); padding:20px; }
.ar-modal { position:relative; width:min(100%,440px); border:1px solid #e3e8ef; border-radius:16px; background:#fff; padding:24px; box-shadow:0 8px 28px rgba(15,23,41,.16); }
.ar-modal h2 { margin:0 0 18px; color:#0e1c3d; font-size:20px; line-height:26px; }
.ar-modal label { display:grid; gap:7px; margin-top:12px; color:#36405a; font-size:13px; font-weight:700; }
.ar-modal input,.ar-modal select { height:42px; border:1px solid #c2cad6; border-radius:9px; background:#fff; padding:0 12px; color:#36405a; font:inherit; font-size:14px; }
.ar-modal-actions { display:flex; justify-content:flex-end; gap:10px; margin-top:22px; }
.ar-modal-actions button { height:40px; border:1px solid #c2cad6; border-radius:9px; background:#fff; padding:0 16px; color:#36405a; font:inherit; font-weight:700; cursor:pointer; }
.ar-modal-actions button:last-child { border-color:#bd520b; background:#bd520b; color:#fff; }
@media(max-width:1000px){.ar-cards{grid-template-columns:1fr 1fr}.ar-card:last-child{grid-column:1/-1}}
@media(max-width:650px){.ar-cards{grid-template-columns:1fr}.ar-card:last-child{grid-column:auto}.ar-card-header{padding:14px}.ar-table td,.ar-table th{padding:0 12px}}`;

export default function AgendaResources() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [types, setTypes] = useState<SessionType[]>([]);
  const [venueCount, setVenueCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [eventId, setEventId] = useState("");
  const [noticeVisible, setNoticeVisible] = useState(true);
  const [adding, setAdding] = useState<"track" | "room" | "type" | null>(null);
  const [name, setName] = useState("");
  const [sessionTypeKey, setSessionTypeKey] = useState("");
  const [sessionTypeArabicName, setSessionTypeArabicName] = useState("");
  const [sessionTypeBookingRule, setSessionTypeBookingRule] = useState<"first_come" | "booking_required" | "invite_only">("first_come");
  const [sessionTypeColor, setSessionTypeColor] = useState("");
  const [saveError, setSaveError] = useState("");
  const [deleteTypeId, setDeleteTypeId] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [selectedType, setSelectedType] = useState<Record<string, unknown> | null>(null);
  const [selectedTypeLoading, setSelectedTypeLoading] = useState(false);
  const [selectedTypeError, setSelectedTypeError] = useState("");
  const [editingType, setEditingType] = useState(false);
  const [editTypeNameEn, setEditTypeNameEn] = useState("");
  const [editTypeNameAr, setEditTypeNameAr] = useState("");
  const [editTypeRule, setEditTypeRule] = useState<"first_come" | "booking_required" | "invite_only">("first_come");
  const [editTypeColor, setEditTypeColor] = useState("");

  useEffect(() => {
    let active = true;
    const activeEventId = window.sessionStorage.getItem("tx-events-active-event-id") ?? "";
    setEventId(activeEventId);
    if (!activeEventId) {
      setLoadError("Choose an event before viewing its reference data.");
      setLoading(false);
      return () => { active = false; };
    }
    Promise.all([getAdminEventAgendaReference(activeEventId), getAdminEventSessionTypes(activeEventId)]).then(([result, sessionTypesResult]) => {
      if (!active) return;
      if (result.status !== "loaded") {
        const messages: Record<string, string> = {
          not_signed_in: "Sign in to view agenda reference data.", session_expired: "Your session expired. Sign in again.",
          no_event_role: "You do not have access to this event reference data.", forbidden: "Your role does not allow reading this reference data.",
          not_configured: "The API is not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t reach the agenda service. Please try again.", error: "We couldn’t load agenda reference data. Please try again.",
        };
        setLoadError(messages[result.status]);
        setLoading(false);
        return;
      }
      const reference = result.reference;
      const trackRows = Array.isArray(reference.tracks) ? reference.tracks : [];
      const roomRows = Array.isArray(reference.rooms) ? reference.rooms : [];
      const referenceTypeRows = Array.isArray(reference.sessionTypes) ? reference.sessionTypes : Array.isArray(reference.types) ? reference.types : [];
      const typeRows = sessionTypesResult.status === "loaded" ? sessionTypesResult.sessionTypes : referenceTypeRows;
      setTracks(trackRows.map((item) => {
        const value = record(item);
        return { id: text(value.id, ""), name: text(value.name ?? value.title), sessions: Number(value.sessionCount ?? value.sessionsCount ?? value.sessions ?? 0) || 0 };
      }));
      setRooms(roomRows.map((item) => {
        const value = record(item);
        const zone = record(value.zone);
        const venue = record(value.venue);
        const capacity = value.capacity;
        return { id: text(value.id, ""), name: text(value.name ?? value.title), zone: text(zone.name ?? value.zoneName ?? venue.name), capacity: capacity == null ? "—" : typeof capacity === "number" ? capacity.toLocaleString("en-US") : String(capacity) };
      }));
      setTypes(typeRows.map((item) => {
        const value = record(item);
        const rule = text(value.defaultRule ?? value.bookingRule ?? value.rule, "First-come");
        return { id: text(value.id, ""), name: text(value.name ?? value.title), rule, tone: (/booking/i.test(rule) ? "info" : "neutral") as SessionType["tone"] };
      }));
      const venues = Array.isArray(reference.venues) ? reference.venues : [];
      setVenueCount(venues.length || Number(reference.venueCount ?? 0) || 0);
      const typeErrorMessages: Record<string, string> = {
        not_signed_in: "Sign in to view session types.", session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event session types.", forbidden: "Your role does not allow reading session types.",
        not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the session types service. Please try again.", error: "We couldn’t load session types. Please try again.",
      };
      setLoadError(sessionTypesResult.status === "loaded" ? "" : typeErrorMessages[sessionTypesResult.status]);
      setLoading(false);
    }).catch(() => {
      if (!active) return;
      setLoadError("We couldn’t load agenda reference data. Please try again.");
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const save = async () => {
    const value = name.trim();
    if (!adding || (adding !== "type" && !value)) return;
    if (adding === "track") setTracks((items) => [...items, { name: value, sessions: 0 }]);
    if (adding === "room") setRooms((items) => [...items, { name: value, zone: "—", capacity: "—" }]);
    if (adding === "type") {
      const key = sessionTypeKey.trim();
      if (!eventId) { setSaveError("Choose an event before adding a session type."); return; }
      if (!/^[a-z0-9_]{1,40}$/.test(key)) { setSaveError("Use only lowercase letters, numbers, and underscores for the key (max 40 characters)."); return; }
      if (value.length > 80 || sessionTypeArabicName.trim().length > 80) { setSaveError("Session type names must be 80 characters or fewer."); return; }
      if (!value && !sessionTypeArabicName.trim()) { setSaveError("Enter a name in English or Arabic."); return; }
      setSaveError("");
      const result = await createAdminEventSessionType(eventId, {
        key,
        name: { en: value || null, ar: sessionTypeArabicName.trim() || null },
        defaultBookingRule: sessionTypeBookingRule,
        color: sessionTypeColor.trim() || null,
      });
      if (result.status !== "created") {
        const errors: Record<string, string> = {
          not_signed_in: "Sign in to add a session type.", session_expired: "Your session expired. Sign in again.",
          no_event_role: "You do not have access to this event.", forbidden: "Your role does not allow creating session types.",
          validation_error: "Check the session type key and names.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t reach the session types service. Please try again.", error: "We couldn’t create the session type. Please try again.",
        };
        setSaveError(errors[result.status]);
        return;
      }
      const created = result.sessionType ?? {};
      const createdRule = String(created.defaultBookingRule ?? sessionTypeBookingRule) as typeof sessionTypeBookingRule;
      const ruleLabel = ({ first_come: "First-come", booking_required: "Booking req.", invite_only: "Invite only" } as const)[createdRule] ?? "First-come";
      setTypes((items) => [...items, { id: text(created.id, ""), name: text(created.name ?? { en: value, ar: sessionTypeArabicName }), rule: ruleLabel, tone: createdRule === "booking_required" ? "info" : "neutral" }]);
    }
    setAdding(null);
    setName("");
    setSessionTypeKey("");
    setSessionTypeArabicName("");
    setSessionTypeBookingRule("first_come");
    setSessionTypeColor("");
    setSaveError("");
  };

  const removeSessionType = async (type: SessionType) => {
    if (!eventId || !type.id || deleteTypeId) return;
    if (!window.confirm(`Delete session type “${type.name}”?`)) return;
    setDeleteTypeId(type.id);
    setDeleteError("");
    const result = await deleteAdminEventSessionType(eventId, type.id);
    setDeleteTypeId("");
    if (result.status === "deleted") {
      setTypes((items) => items.filter((item) => item.id !== type.id));
      return;
    }
    const errors: Record<string, string> = {
      not_signed_in: "Sign in to delete a session type.", session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event.", forbidden: "Your role does not allow deleting session types.",
      in_use: "This session type is used by sessions and cannot be deleted.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the session types service. Please try again.", error: "We couldn’t delete the session type. Please try again.",
    };
    setDeleteError(errors[result.status]);
  };

  const viewSessionType = async (type: SessionType) => {
    if (!eventId || !type.id) return;
    setSelectedType(null);
    setSelectedTypeError("");
    setSelectedTypeLoading(true);
    const result = await getAdminEventSessionType(eventId, type.id);
    setSelectedTypeLoading(false);
    if (result.status === "loaded") {
      setSelectedType(result.sessionType);
      const typeName = record(result.sessionType.name);
      setEditTypeNameEn(typeof typeName.en === "string" ? typeName.en : "");
      setEditTypeNameAr(typeof typeName.ar === "string" ? typeName.ar : "");
      setEditTypeRule((result.sessionType.defaultBookingRule as typeof editTypeRule) ?? "first_come");
      setEditTypeColor(typeof result.sessionType.color === "string" ? result.sessionType.color : "");
      setEditingType(false);
      return;
    }
    const errors: Record<string, string> = {
      not_signed_in: "Sign in to view this session type.", session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or session type.", forbidden: "Your role does not allow reading session types.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the session types service. Please try again.", error: "We couldn’t load this session type. Please try again.",
    };
    setSelectedTypeError(errors[result.status]);
  };

  const saveSessionType = async () => {
    const id = typeof selectedType?.id === "string" ? selectedType.id : "";
    if (!eventId || !id) return;
    if (editTypeNameEn.trim().length > 80 || editTypeNameAr.trim().length > 80 || editTypeColor.trim().length > 20) {
      setSelectedTypeError("Names must be 80 characters or fewer and color must be 20 characters or fewer.");
      return;
    }
    setSelectedTypeLoading(true);
    setSelectedTypeError("");
    const result = await updateAdminEventSessionType(eventId, id, {
      name: { en: editTypeNameEn.trim() || null, ar: editTypeNameAr.trim() || null },
      defaultBookingRule: editTypeRule,
      color: editTypeColor.trim() || null,
    });
    setSelectedTypeLoading(false);
    if (result.status === "updated") {
      const updated = result.sessionType ?? { ...(selectedType ?? {}), name: { en: editTypeNameEn.trim() || null, ar: editTypeNameAr.trim() || null }, defaultBookingRule: editTypeRule, color: editTypeColor.trim() || null };
      setSelectedType(updated);
      const ruleLabel = ({ first_come: "First-come", booking_required: "Booking req.", invite_only: "Invite only" } as const)[editTypeRule];
      setTypes((items) => items.map((item) => item.id === id ? { ...item, name: text(updated.name), rule: ruleLabel, tone: editTypeRule === "booking_required" ? "info" : "neutral" } : item));
      setEditingType(false);
      return;
    }
    const errors: Record<string, string> = {
      not_signed_in: "Sign in to update a session type.", session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or session type.", forbidden: "Your role does not allow updating session types.",
      validation_error: "Check the session type names, booking rule, and color.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the session types service. Please try again.", error: "We couldn’t update this session type. Please try again.",
    };
    setSelectedTypeError(errors[result.status]);
  };

  return <main className="agenda-resources">
    <style>{styles}</style>
    <header className="ar-heading">
      <p className="ar-breadcrumb"><span>Agenda &amp; Sessions</span><span>/</span>Tracks, rooms &amp; types</p>
      <h1>Tracks, rooms &amp; session types</h1>
      <p>Reference data used by sessions. Rooms belong to venue zones (EV-001).</p>
    </header>
    {loading && <p role="status" style={{ color: "#677189", fontSize: 14, lineHeight: "22px" }}>Loading agenda reference data…</p>}
    {!loading && loadError && <p role="alert" style={{ color: "#b42318", fontSize: 14, lineHeight: "22px" }}>{loadError}</p>}
    <div className="ar-cards">
      <section className="ar-card"><header className="ar-card-header"><div><h2>Tracks</h2><p>{tracks.length} tracks · bilingual names</p></div><button className="ar-add" onClick={() => setAdding("track")}>Add track</button></header><table className="ar-table"><thead><tr><th>TRACK</th><th>SESSIONS</th></tr></thead><tbody>{tracks.map((track) => <tr key={track.id || track.name}><td>{track.name}</td><td>{track.sessions}</td></tr>)}{!loading && !loadError && !tracks.length && <tr><td colSpan={2}>No tracks found.</td></tr>}</tbody></table></section>
      <section className="ar-card"><header className="ar-card-header"><div><h2>Rooms</h2><p>{rooms.length} rooms in {venueCount} venues</p></div><button className="ar-add" onClick={() => setAdding("room")}>Add room</button></header><table className="ar-table"><thead><tr><th>ROOM</th><th>ZONE</th><th>CAP.</th></tr></thead><tbody>{rooms.map((room) => <tr key={room.id || room.name}><td>{room.name}</td><td>{room.zone}</td><td>{room.capacity}</td></tr>)}{!loading && !loadError && !rooms.length && <tr><td colSpan={3}>No rooms found.</td></tr>}</tbody></table></section>
      <section className="ar-card"><header className="ar-card-header"><div><h2>Session types</h2><p>Used for filters (AG-002)</p></div><button className="ar-add" onClick={() => { setAdding("type"); setSaveError(""); }}>Add type</button></header><table className="ar-table"><thead><tr><th>TYPE</th><th>DEFAULT RULE</th><th>ACTION</th></tr></thead><tbody>{types.map((type) => <tr key={type.id || type.name}><td><button type="button" disabled={!type.id} onClick={() => { void viewSessionType(type); }} style={{ border: 0, background: "transparent", padding: 0, color: "#0a3f8b", font: "500 14px/22px var(--font-tajawal),sans-serif", textDecoration: "underline", cursor: type.id ? "pointer" : "not-allowed" }}>{type.name}</button></td><td><span className={`ar-badge${type.tone === "info" ? " ar-badge--info" : ""}`}>{type.rule}</span></td><td><button type="button" disabled={!type.id || deleteTypeId === type.id} onClick={() => { void removeSessionType(type); }} style={{ border: 0, background: "transparent", color: "#b42318", font: "700 13px/18px var(--font-tajawal),sans-serif", cursor: type.id ? "pointer" : "not-allowed" }}>{deleteTypeId === type.id ? "Deleting…" : "Delete"}</button></td></tr>)}{!loading && !loadError && !types.length && <tr><td colSpan={3}>No session types found.</td></tr>}</tbody></table>{deleteError && <p role="alert" style={{ margin: 12, color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{deleteError}</p>}</section>
    </div>
    {noticeVisible && <aside className="ar-notice"><span className="ar-notice-icon">i</span><div><strong>Deleting a track or room in use is blocked</strong><span>Move its sessions first. Changes are saved in the audit log.</span></div><button className="ar-notice-close" aria-label="Dismiss notice" onClick={() => setNoticeVisible(false)}>×</button></aside>}
    {(selectedTypeLoading || selectedTypeError || selectedType) && <div className="ar-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !selectedTypeLoading) { setSelectedType(null); setSelectedTypeError(""); setEditingType(false); } }}><section className="ar-modal" role="dialog" aria-modal="true" aria-labelledby="ar-type-details-title"><h2 id="ar-type-details-title">{editingType ? "Edit session type" : "Session type details"}</h2>{selectedTypeLoading ? <p role="status">{selectedType ? "Saving session type…" : "Loading session type…"}</p> : selectedTypeError && <p role="alert" style={{ color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{selectedTypeError}</p>}{selectedType && editingType ? <><label>Name (English)<input maxLength={80} value={editTypeNameEn} onChange={(event) => setEditTypeNameEn(event.target.value)} /></label><label>Name (Arabic)<input maxLength={80} dir="rtl" value={editTypeNameAr} onChange={(event) => setEditTypeNameAr(event.target.value)} /></label><label>Default booking rule<select value={editTypeRule} onChange={(event) => setEditTypeRule(event.target.value as typeof editTypeRule)}><option value="first_come">First come</option><option value="booking_required">Booking required</option><option value="invite_only">Invite only</option></select></label><label>Color (optional)<input maxLength={20} value={editTypeColor} onChange={(event) => setEditTypeColor(event.target.value)} /></label></> : selectedType && <dl style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 12, margin: 0 }}>{Object.entries(selectedType).filter(([, value]) => value !== undefined && value !== null).map(([key, value]) => <div key={key}><dt style={{ color: "#677189", fontSize: 12, lineHeight: "18px" }}>{key.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)}</dt><dd style={{ margin: "3px 0 0", color: "#36405a", fontSize: 14, lineHeight: "22px", overflowWrap: "anywhere" }}>{value && typeof value === "object" ? JSON.stringify(value) : String(value)}</dd></div>)}</dl>}<div className="ar-modal-actions"><button disabled={selectedTypeLoading} onClick={() => { if (editingType) { setEditingType(false); setSelectedTypeError(""); } else { setSelectedType(null); setSelectedTypeError(""); } }}>{editingType ? "Cancel" : "Close"}</button>{selectedType && !editingType && <button disabled={selectedTypeLoading} onClick={() => { setEditingType(true); setSelectedTypeError(""); }}>Edit</button>}{selectedType && editingType && <button disabled={selectedTypeLoading} onClick={() => { void saveSessionType(); }}>Save changes</button>}</div></section></div>}
    {adding && <div className="ar-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setAdding(null); }}><section className="ar-modal" role="dialog" aria-modal="true" aria-labelledby="ar-modal-title"><h2 id="ar-modal-title">Add {adding}</h2>{adding === "type" ? <><label>Key<input autoFocus maxLength={40} value={sessionTypeKey} onChange={(event) => setSessionTypeKey(event.target.value)} /></label><label>Name (English)<input maxLength={80} value={name} onChange={(event) => setName(event.target.value)} /></label><label>Name (Arabic)<input maxLength={80} dir="rtl" value={sessionTypeArabicName} onChange={(event) => setSessionTypeArabicName(event.target.value)} /></label><label>Default booking rule<select value={sessionTypeBookingRule} onChange={(event) => setSessionTypeBookingRule(event.target.value as typeof sessionTypeBookingRule)}><option value="first_come">First come</option><option value="booking_required">Booking required</option><option value="invite_only">Invite only</option></select></label><label>Color (optional)<input maxLength={20} value={sessionTypeColor} onChange={(event) => setSessionTypeColor(event.target.value)} /></label></> : <label>{adding === "room" ? "Room name" : "Track name"}<input autoFocus value={name} onChange={(event) => setName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void save(); }} /></label>}{saveError && <p role="alert" style={{ margin: "12px 0 0", color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{saveError}</p>}<div className="ar-modal-actions"><button onClick={() => { setAdding(null); setSaveError(""); }}>Cancel</button><button onClick={() => { void save(); }}>Add {adding}</button></div></section></div>}
  </main>;
}
