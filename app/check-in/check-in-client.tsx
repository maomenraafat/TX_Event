"use client";

import { useMemo, useState } from "react";
import { ActionButton } from "../components/action-button";

const decisions = [
  { name: "Valid entry", count: "1,284", last: "14:31", tone: "success" },
  { name: "Duplicate", count: "41", last: "14:28", tone: "warning" },
  { name: "Revoked", count: "6", last: "13:50", tone: "error" },
  { name: "Wrong event", count: "20", last: "14:02", tone: "error" },
  { name: "Wrong zone", count: "12", last: "14:20", tone: "warning" },
  { name: "Quota reached", count: "5", last: "12:40", tone: "warning" },
] as const;

const zones = [
  { zone: "Main entrance · Z1", admitted: "1,140", devices: "6", status: "Online" },
  { zone: "Investor lounge", admitted: "62", devices: "1", status: "Online" },
  { zone: "Workshop Lab 1", admitted: "18", devices: "1", status: "Offline" },
  { zone: "Startup tent", admitted: "64", devices: "2", status: "Online" },
];

const devices = [
  { tone: "warning", text: "Gate B-02 · offline 31 min · 37 scans queued locally · bundle expires 16:00" },
  { tone: "warning", text: "Lab 1-01 · offline 6 min · 4 scans queued" },
  { tone: "info", text: "Gate A-05 · bundle expires in 20 min — refresh when online" },
];

type ScanRecord = { time: string; ticket: string; attendee: string; zone: string; device: string; actor: string; decision: string; source: string };
const scanRecords: ScanRecord[] = [
  { time: "14:31:08", ticket: "TKT-8F3A...", attendee: "Ahmed S.", zone: "Main entrance", device: "A-03", actor: "Gate staff 07", decision: "Valid entry", source: "Online" },
  { time: "14:28:44", ticket: "TKT-21C9...", attendee: "Rana Y.", zone: "Main entrance", device: "A-01", actor: "Gate staff 02", decision: "Duplicate", source: "Online" },
  { time: "14:20:10", ticket: "TKT-77B0...", attendee: "Karim F.", zone: "Investor lounge", device: "L-01", actor: "Gate staff 11", decision: "Wrong zone", source: "Online" },
  { time: "14:02:31", ticket: "TKT-X9...", attendee: "—", zone: "Main entrance", device: "A-02", actor: "Gate staff 03", decision: "Wrong event", source: "Online" },
  { time: "13:50:02", ticket: "TKT-0D4E...", attendee: "Hossam A.", zone: "Main entrance", device: "B-02", actor: "Gate staff 05", decision: "Revoked", source: "Offline · synced" },
  { time: "12:40:55", ticket: "TKT-5A11...", attendee: "Mai K.", zone: "Workshop Lab 1", device: "W-01", actor: "Gate staff 09", decision: "Quota reached", source: "Online" },
];
type ScannerDevice = { id: string; zone: string; staff: string; bundle: string; queued: string; status: "Online" | "Offline" | "Not assigned" };
const initialScannerDevices: ScannerDevice[] = [
  { id: "A-01", zone: "Main entrance · Z1", staff: "Gate staff 02", bundle: "Valid until 16:00", queued: "0", status: "Online" },
  { id: "A-05", zone: "Main entrance · Z1", staff: "Gate staff 06", bundle: "Expires in 20 min", queued: "0", status: "Online" },
  { id: "B-02", zone: "Main entrance · Z1", staff: "Gate staff 05", bundle: "Expires 16:00", queued: "37", status: "Offline" },
  { id: "L-01", zone: "Investor lounge", staff: "Gate staff 11", bundle: "Valid until 16:00", queued: "0", status: "Online" },
  { id: "W-02", zone: "Not assigned", staff: "—", bundle: "—", queued: "—", status: "Not assigned" },
  { id: "A-03", zone: "Main entrance · Z1", staff: "Gate staff 07", bundle: "Valid until 16:00", queued: "0", status: "Online" },
  { id: "A-04", zone: "Main entrance · Z1", staff: "Gate staff 08", bundle: "Expires in 20 min", queued: "0", status: "Online" },
  { id: "L-02", zone: "Investor lounge", staff: "Gate staff 12", bundle: "Valid until 16:00", queued: "0", status: "Online" },
  { id: "W-01", zone: "Workshop Lab 1", staff: "Gate staff 09", bundle: "Expires 16:00", queued: "2", status: "Offline" },
  { id: "S-01", zone: "Startup tent", staff: "Gate staff 04", bundle: "Valid until 16:00", queued: "0", status: "Online" },
];
type OfflineConflict = { ticket: string; issue: string; devices: string; times: string; status: "Conflict" };
const initialConflicts: OfflineConflict[] = [
  { ticket: "TKT-21C9...", issue: "Same ticket admitted on two offline devices", devices: "A-01, B-02", times: "09:41 · 09:43", status: "Conflict" },
  { ticket: "TKT-0D4E...", issue: "Scanned offline after ticket was revoked", devices: "B-02", times: "13:50", status: "Conflict" },
  { ticket: "TKT-33F7...", issue: "Scanned offline after refund", devices: "Lab 1-01", times: "12:05", status: "Conflict" },
];
const syncBatches = [
  { id: "SB-1182", device: "B-02", scans: "41", received: "14:05", result: "38 admitted · 2 conflicts · 1 denied" },
  { id: "SB-1181", device: "Lab 1-01", scans: "12", received: "12:30", result: "11 admitted · 1 conflict" },
  { id: "SB-1179", device: "A-01", scans: "5", received: "10:02", result: "5 admitted" },
];

