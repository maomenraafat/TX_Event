import type { CSSProperties } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { ActionButton } from "../../components/action-button";
import { AdminShell } from "../../components/admin-shell";
import { EventStatusBadge } from "../../components/event-status-badge";

const card: CSSProperties = {
  border: "1px solid #e3e8ef",
  borderRadius: 16,
  background: "#fff",
  padding: 16,
  boxShadow: "0 1px 3px rgba(15, 23, 41, .04)",
};
const greenLink = { color: "#4a7a07", fontSize: 13, fontWeight: 700, lineHeight: "16px", textDecoration: "none", whiteSpace: "nowrap" } as const;
const readiness = [
  ["ok", "Dates & time zone valid", "Required"],
  ["ok", "Pass types & rights complete (6)", "Required"],
  ["ok", "At least one venue published", "Proposed"],
  ["ok", "Legal notices EN / AR", "Proposed"],
  ["warning", "3 FAQ items missing Arabic", "Warning only"],
 ] as const;
const versions = [["v14", "Sara M.", "2 h ago", "published"], ["v13", "Omar K.", "5 h ago", "draft"], ["v12", "Sara M.", "1 d ago", "published"]] as const;
const venues = [
  ["Cairo Int’l Convention Center", "Cairo · 3 floors · 8 zones · 14 rooms", "published"],
  ["Startup Village tent", "Cairo · 1 floor · 2 zones · 3 rooms", "published"],
  ["Investor Lounge", "Cairo · 1 floor · 1 zone · 6 rooms", "draft"],
 ] as const;
const team = [
  ["SM", "Sara Mahmoud", "Organizer owner", "#edf2f8", "#0a3f8b"],
  ["OK", "Omar Khaled", "Event manager", "#d9f4f6", "#00a4b5"],
  ["LA", "Lina Adel", "Registration / finance", "#ecdeef", "#762d8c"],
  ["+12", "Gate / room staff", "Scanner app", "#e3e8ef", "#677189"],
 ] as const;

function MiniIcon({ name }: { name: "calendar" | "pin" | "globe" | "eye" | "edit" | "check" | "warning" }) {
  const shared = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" {...shared}>
    {name === "calendar" && <><rect x="2" y="3" width="12" height="11" rx="1.5"/><path d="M5 2v3M11 2v3M2 6.5h12"/></>}
    {name === "pin" && <><path d="M13 6.5c0 3.2-5 7-5 7s-5-3.8-5-7a5 5 0 1 1 10 0Z"/><circle cx="8" cy="6.5" r="1.5"/></>}
    {name === "globe" && <><circle cx="8" cy="8" r="6.3"/><path d="M2 8h12M8 1.7c1.7 1.7 2.5 3.8 2.5 6.3s-.8 4.6-2.5 6.3C6.3 12.6 5.5 10.5 5.5 8s.8-4.6 2.5-6.3Z"/></>}
    {name === "eye" && <><path d="M1.5 8s2.2-4 6.5-4 6.5 4 6.5 4-2.2 4-6.5 4S1.5 8 1.5 8Z"/><circle cx="8" cy="8" r="1.7"/></>}
    {name === "edit" && <path d="m9.5 2.5 4 4M3 13l2.8-.5 7.5-7.5a1.4 1.4 0 0 0-2-2l-7.5 7.5L3 13Z"/>}
    {name === "check" && <path d="m3.5 8.2 2.8 2.8 6.3-6.3"/>}
    {name === "warning" && <><circle cx="8" cy="8" r="6.2"/><path d="M8 4.5v4M8 11.2v.1"/></>}
  </svg>;
}

function PanelHeading({ title, subtitle, link, titleSize = 16, subtitleSize = 12.5 }: { title: string; subtitle?: string; link?: string; titleSize?: number; subtitleSize?: number }) {
  return <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
    <div><h2 style={{ margin: 0, color: "#101828", fontSize: titleSize, fontWeight: 700, lineHeight: `${Math.round(titleSize * 1.2)}px` }}>{title}</h2>{subtitle && <p style={{ margin: "2px 0 0", color: "#677189", fontSize: subtitleSize, lineHeight: `${Math.round(subtitleSize * 1.2)}px` }}>{subtitle}</p>}</div>
    {link && <a href="#" style={greenLink}>{link} <span aria-hidden="true">&rarr;</span></a>}
  </div>;
}

