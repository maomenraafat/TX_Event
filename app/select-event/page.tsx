"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthShell from "../auth-shell";
import { getMyMemberships, type AuthMembership } from "../services/auth-service";

type MembershipChoice = {
  key: string;
  organizationId: string;
  eventId: string;
  organizationName: string;
  eventName: string;
  roleName: string;
  orgWide: boolean;
};

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function entityId(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  const entity = record(value);
  const id = entity?.id ?? entity?._id ?? entity?.uuid ?? entity?.key;
  return typeof id === "string" || typeof id === "number" ? String(id) : "";
}

function displayValue(value: unknown, fallback: string): string {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map((item) => displayValue(item, "")).filter(Boolean).join(", ") || fallback;
  const data = record(value);
  const label = data?.name ?? data?.displayName ?? data?.title ?? data?.label ?? data?.slug;
  return typeof label === "string" && label.trim() ? label.trim() : fallback;
}

function initials(value: string): string {
  return value.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase() || "TX";
}

function toChoice(membership: AuthMembership, index: number): MembershipChoice {
  const orgWide = membership.orgWide === true;
  const organizationName = displayValue(membership.organization, "Organization");
  const eventName = orgWide ? "Organization-wide access" : displayValue(membership.event, "Event access");
  const organizationId = entityId(membership.organization);
  const eventId = entityId(membership.event);
  const roleName = displayValue(membership.role, "Member");
  return {
    key: `${organizationId}:${eventId}:${index}`,
    organizationId,
    eventId,
    organizationName,
    eventName,
    roleName,
    orgWide,
  };
}

export default function SelectEventPage() {
  const router = useRouter();
  const [choices, setChoices] = useState<MembershipChoice[]>([]);
  const [selectedKey, setSelectedKey] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    let active = true;
    getMyMemberships().then((result) => {
      if (!active) return;
      if (result.status === "loaded") {
        const nextChoices = result.memberships.map(toChoice);
        setChoices(nextChoices);
        setSelectedKey(nextChoices[0]?.key ?? "");
        if (nextChoices.length === 0) setFeedback("No organizations or events are assigned to this account yet.");
      } else {
        const messages = {
          not_signed_in: "Sign in to view the organizations and events assigned to you.",
          session_expired: "Your session has expired. Sign in again to continue.",
          not_configured: "Membership lookup is not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t load your memberships. Please try again shortly.",
          error: "We couldn’t read your memberships. Please try again.",
        };
        setFeedback(messages[result.status]);
      }
      setIsLoading(false);
    }).catch(() => {
      if (!active) return;
      setFeedback("We couldn’t load your memberships. Please try again.");
      setIsLoading(false);
    });

    return () => { active = false; };
  }, []);

  function continueToSelection() {
    const selected = choices.find((choice) => choice.key === selectedKey);
    if (!selected) return;
    if (selected.eventId) window.sessionStorage.setItem("tx-events-active-event-id", selected.eventId);
    else window.sessionStorage.removeItem("tx-events-active-event-id");
    if (selected.organizationId) window.sessionStorage.setItem("tx-events-active-organization-id", selected.organizationId);
    else window.sessionStorage.removeItem("tx-events-active-organization-id");
    const params = new URLSearchParams();
    if (selected.eventId) params.set("event", selected.eventId);
    if (selected.organizationId) params.set("organization", selected.organizationId);
    const query = params.toString();
    router.push(`/dashboard${query ? `?${query}` : ""}`);
  }

  return (
    <AuthShell>
      <section className="event-select-form" aria-labelledby="event-select-title">
        <header className="event-select-heading">
          <h1 id="event-select-title">Where do you want to work?</h1>
          <p>{choices.length > 1 ? "Choose an organization or event. Your role may differ for each one." : "Your organization and event access is listed below."}</p>
        </header>

        {isLoading && <p className="auth-feedback" role="status">Loading your memberships…</p>}
        {!isLoading && feedback && <p className="auth-feedback" role="status">{feedback}</p>}

        {choices.length > 0 && <div className="event-choice-list" role="group" aria-label="Choose an organization or event">
          {choices.map((choice) => {
            const selected = selectedKey === choice.key;
            return (
              <button key={choice.key} type="button" className={`event-choice${selected ? " selected" : ""}`} aria-pressed={selected} onClick={() => setSelectedKey(choice.key)}>
                <span className="event-avatar" aria-hidden="true">{initials(choice.organizationName)}</span>
                <span className="event-details">
                  <span className="event-name">{choice.eventName}</span>
                  <span className="event-organization">{choice.organizationName} · {choice.roleName}</span>
                </span>
                <span className={`event-status ${choice.orgWide ? "published" : "open"}`}>
                  {choice.orgWide ? "Organization" : "Event"}
                </span>
              </button>
            );
          })}
        </div>}

        {feedback && (feedback.includes("Sign in") || feedback.includes("session has expired")) && <a className="secondary-button" href="/login">Go to sign in</a>}
        <button className="submit-button event-continue" type="button" disabled={isLoading || !selectedKey} onClick={continueToSelection}>Continue</button>
      </section>
    </AuthShell>
  );
}