const tabs = ["Overview", "Scan log", "Devices & assignment", "Offline sync & conflicts"] as const;
type Tab = typeof tabs[number];

function StatusPill({ label, tone }: { label: string; tone: "success" | "warning" | "error" | "info" | "neutral" }) {
  const colors = {
    success: ["#DCFCE7", "#166534"], warning: ["#fff2c2", "#b45309"], error: ["#fee2e2", "#dc2626"], info: ["#dbeafe", "#2563eb"], neutral: ["#f0f3f7", "#475569"],
  };
  const [background, color] = colors[tone];
  return <span style={{ display: "inline-flex", minHeight: 24, alignItems: "center", gap: 6, borderRadius: 999, background, padding: "2px 10px", color, fontSize: 13, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><i style={{ width: 6, height: 6, borderRadius: "50%", background: color }}/>{label}</span>;
}

function MetricIcon({ icon }: { icon: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" {...common}>
    {icon === "people" && <><circle cx="8" cy="6" r="2.5"/><path d="M3 16v-1a5 5 0 0 1 10 0v1M14 4a2.5 2.5 0 0 1 0 5m1 2a3.5 3.5 0 0 1 2 3v2"/></>}
    {icon === "scan" && <path d="M7 3H5a2 2 0 0 0-2 2v2m10-4h2a2 2 0 0 1 2 2v2M3 13v2a2 2 0 0 0 2 2h2m6 0h2a2 2 0 0 0 2-2v-2M6 10h8"/>}
    {icon === "x" && <path d="m5 5 10 10M15 5 5 15"/>}
    {icon === "wifi" && <><path d="M2.5 7a11 11 0 0 1 15 0M5.5 10a6.5 6.5 0 0 1 9 0M8.3 13a2.5 2.5 0 0 1 3.4 0"/><circle cx="10" cy="16" r=".7" fill="currentColor"/></>}
  </svg>;
}

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>;
}

function DeviceAssignDialog({ devices, deviceId, zone, staff, onDeviceChange, onZoneChange, onStaffChange, onClose, onSave }: { devices: ScannerDevice[]; deviceId: string; zone: string; staff: string; onDeviceChange: (value: string) => void; onZoneChange: (value: string) => void; onStaffChange: (value: string) => void; onClose: () => void; onSave: () => void }) {
  const labelStyle = { display: "grid", gap: 7, marginBottom: 15, color: "#36405a", fontSize: 13, fontWeight: 700, lineHeight: "18px" } as const;
  const selectStyle = { height: 42, border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", padding: "0 12px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" } as const;
  return <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }} style={{ position: "fixed", zIndex: 50, inset: 0, display: "grid", placeItems: "center", background: "rgba(11,31,69,.35)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="assign-device-title" style={{ position: "relative", width: "min(100%, 460px)", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}><button type="button" aria-label="Close" onClick={onClose} style={{ position: "absolute", top: 12, right: 14, border: 0, background: "transparent", color: "#677189", fontSize: 22 }}>×</button><h2 id="assign-device-title" style={{ margin: 0, color: "#0e1c3d", fontSize: 20, fontWeight: 700, lineHeight: "28px" }}>Assign device</h2><p style={{ margin: "5px 0 20px", color: "#677189", fontSize: 14, lineHeight: "22px" }}>Choose an event zone and staff member authorized to scan.</p><label style={labelStyle}>Device<select value={deviceId} onChange={(event) => onDeviceChange(event.target.value)} style={selectStyle}>{devices.map((device) => <option key={device.id} value={device.id}>{device.id}</option>)}</select></label><label style={labelStyle}>Authorized zone / session<select value={zone} onChange={(event) => onZoneChange(event.target.value)} style={selectStyle}>{["Main entrance · Z1", "Investor lounge", "Workshop Lab 1", "Startup tent"].map((item) => <option key={item}>{item}</option>)}</select></label><label style={labelStyle}>Assigned staff<select value={staff} onChange={(event) => onStaffChange(event.target.value)} style={selectStyle}>{["Gate staff 02", "Gate staff 05", "Gate staff 06", "Gate staff 07", "Gate staff 09", "Gate staff 11"].map((item) => <option key={item}>{item}</option>)}</select></label><div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 22 }}><ActionButton variant="secondary" fontSize={13} lineHeight="18px" onClick={onClose}>Cancel</ActionButton><ActionButton variant="primary" fontSize={13} lineHeight="18px" onClick={onSave}>Save assignment</ActionButton></div></section></div>;
}

export default function CheckInClient() {
  const [tab, setTab] = useState<Tab>("Overview");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [scanDecision, setScanDecision] = useState("All");
  const [scanZone, setScanZone] = useState("All");
  const [scanSource, setScanSource] = useState("All");
  const [scanPage, setScanPage] = useState(1);
  const [scanMenu, setScanMenu] = useState("");
  const [reviewedScans, setReviewedScans] = useState<string[]>([]);
  const [deviceRows, setDeviceRows] = useState(initialScannerDevices);
  const [deviceZone, setDeviceZone] = useState("All");
  const [deviceStatus, setDeviceStatus] = useState("All");
  const [devicePage, setDevicePage] = useState(1);
  const [deviceMenu, setDeviceMenu] = useState("");
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignId, setAssignId] = useState("W-02");
  const [assignZone, setAssignZone] = useState("Main entrance · Z1");
  const [assignStaff, setAssignStaff] = useState("Gate staff 05");
  const [offlineInfo, setOfflineInfo] = useState(true);
  const [lostInfo, setLostInfo] = useState(true);
  const [conflicts, setConflicts] = useState(initialConflicts);
  const [activeConflict, setActiveConflict] = useState<OfflineConflict | null>(null);

  const visibleScans = useMemo(() => scanRecords.filter((scan) => {
    const query = search.trim().toLowerCase();
    return (!query || `${scan.time} ${scan.ticket} ${scan.attendee} ${scan.zone} ${scan.device} ${scan.actor} ${scan.decision} ${scan.source}`.toLowerCase().includes(query))
      && (scanDecision === "All" || scan.decision === scanDecision)
      && (scanZone === "All" || scan.zone === scanZone)
      && (scanSource === "All" || scan.source === scanSource);
  }), [scanDecision, scanSource, scanZone, search]);
  const filteredDevices = useMemo(() => deviceRows.filter((device) => {
    const query = search.trim().toLowerCase();
    return (!query || `${device.id} ${device.zone} ${device.staff} ${device.bundle} ${device.status}`.toLowerCase().includes(query))
      && (deviceZone === "All" || device.zone === deviceZone)
      && (deviceStatus === "All" || device.status === deviceStatus);
  }), [deviceRows, deviceStatus, deviceZone, search]);
  const devicePageCount = Math.max(1, Math.ceil(filteredDevices.length / 5));
  const visibleDevices = filteredDevices.slice((devicePage - 1) * 5, devicePage * 5);
  const scanPageItems = scanPage <= 3
    ? ["<", "1", "2", "3", "...", "25", ">"]
    : scanPage >= 23
      ? ["<", "1", "...", "23", "24", "25", ">"]
      : ["<", "1", "...", String(scanPage - 1), String(scanPage), String(scanPage + 1), "...", "25", ">"];

  const exportCsv = () => {
    const rows = tab === "Scan log"
      ? [["Scan time", "Ticket", "Attendee", "Zone / session", "Device", "Actor", "Decision", "Source"], ...visibleScans.map((scan) => [scan.time, scan.ticket, scan.attendee, scan.zone, scan.device, scan.actor, scan.decision, scan.source])]
      : [["Decision", "Count", "Last scan"], ...decisions.map((item) => [item.name, item.count, item.last])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = tab === "Scan log" ? "check-in-scan-log.csv" : "check-in-overview.csv"; anchor.click(); URL.revokeObjectURL(url);
  };

  const openAssign = (device?: ScannerDevice) => {
    setAssignId(device?.id ?? deviceRows.find((item) => item.status === "Not assigned")?.id ?? "");
    setAssignZone(device && device.status !== "Not assigned" ? device.zone : "Main entrance · Z1");
    setAssignStaff(device && device.status !== "Not assigned" ? device.staff : "Gate staff 05");
    setDeviceMenu("");
    setAssignOpen(true);
  };

  const saveAssignment = () => {
    if (!assignId) return;
    setDeviceRows((current) => current.map((device) => device.id === assignId ? { ...device, zone: assignZone, staff: assignStaff, bundle: "Valid until 16:00", queued: "0", status: "Online" } : device));
    setAssignOpen(false);
    setNotice(`${assignId} assigned to ${assignZone}.`);
  };

  const revokeDevice = (device: ScannerDevice) => {
    setDeviceRows((current) => current.map((item) => item.id === device.id ? { ...item, zone: "Not assigned", staff: "—", bundle: "—", queued: "—", status: "Not assigned" } : item));
    setDeviceMenu("");
    setNotice(`${device.id} assignment revoked.`);
  };

  const resolveConflict = (decision: "Official admission kept" | "Scan denied") => {
    if (!activeConflict) return;
    setConflicts((current) => current.filter((item) => item.ticket !== activeConflict.ticket));
    setNotice(`${activeConflict.ticket}: ${decision}.`);
    setActiveConflict(null);
  };

  return <main style={{ color: "#101828", fontFamily: "var(--font-tajawal), sans-serif" }}>
    <header style={{ display: "flex", minHeight: 86, alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
      <div style={{ display: "grid", minWidth: 0, gap: 8 }}>
        <p style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#677189", fontSize: 13, fontWeight: 500, lineHeight: "16px" }}>{tab === "Overview" ? <>Audience &amp; commerce <span>/</span> Check-in</> : <>Check-in <span>/</span> {tab}</>}</p>
        <h1 style={{ margin: 0, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "34px" }}>Check-in</h1>
        <p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "22px" }}>{tab === "Scan log" ? "Every attempt is recorded with ticket, device, actor, zone and original scan time (CK-003, CK-006)." : tab === "Devices & assignment" ? "Devices must be assigned to this event and an authorized zone or session before they can scan (CK-001)." : tab === "Offline sync & conflicts" ? "Offline scans sync with idempotency IDs. Conflicts are kept for review; only one official admission exists per ticket (CK-006, UAT-07)." : "Day 1 of 3 · live · last updated 14:32. Scanning happens in the staff scanner app; this console monitors and resolves."}</p>
      </div>
      {tab === "Devices & assignment" ? <ActionButton variant="primary" icon={<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 2.5v11M2.5 8h11"/></svg>} onClick={() => openAssign()}>Assign device</ActionButton> : tab !== "Offline sync & conflicts" && <ActionButton variant="secondary" onClick={exportCsv}>Export scan log...</ActionButton>}
    </header>

    <nav aria-label="Check-in sections" style={{ display: "flex", height: 36, gap: 20, borderBottom: "1px solid #e3e8ef", marginBottom: 20, overflowX: "auto" }}>
      {tabs.map((item) => <button key={item} type="button" onClick={() => { setTab(item); setSearch(""); setScanMenu(""); setDeviceMenu(""); }} style={{ display: "inline-flex", flex: "0 0 auto", height: 36, alignItems: "center", gap: 8, border: 0, borderBottom: tab === item ? "2px solid #DB6714" : "2px solid transparent", background: "transparent", padding: "0 4px 8px", color: tab === item ? "#0b1f45" : "#677189", fontFamily: "inherit", fontSize: 14, lineHeight: "22px", fontWeight: 500, cursor: "pointer" }}>{item}{item === "Offline sync & conflicts" && <small style={{ borderRadius: 999, background: "#f0f3f7", padding: "2px 6px", color: "#677189", fontSize: 10.5 }}>{conflicts.length}</small>}</button>)}
    </nav>

    {tab === "Overview" ? <>
      <section aria-label="Check-in overview" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 20, marginBottom: 20 }}>
        {[
          { title: "Admissions", value: "1,284", note: "of 2,105 active tickets", badge: "61%", icon: "people", tone: "neutral" as const },
          { title: "Scans", value: "1,368", note: "online + synced offline", badge: "", icon: "scan", tone: "neutral" as const },
          { title: "Denied", value: "84", note: "see decision codes", badge: "6%", icon: "x", tone: "error" as const },
          { title: "Conflicts to review", value: String(conflicts.length), note: "from 2 devices (CK-006)", badge: "Offline", icon: "wifi", tone: "warning" as const },
        ].map((item) => <article key={item.title} style={{ boxSizing: "border-box", minWidth: 0, minHeight: 159, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#677189", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}><span style={{ display: "grid", width: 40, height: 40, flex: "0 0 40px", placeItems: "center", borderRadius: 10, background: "#f0f3f7", color: "#0a3f8b" }}><MetricIcon icon={item.icon}/></span>{item.title}</div>
          <strong style={{ display: "block", marginTop: 8, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "31px" }}>{item.value}</strong>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, color: "#677189", fontSize: 12, lineHeight: "16px", whiteSpace: "nowrap" }}>{item.badge && <StatusPill label={item.badge} tone={item.tone}/>}<span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{item.note}</span></div>
        </article>)}
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", alignItems: "start", gap: 20, marginBottom: 20 }}>
        <article style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
          <header style={{ minHeight: 80, boxSizing: "border-box", borderBottom: "1px solid #e3e8ef", padding: "18px 22px" }}><h2 style={{ margin: 0, color: "#0b1f45", fontSize: 16, fontWeight: 700, lineHeight: "20px" }}>Scans by decision code</h2><p style={{ margin: "6px 0 0", color: "#677189", fontSize: 12, lineHeight: "16px" }}>CK-002</p></header>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}><thead><tr style={{ height: 42, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}><th style={{ padding: "0 16px" }}>DECISION</th><th style={{ padding: "0 16px" }}>COUNT</th><th style={{ padding: "0 16px" }}>LAST</th></tr></thead><tbody>{decisions.map((item) => <tr key={item.name} style={{ height: 41, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}><td style={{ padding: "0 16px" }}><StatusPill label={item.name} tone={item.tone}/></td><td style={{ padding: "0 16px" }}>{item.count}</td><td style={{ padding: "0 16px" }}>{item.last}</td></tr>)}</tbody></table>
        </article>
        <article style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
          <header style={{ minHeight: 80, boxSizing: "border-box", borderBottom: "1px solid #e3e8ef", padding: "18px 22px" }}><h2 style={{ margin: 0, color: "#0b1f45", fontSize: 16, fontWeight: 700, lineHeight: "20px" }}>By zone / session</h2><p style={{ margin: "6px 0 0", color: "#677189", fontSize: 12, lineHeight: "16px" }}>Assigned devices per zone (CK-001)</p></header>
          <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}><thead><tr style={{ height: 42, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>{["ZONE / SESSION", "ADMITTED", "DEVICES", "STATUS"].map((heading) => <th key={heading} style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{heading}</th>)}</tr></thead><tbody>{zones.map((item) => <tr key={item.zone} style={{ height: 51, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{item.zone}</td><td style={{ padding: "0 14px" }}>{item.admitted}</td><td style={{ padding: "0 14px" }}>{item.devices}</td><td style={{ padding: "0 14px" }}><StatusPill label={item.status} tone={item.status === "Online" ? "success" : "warning"}/></td></tr>)}</tbody></table>
        </article>
      </section>

      <section style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: "20px 22px", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
        <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 14 }}><div><h2 style={{ margin: 0, color: "#0b1f45", fontSize: 16, fontWeight: 700, lineHeight: "20px" }}>Devices needing attention</h2><p style={{ margin: "6px 0 0", color: "#677189", fontSize: 12, lineHeight: "16px" }}>CK-005 · CK-006</p></div><button type="button" onClick={() => setTab("Devices & assignment")} style={{ border: 0, background: "transparent", color: "#9A460E", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>View all&nbsp; →</button></header>
        {devices.map((device) => <div key={device.text} style={{ display: "flex", minHeight: 64, alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", color: "#101828", fontSize: 14, fontWeight: 400, lineHeight: "22px" }}><span style={{ color: device.tone === "info" ? "#2563eb" : "#b45309", fontSize: 16 }}>{device.tone === "info" ? "ⓘ" : "⚠"}</span><span style={{ flex: 1 }}>{device.text}</span><button type="button" onClick={() => setNotice(device.text)} style={{ border: 0, background: "transparent", color: "#9A460E", fontFamily: "inherit", fontSize: 13, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap", cursor: "pointer" }}>Open device</button></div>)}
      </section>
    </> : tab === "Scan log" ? <section aria-label="Scan log" style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <div style={{ boxSizing: "border-box", display: "flex", minHeight: 72, flexWrap: "wrap", alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", padding: "14px 16px" }}>
        <label style={{ boxSizing: "border-box", display: "flex", width: 302, maxWidth: "100%", height: 40, flex: "0 1 302px", alignItems: "center", gap: 8, borderRadius: 10, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label="Search ticket ID or attendee" value={search} onChange={(event) => { setSearch(event.target.value); setScanPage(1); }} placeholder="Search ticket ID or attendee..." style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" }}/></label>
        <select aria-label="Filter by decision" value={scanDecision} onChange={(event) => { setScanDecision(event.target.value); setScanPage(1); }} style={{ boxSizing: "border-box", width: 114, height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 10px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" }}><option value="All">Decision: All</option>{[...new Set(scanRecords.map((scan) => scan.decision))].map((value) => <option key={value}>{value}</option>)}</select>
        <select aria-label="Filter by zone" value={scanZone} onChange={(event) => { setScanZone(event.target.value); setScanPage(1); }} style={{ boxSizing: "border-box", width: 94, height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 10px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" }}><option value="All">Zone: All</option>{[...new Set(scanRecords.map((scan) => scan.zone))].map((value) => <option key={value}>{value}</option>)}</select>
        <select aria-label="Filter by source" value={scanSource} onChange={(event) => { setScanSource(event.target.value); setScanPage(1); }} style={{ boxSizing: "border-box", width: 108, height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 10px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" }}><option value="All">Source: All</option>{[...new Set(scanRecords.map((scan) => scan.source))].map((value) => <option key={value}>{value}</option>)}</select>
      </div>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 1060, borderCollapse: "collapse", tableLayout: "fixed", textAlign: "left" }}><colgroup><col style={{ width: "10%" }}/><col style={{ width: "11%" }}/><col style={{ width: "12%" }}/><col style={{ width: "15%" }}/><col style={{ width: "8%" }}/><col style={{ width: "13%" }}/><col style={{ width: "16%" }}/><col style={{ width: "12%" }}/><col style={{ width: 44 }}/></colgroup><thead><tr style={{ height: 42, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>{["SCAN TIME", "TICKET", "ATTENDEE", "ZONE / SESSION", "DEVICE", "ACTOR", "DECISION", "SOURCE", ""].map((heading) => <th key={heading} style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{heading}</th>)}</tr></thead><tbody>{visibleScans.map((scan) => { const tone = scan.decision === "Valid entry" ? "success" : ["Duplicate", "Wrong zone", "Quota reached"].includes(scan.decision) ? "warning" : "error"; return <tr key={`${scan.time}-${scan.ticket}`} style={{ height: 61, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 14, lineHeight: "22px" }}><td style={{ padding: "0 14px", color: "#36405a", whiteSpace: "nowrap" }}>{scan.time}</td><td style={{ padding: "0 14px", color: "#182f63", fontWeight: 500, whiteSpace: "nowrap" }}>{scan.ticket}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{scan.attendee}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{scan.zone}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{scan.device}</td><td style={{ padding: "0 14px", color: "#36405a", whiteSpace: "nowrap" }}>{scan.actor}</td><td style={{ padding: "0 14px" }}><StatusPill label={scan.decision} tone={tone}/>{reviewedScans.includes(scan.ticket) && <small style={{ display: "block", margin: "2px 0 0 10px", color: "#677189", fontSize: 11, lineHeight: "14px" }}>Reviewed</small>}</td><td style={{ padding: "0 14px", color: "#36405a", whiteSpace: "nowrap" }}>{scan.source}</td><td style={{ position: "relative", padding: "0 10px", textAlign: "center" }}><button type="button" aria-label={`Actions for scan ${scan.ticket}`} aria-expanded={scanMenu === scan.ticket} onClick={() => setScanMenu(scanMenu === scan.ticket ? "" : scan.ticket)} style={{ border: 0, background: "transparent", color: "#677189", fontSize: 18 }}>···</button>{scanMenu === scan.ticket && <div style={{ position: "absolute", zIndex: 6, top: 38, right: 8, display: "grid", minWidth: 148, border: "1px solid #e3e8ef", borderRadius: 9, background: "#fff", padding: 5, boxShadow: "0 4px 14px rgba(15,23,41,.12)" }}><button type="button" onClick={() => { setReviewedScans((current) => current.includes(scan.ticket) ? current : [...current, scan.ticket]); setScanMenu(""); setNotice(`${scan.ticket} marked for review.`); }} style={{ border: 0, background: "transparent", padding: "8px 10px", color: "#36405a", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left" }}>Mark reviewed</button><button type="button" onClick={() => { setScanMenu(""); setNotice(`Ticket ${scan.ticket} details opened.`); }} style={{ border: 0, background: "transparent", padding: "8px 10px", color: "#36405a", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left" }}>View ticket</button></div>}</td></tr>; })}{visibleScans.length === 0 && <tr><td colSpan={9} style={{ padding: 28, color: "#677189", textAlign: "center", fontSize: 14 }}>No scan records match these filters.</td></tr>}</tbody></table></div>
      <footer style={{ display: "flex", minHeight: 64, alignItems: "center", justifyContent: "space-between", gap: 12, borderTop: "1px solid #e3e8ef", padding: "10px 16px", color: "#677189", fontSize: 12, lineHeight: "18px" }}><span>Showing {visibleScans.length ? (scanPage - 1) * 6 + 1 : 0}-{(scanPage - 1) * 6 + visibleScans.length} of {search || scanDecision !== "All" || scanZone !== "All" || scanSource !== "All" ? visibleScans.length : "1,368"}</span><div style={{ display: "flex", gap: 6 }}>{scanPageItems.map((item, index) => { const isPrevious = index === 0; const isNext = index === scanPageItems.length - 1; const number = Number(item); const active = number === scanPage; return <button key={item} type="button" disabled={item === "..."} aria-current={active ? "page" : undefined} onClick={() => { if (isPrevious) setScanPage((current) => Math.max(1, current - 1)); else if (isNext) setScanPage((current) => Math.min(25, current + 1)); else if (number) setScanPage(number); }} style={{ display: "grid", width: 38, height: 38, placeItems: "center", border: "1px solid #e3e8ef", borderRadius: 9, background: active ? "#b9500b" : "#fff", color: active ? "#fff" : "#36405a", font: "700 13px/18px var(--font-tajawal),sans-serif", cursor: item === "..." ? "default" : "pointer" }}>{item}</button>; })}</div></footer>
    </section> : tab === "Devices & assignment" ? <>
      <section aria-label="Scanner devices" style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
        <div style={{ boxSizing: "border-box", display: "flex", minHeight: 72, flexWrap: "wrap", alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", padding: "14px 16px" }}>
          <label style={{ boxSizing: "border-box", display: "flex", width: 300, maxWidth: "100%", height: 40, flex: "0 1 300px", alignItems: "center", gap: 8, borderRadius: 10, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label="Search device or staff" value={search} onChange={(event) => { setSearch(event.target.value); setDevicePage(1); }} placeholder="Search device or staff..." style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" }}/></label>
          <select aria-label="Filter by device zone" value={deviceZone} onChange={(event) => { setDeviceZone(event.target.value); setDevicePage(1); }} style={{ boxSizing: "border-box", width: 94, height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 10px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" }}><option value="All">Zone: All</option>{[...new Set(deviceRows.map((device) => device.zone).filter((zone) => zone !== "Not assigned"))].map((zone) => <option key={zone}>{zone}</option>)}</select>
          <select aria-label="Filter by device status" value={deviceStatus} onChange={(event) => { setDeviceStatus(event.target.value); setDevicePage(1); }} style={{ boxSizing: "border-box", width: 104, height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 10px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" }}><option value="All">Status: All</option>{["Online", "Offline", "Not assigned"].map((value) => <option key={value}>{value}</option>)}</select>
        </div>
        <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 920, borderCollapse: "collapse", tableLayout: "fixed", textAlign: "left" }}><colgroup><col style={{ width: "10%" }}/><col style={{ width: "24%" }}/><col style={{ width: "16%" }}/><col style={{ width: "19%" }}/><col style={{ width: "10%" }}/><col style={{ width: "15%" }}/><col style={{ width: 44 }}/></colgroup><thead><tr style={{ height: 42, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>{["DEVICE", "ASSIGNED ZONE / SESSION", "STAFF", "OFFLINE BUNDLE", "QUEUED", "STATUS", ""].map((heading) => <th key={heading} style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{heading}</th>)}</tr></thead><tbody>{visibleDevices.map((device) => { const bundleTone = device.bundle === "—" ? "neutral" : device.bundle.startsWith("Valid") ? "neutral" : "warning"; const statusTone = device.status === "Online" ? "success" : device.status === "Offline" ? "warning" : "neutral"; return <tr key={device.id} style={{ height: 61, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 14, lineHeight: "22px" }}><td style={{ padding: "0 14px", color: "#182f63", fontWeight: 500, whiteSpace: "nowrap" }}>{device.id}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{device.zone}</td><td style={{ padding: "0 14px", color: "#36405a", whiteSpace: "nowrap" }}>{device.staff}</td><td style={{ padding: "0 14px" }}>{device.bundle === "—" ? "—" : <StatusPill label={device.bundle} tone={bundleTone}/>}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{device.queued}</td><td style={{ padding: "0 14px" }}><StatusPill label={device.status} tone={statusTone}/></td><td style={{ position: "relative", padding: "0 10px", textAlign: "center" }}><button type="button" aria-label={`Actions for device ${device.id}`} aria-expanded={deviceMenu === device.id} onClick={() => setDeviceMenu(deviceMenu === device.id ? "" : device.id)} style={{ border: 0, background: "transparent", color: "#677189", fontSize: 18 }}>···</button>{deviceMenu === device.id && <div style={{ position: "absolute", zIndex: 7, top: 40, right: 8, display: "grid", minWidth: 158, border: "1px solid #e3e8ef", borderRadius: 9, background: "#fff", padding: 5, boxShadow: "0 4px 14px rgba(15,23,41,.12)" }}>{device.status === "Not assigned" ? <button type="button" onClick={() => openAssign(device)} style={{ border: 0, background: "transparent", padding: "8px 10px", color: "#36405a", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left" }}>Assign device</button> : <><button type="button" onClick={() => openAssign(device)} style={{ border: 0, background: "transparent", padding: "8px 10px", color: "#36405a", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left" }}>Edit assignment</button>{device.status === "Offline" && <button type="button" onClick={() => { setDeviceMenu(""); setNotice(`${device.queued} queued scans on ${device.id} need review.`); }} style={{ border: 0, background: "transparent", padding: "8px 10px", color: "#36405a", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left" }}>Review queued scans</button>}<button type="button" onClick={() => revokeDevice(device)} style={{ border: 0, background: "transparent", padding: "8px 10px", color: "#dc2626", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left" }}>Revoke device</button></>}</div>}</td></tr>; })}{visibleDevices.length === 0 && <tr><td colSpan={7} style={{ padding: 28, color: "#677189", textAlign: "center", fontSize: 14 }}>No devices match these filters.</td></tr>}</tbody></table></div>
        <footer style={{ display: "flex", minHeight: 62, alignItems: "center", justifyContent: "space-between", gap: 12, borderTop: "1px solid #e3e8ef", padding: "10px 16px", color: "#677189", fontSize: 12, lineHeight: "18px" }}><span>Showing {filteredDevices.length ? (devicePage - 1) * 5 + 1 : 0}-{(devicePage - 1) * 5 + visibleDevices.length} of {filteredDevices.length}</span><div style={{ display: "flex", gap: 6 }}>{["<", "1", "2", ">"].map((item, index) => { const pageNumber = Number(item); const active = pageNumber === devicePage; return <button key={`${item}-${index}`} type="button" disabled={item === "<" ? devicePage === 1 : item === ">" ? devicePage === devicePageCount : false} aria-current={active ? "page" : undefined} onClick={() => { if (item === "<") setDevicePage((current) => Math.max(1, current - 1)); else if (item === ">") setDevicePage((current) => Math.min(devicePageCount, current + 1)); else if (pageNumber) setDevicePage(pageNumber); }} style={{ display: "grid", width: 38, height: 38, placeItems: "center", border: "1px solid #e3e8ef", borderRadius: 9, background: active ? "#b9500b" : "#fff", color: active ? "#fff" : "#36405a", font: "700 13px/18px var(--font-tajawal),sans-serif" }}>{item}</button>; })}</div></footer>
      </section>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 20, marginTop: 20 }}>
        {offlineInfo && <aside style={{ display: "flex", alignItems: "flex-start", gap: 12, borderRadius: 12, background: "#dbeafe", padding: "14px 16px", color: "#2563eb" }}><svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="10" cy="10" r="8"/><path d="M10 9v5m0-8h.01" strokeLinecap="round"/></svg><div style={{ flex: 1, color: "#101828" }}><p style={{ margin: 0, fontSize: 14, fontWeight: 500, lineHeight: "22px" }}>Offline scanning</p><p style={{ margin: "2px 0 0", color: "#36405a", fontSize: 14, lineHeight: "22px" }}>Devices keep a signed offline list for 8 hours (one shift), then must reconnect to refresh.</p></div><button type="button" aria-label="Dismiss offline scanning information" onClick={() => setOfflineInfo(false)} style={{ border: 0, background: "transparent", color: "#677189", fontSize: 20 }}>×</button></aside>}
        {lostInfo && <aside style={{ display: "flex", alignItems: "flex-start", gap: 12, borderRadius: 12, background: "#fff2c2", padding: "14px 16px", color: "#b45309" }}><svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2.5 18 17H2L10 2.5Z"/><path d="M10 7v4m0 3h.01"/></svg><div style={{ flex: 1, color: "#101828" }}><p style={{ margin: 0, fontSize: 14, fontWeight: 500, lineHeight: "22px" }}>Lost a device?</p><p style={{ margin: "2px 0 0", color: "#36405a", fontSize: 14, lineHeight: "22px" }}>Revoke it remotely from the row menu – its offline data is wiped.</p></div><button type="button" aria-label="Dismiss lost device information" onClick={() => setLostInfo(false)} style={{ border: 0, background: "transparent", color: "#677189", fontSize: 20 }}>×</button></aside>}
      </div>
    </> : tab === "Offline sync & conflicts" ? <div style={{ display: "grid", gap: 20 }}>
      <section aria-label="Conflicts to review" style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
        <header style={{ minHeight: 64, boxSizing: "border-box", borderBottom: "1px solid #e3e8ef", padding: "14px 18px" }}><h2 style={{ margin: 0, color: "#0e1c3d", fontSize: 16, fontWeight: 700, lineHeight: "24px" }}>Conflicts to review ({conflicts.length})</h2><p style={{ margin: "3px 0 0", color: "#7b879e", fontSize: 12, lineHeight: "18px" }}>§9.2 offline scan: queued_local › received › admitted / conflict / denied</p></header>
        <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 860, borderCollapse: "collapse", tableLayout: "fixed", textAlign: "left" }}><colgroup><col style={{ width: "12%" }}/><col style={{ width: "30%" }}/><col style={{ width: "12%" }}/><col style={{ width: "13%" }}/><col style={{ width: "13%" }}/><col style={{ width: "10%" }}/></colgroup><thead><tr style={{ height: 36, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>{["TICKET", "CONFLICT", "DEVICES", "ORIGINAL TIMES", "STATUS", "ACTION"].map((heading) => <th key={heading} style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{heading}</th>)}</tr></thead><tbody>{conflicts.map((conflict) => <tr key={conflict.ticket} style={{ height: 49, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 14, lineHeight: "22px" }}><td style={{ padding: "0 14px", color: "#182f63", fontWeight: 500, whiteSpace: "nowrap" }}>{conflict.ticket}</td><td style={{ padding: "0 14px" }}>{conflict.issue}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{conflict.devices}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{conflict.times}</td><td style={{ padding: "0 14px" }}><StatusPill label="Conflict" tone="warning"/></td><td style={{ padding: "0 14px" }}><button type="button" onClick={() => setActiveConflict(conflict)} style={{ border: 0, background: "transparent", padding: "4px 0", color: "#9a460e", font: "700 13px/18px var(--font-tajawal),sans-serif" }}>Review</button></td></tr>)}{conflicts.length === 0 && <tr><td colSpan={6} style={{ padding: 24, color: "#677189", textAlign: "center", fontSize: 14 }}>All offline conflicts have been reviewed.</td></tr>}</tbody></table></div>
      </section>
      <section aria-label="Sync batches" style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
        <header style={{ minHeight: 64, boxSizing: "border-box", borderBottom: "1px solid #e3e8ef", padding: "14px 18px" }}><h2 style={{ margin: 0, color: "#0e1c3d", fontSize: 16, fontWeight: 700, lineHeight: "24px" }}>Sync batches</h2><p style={{ margin: "3px 0 0", color: "#7b879e", fontSize: 12, lineHeight: "18px" }}>Idempotent – re-sent batches don’t create duplicates (CK-006)</p></header>
        <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 760, borderCollapse: "collapse", tableLayout: "fixed", textAlign: "left" }}><colgroup><col style={{ width: "13%" }}/><col style={{ width: "12%" }}/><col style={{ width: "10%" }}/><col style={{ width: "12%" }}/><col style={{ width: "53%" }}/></colgroup><thead><tr style={{ height: 36, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>{["BATCH", "DEVICE", "SCANS", "RECEIVED", "RESULT"].map((heading) => <th key={heading} style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{heading}</th>)}</tr></thead><tbody>{syncBatches.map((batch) => <tr key={batch.id} style={{ height: 45, borderTop: "1px solid #e3e8ef", color: "#36405a", fontSize: 14, lineHeight: "22px" }}><td style={{ padding: "0 14px" }}><button type="button" onClick={() => setNotice(`${batch.id} · ${batch.scans} scans received ${batch.received}`)} style={{ border: 0, background: "transparent", padding: 0, color: "#182f63", font: "500 14px/22px var(--font-tajawal),sans-serif" }}>{batch.id}</button></td><td style={{ padding: "0 14px" }}>{batch.device}</td><td style={{ padding: "0 14px" }}>{batch.scans}</td><td style={{ padding: "0 14px" }}>{batch.received}</td><td style={{ padding: "0 14px" }}>{batch.result}</td></tr>)}</tbody></table></div>
      </section>
    </div> : <section style={{ border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 }}><label style={{ display: "flex", width: 300, height: 40, alignItems: "center", gap: 10, borderRadius: 10, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label="Search check-in records" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${tab.toLowerCase()}...`} style={{ width: "100%", border: 0, outline: 0, background: "transparent", color: "#36405a", font: "400 14px var(--font-tajawal), sans-serif" }}/></label><ActionButton variant="secondary" onClick={exportCsv}>Export</ActionButton></div>
      <p style={{ margin: 0, color: "#677189", fontSize: 14 }}>Three sync conflicts need review across two offline devices.</p>
    </section>}
    {activeConflict && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveConflict(null); }} style={{ position: "fixed", zIndex: 50, inset: 0, display: "grid", placeItems: "center", background: "rgba(11,31,69,.35)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="conflict-review-title" style={{ width: "min(100%, 500px)", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}><h2 id="conflict-review-title" style={{ margin: 0, color: "#0e1c3d", fontSize: 20, fontWeight: 700, lineHeight: "28px" }}>Review offline conflict</h2><p style={{ margin: "6px 0 16px", color: "#677189", fontSize: 14, lineHeight: "22px" }}>{activeConflict.ticket} · {activeConflict.issue}</p><dl style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: "8px 12px", margin: 0, borderRadius: 10, background: "#f7f9fb", padding: 14, fontSize: 14, lineHeight: "22px" }}><dt style={{ color: "#677189" }}>Devices</dt><dd style={{ margin: 0, color: "#101828" }}>{activeConflict.devices}</dd><dt style={{ color: "#677189" }}>Original times</dt><dd style={{ margin: 0, color: "#101828" }}>{activeConflict.times}</dd></dl><p style={{ margin: "14px 0 0", color: "#36405a", fontSize: 14, lineHeight: "22px" }}>Only one official admission can be recorded for each ticket. Your resolution is saved in the audit log.</p><div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 10, marginTop: 22 }}><ActionButton variant="secondary" fontSize={13} lineHeight="18px" onClick={() => setActiveConflict(null)}>Cancel</ActionButton>{activeConflict.issue.startsWith("Same ticket") ? <><ActionButton variant="secondary" fontSize={13} lineHeight="18px" onClick={() => resolveConflict("Official admission kept")}>Keep earliest scan</ActionButton><ActionButton variant="primary" fontSize={13} lineHeight="18px" onClick={() => resolveConflict("Scan denied")}>Deny duplicate</ActionButton></> : <ActionButton variant="primary" fontSize={13} lineHeight="18px" onClick={() => resolveConflict("Scan denied")}>Deny scan</ActionButton>}</div></section></div>}
    {assignOpen && <DeviceAssignDialog devices={deviceRows} deviceId={assignId} zone={assignZone} staff={assignStaff} onDeviceChange={setAssignId} onZoneChange={setAssignZone} onStaffChange={setAssignStaff} onClose={() => setAssignOpen(false)} onSave={saveAssignment}/>}
    {notice && <button type="button" onClick={() => setNotice("")} style={{ position: "fixed", zIndex: 30, right: 24, bottom: 24, border: "1px solid #e3e8ef", borderRadius: 10, background: "#fff", padding: "12px 16px", color: "#36405a", font: "inherit", boxShadow: "0 4px 18px rgba(15,23,41,.12)", cursor: "pointer" }}>{notice} ×</button>}
  </main>;
}
