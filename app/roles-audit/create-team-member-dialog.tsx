"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createEventTeamMember, getMyMemberships, type AssignableExtraPermission } from "../services/auth-service";

const permissionOptions: Array<{ value: AssignableExtraPermission; label: string }> = [
  { value: "supervisor", label: "Supervisor" },
  { value: "emergency_publishing", label: "Emergency publishing" },
  { value: "finance_access", label: "Finance access" },
  { value: "content_create", label: "Create content" },
];

function getPermissionName(value: unknown): string {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  const permission = value as Record<string, unknown>;
  const name = permission.permission ?? permission.code ?? permission.name ?? permission.label ?? permission.role ?? permission.key;
  return typeof name === "string" ? name : "";
}

export default function CreateTeamMemberDialog({ eventId, onClose, onCreated }: {
  eventId: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [canGrantExtraPermissions, setCanGrantExtraPermissions] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [permissions, setPermissions] = useState<AssignableExtraPermission[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [devInviteToken, setDevInviteToken] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getMyMemberships().then((result) => {
      if (!active) return;
      if (result.status === "loaded") {
        const membership = result.memberships.find((item) => {
          const event = item.event;
          if (typeof event === "string" || typeof event === "number") return String(event) === eventId;
          if (!event || typeof event !== "object") return false;
          const record = event as Record<string, unknown>;
          return String(record.id ?? record._id ?? record.uuid ?? "") === eventId;
        });
        const role = getPermissionName(membership?.role).toLowerCase();
        const hasGrantPermission = Array.isArray(membership?.permissions)
          && membership.permissions.some((permission) => getPermissionName(permission) === "supervisor.grant");
        setCanGrantExtraPermissions(Boolean(membership && (role.includes("owner") || hasGrantPermission)));
      }
      setCheckingAccess(false);
    }).catch(() => {
      if (active) setCheckingAccess(false);
    });
    return () => { active = false; };
  }, [eventId]);

  function togglePermission(permission: AssignableExtraPermission, checked: boolean) {
    setPermissions((current) => {
      if (checked) return current.includes(permission) || current.length >= 4 ? current : [...current, permission];
      return current.filter((item) => item !== permission);
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    setIsSubmitting(true);
    setError("");
    try {
      const result = await createEventTeamMember(eventId, {
        fullName: String(values.get("fullName") ?? "").trim(),
        email: String(values.get("email") ?? "").trim(),
        role: String(values.get("role") ?? "event_manager") as "event_manager" | "finance" | "gate_staff",
        permissions: canGrantExtraPermissions ? permissions : [],
      });
      if (result.status === "created") {
        setSuccess(true);
        setDevInviteToken(result.devInviteToken ?? null);
        onCreated();
        return;
      }

      const messages = {
        not_signed_in: "Sign in to add a team member.",
        session_expired: "Your session has expired. Sign in again, then retry.",
        no_event_role: "You don’t have a role on this event.",
        forbidden: "Your event role does not include team.write, or you can’t grant these extra permissions.",
        validation_error: "Check the name, email, role, and selected permissions.",
        not_configured: "Team management is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t connect to the team service. Please try again shortly.",
        error: "The team service rejected this request. Please try again.",
      };
      setError(messages[result.status]);
    } catch {
      setError("We couldn’t add this team member. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="ra-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSubmitting) onClose(); }}>
      <section className="ra-team-dialog" role="dialog" aria-modal="true" aria-labelledby="create-team-title">
        <header className="ra-team-dialog-header">
          <div><h2 id="create-team-title">Add team member</h2><p>Invite someone or add an existing organization member to this event.</p></div>
          <button type="button" aria-label="Close dialog" onClick={onClose} disabled={isSubmitting}>×</button>
        </header>
        {success ? (
          <div className="ra-team-dialog-result" role="status">
            <p>Team member added. New email addresses receive an invitation link valid for 72 hours; existing organization members are assigned this event role.</p>
            {devInviteToken && <a className="secondary-button" href={`/set-password?token=${encodeURIComponent(devInviteToken)}`}>Open development invitation</a>}
            <button className="ra-create-submit" type="button" onClick={onClose}>Done</button>
          </div>
        ) : (
          <form className="ra-team-dialog-form" onSubmit={handleSubmit}>
            <label><span>Full name</span><input name="fullName" autoComplete="name" minLength={2} maxLength={160} required disabled={isSubmitting}/></label>
            <label><span>Email</span><input name="email" type="email" autoComplete="email" maxLength={255} required disabled={isSubmitting}/></label>
            <label><span>Role on this event</span>
              <select name="role" required disabled={isSubmitting} defaultValue="event_manager">
                <option value="event_manager">Event manager</option>
                <option value="finance">Finance</option>
                <option value="gate_staff">Gate staff</option>
              </select>
            </label>
            {canGrantExtraPermissions && <fieldset disabled={isSubmitting || checkingAccess}>
              <legend>Extra permissions <small>(owner only)</small></legend>
              {permissionOptions.map((permission) => <label className="ra-permission-option" key={permission.value}>
                <input type="checkbox" checked={permissions.includes(permission.value)} disabled={isSubmitting || (!permissions.includes(permission.value) && permissions.length >= 4)} onChange={(event) => togglePermission(permission.value, event.target.checked)} />
                <span>{permission.label}</span>
              </label>)}
            </fieldset>}
            {checkingAccess && <p className="ra-team-access-note" role="status">Checking permission controls…</p>}
            {error && <p className="auth-feedback" role="alert">{error}</p>}
            <footer className="ra-team-dialog-actions">
              <button type="button" className="ra-dialog-cancel" onClick={onClose} disabled={isSubmitting}>Cancel</button>
              <button type="submit" className="ra-create-submit" disabled={isSubmitting || checkingAccess}>{isSubmitting ? "Adding…" : "Add member"}</button>
            </footer>
          </form>
        )}
      </section>
    </div>
  );
}
