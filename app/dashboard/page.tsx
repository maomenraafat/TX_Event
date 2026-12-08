import { AdminShell } from "../components/admin-shell";
import { ActionButton } from "../components/action-button";



const stats = [
  { name: "Registrations", value: "2,480", change: "+12%", note: "vs previous 7 days", icon: "people", tint: "blue" },
  { name: "Purchases", value: "1,932", change: "+8%", note: "paid orders · EGP 1.24M", icon: "cart", tint: "cyan" },
  { name: "Admissions", value: "1,284", change: "61%", note: "of 2,105 active tickets", icon: "door", tint: "slate" },
  { name: "Scans", value: "1,368", change: "84 denied", note: "all attempts · Day 1", icon: "scan", tint: "purple" },
  { name: "Meeting conversion", value: "63%", change: "198 / 312", note: "accepted + requested", icon: "link", tint: "slate" },
  { name: "Content activity", value: "18.4k", change: "+3 today", note: "news views", icon: "eye", tint: "cyan" },
];

const sessions = [
  ["10:00", "Opening keynote: AI in events", "Hall A", "1,180 / 1,200", "Live", "95%"],
  ["10:45", "Scaling startup ops", "Room 2", "96 / 120", "Next", "72%"],
  ["11:30", "Investor panel: Series A", "Room 4", "Full", "Waitlist", "100%"],
  ["12:15", "Hands-on: event analytics", "Lab 1", "18 / 30", "Scheduled", "45%"],
];

const actions = ["Add session", "Add speaker", "Create pass type", "Post news", "Send notification", "Export attendee list"];
const activity = [
  ["SM", "Sara M.", "published \u201cDay 1 parking update\u201d", "2 min"],
  ["SY", "System", "processed refund for order #10482", "8 min"],
  ["OK", "Omar K.", "moved \u201cInvestor panel\u201d to Room 4", "25 min"],
  ["CI", "Check-in", "device Gate B-02 went offline", "31 min"],
  ["LA", "Lina A.", "added 3 speakers to Startup track", "1 h"],
];

