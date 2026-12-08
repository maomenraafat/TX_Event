import Link from "next/link";

const reports = [
  { title: "Registrations", detail: "registration_started / completed by day and pass", href: "/reports/registrations", icon: "users" },
  { title: "Purchases", detail: "order_paid / refunded, revenue by pass", href: "/tickets/orders", icon: "ticket" },
  { title: "Admissions & scans", detail: "scan_accepted / denied by decision code and zone", href: "/check-in", icon: "scan" },
  { title: "Meetings", detail: "requested, accepted, completed; match impressions (AIM-012)", href: "/ai-matchmaking", icon: "link" },
  { title: "News & content", detail: "news_view / click by item and feed", href: "/news", icon: "file" },
  { title: "AI usage", detail: "copilot_query / success / fallback", href: "/ai-copilot", icon: "spark" },
];

const exports = [
  ["Registrations · 12 Mar", "Lina A.", "2,480", "Phone", "Ready", "in 23 h"],
  ["Orders · March", "Lina A.", "1,932", "Payment refs", "Ready", "in 5 h"],
  ["Scans · Day 1", "Sara M.", "1,368", "—", "Processing", "—"],
];

function ReportIcon({ kind }: { kind: string }) {
  const common = { viewBox: "0 0 20 20", width: 18, height: 18, fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg aria-hidden="true" {...common}>
    {kind === "users" && <><circle cx="7" cy="7" r="3"/><path d="M1.8 17v-1a5.2 5.2 0 0 1 10.4 0v1M13 4.5a3 3 0 0 1 0 5.8M15 12a4 4 0 0 1 3.2 4v1"/></>}
    {kind === "ticket" && <><path d="M3 5h14v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V5Z"/><path d="M8 7v6"/></>}
    {kind === "scan" && <><path d="M7 3H5a2 2 0 0 0-2 2v2M13 3h2a2 2 0 0 1 2 2v2M17 13v2a2 2 0 0 1-2 2h-2M3 13v2a2 2 0 0 0 2 2h2"/><path d="M7 10h6"/></>}
    {kind === "link" && <><path d="M8 12a4 4 0 0 0 5.7 0l2-2A4 4 0 0 0 10 4.3L8.8 5.5"/><path d="M12 8a4 4 0 0 0-5.7 0l-2 2A4 4 0 0 0 10 15.7l1.2-1.2"/></>}
    {kind === "file" && <><path d="M5 2.5h7l4 4v11H5z"/><path d="M12 2.5v4h4"/></>}
    {kind === "spark" && <><path d="m10 2 1.3 5.2L16 9l-4.7 1.7L10 16l-1.3-5.3L4 9l4.7-1.8L10 2Z"/><path d="m16 13 .7 2.3L19 16l-2.3.7L16 19l-.7-2.3L13 16l2.3-.7L16 13Z"/></>}
  </svg>;
}

export default function ReportsHome() {
  return <main style={{ color: "#101828", fontFamily: "var(--font-tajawal),sans-serif" }}>
    <header style={{ display: "grid", gap: 5, margin: "0 0 24px" }}>
      <p style={{ margin: 0, color: "#677189", fontSize: 12, lineHeight: "18px" }}>Insights &amp; admin&nbsp; / &nbsp;Reports &amp; Analytics</p>
      <h1 style={{ margin: 0, color: "#0e1c3d", fontSize: 26, fontWeight: 700, lineHeight: "34px" }}>Reports &amp; Analytics</h1>
      <p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "22px" }}>Scoped to Future Founders Summit 2026 and your role. Each report publishes its metric definitions and de-duplication rules (§13.2).</p>
    </header>

    <section style={{ marginBottom: 22, border: "1px solid #e3e8ef", borderRadius: 15, background: "#fff", padding: "18px 20px", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <h2 style={{ margin: 0, color: "#0e1c3d", fontSize: 16, fontWeight: 700, lineHeight: "22px" }}>Reports</h2>
      <p style={{ margin: "4px 0 16px", color: "#7b879e", fontSize: 12, lineHeight: "18px" }}>Choose a report</p>
      <div className="reports-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 14 }}>
        {reports.map((report) => <Link key={report.title} href={report.href} className="report-choice-card" style={{ display: "grid", minHeight: 130, alignContent: "start", gap: 7, boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 12, background: "#fff", padding: 14, color: "inherit", textDecoration: "none", transition: "border-color 140ms ease, box-shadow 140ms ease, transform 140ms ease" }}>
          <span style={{ display: "grid", width: 36, height: 36, placeItems: "center", borderRadius: 10, background: "#f0f3f7", color: "#182f63" }}><ReportIcon kind={report.icon}/></span>
          <strong style={{ color: "#0e1c3d", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}>{report.title}</strong>
          <span style={{ minHeight: 18, color: "#475569", fontSize: 12, lineHeight: "18px" }}>{report.detail}</span>
          <span style={{ color: "#9a460e", fontSize: 13, fontWeight: 700, lineHeight: "18px" }}>Open&nbsp; →</span>
        </Link>)}
      </div>
      <style>{`@media(max-width:760px){.reports-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}}@media(max-width:480px){.reports-grid{grid-template-columns:1fr!important}}`}</style>
    </section>

    <section style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 15, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <div style={{ padding: "16px 20px 14px" }}><h2 style={{ margin: 0, color: "#0e1c3d", fontSize: 16, fontWeight: 700, lineHeight: "22px" }}>Recent exports</h2><p style={{ margin: "4px 0 0", color: "#7b879e", fontSize: 12, lineHeight: "18px" }}>Scoped, masked, audited (OP-006)</p></div>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 720, borderCollapse: "collapse", tableLayout: "fixed", textAlign: "left" }}><colgroup><col style={{ width: "23%" }}/><col style={{ width: "15%" }}/><col style={{ width: "11%" }}/><col style={{ width: "17%" }}/><col style={{ width: "16%" }}/><col style={{ width: "18%" }}/></colgroup><thead><tr>{["EXPORT", "REQUESTED BY", "ROWS", "MASKED FIELDS", "STATUS", "EXPIRES"].map((heading) => <th key={heading} style={{ height: 38, borderTop: "1px solid #e3e8ef", borderBottom: "1px solid #e3e8ef", background: "#f7f9fb", padding: "0 14px", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em", textAlign: "left", whiteSpace: "nowrap" }}>{heading}</th>)}</tr></thead><tbody>{exports.map((row) => <tr key={row[0]} style={{ height: 49, borderBottom: "1px solid #e3e8ef", color: "#36405a", fontSize: 12, lineHeight: "18px" }}>{row.map((cell, index) => <td key={index} style={{ overflow: "hidden", padding: "0 14px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{index === 4 ? <span style={{ display: "inline-flex", minHeight: 20, alignItems: "center", gap: 5, borderRadius: 999, background: cell === "Ready" ? "#dcfce7" : "#dbeafe", padding: "1px 9px", color: cell === "Ready" ? "#15803d" : "#2563eb", fontSize: cell === "Ready" ? 13 : 11, fontWeight: 700, lineHeight: cell === "Ready" ? "18px" : "16px" }}><i style={{ width: 5, height: 5, borderRadius: "50%", background: "currentColor" }}/>{cell}</span> : cell}</td>)}</tr>)}</tbody></table></div>
    </section>
  </main>;
}
