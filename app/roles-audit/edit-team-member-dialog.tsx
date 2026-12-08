"use client";

import { useEffect, useState } from "react";
import { getMyMemberships, updateEventTeamMember, type AssignableExtraPermission, type EventTeamMember } from "../services/auth-service";

const permissionOptions: Array<{ value: AssignableExtraPermission; label: string }> = [
  { value: "supervisor", label: "Supervisor" },
  { value: "emergency_publishing", label: "Emergency publishing" },
  { value: "finance_access", label: "Finance access" },
  { value: "content_create", label: "Create content" },
];
const roleOptions = ["event_manager", "finance", "gate_staff"] as const;

function valueName(value: unknown): string {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  const record = value as Record<string, unknown>;
  const name = record.name ?? record.label ?? record.slug ?? record.role ?? record.permission ?? record.code ?? record.key;
  return typeof name === "string" ? name : "";
}

export default function EditTeamMemberDialog({ eventId, member, onClose, onUpdated }: {
  eventId: string;
  member: EventTeamMember;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const userId = typeof member.userId === "string" ? member.userId : "";
  const initialRole = valueName(member.roles[0]);
  const [role, setRole] = useState<(typeof roleOptions)[number]>(roleOptions.includes(initialRole as (typeof roleOptions)[number]) ? initialRole as (typeof roleOptions)[number] : "event_manager");
  const [permissions, setPermissions] = useState<AssignableExtraPermission[]>(() => member.permissions.map(valueName).filter((permission): permission is AssignableExtraPermission => permissionOptions.some((option) => option.value === permission)));
  const [initialPermissions] = useState(() => member.permissions.map(valueName).filter((permission) => permissionOptions.some((option) => option.value === permission)).sort().join("|"));
  const [assignmentId, setAssignmentId] = useState(typeof member.assignmentId === "string" ? member.assignmentId : "");
  const [canGrantExtraPermissions, setCanGrantExtraPermissions] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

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
        const roleName = valueName(membership?.role).toLowerCase();
        const mayGrant = Array.isArray(membership?.permissions) && membership.permissions.some((permission) => valueName(permission) === "supervisor.grant");
        setCanGrantExtraPermissions(Boolean(membership && (roleName.includes("owner") || mayGrant)));
      }
      setCheckingAccess(false);
    }).catch(() => { if (active) setCheckingAccess(false); });
    return () => { active = false; };
  }, [eventId]);

  const currentRole = initialRole;
  const currentPermissions = permissions.slice().sort().join("|");
  const roleChanged = role !== currentRole;
  const permissionsChanged = currentPermissions !== initialPermissions;

  function togglePermission(permission: AssignableExtraPermission, checked: boolean) {
    setPermissions((current) => checked
      ? current.includes(permission) || current.length >= 4 ? current : [...current, permission]
      : current.filter((item) => item !== permission));
  }

  async function submit() {
    if (!roleChanged && !(canGrantExtraPermissions && permissionsChanged)) {
      setError("Choose a role or extra permission change first.");
      return;
    }
    if (assignmentId.trim() && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(assignmentId.trim())) {
      setError("Assignment ID must be a valid UUID.");
      return;
    }
    setIsSubmitting(true);
    setError("");
    try {
      const result = await updateEventTeamMember(eventId, userId, {
        ...(roleChanged ? { role } : {}),
        ...(canGrantExtraPermissions && permissionsChanged ? { permissions } : {}),
        ...(assignmentId.trim() ? { assignmentId: assignmentId.trim() } : {}),
      });
      if (result.status === "updated") { onUpdated(); return; }
      const messages = {
        not_signed_in: "Sign in to update a team member.",
        session_expired: "Your session has expired. Sign in again, then retry.",
        no_event_role: "You don’t have a role on this event, or this assignment no longer exists.",
        forbidden: "Your event role does not include team.write, or changing your own access is not allowed.",
        validation_error: "Check the selected role, permissions, and assignment ID.",
        not_configured: "Team management is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t connect to the team service. Please try again shortly.",
        error: "The team service couldn’t update this member. Please try again.",
      };
      setError(messages[result.status]);
    } catch {
      setError("We couldn’t update this member. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return <div className="ra-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSubmitting) onClose(); }}>
    <section className="ra-team-dialog" role="dialog" aria-modal="true" aria-labelledby="edit-team-title">
      <header className="ra-team-dialog-header">
        <div><h2 id="edit-team-title">Edit team access</h2><p>Change {valueName(member.fullName)}’s role or extra permissions for this event. Changes are recorded in the audit log.</p></div>
        <button type="button" aria-label="Close dialog" onClick={onClose} disabled={isSubmitting}>×</button>
      </header>
      <div className="ra-team-dialog-form">
        <label><span>Role on this event</span><select value={role} disabled={isSubmitting} onChange={(event) => setRole(event.target.value as (typeof roleOptions)[number])}>
          {roleOptions.map((option) => <option key={option} value={option}>{option.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase())}</option>)}
        </select></label>
        {canGrantExtraPermissions && <fieldset disabled={isSubmitting || checkingAccess}>
          <legend>Extra permissions <small>(owner or supervisor.grant)</small></legend>
          {permissionOptions.map((permission) => <label className="ra-permission-option" key={permission.value}>
            <input type="checkbox" checked={permissions.includes(permission.value)} disabled={isSubmitting || (!permissions.includes(permission.value) && permissions.length >= 4)} onChange={(event) => togglePermission(permission.value, event.target.checked)}/>
            <span>{permission.label}</span>
          </label>)}
        </fieldset>}
        <label><span>Assignment ID (optional)</span><input value={assignmentId} maxLength={36} placeholder="UUID, if required by the API" disabled={isSubmitting} onChange={(event) => setAssignmentId(event.target.value)}/></label>
        {checkingAccess && <p className="ra-team-access-note" role="status">Checking permission controls…</p>}
        {member.roles.length > 1 && <p className="ra-team-access-note">This member has multiple roles. Supply the assignment ID if the API needs it to identify the role being changed.</p>}
        {error && <p className="auth-feedback" role="alert">{error}</p>}
        <footer className="ra-team-dialog-actions">
          <button type="button" className="ra-dialog-cancel" onClick={onClose} disabled={isSubmitting}>Cancel</button>
          <button type="button" className="ra-create-submit" onClick={submit} disabled={isSubmitting || checkingAccess}>{isSubmitting ? "Saving…" : "Save changes"}</button>
        </footer>
      </div>
    </section>
  </div>;
}
