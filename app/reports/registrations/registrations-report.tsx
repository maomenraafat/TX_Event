"use client";

import { useState } from "react";
import { ActionButton } from "../../components/action-button";

const reportTabs = ["Registrations", "Purchases", "Admissions & scans", "Meetings", "News", "AI usage"] as const;
type ReportTab = typeof reportTabs[number];
const metrics = [
  { title: "Started", value: "3,120", note: "registration_started", icon: "people" },
  { title: "Completed", value: "2,480", note: "registration_completed", badge: "79%", icon: "check" },
  { title: "Paid tickets", value: "1,932", note: "order_paid · de-duplicated", icon: "ticket" },
  { title: "Refunded", value: "14", note: "order_refunded · TK-010", icon: "close" },
];
const passRows = [
  ["Visitor", "1,020", "812", 80, "—"],
  ["Standard", "820", "612", 75, "612"],
  ["Engage", "260", "210", 81, "210"],
  ["Business", "170", "140", 82, "140"],
];

function MetricIcon({ kind }: { kind: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" {...common}>
    {kind === "people" && <><circle cx="7.5" cy="6" r="2.5"/><path d="M2.5 16v-1a5 5 0 0 1 10 0v1M13 4a2.5 2.5 0 0 1 0 5m1 2a3.5 3.5 0 0 1 3.5 3.5V16"/></>}
    {kind === "check" && <path d="m4 10 4 4 8-8"/>}
    {kind === "ticket" && <><path d="M4.5 4.5h11A1.5 1.5 0 0 1 17 6v2.2a2 2 0 0 0 0 3.6V14a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14v-2.2a2 2 0 0 0 0-3.6V6a1.5 1.5 0 0 1 1.5-1.5Z"/><path d="M10 5v10"/></>}
    {kind === "close" && <path d="m5 5 10 10M15 5 5 15"/>}
  </svg>;
}

function InfoIcon() {
  return <svg aria-hidden="true" viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="9" cy="9" r="7"/><path d="M9 8v4m0-6h.01" strokeLinecap="round"/></svg>;
}

function RegistrationChart() {
  return <div className="rr-chart" role="img" aria-label="Completed registrations and started registrations increased from 1 February to 12 March">
    <svg viewBox="0 0 700 230" preserveAspectRatio="none" aria-hidden="true">
      <path className="rr-gridline" d="M0 24H700M0 78H700M0 132H700M0 186H700"/>
      <path d="M0 160 C55 146 75 137 130 143 S225 158 280 142 S380 111 430 105 S525 114 570 110 S650 65 700 34 L700 186 L0 186Z" fill="#0A3F8B" opacity=".08"/>
      <path d="M0 160 C55 146 75 137 130 143 S225 158 280 142 S380 111 430 105 S525 114 570 110 S650 65 700 34" fill="none" stroke="#0A3F8B" strokeWidth="2.5"/>
      <path d="M0 150 C55 132 75 123 130 130 S225 143 280 128 S380 91 430 85 S525 95 570 90 S650 48 700 14" fill="none" stroke="#4265B5" strokeWidth="1.8" strokeDasharray="5 5"/>
    </svg>
    <div className="rr-chart-dates"><span>1 Feb</span><span>11 Feb</span><span>21 Feb</span><span>3 Mar</span><span>12 Mar</span></div>
  </div>;
}

export default function RegistrationsReport() {
  const [activeTab, setActiveTab] = useState<ReportTab>("Registrations");
  const [notice, setNotice] = useState("");
  const [accessDenied] = useState(true);
  const exportReport = () => {
    const rows = [["Pass", "Started", "Completed", "Conversion", "Paid"], ...passRows.map(([pass, started, completed, conversion, paid]) => [pass, started, completed, `${conversion}%`, paid])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "registrations-report.csv"; anchor.click(); URL.revokeObjectURL(url); setNotice("Registrations report exported.");
  };

  if (accessDenied) return <main className="registrations-denied">
    <header className="registrations-denied__header">
      <p>Reports &amp; Analytics <span>/</span> Registrations</p>
      <h1>Registrations report</h1>
    </header>
    <section className="registrations-denied__panel" aria-label="Report access denied">
      <div className="registrations-denied__card">
        <span className="registrations-denied__lock"><svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="8" width="14" height="10" rx="1.5"/><path d="M6 8V5.5a4 4 0 0 1 8 0V8"/></svg></span>
        <h2>You don’t have access to reports</h2>
        <p>Ask the Organizer owner to grant you access.<br/>This attempt was logged (UAT-23).</p>
      </div>
    </section>
  </main>;

  return <main className="rr-page">
    <header className="rr-header">
      <div className="rr-title-group">
        <p className="rr-breadcrumb">Reports &amp; Analytics <span>/</span> Registrations</p>
        <h1>Registrations report</h1>
        <p className="rr-period">1 Feb - 12 Mar 2026 · all passes · times in Africa/Cairo</p>
      </div>
      <ActionButton variant="secondary" onClick={exportReport}>Export...</ActionButton>
    </header>

    <nav className="rr-tabs" aria-label="Report sections" role="tablist">
      {reportTabs.map((tab) => <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)}>{tab}</button>)}
    </nav>

    {activeTab === "Registrations" ? <>
      <section className="rr-metrics" aria-label="Registration summary">
        {metrics.map((metric) => <article className="rr-metric" key={metric.title}>
          <div className="rr-metric-heading"><span className={`rr-icon ${metric.icon === "ticket" ? "rr-icon-ticket" : ""}`}><MetricIcon kind={metric.icon}/></span><span>{metric.title}</span></div>
          <strong className="rr-metric-value">{metric.value}</strong>
          <div className="rr-metric-note">{metric.badge && <span className="rr-neutral-badge">● {metric.badge}</span>}<span>{metric.note}</span></div>
        </article>)}
      </section>

      <section className="rr-main-grid">
        <article className="rr-card rr-chart-card">
          <header className="rr-card-header"><div><h2>Completed registrations per day</h2><p>Line = completed · dashed = started</p></div></header>
          <div className="rr-legend"><span><i className="rr-legend-completed"/>Completed</span><span><i className="rr-legend-started"/>Started</span></div>
          <RegistrationChart/>
        </article>

        <aside className="rr-card rr-definitions">
          <header className="rr-card-header"><h2>Metric definitions</h2><p>Published with the report (§13.2)</p></header>
          <ul>{["Completed = form submitted and verified email", "Counted once per person per event (de-duplicated)", "Times stored UTC, shown in event time zone", "No private messages, match inputs or Copilot text"].map((definition) => <li key={definition}><span><InfoIcon/></span>{definition}</li>)}</ul>
        </aside>
      </section>

      <section className="rr-card rr-pass-card">
        <header className="rr-pass-title"><h2>By pass type</h2></header>
        <div className="rr-table-wrap"><table className="rr-table"><thead><tr>{["PASS", "STARTED", "COMPLETED", "CONVERSION", "PAID"].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>
          {passRows.map(([pass, started, completed, conversion, paid]) => <tr key={pass}><td>{pass}</td><td>{started}</td><td>{completed}</td><td><div className="rr-conversion"><span>{conversion}%</span><i><b style={{ width: `${conversion}%` }}/></i></div></td><td>{paid}</td></tr>)}
        </tbody></table></div>
      </section>
    </> : <section className="rr-card rr-empty"><h2>{activeTab}</h2><p>This report section is not available in the current registrations report.</p></section>}

    {notice && <button type="button" className="rr-notice" onClick={() => setNotice("")} role="status">{notice} · Dismiss</button>}
  </main>;
}