function StatIcon({ name }: { name: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" style={{ display: "block", width: 20, height: 20, maxWidth: 20 }} fill="none">
      {name === "people" && <g {...common}><path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20"/><circle cx="10" cy="7.5" r="3.5"/><path d="M16 4.3a3.5 3.5 0 0 1 0 6.8M17 15h1.5a2.5 2.5 0 0 1 2.5 2.5V20"/></g>}
      {name === "cart" && <g {...common}><path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.5L21 8H6"/><circle cx="9.5" cy="20" r="1"/><circle cx="17" cy="20" r="1"/></g>}
      {name === "door" && <g {...common}><path d="M5 21h14M7 21V4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V21M17 7h2.5A1.5 1.5 0 0 1 21 8.5V21"/><path d="M13 12v.01"/></g>}
      {name === "scan" && <g {...common}><path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3M7 12h10"/></g>}
      {name === "link" && <g {...common}><path d="M10 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.7M14 10.5a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 19.2l1.7-1.7"/></g>}
      {name === "eye" && <g {...common}><path d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></g>}
    </svg>
  );
}

export default function DashboardPage() {
  return (
    <AdminShell activePage="Dashboard">
          <div className="dashboard-intro">
            <div className="dashboard-greeting">
              <h1>Good afternoon, Nada</h1>
              <p>Future Founders Summit 2026 · Day 1 of 3 · live · updated 14:32</p>
            </div>
            <div className="dashboard-intro-actions">
              <ActionButton variant="secondary" width={124} icon={<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3.5" width="12" height="11" rx="1.5"/><path d="M5 2v3M11 2v3M2 6.5h12"/></svg>}>Last 7 days</ActionButton>
              <ActionButton variant="primary" width={140} icon={<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M8 1.8v8.4m0 0 3.2-3.1M8 10.2 4.8 7.1M2.2 10.5v3.2c0 .5.4.8.8.8h10c.5 0 .8-.3.8-.8v-3.2"/></svg>}>Export report</ActionButton>
            </div>
          </div>
          <section className="event-banner" aria-label="Current event status">
            <div className="event-banner-copy">
              <div className="event-banner-title-line">
                <h2>Future Founders Summit 2026</h2>
                <span className="event-open-status"><i aria-hidden="true" />Open</span>
              </div>
              <p>12–14 Mar 2026 · Cairo International Convention Center · GMT+2 · EN / AR</p>
            </div>
            <div className="event-banner-details">
              <div className="event-metric event-day"><span>EVENT DAY</span><strong>Day 1 of 3</strong></div>
              <div className="event-metric ticket-sales"><span>TICKET SALES</span><strong>On sale</strong></div>
              <div className="event-metric ai-copilot"><span>AI COPILOT</span><strong>On</strong></div>
              <div className="event-metric ai-matchmaking"><span>AI MATCHMAKING</span><strong>On</strong></div>
              <button className="manage-event-button" type="button">Manage event</button>
            </div>
          </section>

          <section className="kpi-grid" aria-label="Event overview" style={{ display: "grid", width: "100%", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 20, marginBottom: 20 }}>
            {stats.map((stat) => {
              const badgeTone = stat.change.includes("denied") ? "error" : stat.name === "Admissions" || stat.name === "Meeting conversion" ? "neutral" : "success";
              const iconTone = stat.tint === "cyan"
                ? { backgroundColor: "#d6f4f6", color: "#0093a2" }
                : stat.tint === "purple"
                  ? { backgroundColor: "#ebdcf0", color: "#762d8c" }
                  : stat.tint === "slate"
                    ? { backgroundColor: "#e3e8ef", color: "#0a3f8b" }
                    : { backgroundColor: "rgba(10, 63, 139, .08)", color: "#0a3f8b" };
              const badgeColors = badgeTone === "error"
                ? { backgroundColor: "#fee2e2", color: "#dc2626" }
                : badgeTone === "neutral"
                  ? { backgroundColor: "#f0f3f7", color: "#36405a" }
                  : { backgroundColor: "#DCFCE7", color: "#166534" };
              return (
                <article key={stat.name} className="kpi-card" style={{ display: "grid", minWidth: 0, boxSizing: "border-box", height: 165, gridTemplateRows: "40px 36px 15px", rowGap: 14, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15, 23, 41, .04)" }}>
                  <div className="kpi-heading" style={{ display: "flex", minWidth: 0, height: 40, alignItems: "center", gap: 12 }}>
                    <span className={`kpi-icon ${stat.tint}`} style={{ display: "grid", width: 40, height: 40, flex: "0 0 40px", placeItems: "center", borderRadius: 10, ...iconTone }}><StatIcon name={stat.icon} /></span>
                    <span className="kpi-name" style={{ overflow: "hidden", color: "#677189", fontSize: 14, fontWeight: 500, lineHeight: "17px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{stat.name}</span>
                  </div>
                  <div className="kpi-value-row" style={{ display: "flex", minWidth: 0, height: 36, alignItems: "center", gap: 8 }}>
                    <strong style={{ color: "#0b1f45", fontSize: 30, fontWeight: 700, lineHeight: "36px", whiteSpace: "nowrap" }}>{stat.value}</strong>
                    <span className={`kpi-badge ${badgeTone}`} style={{ display: "inline-flex", minHeight: 20, flex: "0 0 auto", alignItems: "center", justifyContent: "center", borderRadius: 999, padding: "3px 8px", fontSize: 12, fontWeight: 700, lineHeight: "14px", whiteSpace: "nowrap", ...badgeColors }}>{stat.change}</span>
                  </div>
                  <p className="kpi-note" style={{ overflow: "hidden", height: 15, margin: 0, color: "#677189", fontSize: 12.5, fontWeight: 400, lineHeight: "15px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{stat.note}</p>
                </article>
              );
            })}
          </section>

          <section className="mb-5 grid grid-cols-1 gap-5 xl:grid-cols-[712px_minmax(0,1fr)]">
            <article className="registrations-chart-card" aria-label="Registrations and ticket sales" style={{ display: "grid", boxSizing: "border-box", width: "100%", height: 378, gridTemplateRows: "36px 15px 220px", rowGap: 16, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15, 23, 41, .04)" }}>
              <header style={{ display: "flex", width: "100%", height: 36, alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                <div style={{ display: "grid", height: 36, alignContent: "start", gap: 2 }}>
                  <h2 style={{ width: "max-content", height: 19, margin: 0, color: "#101828", fontSize: 16, fontWeight: 700, lineHeight: "19px", whiteSpace: "nowrap" }}>Registrations &amp; ticket sales</h2>
                  <p style={{ width: 95, height: 15, margin: 0, color: "#677189", fontSize: 12.5, fontWeight: 400, lineHeight: "15px" }}>Daily &middot; last 30 days</p>
                </div>
                <a href="#registration-report" style={{ display: "inline-flex", width: 87, height: 16, alignItems: "center", gap: 6, color: "#9A460E", fontSize: 13, fontWeight: 700, lineHeight: "16px", textDecoration: "none", whiteSpace: "nowrap" }}>View report <span aria-hidden="true">&rarr;</span></a>
              </header>
              <div className="chart-legend" style={{ display: "flex", width: 180, height: 15, alignItems: "center", gap: 18 }}>
                <span style={{ display: "inline-flex", height: 15, alignItems: "center", gap: 8, color: "#36405a", fontSize: 12.5, lineHeight: "15px", whiteSpace: "nowrap" }}><i style={{ width: 8, height: 8, borderRadius: "50%", background: "#0a3f8b" }} />Registrations</span>
                <span style={{ display: "inline-flex", height: 15, alignItems: "center", gap: 8, color: "#36405a", fontSize: 12.5, lineHeight: "15px", whiteSpace: "nowrap" }}><i style={{ width: 8, height: 8, borderRadius: "50%", background: "#00b2c2" }} />Tickets sold</span>
              </div>
              <svg viewBox="0 0 666 220" preserveAspectRatio="none" role="img" aria-label="Line chart comparing registrations and tickets sold over the last 30 days" style={{ display: "block", width: "100%", height: 220 }}>
                <defs><linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0a3f8b" stopOpacity=".16"/><stop offset="1" stopColor="#0a3f8b" stopOpacity="0"/></linearGradient></defs>
                <path d="M38 180H650M38 143H650M38 106H650M38 69H650M38 32H650" stroke="#e3e8ef" strokeWidth="1"/>
                <path d="M38 132 94 115 150 123 206 92 262 98 318 67 374 73 430 49 486 55 542 31 600 18V180H38Z" fill="url(#chart-fill)"/>
                <path d="M38 132 94 115 150 123 206 92 262 98 318 67 374 73 430 49 486 55 542 31 600 18" fill="none" stroke="#0a3f8b" strokeWidth="2.5"/>
                <path d="M38 103 94 94 150 99 206 79 262 85 318 54 374 59 430 38 486 42 542 24 600 15" fill="none" stroke="#00b2c2" strokeDasharray="6 5" strokeWidth="2.5"/>
                <circle cx="588" cy="44" r="5" fill="#fff" stroke="#0a3f8b" strokeWidth="2.5"/>
                <rect x="488" y="0" width="120" height="48" rx="8" fill="#0b1f45"/><text x="499" y="19" fill="#fff" fontSize="11" fontFamily="var(--font-tajawal), sans-serif">11 Mar</text><text x="499" y="36" fill="#fff" fontSize="12" fontWeight="700" fontFamily="var(--font-tajawal), sans-serif">142 registrations</text>
                <g fill="#677189" fontSize="11" fontFamily="var(--font-tajawal), sans-serif"><text x="0" y="184">0</text><text x="0" y="147">40</text><text x="0" y="110">80</text><text x="0" y="73">120</text><text x="0" y="36">160</text><text x="0" y="216">12 Feb</text><text x="143" y="216">19 Feb</text><text x="286" y="216">26 Feb</text><text x="429" y="216">5 Mar</text><text x="555" y="216">12 Mar</text></g>
              </svg>
            </article>
            <article aria-label="Scans by decision code" style={{ display: "grid", boxSizing: "border-box", width: "100%", maxWidth: 380, height: 288, gridTemplateRows: "36px 132px 42px", rowGap: 16, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15, 23, 41, .04)" }}>
              <header style={{ display: "flex", width: "100%", height: 36, alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
                <div style={{ display: "grid", height: 36, alignContent: "start", gap: 2 }}>
                  <h2 style={{ width: "max-content", height: 19, margin: 0, color: "#101828", fontSize: 16, fontWeight: 700, lineHeight: "19px", whiteSpace: "nowrap" }}>Scans by decision code</h2>
                  <p style={{ height: 15, margin: 0, color: "#677189", fontSize: 12.5, fontWeight: 400, lineHeight: "15px" }}>Live &middot; Day 1</p>
                </div>
                <a href="#scan-report" style={{ display: "inline-flex", height: 16, alignItems: "center", gap: 6, color: "#9A460E", fontSize: 13, fontWeight: 700, lineHeight: "16px", textDecoration: "none", whiteSpace: "nowrap" }}>Open <span aria-hidden="true">&rarr;</span></a>
              </header>
              <div style={{ display: "flex", width: "100%", height: 132, alignItems: "center", gap: 20 }}>
                <div role="img" aria-label="94 percent valid scans" style={{ display: "grid", width: 132, height: 132, flex: "0 0 132px", placeItems: "center", borderRadius: "50%", background: "conic-gradient(#9A460E 0deg 338.4deg, #f59e0b 338.4deg 349.9deg, #641b7a 349.9deg 358deg, #00b2c2 358deg 360deg)" }}>
                  <div style={{ display: "grid", width: 92, height: 92, placeItems: "center", borderRadius: "50%", background: "#fff", textAlign: "center" }}><span><strong style={{ display: "block", color: "#0b1f45", fontSize: 22, fontWeight: 700, lineHeight: "26px" }}>94%</strong><small style={{ color: "#677189", fontSize: 11, lineHeight: "14px" }}>valid</small></span></div>
                </div>
                <ul style={{ display: "grid", width: 182, height: 94, flex: "0 0 182px", alignContent: "space-between", margin: 0, padding: 0, listStyle: "none" }}>
                  {[["#9A460E", "Valid entry", "1,284"], ["#f59e0b", "Duplicate", "41"], ["#641b7a", "Wrong zone / event", "32"], ["#00b2c2", "Revoked \u00b7 quota", "11"]].map(([color, label, value]) => <li key={label} style={{ display: "flex", height: 15, alignItems: "center", gap: 8, color: "#36405a", fontSize: 12.5, lineHeight: "15px", whiteSpace: "nowrap" }}><i aria-hidden="true" style={{ width: 8, height: 8, flex: "0 0 8px", borderRadius: "50%", background: color }} /><span style={{ flex: "1 1 auto" }}>{label}</span><strong style={{ color: "#101828", fontSize: 12.5, fontWeight: 700 }}>{value}</strong></li>)}
                </ul>
              </div>
              <div style={{ display: "flex", width: "100%", height: 42, alignItems: "center", gap: 10, borderRadius: 10, background: "#fff5e0", padding: "0 12px", color: "#36405a", fontSize: 12.5, lineHeight: "16px", whiteSpace: "nowrap" }}>
                <svg aria-hidden="true" viewBox="0 0 18 18" fill="none" style={{ width: 18, height: 18, flex: "0 0 18px" }}><path d="M1 6.5a12 12 0 0 1 16 0M4 9.5a7.5 7.5 0 0 1 10 0M7 12.5a3 3 0 0 1 4 0M9 15.5h.01" stroke="#c77700" strokeWidth="1.5" strokeLinecap="round" /></svg>
                <span>2 devices offline &middot; 37 scans queued &middot; 3 conflicts</span>
              </div>
            </article>
          </section>

          <section className="mb-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,712px)_minmax(0,380px)]">
            <article id="agenda" aria-label="Upcoming sessions" style={{ display: "grid", boxSizing: "border-box", width: "100%", minHeight: 335, alignContent: "start", gridTemplateRows: "36px auto", rowGap: 4, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15, 23, 41, .04)" }}>
              <header style={{ display: "flex", height: 36, alignItems: "flex-start", justifyContent: "space-between" }}>
                <div style={{ display: "grid", gap: 2 }}><h2 style={{ margin: 0, color: "#101828", fontSize: 16, fontWeight: 700, lineHeight: "19px" }}>Upcoming sessions</h2><p style={{ margin: 0, color: "#677189", fontSize: 12.5, lineHeight: "15px" }}>Next 3 hours · proposed widget</p></div>
                <a href="#agenda" style={{ display: "inline-flex", width: 91, height: 16, alignItems: "center", gap: 8, color: "#9A460E", fontSize: 13, fontWeight: 700, lineHeight: "16px", textDecoration: "none", whiteSpace: "nowrap" }}>View agenda <span aria-hidden="true">&rarr;</span></a>
              </header>
              <div style={{ width: "100%", minWidth: 0 }}>
                <div style={{ display: "grid", height: 45, gridTemplateColumns: "70px minmax(170px, 1.6fr) minmax(72px, 1fr) minmax(112px, 1.1fr) 100px", alignItems: "center", borderBottom: "1px solid #e3e8ef", color: "#677189", fontSize: 10.5, fontWeight: 700, letterSpacing: ".06em" }}>
                  {["TIME", "SESSION", "ROOM", "CAPACITY", "STATUS"].map((heading) => <span key={heading}>{heading}</span>)}
                </div>
                {sessions.map(([time, title, room, capacity, status, progress]) => <div key={title} style={{ display: "grid", minHeight: 55, gridTemplateColumns: "70px minmax(170px, 1.6fr) minmax(72px, 1fr) minmax(112px, 1.1fr) 100px", alignItems: "center", borderBottom: "1px solid #e9eef4", color: "#36405a", fontSize: 13 }}>
                  <strong style={{ color: "#36405a", fontSize: 13, fontWeight: 700 }}>{time}</strong>
                  <strong style={{ overflow: "hidden", color: "#101828", fontSize: 14, fontWeight: 700, textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</strong>
                  <span>{room}</span>
                  <span style={{ display: "grid", width: 126, gap: 5, color: "#36405a", fontSize: 12, lineHeight: "14px" }}><span>{capacity}</span><i style={{ display: "block", width: 126, height: 6, overflow: "hidden", borderRadius: 999, background: "#e3e8ef" }}><i style={{ display: "block", width: progress, height: 6, borderRadius: 999, background: status === "Waitlist" ? "#f5a623" : "#0a3f8b" }} /></i></span>
                  <span style={{ display: "inline-flex", width: "max-content", alignItems: "center", gap: 5, borderRadius: 999, background: status === "Live" ? "#DCFCE7" : status === "Next" ? "#00b2c2" : status === "Waitlist" ? "#fff2d9" : "#f0f3f7", padding: "4px 10px", color: status === "Live" ? "#166534" : status === "Next" ? "#0b1f45" : "#36405a", fontSize: 12, fontWeight: 700, lineHeight: "14px" }}>{status === "Live" && <i style={{ width: 8, height: 8, borderRadius: "50%", background: "#9A460E" }} />}{status}</span>
                </div>)}
              </div>
            </article>
            <article aria-label="Quick actions" style={{ display: "grid", boxSizing: "border-box", width: "100%", height: 466, alignContent: "start", gridTemplateRows: "36px repeat(6, 54px)", rowGap: 10, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15, 23, 41, .04)" }}>
              <header style={{ display: "grid", height: 36, alignContent: "start", gap: 2 }}><h2 style={{ margin: 0, color: "#101828", fontSize: 16, fontWeight: 700, lineHeight: "19px" }}>Quick actions</h2><p style={{ margin: 0, color: "#677189", fontSize: 12.5, lineHeight: "15px" }}>Proposed widget</p></header>
              {actions.map((action, index) => {
                const tones = [{ bg: "#edf2f8", fg: "#0a3f8b" }, { bg: "#d9f4f6", fg: "#0093a2" }, { bg: "#dfe7f1", fg: "#0a3f8b" }, { bg: "#ecdeef", fg: "#762d8c" }, { bg: "#edf2f8", fg: "#0a3f8b" }, { bg: "#d9f4f6", fg: "#0093a2" }][index];
                return <button key={action} type="button" aria-label={action} style={{ display: "flex", boxSizing: "border-box", width: "100%", height: 54, alignItems: "center", gap: 12, border: "1px solid #e3e8ef", borderRadius: 10, background: "#fff", padding: "10px 12px", color: "#101828", textAlign: "left", fontSize: 14, fontWeight: 500, cursor: "pointer" }}>
                  <span style={{ display: "grid", width: 34, height: 34, flex: "0 0 34px", placeItems: "center", borderRadius: 9, background: tones.bg, color: tones.fg }}><svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{index === 0 && <><circle cx="10" cy="10" r="7.2"/><path d="M10 5.8v4.4l2.8 1.8"/></>}{index === 1 && <><rect x="7" y="2.5" width="6" height="10" rx="3"/><path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5M7.5 17.5h5"/></>}{index === 2 && <><path d="M3 6.5h14v3a2 2 0 0 0 0 4v2H3v-2a2 2 0 0 0 0-4z"/><path d="M10 8.5v5"/></>}{index === 3 && <><rect x="4" y="3" width="12" height="14" rx="1.5"/><path d="M7 6h6M7 9h6M7 12h4M2 6v12h11"/></>}{index === 4 && <><path d="M15 7a5 5 0 0 0-10 0c0 5.2-1.7 5.7-1.7 7h13.4C16.7 12.7 15 12.2 15 7ZM8 17h4"/></>}{index === 5 && <><path d="M10 2.5v10M6.5 9.5 10 13l3.5-3.5M3 13v3.5h14V13"/></>}</svg></span>
                  <span style={{ flex: "1 1 auto" }}>{action}</span><span aria-hidden="true" style={{ color: "#677189", fontSize: 20, fontWeight: 400, lineHeight: "24px" }}>+</span>
                </button>;
              })}
            </article>
          </section>

          <section className="mb-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
            <article aria-label="Meeting activity" style={{ display: "grid", boxSizing: "border-box", width: "100%", height: 328, alignContent: "start", gridTemplateRows: "36px 64px 156px", rowGap: 12, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15, 23, 41, .04)" }}>
              <header style={{ display: "flex", height: 36, justifyContent: "space-between", alignItems: "flex-start" }}><div style={{ display: "grid", gap: 2 }}><h2 style={{ margin: 0, color: "#101828", fontSize: 16, fontWeight: 700, lineHeight: "19px" }}>Meeting activity</h2><p style={{ margin: 0, color: "#677189", fontSize: 12.5, lineHeight: "15px" }}>Conversion 63% · AI Matchmaking</p></div><a href="#meeting-report" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#9A460E", fontSize: 13, fontWeight: 700, lineHeight: "16px", textDecoration: "none", whiteSpace: "nowrap" }}>View report <span aria-hidden="true">&rarr;</span></a></header>
              <div style={{ display: "grid", height: 64, gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 12 }}>
                {[["Requested", "312"], ["Accepted", "198"], ["Declined", "41"], ["Cancelled", "22"]].map(([label, value]) => <div key={label} style={{ display: "grid", boxSizing: "border-box", height: 64, alignContent: "center", gap: 2, borderRadius: 10, background: "#f0f3f7", padding: "10px 14px" }}><span style={{ color: "#677189", fontSize: 12, fontWeight: 500, lineHeight: "14px" }}>{label}</span><strong style={{ color: "#0b1f45", fontSize: 20, fontWeight: 700, lineHeight: "24px" }}>{value}</strong></div>)}
              </div>
              <div role="img" aria-label="Meeting activity by day, 5 to 12 March" style={{ display: "flex", height: 156, alignItems: "flex-end", justifyContent: "space-between", gap: 12, padding: "0 10px" }}>
                {[[42, "5 Mar"], [62, "6 Mar"], [52, "7 Mar"], [82, "8 Mar"], [70, "9 Mar"], [100, "10 Mar"], [58, "11 Mar"], [74, "12 Mar"]].map(([height, day], index) => <div key={day} style={{ display: "flex", height: "100%", minWidth: 0, flex: "1 1 0", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: 6 }}><i style={{ display: "block", width: "100%", maxWidth: 28, height: `${Number(height) * 1.3}px`, borderRadius: "6px 6px 0 0", background: index === 5 ? "#0a3f8b" : "#dfcfe4" }} /><span style={{ color: "#677189", fontSize: 10.5, lineHeight: "13px", whiteSpace: "nowrap" }}>{day}</span></div>)}
              </div>
            </article>
            <article aria-label="Recent activity" style={{ display: "grid", boxSizing: "border-box", width: "100%", minHeight: 362, alignContent: "start", gridTemplateRows: "36px auto", rowGap: 12, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15, 23, 41, .04)" }}>
              <header style={{ display: "flex", height: 36, justifyContent: "space-between", alignItems: "flex-start" }}><div style={{ display: "grid", gap: 2 }}><h2 style={{ margin: 0, color: "#101828", fontSize: 16, fontWeight: 700, lineHeight: "19px" }}>Recent activity</h2><p style={{ margin: 0, color: "#677189", fontSize: 12.5, lineHeight: "15px" }}>From audit log · proposed widget</p></div><a href="#audit-log" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#9A460E", fontSize: 13, fontWeight: 700, lineHeight: "16px", textDecoration: "none", whiteSpace: "nowrap" }}>View audit log <span aria-hidden="true">&rarr;</span></a></header>
              <div style={{ display: "grid", gridTemplateRows: "repeat(5, 36px)", rowGap: 22 }}>
                {activity.map(([initials, name, description, time], index) => <div key={`${name}-${time}`} style={{ display: "flex", minWidth: 0, height: 36, alignItems: "center", gap: 12 }}><span style={{ display: "grid", width: 34, height: 34, flex: "0 0 34px", placeItems: "center", borderRadius: "50%", background: "#f0f3f7", fontSize: 10, fontWeight: 700, color: initials === "SY" || initials === "CI" ? "#36405a" : "#0a3f8b" }}>{initials}</span><p style={{ overflow: "hidden", flex: "1 1 auto", margin: 0, color: "#36405a", fontSize: 13.5, lineHeight: "20px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}><strong style={{ color: "#101828", fontWeight: 700 }}>{name}</strong> {description}</p><time style={{ flex: "0 0 auto", color: "#677189", fontSize: 12, lineHeight: "14px" }}>{time}</time></div>)}
              </div>
            </article>
          </section>
          <footer className="py-5 text-center text-[9px] text-slate-400">TX EVENTS · Future Founders Summit 2026</footer>
    </AdminShell>
  );
}

