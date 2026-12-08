"use client";

import { useEffect, useState } from "react";
import { getAuthSession, getEventRolesMatrix, getEventTeam, getMyMemberships, type EventTeamMember, type RolesMatrix } from "../services/auth-service";
import CreateTeamMemberDialog from "./create-team-member-dialog";
import EditTeamMemberDialog from "./edit-team-member-dialog";
import RemoveTeamMemberDialog from "./remove-team-member-dialog";

const tabs = ["Team", "Roles & permissions", "Audit log"] as const;
type Tab = typeof tabs[number];

const auditEntries = [
  { time: "14:40", initials: "SM", actor: "Sara M.", action: "Granted Emergency Publishing", object: "Nadia R.", result: "Success" },
  { time: "14:32", initials: "LA", actor: "Lina A.", action: "Refund approved", object: "RF-0091 · #10477", result: "Success" },
  { time: "14:20", initials: "G1", actor: "Gate staff 11", action: "Override restricted scan", object: "TKT-77B0…", result: "Success" },
  { time: "14:05", initials: "OK", actor: "Omar K.", action: "Sign-in failed 5 times", object: "Account · Omar K.", result: "Blocked" },
  { time: "13:58", initials: "G3", actor: "Gate staff 03", action: "Opened finance report", object: "Reports", result: "Denied (403)" },
];

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>;
}

function membershipEventId(event: unknown): string {
  if (typeof event === "string" || typeof event === "number") return String(event);
  if (!event || typeof event !== "object" || Array.isArray(event)) return "";
  const record = event as Record<string, unknown>;
  const id = record.id ?? record._id ?? record.uuid ?? record.key;
  return typeof id === "string" || typeof id === "number" ? String(id) : "";
}

function roleDisplay(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (!value || typeof value !== "object" || Array.isArray(value)) return "—";
  const role = value as Record<string, unknown>;
  const label = role.name ?? role.label ?? role.title ?? role.slug ?? role.permission ?? role.id;
  return typeof label === "string" || typeof label === "number" ? String(label) : "—";
}

function roleKey(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  const role = value as Record<string, unknown>;
  const key = role.id ?? role._id ?? role.key ?? role.slug ?? role.name ?? role.label;
  return typeof key === "string" || typeof key === "number" ? String(key) : "";
}

function memberInitials(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
}

function signedInUserId(): string {
  const user = getAuthSession()?.user;
  if (!user || typeof user !== "object" || Array.isArray(user)) return "";
  const record = user as Record<string, unknown>;
  const id = record.id ?? record.userId ?? record._id ?? record.uuid;
  return typeof id === "string" ? id : "";
}

