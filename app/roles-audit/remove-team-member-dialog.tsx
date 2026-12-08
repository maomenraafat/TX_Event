"use client";

import { useState } from "react";
import { removeEventTeamMember } from "../services/auth-service";

export default function RemoveTeamMemberDialog({ eventId, userId, fullName, onClose, onRemoved }: {
  eventId: string;
  userId: string;
  fullName: string;
  onClose: () => void;
  onRemoved: () => void;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function confirmRemoval() {
    setIsSubmitting(true);
    setError("");
    try {
      const result = await removeEventTeamMember(eventId, userId);
      if (result.status === "removed") {
        onRemoved();
        return;
      }

      const messages = {
        not_signed_in: "Sign in to remove a team member.",
        session_expired: "Your session has expired. Sign in again, then retry.",
        no_event_role: "You don’t have a role on this event.",
        forbidden: "Your event role does not include team.write.",
        not_configured: "Team management is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t connect to the team service. Please try again shortly.",
        error: "The team service couldn’t remove this member. Please try again.",
      };
      setError(messages[result.status]);
    } catch {
      setError("We couldn’t remove this member. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="ra-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSubmitting) onClose(); }}>
      <section className="ra-team-dialog ra-remove-dialog" role="alertdialog" aria-modal="true" aria-labelledby="remove-team-title" aria-describedby="remove-team-description">
        <header className="ra-team-dialog-header">
          <div><h2 id="remove-team-title">Remove team member?</h2><p id="remove-team-description">This removes {fullName} from this event. Their account and access to other events are not changed.</p></div>
          <button type="button" aria-label="Close dialog" onClick={onClose} disabled={isSubmitting}>×</button>
        </header>
        {error && <p className="auth-feedback" role="alert">{error}</p>}
        <footer className="ra-team-dialog-actions">
          <button type="button" className="ra-dialog-cancel" onClick={onClose} disabled={isSubmitting}>Cancel</button>
          <button type="button" className="ra-remove-submit" onClick={confirmRemoval} disabled={isSubmitting}>{isSubmitting ? "Removing…" : "Remove from event"}</button>
        </footer>
      </section>
    </div>
  );
}
