"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { cancelAdminEventSession, getAdminEventSession, getAdminEventSessionRuleChanges, publishAdminEventSession, unpublishAdminEventSession, updateAdminEventSession } from "../../../../services/events-service";

const css = String.raw`.session-edit { color:#101828; font-family:var(--font-tajawal),sans-serif; }
.se-head { display:flex; align-items:flex-end; justify-content:space-between; gap:16px; margin-bottom:18px; }
.se-breadcrumb { margin:0 0 6px; color:#677189; font-size:12px; font-weight:400; line-height:18px; }
.se-head h1 { margin:0; color:#0e1c3d; font-size:26px; font-weight:700; line-height:34px; }
.se-head-meta { margin:4px 0 0; color:#677189; font-size:12px; line-height:18px; }
.se-head-actions { display:flex; align-items:center; gap:10px; }
.se-badge { display:inline-flex; align-items:center; gap:6px; border-radius:999px; background:#eef2f6; padding:5px 10px; color:#475467; font-size:13px; font-weight:700; line-height:18px; }
.se-badge:before { width:6px; height:6px; border-radius:50%; background:currentColor; content:""; }
.se-delete { height:38px; border:0; border-radius:9px; background:#dc2626; padding:0 15px; color:#fff; font:700 13px/18px var(--font-tajawal),sans-serif; cursor:pointer; }
.se-alert { display:flex; align-items:flex-start; gap:10px; margin-bottom:14px; border-radius:12px; background:#fee2e2; padding:10px 12px; color:#101828; }
.se-alert-icon { color:#dc2626; font-size:15px; line-height:18px; }
.se-alert-content { display:grid; gap:3px; flex:1; }
.se-alert-content strong { font-size:13px; font-weight:500; line-height:18px; }
.se-alert-content span { color:#475467; font-size:12px; line-height:18px; }
.se-close { border:0; background:transparent; color:#677189; font-size:18px; cursor:pointer; }
.se-grid { display:grid; grid-template-columns:minmax(0,2.2fr) minmax(250px,1fr); align-items:start; gap:14px; }
.se-main-col,.se-side-col { display:grid; gap:12px; min-width:0; }
.se-card { min-width:0; overflow:hidden; border:1px solid #e3e8ef; border-radius:14px; background:#fff; padding:14px; box-shadow:0 1px 3px rgba(15,23,41,.05); }
.se-card-heading { display:grid; gap:3px; margin-bottom:12px; }
.se-card-heading h2 { margin:0; color:#0e1c3d; font-size:16px; font-weight:700; line-height:24px; }
.se-card-heading p { margin:0; color:#677189; font-size:12px; line-height:18px; }
.se-fields { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
.se-field { display:grid; min-width:0; gap:5px; color:#36405a; font-size:13px; font-weight:700; line-height:18px; }
.se-field input,.se-field select { box-sizing:border-box; width:100%; height:38px; border:1px solid #c2cad6; border-radius:8px; background:#fff; padding:0 10px; color:#101828; font:400 14px/22px var(--font-tajawal),sans-serif; }
.se-field input[aria-invalid=true],.se-field select[aria-invalid=true] { border-color:#ef2929; }
.se-field small { min-height:18px; color:#677189; font-size:12px; font-weight:400; line-height:18px; }
.se-field small.se-error { color:#dc2626; }
.se-capacity-note { margin:5px 0 0; color:#7b879f; font-size:11px; line-height:14px; }
.se-rule-list { display:grid; gap:8px; color:#36405a; }
.se-rule { display:flex; align-items:flex-start; gap:8px; color:#36405a; font-size:14px; font-weight:400; line-height:22px; }
.se-rule-icon { color:#677189; }
.se-speaker-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin:-14px -14px 0; border-bottom:1px solid #e3e8ef; padding:12px 14px; }
.se-speaker-head .se-card-heading { margin:0; }
.se-small-button { height:34px; border:1px solid #c2cad6; border-radius:8px; background:#fff; padding:0 12px; color:#36405a; font:700 13px/18px var(--font-tajawal),sans-serif; cursor:pointer; }
.se-speaker-table { width:calc(100% + 28px); margin:0 -14px -14px; border-collapse:collapse; }
.se-speaker-table th { height:28px; border-bottom:1px solid #e3e8ef; background:#f7f9fb; padding:0 10px; color:#677189; font-size:11px; font-weight:700; line-height:16px; letter-spacing:.06em; text-align:left; }
.se-speaker-table td { height:35px; border-bottom:1px solid #e3e8ef; padding:0 10px; color:#101828; font-size:12px; line-height:18px; }
.se-speaker-table tr:last-child td { border-bottom:0; }
.se-speaker-person { display:flex; align-items:center; gap:7px; }
.se-avatar { display:grid; width:22px; height:22px; place-items:center; border-radius:50%; background:#eef2f6; color:#182f63; font-size:13px; font-weight:700; line-height:18px; }
.se-remove { border:0; background:transparent; color:#9a460e; font:700 13px/18px var(--font-tajawal),sans-serif; cursor:pointer; }
.se-footer { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:14px; border:1px solid #e3e8ef; border-radius:12px; background:#fff; padding:9px 12px; box-shadow:0 1px 3px rgba(15,23,41,.05); }
.se-footer-warning { color:#dc2626; font-size:12px; line-height:18px; }
.se-footer-actions { display:flex; align-items:center; gap:8px; }
.se-footer-actions button { height:34px; border:1px solid #c2cad6; border-radius:8px; background:#fff; padding:0 13px; color:#36405a; font:700 12px/18px var(--font-tajawal),sans-serif; cursor:pointer; }
.se-footer-actions button:first-child { border-color:transparent; background:transparent; color:#9a460e; font-size:13px; line-height:18px; }
.se-footer-actions button:last-child { border-color:#bd520b; background:#bd520b; color:white; }
.se-toast { position:fixed; right:24px; bottom:24px; z-index:40; border:1px solid #e3e8ef; border-radius:10px; background:#fff; padding:12px 16px; color:#36405a; font-size:13px; box-shadow:0 4px 18px rgba(15,23,41,.12); }
@media(max-width:850px){.se-grid{grid-template-columns:1fr}.se-side-col{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.se-head{align-items:flex-start;flex-direction:column}.se-grid,.se-side-col{grid-template-columns:1fr}.se-fields{gap:10px}.se-footer{align-items:flex-start;flex-direction:column}.se-footer-actions{width:100%;justify-content:flex-end}}`;

