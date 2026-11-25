"use client";

import { useMemo, useState } from "react";
import { ActionButton } from "../components/action-button";
import { useGlobalPageSearch } from "../components/toolbar-search";

type Pass = { name: string; price: string; sold: number; quota: number; days: string; zones: string; benefits: string; status: "On sale" | "Draft" };
type Order = { id: string; buyer: string; items: string; amount: string; payment: "Refunded" | "Paid" | "Pending" | "Failed" | "Refund requested"; tickets: string; created: string; pass: string };

const initialPasses: Pass[] = [
  { name: "Visitor", price: "Free", sold: 812, quota: 1000, days: "Day 1-3", zones: "Exhibition hall", benefits: "Expo access", status: "On sale" },
  { name: "Standard", price: "EGP 450", sold: 612, quota: 800, days: "Day 1-3", zones: "Main stage, Startup", benefits: "Talks", status: "On sale" },
  { name: "Engage", price: "EGP 900", sold: 210, quota: 300, days: "Day 1-3", zones: "+ Workshops", benefits: "Workshop booking", status: "On sale" },
  { name: "Business", price: "EGP 2,400", sold: 140, quota: 200, days: "Day 1-3", zones: "+ Lounge", benefits: "Meetings eligible", status: "On sale" },
  { name: "Exhibitor", price: "Allocated", sold: 96, quota: 120, days: "Day 1-3", zones: "Booth staff", benefits: "Expo access", status: "On sale" },
  { name: "Investor", price: "By application", sold: 62, quota: 80, days: "Day 1-3", zones: "+ Investor lounge", benefits: "Meetings eligible", status: "Draft" },
];

const matrixRows = ["Exhibition hall", "Main stage", "Workshops (Lab 1-2)", "Investor lounge", "1:1 meetings (NW-007)"];
const matrixValues = [["✓", "✓", "✓", "✓", "✓", "✓"], ["–", "✓", "✓", "✓", "↑", "✓"], ["–", "–", "B", "B", "–", "B"], ["–", "–", "–", "↑", "–", "✓"], ["–", "–", "–", "✓", "✓", "✓"]];
const passNames = ["Visitor", "Standard", "Engage", "Business", "Exhibitor", "Investor"];
const orders: Order[] = [
  { id: "#10482", buyer: "Hossam Ali", items: "1 × Standard", amount: "EGP 450", payment: "Refunded", tickets: "Revoked", created: "8 Feb", pass: "Standard" },
  { id: "#10391", buyer: "Ahmed Samir", items: "1 × Business", amount: "EGP 2,400", payment: "Paid", tickets: "1 active", created: "2 Feb", pass: "Business" },
  { id: "#10510", buyer: "Nile AI (3 seats)", items: "3 × Engage", amount: "EGP 2,700", payment: "Paid", tickets: "3 active", created: "3 Feb", pass: "Engage" },
  { id: "#10533", buyer: "Salma Ibrahim", items: "1 × Business", amount: "EGP 2,400", payment: "Pending", tickets: "Not issued", created: "1 Mar", pass: "Business" },
  { id: "#10534", buyer: "Omar Fathy", items: "1 × Standard", amount: "EGP 450", payment: "Failed", tickets: "Not issued", created: "1 Mar", pass: "Standard" },
  { id: "#10477", buyer: "Rana Youssef", items: "1 × Standard", amount: "EGP 450", payment: "Refund requested", tickets: "1 active", created: "4 Feb", pass: "Standard" },
];

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>;
}

