"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthShell from "../auth-shell";

const events = [
  { id: "future-founders", initials: "TE", name: "Future Founders Summit 2026", organization: "Transformix Events", role: "Organizer owner", status: "Open" },
  { id: "cairo-ai-week", initials: "TE", name: "Cairo AI Week 2026", organization: "Transformix Events", role: "Organizer owner", status: "Draft" },
  { id: "nile-expo", initials: "NE", name: "Nile Expo 2026", organization: "Nile Expo Co.", role: "Registration / finance", status: "Published" },
] as const;

export default function SelectEventPage() {
  const [selectedEvent, setSelectedEvent] = useState<(typeof events)[number]["id"]>(events[0].id);
  const router = useRouter();

  return (
    <AuthShell>
      <section className="event-select-form" aria-labelledby="event-select-title">
        <header className="event-select-heading">
          <h1 id="event-select-title">Where do you want to work?</h1>
          <p>You have access to more than one event. Your role can differ per event.</p>
        </header>

        <div className="event-choice-list" role="group" aria-label="Choose an event">
          {events.map((event) => {
            const selected = selectedEvent === event.id;
            return (
              <button key={event.id} type="button" className={`event-choice${selected ? " selected" : ""}`} aria-pressed={selected} onClick={() => setSelectedEvent(event.id)}>
                <span className="event-avatar" aria-hidden="true">{event.initials}</span>
                <span className="event-details">
                  <span className="event-name">{event.name}</span>
                  <span className="event-organization">{event.organization} · {event.role}</span>
                </span>
                <span className={`event-status ${event.status.toLowerCase()}`}>
                  {event.status === "Open" && <i aria-hidden="true" />}
                  {event.status === "Draft" && <svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="m10.9 2.2 2.9 2.9M3 13l2.8-.6 7.5-7.5a1.7 1.7 0 0 0-2.4-2.4L3.4 10 3 13Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                  {event.status === "Published" && <svg aria-hidden="true" viewBox="0 0 16 16" fill="none"><path d="M1.5 8s2.3-4 6.5-4 6.5 4 6.5 4-2.3 4-6.5 4-6.5-4-6.5-4Z" stroke="currentColor" strokeWidth="1.6"/><circle cx="8" cy="8" r="1.7" stroke="currentColor" strokeWidth="1.6"/></svg>}
                  {event.status}
                </span>
              </button>
            );
          })}
        </div>

        <button className="submit-button event-continue" type="button" onClick={() => router.push(`/dashboard?event=${selectedEvent}`)}>Continue</button>
      </section>
    </AuthShell>
  );
}
