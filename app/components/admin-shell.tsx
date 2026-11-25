import Image from "next/image";
import type { ReactNode } from "react";
import { ToolbarSearch } from "./toolbar-search";

const navGroups = [
  { title: "OVERVIEW", links: [["Dashboard", "/dashboard"], ["Events", "/events"]] },
  { title: "EVENT SETUP", links: [["Agenda & Sessions", "/agenda"], ["Speakers & Exhibitors", "/speakers"]] },
  { title: "AUDIENCE & COMMERCE", links: [["Registration & Attendees", "/attendees"], ["Tickets & Orders", "/tickets"], ["Check-in", "/check-in"]] },
  { title: "ENGAGEMENT & AI", links: [["News & Editorial", "/news"], ["Notifications", "/notifications"], ["AI Copilot", "/ai-copilot"], ["AI Matchmaking", "#matchmaking"]] },
  { title: "INSIGHTS & ADMIN", links: [["Reports & Analytics", "#reports"], ["Roles & Audit", "#audit"], ["Settings", "#settings"]] },
];

function NavIcon({ label }: { label: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg aria-hidden="true" viewBox="0 0 18 18" width="16" height="16" style={{ display: "block", flex: "0 0 16px" }} {...common}>
    {label === "Dashboard" && <><rect x="2.5" y="2.5" width="5" height="5" rx="1"/><rect x="10.5" y="2.5" width="5" height="5" rx="1"/><rect x="2.5" y="10.5" width="5" height="5" rx="1"/><rect x="10.5" y="10.5" width="5" height="5" rx="1"/></>}
    {label === "Events" && <><rect x="2.5" y="3.5" width="13" height="12" rx="1.5"/><path d="M6 2v3M12 2v3M2.5 7h13"/></>}
    {label === "Agenda & Sessions" && <><circle cx="9" cy="9" r="6.5"/><path d="M9 5v4l2.5 1.5"/></>}
    {label === "Speakers & Exhibitors" && <><rect x="6" y="2.5" width="6" height="8" rx="3"/><path d="M3.5 8.5a5.5 5.5 0 0 0 11 0M9 14v2M6.5 16h5"/></>}
    {label === "Registration & Attendees" && <><circle cx="7" cy="6" r="2.5"/><path d="M2.5 15v-1a4.5 4.5 0 0 1 9 0v1M12.5 4a2.5 2.5 0 0 1 0 5M14 11a3.5 3.5 0 0 1 2 3v1"/></>}
    {label === "Tickets & Orders" && <><path d="M2.5 5h13v2.5a2 2 0 0 0 0 4V14h-13v-2.5a2 2 0 0 0 0-4zM9 6.5v1M9 11v1"/></>}
    {label === "Check-in" && <><path d="M6 2.5H4a1.5 1.5 0 0 0-1.5 1.5v2M12 2.5h2A1.5 1.5 0 0 1 15.5 4v2M2.5 12v2A1.5 1.5 0 0 0 4 15.5h2M12 15.5h2a1.5 1.5 0 0 0 1.5-1.5v-2M6 9h6"/></>}
    {label === "News & Editorial" && <><rect x="3" y="2.5" width="11" height="13" rx="1.5"/><path d="M6 6h5M6 9h5M6 12h3M1.5 5v11h10"/></>}
    {label === "Notifications" && <><path d="M14 7a5 5 0 0 0-10 0c0 5-1.5 5.5-1.5 6.5h13C15.5 12.5 14 12 14 7ZM7 16h4"/></>}
    {label === "AI Copilot" && <path d="m9 1.8 1.4 5 5 2-5 1.5-1.4 5-1.5-5-5-1.5 5-2z"/>}
    {label === "AI Matchmaking" && <><path d="m4 13 8-8M7 5h5v5"/><path d="M3 15h12"/></>}
    {label === "Reports & Analytics" && <><path d="M3 15V8M7 15V4M11 15v-5M15 15V2.5M2 15.5h14"/></>}
    {label === "Roles & Audit" && <><path d="M9 2 15 4v4.5c0 3.5-2.4 5.8-6 7.5-3.6-1.7-6-4-6-7.5V4z"/><path d="m6.5 8.5 1.7 1.7 3.5-3.5"/></>}
    {label === "Settings" && <><circle cx="9" cy="9" r="2.5"/><path d="M9 2v2M9 14v2M2 9h2m10 0h2M4.1 4.1l1.4 1.4m7 7 1.4 1.4m0-9.8-1.4 1.4m-7 7-1.4 1.4"/></>}
  </svg>;
}

export function AdminShell({ children, activePage, showEventSwitcher = true }: { children: ReactNode; activePage: string; showEventSwitcher?: boolean }) {
  return <main className="dashboard-shell min-h-screen bg-[#f7f9fb] text-[#172b4d]">
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-[264px] flex-col border-r border-[#1685ff] bg-[#0b1f45] text-white lg:flex">
      <a href="/dashboard" aria-label="TX EVENTS dashboard" className="flex h-[75px] w-[76px] shrink-0 flex-col items-start gap-0 pt-[18px] pb-[9px] pl-[10px]">
        <Image src="/images/logo.png" alt="TX EVENTS" width={66} height={48} priority className="h-[48px] w-[66px] shrink-0 object-contain" />
      </a>
      <nav className="dashboard-nav mt-2 flex-1 overflow-y-auto px-[14px] pb-5">
        {navGroups.map((group) => <div key={group.title} className="mb-3">
          <p className="mb-2 px-3 text-[10.5px] font-bold tracking-[.08em] text-[#7890b3]">{group.title}</p>
          {group.links.map(([label, href]) => <a key={label} href={href} aria-current={activePage === label ? "page" : undefined} className={`mb-0.5 flex h-[40px] items-center gap-3 rounded-md px-3 text-[14px] leading-[17px] transition hover:bg-white/10 ${activePage === label ? "bg-white/[.12] font-bold text-white" : "text-[#cfdaea]"}`}>
            <NavIcon label={label}/>{label}{label === "News & Editorial" && <span className="ml-auto grid h-[17px] w-[17px] place-items-center rounded-full bg-white text-[9px] font-bold text-[#0b1f45]">3</span>}
          </a>)}
        </div>)}
      </nav>
      <a href="#help" className="m-[10px] rounded-lg bg-[#1b3158] p-3 text-[10px]"><span className="block font-semibold">Need help?</span><span className="mt-1 block text-[#91a3bf]">Guides for organizers and staff</span></a>
    </aside>
    <div className="lg:pl-[264px]">
      <header className="dashboard-topbar">
        <div className="toolbar-left">
          <a href="/dashboard" aria-label="TX EVENTS dashboard" className="mobile-brand"><Image src="/images/logo.png" alt="TX EVENTS" width={66} height={48} className="h-[36px] w-[48px] object-contain"/></a>
          {showEventSwitcher && <button className="event-switcher" type="button"><span className="current-event-dot" aria-hidden="true"/><span className="event-label-group"><span className="current-event-label">Current event</span><span className="current-event-name">Future Founders Summit 2026</span></span><svg aria-hidden="true" className="event-chevron" viewBox="0 0 16 16" fill="none"><path d="m3.5 6 4.5 4 4.5-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></button>}
          <ToolbarSearch />
        </div>
        <div className="toolbar-actions">
          <button className="toolbar-icon-button" aria-label="Help" type="button"><svg aria-hidden="true" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7.3" stroke="currentColor" strokeWidth="1.5"/><path d="M6.9 6.6a2.2 2.2 0 1 1 3.7 1.6c-1 .9-1.6 1.2-1.6 2.4M9 13.2h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg></button>
          <button className="toolbar-icon-button notification-button" aria-label="Notifications" type="button"><svg aria-hidden="true" viewBox="0 0 18 18" fill="none"><path d="M14.2 6.9a5.2 5.2 0 0 0-10.4 0c0 6-2 6-2 7.2h14.4c0-1.2-2-1.2-2-7.2ZM7 16h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg><i aria-hidden="true"/></button>
          <div className="profile-card"><span className="profile-avatar">SM</span><span className="profile-label"><b>Sara Mahmoud</b><small>Organizer owner</small></span></div>
        </div>
      </header>
      <div className="mx-auto max-w-[1600px] px-[15px] pb-10 pt-6 sm:px-6 lg:px-8">{children}</div>
    </div>
  </main>;
}