function EventOverview({ eventId }: { eventId: string }) {
  const isTargetEvent = eventId === "future-founders-summit-2026";
  const title = isTargetEvent ? "Future Founders Summit 2026" : eventId.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  return <>
    <div className="event-detail-header" style={{ marginBottom: 18 }}>
      <p style={{ width: 222, maxWidth: "100%", height: 16, overflow: "hidden", margin: "0 0 4px", color: "#677189", fontSize: 13, fontWeight: 500, lineHeight: "16px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><a href="/events" style={{ color: "inherit", textDecoration: "none" }}>Events</a> &nbsp;/&nbsp; {title}</p>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ width: 341, maxWidth: "100%", height: 31, overflow: "hidden", margin: 0, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "31px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</h1>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginTop: 7, color: "#677189", fontSize: 13.5, lineHeight: "16px" }}>
            <EventStatusBadge status="open"/>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><MiniIcon name="calendar"/>12-14 Mar 2026</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><MiniIcon name="pin"/>CICC · Cairo</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><MiniIcon name="globe"/>Africa/Cairo · EN / AR</span>
            <span>· Published v14 by Sara M., 2 h ago</span>
          </div>
        </div>
        <div style={{ display: "flex", flex: "0 0 auto", gap: 10 }}>
          <ActionButton variant="secondary" icon={<MiniIcon name="eye"/>}>Preview as pass</ActionButton>
          <Link href={`/events/${eventId}/edit`} style={{ textDecoration: "none" }}><ActionButton variant="primary" icon={<MiniIcon name="edit"/>}>Edit event</ActionButton></Link>
        </div>
      </div>
      <nav aria-label="Event sections" style={{ display: "flex", gap: 20, overflowX: "auto", marginTop: 13, borderBottom: "1px solid #e3e8ef" }}>
        {["Overview", "Venues & zones", "Tracks", "FAQ & info", "Localization & brand", "Legal", "Versions"].map((tab, index) => <a key={tab} href={index === 0 ? "#overview" : "#" + tab.toLowerCase().replaceAll(" ", "-")} aria-current={index === 0 ? "page" : undefined} style={{ flex: "0 0 auto", borderBottom: index === 0 ? "2px solid #7cbc0e" : "2px solid transparent", padding: "0 0 8px", color: index === 0 ? "#0b1f45" : "#677189", fontSize: 14, fontWeight: index === 0 ? 700 : 500, lineHeight: "17px", textDecoration: "none", whiteSpace: "nowrap" }}>{tab}</a>)}
      </nav>
    </div>

    <div id="overview" className="event-detail-content" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.8fr) minmax(250px, 1fr)", alignItems: "start", gap: 14 }}>
      <div style={{ display: "grid", alignContent: "start", gap: 14 }}>
        <section style={{ ...card, boxSizing: "border-box", height: 172, padding: 22 }}>
          <PanelHeading title="Event status" subtitle={"Draft \u2192 Published \u2192 Open \u2192 Closed \u2192 Archived (PL-006)"} link="Change status" titleSize={16} subtitleSize={12.5}/>
          <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(5, 1fr)", marginTop: 18 }}>
            <div aria-hidden="true" style={{ position: "absolute", top: 13, left: "10%", right: "10%", height: 2, background: "linear-gradient(to right, #0a3f8b 0%, #0a3f8b 50%, #e3e8ef 50%, #e3e8ef 100%)" }}/>
            {["Draft", "Published", "Open", "Closed", "Archived"].map((status, index) => <div key={status} style={{ zIndex: 1, display: "grid", justifyItems: "center", gap: 6, color: index === 2 ? "#0b1f45" : index < 2 ? "#36405a" : "#677189" }}>
              <span style={{ display: "grid", boxSizing: "border-box", width: 32, height: 32, placeItems: "center", border: index < 2 || index === 2 ? "2px solid #0a3f8b" : "2px solid #c2cad6", borderRadius: "50%", background: index < 2 || index === 2 ? "#0a3f8b" : "#fff", boxShadow: index === 2 ? "0 0 0 4px #dbeafe" : "none", color: "#fff", fontSize: 13, fontWeight: 700 }}>{index < 2 ? <MiniIcon name="check"/> : index + 1}</span>
              <span style={{ fontSize: 13, lineHeight: "16px", fontWeight: index === 2 ? 700 : 500 }}>{status}</span>
            </div>)}
          </div>
        </section>

        <section style={{ ...card, boxSizing: "border-box", height: 296, padding: 22 }}>
          <PanelHeading title="Event information" subtitle="Bilingual content with fallback (EV-004)" link="Edit"/>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 24, rowGap: 18, marginTop: 18 }}>
            {[["Name (English)", title], ["Name (Arabic)", "\u0642\u0645\u0629 \u0631\u0648\u0627\u062f \u0627\u0644\u0645\u0633\u062a\u0642\u0628\u0644 \u0662\u0660\u0662\u0666"], ["Event type", "Conference · Summit"], ["Organization", "Transformix Events"], ["Dates", "12-14 Mar 2026 · 09:00-18:00"], ["Time zone", "Africa/Cairo (GMT+2)"], ["Default language", "English · fallback Arabic"], ["Currency", "EGP — Egyptian pound"]].map(([label, value]) => <div key={label} style={{ minWidth: 0 }}><span style={{ display: "block", color: "#677189", fontSize: 12, lineHeight: "14px" }}>{label}</span><strong style={{ display: "block", overflow: "hidden", marginTop: 3, color: "#101828", fontSize: 15, fontWeight: 500, lineHeight: "18px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{value}</strong></div>)}
          </div>
        </section>

        <section style={{ ...card, boxSizing: "border-box", height: 283, padding: 22 }} className="event-venues-card">
          <PanelHeading title="Venues, floors & zones" subtitle="EV-001" link="Manage"/>
          <div style={{ display: "grid", gap: 6, marginTop: 6 }}>
            {venues.map(([venueName, detail, status]) => <div key={venueName} style={{ display: "flex", minHeight: 48, alignItems: "center", gap: 10, borderBottom: "1px solid #eef1f5", padding: "6px 0" }}>
              <span style={{ display: "grid", width: 34, height: 34, flex: "0 0 34px", placeItems: "center", borderRadius: 9, background: "#edf2f8", color: "#0a3f8b" }}><MiniIcon name="pin"/></span>
              <span style={{ display: "grid", minWidth: 0, flex: "1 1 auto", gap: 2 }}><strong style={{ overflow: "hidden", color: "#101828", fontSize: 14, fontWeight: 700, lineHeight: "17px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{venueName}</strong><small style={{ overflow: "hidden", color: "#677189", fontSize: 12.5, lineHeight: "15px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{detail}</small></span>
              <EventStatusBadge status={status === "published" ? "published" : "draft"}/>
            </div>)}
          </div>
        </section>
      </div>

      <div style={{ display: "grid", alignContent: "start", gap: 14 }}>
        <section style={{ ...card, boxSizing: "border-box", height: 292, padding: 22 }}>
          <PanelHeading title="Publish readiness" subtitle="Blocking checks (§4.1)" titleSize={16} subtitleSize={12.5}/>
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {readiness.map(([kind, label, detail]) => <div key={label} style={{ display: "flex", minHeight: 32, alignItems: "center", gap: 10 }}><span style={{ display: "grid", width: 26, height: 26, flex: "0 0 26px", placeItems: "center", borderRadius: "50%", background: kind === "ok" ? "#dcfce7" : "#fff2d9", color: kind === "ok" ? "#15803d" : "#c77700" }}><MiniIcon name={kind === "ok" ? "check" : "warning"}/></span><span style={{ display: "grid", minWidth: 0, gap: 1 }}><strong style={{ overflow: "hidden", color: "#101828", fontSize: 13.5, fontWeight: 500, lineHeight: "16px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</strong><small style={{ color: "#677189", fontSize: 12, lineHeight: "14px" }}>{detail}</small></span></div>)}
          </div>
        </section>

        <section style={{ ...card, padding: 16 }}>
          <PanelHeading title="Version history" subtitle="PL-005 · EV-006" link="View all"/>
          <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
            {versions.map(([version, author, age, status]) => <div key={version} style={{ display: "grid", gridTemplateColumns: "44px 1fr auto", alignItems: "center", gap: 8 }}><span style={{ display: "grid", width: 44, height: 28, placeItems: "center", borderRadius: 8, background: "#f0f3f7", color: "#0b1f45", fontSize: 12, lineHeight: "14px", fontWeight: 700 }}>{version}</span><span style={{ overflow: "hidden", color: "#36405a", fontSize: 13, lineHeight: "16px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{author} · {age}</span>{status === "published" ? <EventStatusBadge status="published"/> : <span style={{ borderRadius: 999, background: "#f0f3f7", padding: "4px 8px", color: "#36405a", fontSize: 12, lineHeight: "14px", fontWeight: 700, whiteSpace: "nowrap" }}>Draft edit</span>}</div>)}
          </div>
        </section>

        <section style={{ ...card, boxSizing: "border-box", height: 250, padding: 22 }}>
          <PanelHeading title="Team on this event" subtitle="Event-scoped roles" link="Manage"/>
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {team.map(([initials, name, role, bg, fg]) => <div key={name} style={{ display: "flex", minWidth: 0, alignItems: "center", gap: 8 }}><span style={{ display: "grid", width: 24, height: 24, flex: "0 0 24px", placeItems: "center", borderRadius: "50%", background: bg, color: fg, fontSize: 8, fontWeight: 700 }}>{initials}</span><strong style={{ overflow: "hidden", flex: "1 1 auto", color: "#101828", fontSize: 13.5, fontWeight: 700, lineHeight: "16px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</strong><span style={{ overflow: "hidden", color: "#677189", fontSize: 12.5, lineHeight: "15px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{role}</span></div>)}
          </div>
        </section>
      </div>
    </div>
  </>;
}

async function EventDetailsFromParams({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  return <EventOverview eventId={eventId}/>;
}

function EventDetailsFallback() {
  return <div role="status" aria-busy="true" style={{ minHeight: 360, display: "grid", placeItems: "center", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", color: "#677189", fontSize: 13 }}>Loading event details…</div>;
}

export default function EventDetailsPage({ params }: { params: Promise<{ eventId: string }> }) {
  return <AdminShell activePage="Events" showEventSwitcher={false}>
    <Suspense fallback={<EventDetailsFallback/>}>
      <EventDetailsFromParams params={params}/>
    </Suspense>
  </AdminShell>;
}
