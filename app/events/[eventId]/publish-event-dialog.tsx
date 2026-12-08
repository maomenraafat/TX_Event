"use client";

import { useState } from "react";
import { updateAdminEventStatus, type AdminEventStatus } from "../../services/events-service";
import "./publish-event.css";

const transitions: Record<AdminEventStatus, AdminEventStatus[]> = {
  draft: ["published"],
  published: ["draft", "open"],
  open: ["closed"],
  closed: ["open", "archived"],
  archived: [],
};

const labels: Record<AdminEventStatus, string> = {
  draft: "Draft",
  published: "Published",
  open: "Open registration",
  closed: "Closed",
  archived: "Archived",
};

export function PublishEventDialog({ eventId, eventName, currentStatus, onStatusChanged }: {
  eventId: string;
  eventName: string;
  currentStatus: AdminEventStatus;
  onStatusChanged: (event: Record<string, unknown>, interests: unknown[], interestIds: string[], status: AdminEventStatus) => void;
}) {
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<AdminEventStatus>(transitions[currentStatus][0] ?? currentStatus);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [blockedChecks, setBlockedChecks] = useState<unknown[]>([]);
  const allowedTargets = transitions[currentStatus];

  async function submitStatus() {
    if (!allowedTargets.includes(target) || saving) return;
    setSaving(true);
    setFeedback("");
    setBlockedChecks([]);
    const result = await updateAdminEventStatus(eventId, target, note);
    if (result.status === "updated") {
      onStatusChanged(result.event, result.interests, result.interestIds, target);
      setOpen(false);
      setNote("");
    } else if (result.status === "publish_blocked") {
      setBlockedChecks(result.checks);
      setFeedback("This event cannot be published until its blocking readiness checks pass.");
    } else {
      const messages = {
        not_signed_in: "Sign in to change this event status.",
        session_expired: "Your session has expired. Sign in again.",
        no_event_role: "You do not have a role on this event.",
        forbidden: "Your event role does not include events.status.",
        invalid_transition: "This status change is not allowed. The event may have tickets or may have changed status.",
        validation_error: "Check the status change details and try again.",
        not_configured: "Status changes are not configured.",
        service_unavailable: "Could not reach the events service.",
        error: "Could not change the event status.",
      };
      setFeedback(messages[result.status]);
    }
    setSaving(false);
  }

  return <>
    <button type="button" className="publish-event-trigger" disabled={!allowedTargets.length} onClick={() => { setTarget(allowedTargets[0] ?? currentStatus); setFeedback(""); setBlockedChecks([]); setOpen(true); }}>Change status<span aria-hidden="true">→</span></button>
    {open && <div className="publish-event-backdrop" role="presentation" onMouseDown={(event) => { if (!saving && event.target === event.currentTarget) setOpen(false); }}>
      <section className="publish-event-dialog" role="dialog" aria-modal="true" aria-labelledby="publish-event-title">
        <header className="publish-event-dialog__header">
          <span className="publish-event-dialog__info"><svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 11v6m0-10h.01"/></svg></span>
          <div><h2 id="publish-event-title">Change “{eventName}” status</h2><p>Current status: {labels[currentStatus]}. Publishing runs the event readiness checks.</p></div>
          <button type="button" aria-label="Close dialog" disabled={saving} onClick={() => setOpen(false)}>×</button>
        </header>
        <label className="publish-event-dialog__field">New status<select value={target} onChange={(event) => setTarget(event.target.value as AdminEventStatus)}>{allowedTargets.map((status) => <option value={status} key={status}>{labels[status]}</option>)}</select></label>
        <label className="publish-event-dialog__field">Note (optional)<textarea value={note} maxLength={300} onChange={(event) => setNote(event.target.value)} placeholder="Add a note for the status change"/></label>
        {target === "draft" && currentStatus === "published" && <p className="publish-event-dialog__hint">Moving back to draft is allowed only when the event has no tickets.</p>}
        {feedback && <p className="publish-event-dialog__error" role="alert">{feedback}</p>}
        {blockedChecks.length > 0 && <ul className="publish-event-dialog__checks">{blockedChecks.map((value, index) => {
          const check = value && typeof value === "object" ? value as Record<string, unknown> : {};
          return <li key={String(check.key ?? index)}><strong>{String(check.key ?? `Check ${index + 1}`)}</strong><span>{String(check.message ?? "This check is blocking publication.")}</span></li>;
        })}</ul>}
        <footer className="publish-event-dialog__actions"><button type="button" disabled={saving} onClick={() => setOpen(false)}>Cancel</button><button type="button" disabled={saving} onClick={submitStatus}>{saving ? "Saving…" : `Set ${labels[target]}`}</button></footer>
      </section>
    </div>}
  </>;
}