function formatLastActive(value: unknown): string {
  if ((typeof value !== "string" && typeof value !== "number") || !value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function formatOtherEvents(value: unknown): string {
  if (Array.isArray(value)) return String(value.length);
  return typeof value === "string" || typeof value === "number" ? String(value) : "—";
}

export default function RolesAuditClient() {
  const [tab, setTab] = useState<Tab>("Team");
  const [search, setSearch] = useState("");
  const [teamSearch, setTeamSearch] = useState("");
  const [teamRole, setTeamRole] = useState("");
  const [teamEventId, setTeamEventId] = useState("");
  const [teamMembers, setTeamMembers] = useState<EventTeamMember[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [teamMessage, setTeamMessage] = useState("");
  const [teamReloadVersion, setTeamReloadVersion] = useState(0);
  const [showCreateTeamDialog, setShowCreateTeamDialog] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<EventTeamMember | null>(null);
  const [memberToEdit, setMemberToEdit] = useState<EventTeamMember | null>(null);
  const [actionFilter, setActionFilter] = useState("All");
  const [actorFilter, setActorFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("Today");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const [showTeamNote, setShowTeamNote] = useState(true);
  const [rolesMatrix, setRolesMatrix] = useState<RolesMatrix | null>(null);
  const [matrixEventId, setMatrixEventId] = useState("");
  const [matrixLoading, setMatrixLoading] = useState(false);
  const [matrixMessage, setMatrixMessage] = useState("");

  useEffect(() => {
    if (tab !== "Roles & permissions") return;
    let active = true;
    const loadMatrix = async () => {
      setMatrixLoading(true);
      setMatrixMessage("");
      setRolesMatrix(null);

      let eventId = window.sessionStorage.getItem("tx-events-active-event-id") ?? "";
      if (!eventId) {
        const memberships = await getMyMemberships();
        if (memberships.status !== "loaded") {
          const messages = {
            not_signed_in: "Sign in to load the roles and permissions matrix.",
            session_expired: "Your session has expired. Sign in again to continue.",
            not_configured: "Membership lookup is not configured. Set API_BASE_URL and try again.",
            service_unavailable: "We couldn’t load your memberships. Please try again shortly.",
            error: "We couldn’t read your memberships. Please try again.",
          };
          if (active) {
            setMatrixMessage(messages[memberships.status]);
            setMatrixLoading(false);
          }
          return;
        }
        const eventMembership = memberships.memberships.find((item) => item.orgWide !== true && membershipEventId(item.event));
        eventId = eventMembership ? membershipEventId(eventMembership.event) : "";
        if (eventId) window.sessionStorage.setItem("tx-events-active-event-id", eventId);
      }

      if (!eventId) {
        if (active) {
          setMatrixMessage("Select a specific event first. Organization-wide access does not identify an event roles matrix.");
          setMatrixLoading(false);
        }
        return;
      }

      const result = await getEventRolesMatrix(eventId);
      if (!active) return;
      setMatrixEventId(eventId);
      if (result.status === "loaded") {
        setRolesMatrix(result.matrix);
      } else {
        const messages = {
          not_signed_in: "Sign in to load the roles and permissions matrix.",
          session_expired: "Your session has expired. Sign in again to continue.",
          no_event_role: "You don’t have a role on this event, or the event no longer exists.",
          forbidden: "Your event role does not include the team.read permission.",
          not_configured: "The roles API is not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t load this event’s roles matrix. Please try again shortly.",
          error: "We couldn’t read this event’s roles matrix. Please try again.",
        };
        setMatrixMessage(messages[result.status]);
      }
      setMatrixLoading(false);
    };

    void loadMatrix().catch(() => {
      if (!active) return;
      setMatrixMessage("We couldn’t load this event’s roles matrix. Please try again.");
      setMatrixLoading(false);
    });

    return () => { active = false; };
  }, [tab]);

  useEffect(() => {
    if (tab !== "Team" || teamEventId) return;
    let active = true;
    const resolveEvent = async () => {
      let eventId = window.sessionStorage.getItem("tx-events-active-event-id") ?? "";
      if (!eventId) {
        const memberships = await getMyMemberships();
        if (memberships.status !== "loaded") {
          const messages = {
            not_signed_in: "Sign in to load this event’s team.",
            session_expired: "Your session has expired. Sign in again to continue.",
            not_configured: "Membership lookup is not configured. Set API_BASE_URL and try again.",
            service_unavailable: "We couldn’t load your memberships. Please try again shortly.",
            error: "We couldn’t read your memberships. Please try again.",
          };
          if (active) setTeamMessage(messages[memberships.status]);
          return;
        }
        const membership = memberships.memberships.find((item) => item.orgWide !== true && membershipEventId(item.event));
        eventId = membership ? membershipEventId(membership.event) : "";
        if (eventId) window.sessionStorage.setItem("tx-events-active-event-id", eventId);
      }
      if (!active) return;
      if (eventId) setTeamEventId(eventId);
      else setTeamMessage("Select a specific event before opening its team.");
    };
    void resolveEvent().catch(() => {
      if (active) setTeamMessage("We couldn’t resolve the active event. Please choose an event and try again.");
    });
    return () => { active = false; };
  }, [tab, teamEventId]);

  useEffect(() => {
    if (tab !== "Team" || !teamEventId) return;
    let active = true;
    setTeamLoading(true);
    setTeamMessage("");
    const timer = window.setTimeout(() => {
      void getEventTeam(teamEventId, { q: teamSearch, role: teamRole }).then((result) => {
        if (!active) return;
        if (result.status === "loaded") {
          setTeamMembers(result.members);
          if (!result.members.length) setTeamMessage("No team members match these filters.");
        } else {
          const messages = {
            not_signed_in: "Sign in to load this event’s team.",
            session_expired: "Your session has expired. Sign in again to continue.",
            no_event_role: "You don’t have a role on this event, or the event no longer exists.",
            forbidden: "Your event role does not include the team.read permission.",
            not_configured: "The team API is not configured. Set API_BASE_URL and try again.",
            service_unavailable: "We couldn’t load the team. Please try again shortly.",
            error: "We couldn’t read the team response. Please try again.",
          };
          setTeamMembers([]);
          setTeamMessage(messages[result.status]);
        }
        setTeamLoading(false);
      }).catch(() => {
        if (!active) return;
        setTeamMembers([]);
        setTeamMessage("We couldn’t load the team. Please try again.");
        setTeamLoading(false);
      });
    }, teamSearch || teamRole ? 250 : 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [tab, teamEventId, teamSearch, teamRole, teamReloadVersion]);

  const visibleAuditEntries = auditEntries.filter((entry) => {
    const query = search.trim().toLowerCase();
    return (!query || `${entry.actor} ${entry.action} ${entry.object} ${entry.result}`.toLowerCase().includes(query))
      && (actionFilter === "All" || entry.action === actionFilter)
      && (actorFilter === "All" || entry.actor === actorFilter);
  });
  const exportAudit = () => {
    const rows = [["Time", "Actor", "Action", "Object", "Result"], ...visibleAuditEntries.map(({ time, actor, action, object, result }) => [time, actor, action, object, result])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "roles-audit-log.csv"; anchor.click(); URL.revokeObjectURL(url);
    setNotice("Audited export downloaded.");
  };
  return <main className="ra-page">
    <header className="ra-header">
      <p className="ra-breadcrumb">Insights &amp; admin <span>/</span> Roles &amp; Audit</p>
      <h1>Roles &amp; Audit</h1>
      {tab === "Audit log" ? <div className="ra-audit-intro"><p className="ra-description">Privileged changes, payment and refund actions, exports, failed access attempts and high-risk AI tool use (&sect;10.1). Entries can't be edited.</p><button type="button" onClick={exportAudit}>Export (audited)...</button></div> : tab === "Team" ? <div className="ra-audit-intro"><p className="ra-description">Members and roles on the selected event. Search and role filters are applied by the team API.</p><button className="ra-create-button" type="button" disabled={!teamEventId} onClick={() => setShowCreateTeamDialog(true)}>+&nbsp; Invite or add member</button></div> : <p className="ra-description">Event-specific read-only role matrix. Requires the team.read permission.</p>}
    </header>

    <nav className="ra-tabs" role="tablist" aria-label="Roles and audit sections">
      {tabs.map((item) => <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => setTab(item)}>{item}{item === "Team" && teamEventId && !teamLoading && <small>{teamMembers.length}</small>}</button>)}
    </nav>

    {tab === "Roles & permissions" ? <>
      {matrixLoading && <p className="ra-description" role="status">Loading roles and permissions for event {matrixEventId || "…"}</p>}
      {!matrixLoading && matrixMessage && <>
        <p className="auth-feedback" role="status">{matrixMessage}</p>
        {(matrixMessage.includes("Sign in") || matrixMessage.includes("session has expired")) && <a className="secondary-button" href="/login">Go to sign in</a>}
      </>}
      {!matrixLoading && rolesMatrix && <>
        <section className="ra-card ra-permissions">
          <header className="ra-card-heading"><h2>Permissions by role</h2><p>Read-only matrix for event {matrixEventId}</p></header>
          <div className="ra-table-wrap"><table className="ra-table"><thead><tr>
            <th>PERMISSION</th>
            {rolesMatrix.roles.map((role, index) => <th key={roleKey(role) || index}>{roleDisplay(role)}</th>)}
          </tr></thead><tbody>
            {rolesMatrix.permissions.map((item, index) => <tr key={roleDisplay(item.permission) + "-" + index}>
              <td title={roleDisplay(item.permission)}>{roleDisplay(item.permission)}</td>
              {rolesMatrix.roles.map((role, roleIndex) => {
                const key = roleKey(role);
                const granted = item.roles.some((assignedRole) => roleKey(assignedRole) === key || roleDisplay(assignedRole) === roleDisplay(role));
                return <td key={(key || roleIndex) + "-" + index} title={granted ? "Granted" : "Not granted"}>{granted ? "Granted" : "—"}</td>;
              })}
            </tr>)}
            {!rolesMatrix.permissions.length && <tr><td colSpan={Math.max(1, rolesMatrix.roles.length + 1)} className="ra-no-results">No permissions are defined for this event.</td></tr>}
          </tbody></table></div>
        </section>
        {rolesMatrix.extraPermissions.length > 0 && <section className="ra-card ra-supervisor">
          <header className="ra-card-heading"><h2>Extra permissions</h2><p>Additional permissions assigned on this event.</p></header>
          <div className="ra-extra-permissions">{rolesMatrix.extraPermissions.map((permission, index) => <span className="ra-extra-badge ra-extra-neutral" key={roleDisplay(permission) + "-" + index}><i/>{roleDisplay(permission)}</span>)}</div>
        </section>}
      </>}
    </> : tab === "Team" ? <><section className="ra-card ra-team-card">
      <div className="ra-team-toolbar">
        <label className="ra-search"><SearchIcon/><input aria-label="Search team members" placeholder="Search name or email..." value={teamSearch} onChange={(event) => setTeamSearch(event.target.value)}/></label>
        <label className="ra-search"><input aria-label="Filter by role" placeholder="Filter by role..." value={teamRole} onChange={(event) => setTeamRole(event.target.value)}/></label>
      </div>
      {teamLoading && <p className="ra-description ra-team-feedback" role="status">Loading team members…</p>}
      {!teamLoading && teamMessage && <p className="auth-feedback ra-team-feedback" role="status">{teamMessage}</p>}
      <div className="ra-table-wrap"><table className="ra-table ra-team-table"><thead><tr>{["MEMBER", "ROLE ON THIS EVENT", "PERMISSIONS", "STATUS", "OTHER EVENTS", "LAST ACTIVE", "ACTIONS"].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>
        {teamMembers.map((member, index) => {
          const name = roleDisplay(member.fullName);
          const email = typeof member.email === "string" ? member.email : "—";
          const status = String(member.status ?? "").toLowerCase();
          const statusClass = status === "active" ? " is-active" : ["disabled", "inactive"].includes(status) ? " is-disabled" : "";
          return <tr key={String(member.userId ?? index)}>
            <td><span className="ra-member"><i>{memberInitials(name)}</i><span className="ra-member-info"><b>{name}</b><small>{email}</small></span></span></td>
            <td>{member.roles.length ? member.roles.map(roleDisplay).join(", ") : "—"}</td>
            <td><span className="ra-team-permissions">{member.permissions.length ? member.permissions.map((permission, permissionIndex) => <span className="ra-extra-badge ra-extra-neutral" key={roleDisplay(permission) + "-" + permissionIndex}><i/>{roleDisplay(permission)}</span>) : "—"}</span></td>
            <td><span className={"ra-team-status" + statusClass}>{roleDisplay(member.status)}</span></td>
            <td>{formatOtherEvents(member.otherEvents)}</td>
            <td>{formatLastActive(member.lastActiveAt)}</td>
            <td><div className="ra-team-row-actions"><button type="button" className="ra-edit-member-button" disabled={typeof member.userId !== "string" || !member.userId || member.userId === signedInUserId()} onClick={() => setMemberToEdit(member)} aria-label={`Edit ${name} access`}>Edit</button><button type="button" className="ra-remove-member-button" disabled={typeof member.userId !== "string" || !member.userId} onClick={() => setMemberToRemove(member)} aria-label={`Remove ${name} from this event`}>Remove</button></div></td>
          </tr>;
        })}
        {!teamLoading && !teamMembers.length && !teamMessage && <tr><td colSpan={7} className="ra-no-results">No team members found.</td></tr>}
      </tbody></table></div>
      <footer className="ra-team-footer"><span>{teamMembers.length} team member{teamMembers.length === 1 ? "" : "s"} for the selected event</span></footer></section>{showTeamNote && <aside className="ra-team-note"><span aria-hidden="true">i</span><div><strong>Event team</strong><p>Members, roles, permissions, activity, and server-side filters come from the selected event’s team API.</p></div><button type="button" aria-label="Dismiss team note" onClick={() => setShowTeamNote(false)}>x</button></aside>}</> : <section className="ra-card ra-audit-card">
      <div className="ra-audit-toolbar">
        <label className="ra-search"><SearchIcon/><input aria-label="Search audit log" placeholder="Search actor, object or ID..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }}/></label>
        <select aria-label="Filter by action" value={actionFilter} onChange={(event) => { setActionFilter(event.target.value); setPage(1); }}><option value="All">Action: All</option>{[...new Set(auditEntries.map((entry) => entry.action))].map((action) => <option key={action}>{action}</option>)}</select>
        <select aria-label="Filter by actor" value={actorFilter} onChange={(event) => { setActorFilter(event.target.value); setPage(1); }}><option value="All">Actor: All</option>{[...new Set(auditEntries.map((entry) => entry.actor))].map((actor) => <option key={actor}>{actor}</option>)}</select>
        <select aria-label="Filter by date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)}><option>Today</option><option>Last 7 days</option><option>Last 30 days</option></select>
      </div>
      <div className="ra-table-wrap"><table className="ra-table ra-audit-table"><thead><tr>{["TIME", "ACTOR", "ACTION", "OBJECT", "RESULT", ""].map((heading, index) => <th key={`${heading}-${index}`}>{heading}</th>)}</tr></thead><tbody>{visibleAuditEntries.map((entry) => <tr key={`${entry.time}-${entry.actor}`}>
        <td className="ra-time">{entry.time}</td><td><span className="ra-member"><i>{entry.initials}</i>{entry.actor}</span></td><td>{entry.action}</td><td>{entry.object}</td><td><span className={`ra-result ra-result-${entry.result === "Success" ? "success" : entry.result === "Blocked" ? "blocked" : "denied"}`}><i/>{entry.result}</span></td><td><button type="button" className="ra-row-action" aria-label={`More details for ${entry.action}`} onClick={() => setNotice(`${entry.time} · ${entry.actor} · ${entry.action} · ${entry.object}`)}>···</button></td>
      </tr>)}{!visibleAuditEntries.length && <tr><td colSpan={6} className="ra-no-results">No audit entries match these filters.</td></tr>}</tbody></table></div>
      <footer className="ra-audit-footer"><span>Showing {visibleAuditEntries.length ? (page - 1) * 5 + 1 : 0}-{(page - 1) * 5 + visibleAuditEntries.length} of {search || actionFilter !== "All" || actorFilter !== "All" ? visibleAuditEntries.length : "2,318"}</span><div>{["‹", "1", "2", "3", "…", "25", "›"].map((label, index) => <button key={`${label}-${index}`} type="button" disabled={label === "‹" && page === 1 || label === "…"} aria-current={label === String(page) ? "page" : undefined} onClick={() => { if (label === "‹") setPage(Math.max(1, page - 1)); else if (label === "›") setPage(Math.min(25, page + 1)); else if (/^\d+$/.test(label)) setPage(Number(label)); }} className={label === String(page) ? "is-current" : ""}>{label}</button>)}</div></footer>
    </section>}
    {notice && <button type="button" className="ra-notice" role="status" onClick={() => setNotice("")}>{notice} · Dismiss</button>}
    {showCreateTeamDialog && teamEventId && <CreateTeamMemberDialog eventId={teamEventId} onClose={() => setShowCreateTeamDialog(false)} onCreated={() => setTeamReloadVersion((current) => current + 1)}/>}
    {memberToEdit && teamEventId && <EditTeamMemberDialog eventId={teamEventId} member={memberToEdit} onClose={() => setMemberToEdit(null)} onUpdated={() => { setMemberToEdit(null); setTeamReloadVersion((current) => current + 1); }}/>}
    {memberToRemove && teamEventId && typeof memberToRemove.userId === "string" && <RemoveTeamMemberDialog eventId={teamEventId} userId={memberToRemove.userId} fullName={roleDisplay(memberToRemove.fullName)} onClose={() => setMemberToRemove(null)} onRemoved={() => { setMemberToRemove(null); setTeamReloadVersion((current) => current + 1); }}/>}
  </main>;
}