export default function TicketsClient() {
  const [passes, setPasses] = useState(initialPasses);
  const [tab, setTab] = useState<"Pass types" | "Orders" | "Refund requests">("Pass types");
  const [search, setSearch] = useState("");
  useGlobalPageSearch(setSearch);
  const [status, setStatus] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [orderPassFilter, setOrderPassFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("Any");
  const [showModal, setShowModal] = useState(false);
  const [passName, setPassName] = useState("");
  const [passPrice, setPassPrice] = useState("");
  const [error, setError] = useState("");
  const [matrixEditing, setMatrixEditing] = useState(false);
  const [matrix, setMatrix] = useState(() => matrixValues.map((row) => [...row]));
  const [notice, setNotice] = useState("");
  const visiblePasses = useMemo(() => passes.filter((item) => {
    const query = search.trim().toLowerCase();
    return (!query || `${item.name} ${item.price} ${item.zones} ${item.benefits}`.toLowerCase().includes(query)) && (status === "All" || item.status === status);
  }), [passes, search, status]);
  const visibleOrders = useMemo(() => orders.filter((order) => {
    const query = search.trim().toLowerCase();
    return (!query || `${order.id} ${order.buyer} ${order.items} ${order.amount}`.toLowerCase().includes(query))
      && (paymentFilter === "All" || order.payment === paymentFilter)
      && (orderPassFilter === "All" || order.pass === orderPassFilter)
      && (dateFilter === "Any" || (dateFilter === "February" ? order.created.includes("Feb") : order.created.includes("Mar")));
  }), [dateFilter, orderPassFilter, paymentFilter, search]);

  const exportCsv = () => {
    const rows = tab === "Orders"
      ? [["Order", "Buyer", "Items", "Amount", "Payment", "Tickets", "Created"], ...visibleOrders.map((item) => [item.id, item.buyer, item.items, item.amount, item.payment, item.tickets, item.created])]
      : [["Pass type", "Price", "Sold", "Quota", "Days", "Zones", "Benefits", "Status"], ...visiblePasses.map((item) => [item.name, item.price, item.sold, item.quota, item.days, item.zones, item.benefits, item.status])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = tab === "Orders" ? "orders.csv" : "ticket-passes.csv"; anchor.click(); URL.revokeObjectURL(url);
  };

  const savePass = () => {
    if (!passName.trim()) { setError("Enter a pass type name."); return; }
    setPasses((current) => [...current, { name: passName.trim(), price: passPrice.trim() || "Free", sold: 0, quota: 0, days: "Day 1-3", zones: "Not assigned", benefits: "Not assigned", status: "Draft" }]);
    setNotice(`${passName.trim()} was added as a draft pass type.`);
    setPassName(""); setPassPrice(""); setError(""); setShowModal(false);
  };

  return <main style={{ color: "#101828", fontFamily: "var(--font-tajawal), sans-serif" }}>
    <header style={{ display: "flex", minHeight: 86, alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
      <div style={{ display: "grid", minWidth: 0, gap: 8 }}>
        <p style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#677189", fontSize: 13, fontWeight: 500, lineHeight: "16px" }}>Audience &amp; commerce <span>/</span> Tickets &amp; Orders</p>
        <h1 style={{ margin: 0, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "31px" }}>Tickets &amp; Orders</h1>
        <p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "17px" }}>Pass types define what each ticket can access. Rights are checked on the server for booking, meetings, entry and APIs (TK-003).</p>
      </div>
      <ActionButton variant="primary" icon={<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 2.5v11M2.5 8h11"/></svg>} onClick={() => setShowModal(true)}>Create pass type</ActionButton>
    </header>

    <nav aria-label="Ticket sections" style={{ display: "flex", height: 36, gap: 20, borderBottom: "1px solid #e3e8ef", marginBottom: 20 }}>
      {([ ["Pass types", "6"], ["Orders", "1,932"], ["Refund requests", "4"] ] as const).map(([label, count]) => <button key={label} type="button" onClick={() => setTab(label)} style={{ display: "inline-flex", height: 36, alignItems: "center", gap: 8, border: 0, borderBottom: tab === label ? "2px solid #7cbc0e" : "2px solid transparent", background: "transparent", padding: "0 4px 8px", color: tab === label ? "#0b1f45" : "#677189", fontFamily: "inherit", fontSize: 14, lineHeight: "22px", fontWeight: 500, cursor: "pointer" }}>{label}<small style={{ borderRadius: 999, background: "#f0f3f7", padding: "2px 6px", color: "#677189", fontSize: 10.5 }}>{label === "Pass types" ? passes.length : count}</small></button>)}
    </nav>

    {tab === "Pass types" ? <>
      <section aria-label="Pass types" style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
        <div style={{ boxSizing: "border-box", display: "flex", minHeight: 74, flexWrap: "wrap", alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", padding: "16px 18px" }}>
          <label style={{ boxSizing: "border-box", display: "flex", width: 310, maxWidth: "100%", height: 42, flex: "0 1 310px", alignItems: "center", gap: 10, borderRadius: 10, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label="Search pass types" placeholder="Search pass types..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", fontFamily: "inherit", fontSize: 13, lineHeight: "18px" }}/></label>
          <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} style={{ boxSizing: "border-box", width: 106, height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 10px 0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 13, lineHeight: "18px" }}><option value="All">Status: All</option><option value="On sale">On sale</option><option value="Draft">Draft</option></select>
          <button type="button" onClick={exportCsv} style={{ display: "inline-flex", width: 74, height: 40, alignItems: "center", justifyContent: "center", marginLeft: "auto", border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", color: "#36405a", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Export</button>
        </div>
        <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 900, borderCollapse: "collapse", textAlign: "left" }}>
          <thead><tr style={{ height: 42, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>{["PASS TYPE", "PRICE", "SOLD / QUOTA", "DAYS", "ZONES", "BENEFITS", "STATUS", ""].map((label) => <th key={label} style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{label}</th>)}</tr></thead>
          <tbody>{visiblePasses.map((item) => <tr key={item.name} style={{ height: 61, borderTop: "1px solid #e3e8ef", color: "#36405a", fontSize: 14, lineHeight: "22px" }}>
            <td style={{ padding: "0 16px", color: "#101828", fontWeight: 500, lineHeight: "22px", whiteSpace: "nowrap" }}>{item.name}</td><td style={{ padding: "0 16px", color: "#101828", fontWeight: 400, lineHeight: "22px", whiteSpace: "nowrap" }}>{item.price}</td>
            <td style={{ width: 150, padding: "0 16px" }}><span style={{ display: "block", marginBottom: 5, fontSize: 12 }}>{item.sold} / {item.quota}</span><span style={{ display: "block", width: 102, height: 6, overflow: "hidden", borderRadius: 999, background: "#e3e8ef" }}><i style={{ display: "block", width: `${item.quota ? Math.min(100, item.sold / item.quota * 100) : 0}%`, height: "100%", borderRadius: 999, background: "#0a3f8b" }}/></span></td>
            <td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{item.days}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{item.zones}</td><td style={{ padding: "0 16px", color: "#36405a", fontSize: 14, fontWeight: 400, lineHeight: "22px", whiteSpace: "nowrap" }}>{item.benefits}</td>
            <td style={{ padding: "0 16px" }}><span style={{ display: "inline-grid", minWidth: item.status === "On sale" ? 72 : 60, minHeight: 20, placeItems: "center", borderRadius: 999, background: item.status === "On sale" ? "#dcfce7" : "#f0f3f7", padding: "2px 8px", color: item.status === "On sale" ? "#15803d" : "#36405a", fontSize: 13, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><span><i style={{ display: "inline-block", width: 6, height: 6, marginRight: 5, borderRadius: "50%", background: "currentColor", verticalAlign: "middle" }}/>{item.status}</span></span></td>
            <td style={{ padding: "0 12px", color: "#677189", textAlign: "center" }}><button type="button" aria-label={`Actions for ${item.name}`} onClick={() => setNotice(`${item.name} pass type · ${item.status}`)} style={{ border: 0, background: "transparent", color: "#677189", fontSize: 18, cursor: "pointer" }}>···</button></td>
          </tr>)}{visiblePasses.length === 0 && <tr><td colSpan={8} style={{ padding: 24, color: "#677189", textAlign: "center" }}>No pass types match these filters.</td></tr>}</tbody>
        </table></div>
      </section>

      <section aria-label="Entitlement matrix" style={{ boxSizing: "border-box", marginTop: 20, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 20, boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
        <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 16 }}><div><h2 style={{ margin: 0, color: "#101828", fontSize: 16, fontWeight: 700, lineHeight: "20px" }}>Entitlement matrix</h2><p style={{ margin: "4px 0 0", color: "#677189", fontSize: 12, lineHeight: "16px" }}>Zone / session access by pass (TK-001, TK-002)</p></div><button type="button" onClick={() => { setMatrixEditing(!matrixEditing); setNotice(matrixEditing ? "Entitlement matrix saved." : "Entitlement matrix edit mode enabled."); }} style={{ height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 14px", color: "#36405a", fontFamily: "inherit", fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", cursor: "pointer" }}>{matrixEditing ? "Save matrix" : "Edit matrix"}</button></header>
        <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 760, borderCollapse: "collapse", textAlign: "center" }}><thead><tr style={{ height: 42, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}><th style={{ width: 220, padding: "0 16px", textAlign: "left" }}>ZONE / SESSION GROUP</th>{passNames.map((name) => <th key={name} style={{ padding: "0 10px", whiteSpace: "nowrap" }}>{name.toUpperCase()}</th>)}</tr></thead><tbody>{matrixRows.map((row, rowIndex) => <tr key={row} style={{ height: 53, borderBottom: "1px solid #e3e8ef", color: "#101828", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}><td style={{ padding: "0 16px", textAlign: "left", whiteSpace: "nowrap" }}>{row}</td>{matrix[rowIndex].map((value, columnIndex) => <td key={`${row}-${columnIndex}`} style={{ color: value === "✓" ? "#15803d" : value === "B" ? "#2563eb" : value === "↑" ? "#b45309" : "#c2cad6", fontSize: 15, fontWeight: value === "–" ? 400 : 700 }}>{matrixEditing ? <button type="button" aria-label={`${row}, ${passNames[columnIndex]}: ${value}. Click to change access`} onClick={() => { const cycle = ["✓", "B", "↑", "–"]; setMatrix((current) => current.map((matrixRow, ri) => ri !== rowIndex ? matrixRow : matrixRow.map((cell, ci) => ci !== columnIndex ? cell : cycle[(cycle.indexOf(cell) + 1) % cycle.length]))); }} style={{ minWidth: 28, minHeight: 32, border: 0, borderRadius: 6, background: "transparent", color: "inherit", font: "inherit", cursor: "pointer" }}>{value}</button> : value}</td>)}</tr>)}</tbody></table></div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 14, color: "#36405a", fontSize: 12, lineHeight: "18px" }}><span><b style={{ color: "#15803d" }}>✓</b> Included</span><span><b style={{ color: "#2563eb" }}>B</b> Booking required</span><span><b style={{ color: "#b45309" }}>↑</b> Upgrade</span><span><b style={{ color: "#36405a" }}>–</b> Prohibited</span></div>
      </section>
    </> : tab === "Orders" ? <section aria-label="Orders" style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <div style={{ boxSizing: "border-box", display: "flex", minHeight: 76, flexWrap: "wrap", alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", padding: "16px 18px" }}>
        <label style={{ boxSizing: "border-box", display: "flex", width: 318, maxWidth: "100%", height: 42, flex: "0 1 318px", alignItems: "center", gap: 10, borderRadius: 10, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label="Search order number, buyer or email" placeholder="Search order #, buyer or email..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", fontFamily: "inherit", fontSize: 13, lineHeight: "18px" }}/></label>
        <select aria-label="Filter by payment" value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)} style={{ boxSizing: "border-box", width: 124, height: 42, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 10px 0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 13 }}><option value="All">Payment: All</option>{["Paid", "Pending", "Failed", "Refunded", "Refund requested"].map((value) => <option key={value}>{value}</option>)}</select>
        <select aria-label="Filter by pass" value={orderPassFilter} onChange={(event) => setOrderPassFilter(event.target.value)} style={{ boxSizing: "border-box", width: 96, height: 42, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 10px 0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 13 }}><option value="All">Pass: All</option>{passNames.map((value) => <option key={value}>{value}</option>)}</select>
        <select aria-label="Filter by date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} style={{ boxSizing: "border-box", width: 106, height: 42, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 10px 0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 13 }}><option value="Any">Date: Any</option><option value="February">February</option><option value="March">March</option></select>
        <button type="button" onClick={exportCsv} style={{ display: "inline-flex", width: 76, height: 42, alignItems: "center", justifyContent: "center", marginLeft: "auto", border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", color: "#36405a", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Export</button>
      </div>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 920, borderCollapse: "collapse", textAlign: "left" }}><thead><tr style={{ height: 44, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>{["ORDER", "BUYER", "ITEMS", "AMOUNT", "PAYMENT", "TICKETS", "CREATED", ""].map((heading) => <th key={heading} style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{heading}</th>)}</tr></thead><tbody>
        {visibleOrders.map((order, index) => { const tone = order.payment === "Paid" ? ["#dcfce7", "#15803d"] : order.payment === "Refunded" ? ["#f0f3f7", "#475569"] : order.payment === "Failed" ? ["#fee2e2", "#dc2626"] : ["#fff2c2", "#b45309"]; return <tr key={order.id} style={{ height: 65, borderTop: "1px solid #e3e8ef", background: index % 2 ? "#f7f9fb" : "#fff", color: "#101828", fontSize: 14, lineHeight: "22px" }}><td style={{ padding: "0 16px", color: "#0a3f8b", fontWeight: 500 }}>{order.id}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{order.buyer}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{order.items}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{order.amount}</td><td style={{ padding: "0 16px" }}><span style={{ display: "inline-flex", minHeight: 24, alignItems: "center", gap: 6, borderRadius: 999, background: tone[0], padding: "0 10px", color: tone[1], fontSize: 12, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><i style={{ width: 6, height: 6, borderRadius: "50%", background: tone[1] }}/>{order.payment}</span></td><td style={{ padding: "0 16px", color: order.tickets === "Not issued" ? "#677189" : "#101828", whiteSpace: "nowrap" }}>{order.tickets}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{order.created}</td><td style={{ padding: "0 12px", textAlign: "center" }}><button type="button" aria-label={`Actions for order ${order.id}`} onClick={() => setNotice(`Order ${order.id} · ${order.buyer} · ${order.payment}`)} style={{ border: 0, background: "transparent", color: "#677189", fontSize: 18, cursor: "pointer" }}>···</button></td></tr>; })}
        {!visibleOrders.length && <tr><td colSpan={8} style={{ padding: 26, color: "#677189", textAlign: "center" }}>No orders match these filters.</td></tr>}
      </tbody></table></div>
      <footer style={{ display: "flex", minHeight: 68, alignItems: "center", justifyContent: "space-between", gap: 12, borderTop: "1px solid #e3e8ef", padding: "12px 18px", color: "#677189", fontSize: 12 }}><span>Showing 1-{visibleOrders.length} of {search || paymentFilter !== "All" || orderPassFilter !== "All" || dateFilter !== "Any" ? visibleOrders.length : "1,932"}</span><div style={{ display: "flex", gap: 6 }}>{["‹", "1", "2", "3", "…", "25", "›"].map((item, index) => <button key={`${item}-${index}`} type="button" style={{ display: "grid", width: 38, height: 38, placeItems: "center", border: "1px solid #e3e8ef", borderRadius: 9, background: item === "1" ? "#4e830a" : "#fff", color: item === "1" ? "#fff" : "#36405a", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>{item}</button>)}</div></footer>
    </section> : <section style={{ border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, color: "#677189", fontSize: 14 }}>Refund requests for Future Founders Summit 2026 will appear here.</section>}

    {showModal && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowModal(false); }} style={{ position: "fixed", zIndex: 50, inset: 0, display: "grid", placeItems: "center", background: "rgba(11,31,69,.35)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="new-pass-title" style={{ position: "relative", width: "min(100%, 440px)", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}><button type="button" aria-label="Close" onClick={() => setShowModal(false)} style={{ position: "absolute", top: 12, right: 14, border: 0, background: "transparent", color: "#677189", fontSize: 22, cursor: "pointer" }}>×</button><h2 id="new-pass-title" style={{ margin: 0, color: "#0b1f45", fontSize: 20 }}>Create pass type</h2><p style={{ margin: "6px 0 20px", color: "#677189", fontSize: 14 }}>New pass types are saved as drafts.</p><label style={{ display: "grid", gap: 7, marginTop: 14, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Pass type name<input autoFocus value={passName} onChange={(event) => setPassName(event.target.value)} placeholder="e.g. VIP" style={{ height: 42, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 10, padding: "0 12px", font: "400 14px var(--font-tajawal), sans-serif" }}/></label><label style={{ display: "grid", gap: 7, marginTop: 14, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Price<input value={passPrice} onChange={(event) => setPassPrice(event.target.value)} placeholder="e.g. EGP 1,200" style={{ height: 42, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 10, padding: "0 12px", font: "400 14px var(--font-tajawal), sans-serif" }}/></label>{error && <p role="alert" style={{ color: "#dc2626", fontSize: 13 }}>{error}</p>}<div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 22 }}><button type="button" onClick={() => setShowModal(false)} style={{ height: 40, border: 0, background: "transparent", padding: "0 12px", color: "#4a7a07", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Cancel</button><ActionButton variant="primary" onClick={savePass}>Save draft</ActionButton></div></section></div>}
    {notice && <button type="button" onClick={() => setNotice("")} style={{ position: "fixed", zIndex: 60, right: 24, bottom: 24, border: "1px solid #e3e8ef", borderRadius: 10, background: "#fff", padding: "12px 16px", color: "#36405a", font: "inherit", boxShadow: "0 4px 18px rgba(15,23,41,.12)", cursor: "pointer" }}>{notice} ×</button>}
  </main>;
}
