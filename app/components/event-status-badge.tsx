import { eventStatuses, type AppLanguage, type EventStatus } from "../lib/design-tokens";

function StatusIcon({ status }: { status: EventStatus }) {
  if (status === "open") return <i aria-hidden="true" className="event-status-badge__indicator" />;
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    {status === "draft" && <path d="m9.5 2.5 4 4M3 13l2.8-.5 7.5-7.5a1.4 1.4 0 0 0-2-2l-7.5 7.5L3 13Z" />}
    {status === "published" && <><path d="M1.5 8s2.2-4 6.5-4 6.5 4 6.5 4-2.2 4-6.5 4S1.5 8 1.5 8Z"/><circle cx="8" cy="8" r="1.7"/></>}
    {status === "closed" && <><rect x="3" y="6.5" width="10" height="7.5" rx="1.3"/><path d="M5.5 6.5V4.8a2.5 2.5 0 0 1 5 0v1.7"/></>}
    {status === "archived" && <><rect x="2" y="3" width="12" height="2.5" rx=".7"/><path d="M3 5.5v7.8c0 .4.3.7.7.7h8.6c.4 0 .7-.3.7-.7V5.5M6 8h4"/></>}
  </svg>;
}

export function EventStatusBadge({ status, lang = "en" }: { status: EventStatus; lang?: AppLanguage }) {
  const details = eventStatuses[status];
  return <span
    className={`event-status-badge ${details.className}`}
    lang={lang}
    dir={lang === "ar" ? "rtl" : "ltr"}
    style={{ width: status === "open" ? 69 : status === "published" ? 94 : "max-content", height: 26, minHeight: 26, justifySelf: "start", flex: "0 0 auto" }}
  >
    <StatusIcon status={status}/>{details.label[lang]}
  </span>;
}