type Speaker = { initials: string; name: string; role: string };

export default function SessionEdit() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [alertVisible, setAlertVisible] = useState(true);
  const [speakerList, setSpeakerList] = useState<Speaker[]>([
    { initials: "NS", name: "Nour Saleh", role: "Mentor · Partner, Delta Ventures" },
    { initials: "KF", name: "Karim Fawzy", role: "Speaker · Founder, PayLink" },
  ]);
  const [notice, setNotice] = useState("");
  const [sessionDetails, setSessionDetails] = useState<Record<string, unknown> | null>(null);
  const [sessionDetailsLoading, setSessionDetailsLoading] = useState(true);
  const [sessionDetailsError, setSessionDetailsError] = useState("");
  const [ruleChanges, setRuleChanges] = useState<Array<Record<string, unknown>>>([]);
  const [ruleChangesError, setRuleChangesError] = useState("");
  const [ruleChangesLoading, setRuleChangesLoading] = useState(true);
  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [sessionStart, setSessionStart] = useState("");
  const [sessionEnd, setSessionEnd] = useState("");
  const [sessionSaving, setSessionSaving] = useState(false);
  const [sessionCancelling, setSessionCancelling] = useState(false);
  const [sessionPublishing, setSessionPublishing] = useState(false);
  const [sessionUnpublishing, setSessionUnpublishing] = useState(false);

  useEffect(() => {
    const eventId = window.sessionStorage.getItem("tx-events-active-event-id") ?? "";
    if (!eventId || !sessionId) {
      setSessionDetailsError("Choose an event and session to view its details.");
      setSessionDetailsLoading(false);
      return;
    }
    let active = true;
    getAdminEventSession(eventId, sessionId).then((result) => {
      if (!active) return;
      setSessionDetailsLoading(false);
      if (result.status === "loaded") {
        setSessionDetails(result.session);
        const title = result.session.title && typeof result.session.title === "object" ? result.session.title as Record<string, unknown> : {};
        setTitleEn(typeof title.en === "string" ? title.en : "");
        setTitleAr(typeof title.ar === "string" ? title.ar : "");
        const startsAt = typeof result.session.startsAt === "string" ? result.session.startsAt : "";
        const endsAt = typeof result.session.endsAt === "string" ? result.session.endsAt : "";
        setSessionDate(startsAt.slice(0, 10));
        setSessionStart(startsAt.slice(11, 16));
        setSessionEnd(endsAt.slice(11, 16));
        return;
      }
      const messages: Record<string, string> = {
        not_signed_in: "Sign in to view this session.", session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event or session.", forbidden: "Your role does not allow viewing this session.",
        not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn't reach the sessions service. Please try again.", error: "We couldn't load this session. Please try again.",
      };
      setSessionDetailsError(messages[result.status]);
    }).catch(() => {
      if (!active) return;
      setSessionDetailsLoading(false);
      setSessionDetailsError("We couldn't load this session. Please try again.");
    });
    return () => { active = false; };
  }, [sessionId]);

  useEffect(() => {
    const eventId = window.sessionStorage.getItem("tx-events-active-event-id") ?? "";
    if (!eventId || !sessionId) {
      setRuleChangesError("Choose an event and session to view its change history.");
      setRuleChangesLoading(false);
      return;
    }
    let active = true;
    getAdminEventSessionRuleChanges(eventId, sessionId).then((result) => {
      if (!active) return;
      setRuleChangesLoading(false);
      if (result.status === "loaded") {
        setRuleChanges(result.changes);
        return;
      }
      const messages: Record<string, string> = {
        not_signed_in: "Sign in to view rule changes.", session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event or session.", forbidden: "Your role does not allow viewing rule changes.",
        not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn't reach the change history service. Please try again.", error: "We couldn't load session rule changes.",
      };
      setRuleChangesError(messages[result.status]);
    }).catch(() => {
      if (!active) return;
      setRuleChangesLoading(false);
      setRuleChangesError("We couldn't load session rule changes.");
    });
    return () => { active = false; };
  }, [sessionId]);

  const detailsTitle = sessionDetails?.title && typeof sessionDetails.title === "object"
    ? String((sessionDetails.title as Record<string, unknown>).en ?? (sessionDetails.title as Record<string, unknown>).ar ?? "Session")
    : String(sessionDetails?.title ?? "Session");
  const detailsDate = typeof sessionDetails?.startsAt === "string" ? new Date(sessionDetails.startsAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "";
  const detailsStatus = typeof sessionDetails?.status === "string" ? sessionDetails.status : "—";

  const saveSession = async () => {
    const eventId = window.sessionStorage.getItem("tx-events-active-event-id") ?? "";
    if (!eventId || !sessionDetails) return;
    if (!sessionDate || !sessionStart || !sessionEnd || (!titleEn.trim() && !titleAr.trim())) {
      setSessionDetailsError("Enter at least one title and a valid date, start time, and end time.");
      return;
    }
    setSessionSaving(true);
    setSessionDetailsError("");
    const result = await updateAdminEventSession(eventId, sessionId, {
      title: { en: titleEn.trim() || null, ar: titleAr.trim() || null },
      startsAt: `${sessionDate}T${sessionStart}:00+02:00`,
      endsAt: `${sessionDate}T${sessionEnd}:00+02:00`,
    });
    setSessionSaving(false);
    if (result.status === "updated") {
      setSessionDetails((current) => ({ ...(current ?? {}), ...(result.session ?? {}), title: result.session?.title ?? { en: titleEn.trim() || null, ar: titleAr.trim() || null }, startsAt: result.session?.startsAt ?? `${sessionDate}T${sessionStart}:00+02:00`, endsAt: result.session?.endsAt ?? `${sessionDate}T${sessionEnd}:00+02:00` }));
      setNotice("Session changes saved.");
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in to update this session.", session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or session.", forbidden: "Your role does not allow updating this session.",
      capacity_below_booked: "Capacity cannot be lower than the number already booked.",
      session_validation_failed: "This published session conflicts with the schedule. Resolve the overlap before saving.",
      validation_error: "Check the session details and try again.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn't reach the sessions service. Please try again.", error: "We couldn't save this session. Please try again.",
    };
    setSessionDetailsError(messages[result.status]);
  };

  const cancelSession = async () => {
    const eventId = window.sessionStorage.getItem("tx-events-active-event-id") ?? "";
    if (!eventId || !sessionDetails || sessionCancelling) return;
    const reason = window.prompt("Why are you cancelling this session? (Required, up to 300 characters)");
    if (reason === null) return;
    const trimmedReason = reason.trim();
    if (!trimmedReason || trimmedReason.length > 300) {
      setSessionDetailsError("Enter a cancellation reason between 1 and 300 characters.");
      return;
    }
    if (!window.confirm("Cancel this session? Active bookings will be cancelled and attendees who saved it will be notified.")) return;
    setSessionCancelling(true);
    setSessionDetailsError("");
    const result = await cancelAdminEventSession(eventId, sessionId, trimmedReason);
    setSessionCancelling(false);
    if (result.status === "cancelled") {
      setSessionDetails((current) => ({ ...(current ?? {}), ...(result.session ?? {}), status: "cancelled" }));
      setNotice("Session cancelled. Active bookings were cancelled and saved attendees were notified.");
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in to cancel this session.", session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or session.", forbidden: "Your role does not allow cancelling this session.",
      validation_error: "Enter a valid cancellation reason.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn't reach the sessions service. Please try again.", error: "We couldn't cancel this session. Please try again.",
    };
    setSessionDetailsError(messages[result.status]);
  };

  const publishSession = async () => {
    const eventId = window.sessionStorage.getItem("tx-events-active-event-id") ?? "";
    if (!eventId || !sessionDetails || sessionPublishing) return;
    setSessionPublishing(true);
    setSessionDetailsError("");
    const result = await publishAdminEventSession(eventId, sessionId);
    setSessionPublishing(false);
    if (result.status === "published") {
      setSessionDetails((current) => ({ ...(current ?? {}), ...(result.session ?? {}), status: "published" }));
      setNotice("Session published.");
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in to publish this session.", session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or session.", forbidden: "Your role does not allow publishing this session.",
      session_validation_failed: "This session can't be published while schedule overlaps exist. Resolve the conflicts and try again.",
      validation_error: "Check the session details and try again.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn't reach the sessions service. Please try again.", error: "We couldn't publish this session. Please try again.",
    };
    setSessionDetailsError(messages[result.status]);
  };

  const unpublishSession = async () => {
    const eventId = window.sessionStorage.getItem("tx-events-active-event-id") ?? "";
    if (!eventId || !sessionDetails || sessionUnpublishing) return;
    setSessionUnpublishing(true);
    setSessionDetailsError("");
    const result = await unpublishAdminEventSession(eventId, sessionId);
    setSessionUnpublishing(false);
    if (result.status === "unpublished") {
      setSessionDetails((current) => ({ ...(current ?? {}), ...(result.session ?? {}), status: "draft" }));
      setNotice("Session unpublished and returned to draft.");
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in to unpublish this session.", session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or session.", forbidden: "Your role does not allow unpublishing this session.",
      validation_error: "This session cannot be unpublished in its current state.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn't reach the sessions service. Please try again.", error: "We couldn't unpublish this session. Please try again.",
    };
    setSessionDetailsError(messages[result.status]);
  };

  return <main className="session-edit">
    <style>{css}</style>
    <header className="se-head"><div><p className="se-breadcrumb">Agenda &amp; Sessions&nbsp; / &nbsp;Founder office hours&nbsp; / &nbsp;Edit</p><h1>Edit session</h1><p className="se-head-meta">Draft · saved by Omar K. 4 min ago · 0 attendees have found this session</p></div><div className="se-head-actions"><span className="se-badge">{detailsStatus}</span>{detailsStatus === "published" && <button className="se-small-button" disabled={sessionUnpublishing} onClick={() => { void unpublishSession(); }}>{sessionUnpublishing ? "Unpublishing…" : "Unpublish"}</button>}<button className="se-delete" disabled={!sessionDetails || detailsStatus === "cancelled" || sessionCancelling} onClick={() => { void cancelSession(); }}>{sessionCancelling ? "Cancelling…" : detailsStatus === "cancelled" ? "Cancelled" : "Cancel session"}</button></div></header>
    {alertVisible && <section className="se-alert" role="alert"><span className="se-alert-icon">ⓘ</span><div className="se-alert-content"><strong>Room 3 is already booked at this time</strong><span>“Investor panel: Series A” uses Room 3 from 11:30 to 12:15. Change the room or time to publish.</span></div><button className="se-close" aria-label="Dismiss alert" onClick={() => setAlertVisible(false)}>×</button></section>}
    {sessionDetailsLoading && <p role="status" className="se-head-meta">Loading session details…</p>}
    {sessionDetailsError && <section className="se-alert" role="alert"><span className="se-alert-icon">!</span><div className="se-alert-content"><strong>Could not load session details</strong><span>{sessionDetailsError}</span></div></section>}
    {sessionDetails && <section className="se-card" aria-label="Session details from API"><div className="se-card-heading"><h2>{detailsTitle}</h2><p>{detailsStatus}{detailsDate ? ` · ${detailsDate}` : ""}</p></div><div className="se-fields"><div className="se-field">Session ID<input readOnly value={String(sessionDetails.id ?? sessionId)} /></div><div className="se-field">Room<input readOnly value={String((sessionDetails.room as Record<string, unknown> | undefined)?.name ?? sessionDetails.roomName ?? "—")} /></div><div className="se-field">Track<input readOnly value={String((sessionDetails.track as Record<string, unknown> | undefined)?.name ?? sessionDetails.trackName ?? "—")} /></div><div className="se-field">Session type<input readOnly value={String((sessionDetails.sessionType as Record<string, unknown> | undefined)?.name ?? sessionDetails.type ?? "—")} /></div></div></section>}
    {sessionDetails && <section className="se-card" aria-label="Update session"><div className="se-card-heading"><h2>Update session</h2><p>Edits are checked against event dates and schedule conflicts.</p></div><div className="se-fields"><label className="se-field">Title (English)<input maxLength={300} value={titleEn} onChange={(event) => setTitleEn(event.target.value)} /></label><label className="se-field" dir="rtl">العنوان (عربي)<input maxLength={300} value={titleAr} onChange={(event) => setTitleAr(event.target.value)} /></label><label className="se-field">Date<input type="date" value={sessionDate} onChange={(event) => setSessionDate(event.target.value)} /></label><label className="se-field">Start<input type="time" value={sessionStart} onChange={(event) => setSessionStart(event.target.value)} /></label><label className="se-field">End<input type="time" value={sessionEnd} onChange={(event) => setSessionEnd(event.target.value)} /></label></div><div className="se-footer-actions" style={{ justifyContent: "flex-end", marginTop: 14 }}><button type="button" disabled={sessionSaving} onClick={() => { void saveSession(); }}>{sessionSaving ? "Saving…" : "Save changes"}</button></div></section>}
    <div className="se-grid">
      <div className="se-main-col">
        <section className="se-card"><div className="se-card-heading"><h2>Basics</h2><p>Arabic and English (EV-004)</p></div><div className="se-fields"><label className="se-field">Title (English) *<input defaultValue="Founder office hours"/><small>Shown in agenda</small></label><label className="se-field" dir="rtl">العنوان (عربي) *<input defaultValue="ساعات مكتبية للمؤسسين"/><small>يظهر في الأجندة</small></label><label className="se-field">Session type *<select defaultValue="Office hours"><option>Office hours</option><option>Keynote</option><option>Panel</option><option>Workshop</option></select><small>Sets default booking rule</small></label><label className="se-field">Track *<select defaultValue="Invest"><option>Invest</option><option>Main stage</option><option>Startup</option><option>Workshop</option><option>Networking</option></select><small>Used for filters</small></label></div></section>
        <section className="se-card"><div className="se-card-heading"><h2>Schedule &amp; room</h2><p>Times in Africa/Cairo (GMT+2) · AG-001</p></div><div className="se-fields"><label className="se-field">Date *<input type="text" defaultValue="Thu 12 Mar 2026"/><small>Event day 1</small></label><label className="se-field">Start *<input aria-invalid="true" type="time" defaultValue="11:45"/><small className="se-error">ⓘ Overlaps “Investor panel” in Room 3 (11:30-12:15)</small></label><label className="se-field">End *<input type="time" defaultValue="12:45"/><small>60 min</small></label><label className="se-field">Room *<select aria-invalid="true" defaultValue="Room 3 · Level 1 · Z3"><option>Room 3 · Level 1 · Z3</option><option>Room 4 · Level 2 · Z5</option><option>Lab 2 · Level 2 · Z5</option></select><small className="se-error">ⓘ Room 3 is booked — free: Room 4, Lab 2</small></label></div></section>
        <section className="se-card"><div className="se-speaker-head"><div className="se-card-heading"><h2>Speakers &amp; mentors</h2><p>Only published speaker profiles (EV-002)</p></div><button className="se-small-button" onClick={() => setNotice("Choose a published speaker profile to add.")}>Add speaker</button></div><table className="se-speaker-table"><thead><tr><th>SPEAKER</th><th>ROLE · COMPANY</th><th/></tr></thead><tbody>{speakerList.map((speaker) => <tr key={speaker.name}><td><span className="se-speaker-person"><span className="se-avatar">{speaker.initials}</span>{speaker.name}</span></td><td>{speaker.role}</td><td><button className="se-remove" onClick={() => setSpeakerList((list) => list.filter((item) => item.name !== speaker.name))}>Remove</button></td></tr>)}</tbody></table></section>
      </div>
      <div className="se-side-col">
        <section className="se-card"><div className="se-card-heading"><h2>Capacity &amp; access</h2><p>Checked on server (TK-003)</p></div><label className="se-field">Capacity *<input type="number" defaultValue="20"/><small>Room max 60</small></label><label className="se-field" style={{ marginTop: 12 }}>Booking rule *<select defaultValue="Booking required"><option>Booking required</option><option>First-come</option><option>Open</option></select><small>First-come · Booking required · Open</small></label></section>
        <section className="se-card"><div className="se-card-heading"><h2>Rule changes</h2><p>Capacity and booking-rule audit history</p></div>{ruleChangesLoading ? <p className="se-head-meta" role="status">Loading change history…</p> : ruleChangesError ? <p className="se-head-meta" role="alert">{ruleChangesError}</p> : ruleChanges.length ? <div className="se-rule-list">{ruleChanges.map((change, index) => { const summary = change.summary ?? change.description ?? change.message ?? change.label; const field = String(change.field ?? change.rule ?? change.changeType ?? "Change"); const before = change.before ?? change.oldValue; const after = change.after ?? change.newValue; const actor = change.editedBy ?? change.actorName ?? change.userName ?? change.user; const text = summary ? String(summary) : `${field}${before !== undefined || after !== undefined ? ` ${String(before ?? "—")} → ${String(after ?? "—")}` : ""}${actor ? ` · ${typeof actor === "object" ? String((actor as Record<string, unknown>).fullName ?? (actor as Record<string, unknown>).name ?? "") : String(actor)}` : ""}`; return <div className="se-rule" key={String(change.id ?? index)}><span className="se-rule-icon">◷</span><span>{text}</span></div>; })}</div> : <p className="se-head-meta">No capacity or booking-rule changes yet.</p>}</section>
      </div>
    </div>
    <footer className="se-footer"><span className="se-footer-warning">{sessionDetailsError ? `⚠ ${sessionDetailsError}` : detailsStatus === "published" ? "Session is published." : "Publish checks run on the server."}</span><div className="se-footer-actions"><button onClick={() => setNotice("Changes cancelled.")}>Cancel</button><button onClick={() => { void saveSession(); }}>Save draft</button><button disabled={!sessionDetails || detailsStatus === "published" || detailsStatus === "cancelled" || sessionPublishing} onClick={() => { void publishSession(); }}>{sessionPublishing ? "Publishing…" : detailsStatus === "published" ? "Published" : "Publish session"}</button></div></footer>
    {notice && <button className="se-toast" onClick={() => setNotice("")}>{notice}　×</button>}
  </main>;
}
