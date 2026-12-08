"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton } from "../components/action-button";
import { useGlobalPageSearch } from "../components/toolbar-search";

type NewsStatus = "Draft" | "Scheduled" | "Published" | "Corrected" | "Retracted";
type NewsItem = { title: string; type: string; language: string; author: string; ai: string; source: string; status: NewsStatus; version: string; feed: "Operational update" | "Event news"; category: string };

const initialItems: NewsItem[] = [
  { title: "Gate B closed — use Gate A", type: "Event alert · urgent", language: "EN · AR", author: "Omar K.", ai: "—", source: "Official", status: "Draft", version: "v2", feed: "Operational update", category: "Alerts" },
  { title: "Investor panel moved to Room 4", type: "Agenda update", language: "EN · AR", author: "Omar K.", ai: "—", source: "Session record", status: "Draft", version: "v1", feed: "Operational update", category: "Agenda" },
  { title: "Speaker spotlight: Nour Saleh", type: "Event news", language: "EN", author: "Mai K.", ai: "AI assisted", source: "Speaker record", status: "Draft", version: "v1", feed: "Event news", category: "People" },
  { title: "Day 1 parking update", type: "Announcement", language: "EN · AR", author: "Sara M.", ai: "—", source: "Official", status: "Published", version: "v3", feed: "Operational update", category: "Logistics" },
  { title: "Meet PayLink at booth B-12", type: "Sponsored", language: "EN · AR", author: "Mai K.", ai: "—", source: "Sponsor", status: "Scheduled", version: "v1", feed: "Event news", category: "Sponsors" },
];

const counts = ["Draft 6", "Draft 3", "Scheduled 2", "Scheduled 1", "Published 12", "Corrected 1", "Retracted 1"];
const inputStyle = { boxSizing: "border-box" as const, height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 13, lineHeight: "18px" };

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>;
}

export default function NewsClient() {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [feed, setFeed] = useState("All feeds");
  const [status, setStatus] = useState("Draft");
  const [search, setSearch] = useState("");
  useGlobalPageSearch(setSearch);
  const [type, setType] = useState("All");
  const [category, setCategory] = useState("All");
  const [language, setLanguage] = useState("Any");
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [notice, setNotice] = useState("");
  const [queueError, setQueueError] = useState(true);

  const visible = useMemo(() => items.filter((item) => {
    const query = search.trim().toLowerCase();
    return (feed === "All feeds" || (feed === "Operational updates" ? item.feed === "Operational update" : item.feed === "Event news"))
      && (!query || `${item.title} ${item.author} ${item.source}`.toLowerCase().includes(query))
      && (type === "All" || item.type === type)
      && (category === "All" || item.category === category)
      && (language === "Any" || (language === "Bilingual" ? item.language === "EN · AR" : item.language === language));
  }), [category, feed, items, language, search, type]);

  const exportCsv = () => {
    const rows = [["Title", "Type", "Language", "Author", "AI", "Source", "Status", "Version"], ...visible.map((item) => [item.title, item.type, item.language, item.author, item.ai, item.source, item.status, item.version])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "news-editorial.csv"; anchor.click(); URL.revokeObjectURL(url);
  };

  const createItem = () => {
    if (!title.trim()) { setNotice("Enter a title to create an item."); return; }
    setItems((current) => [{ title: title.trim(), type: "Announcement", language: "EN", author: "Sara M.", ai: "—", source: "Official", status: "Draft", version: "v1", feed: "Event news", category: "General" }, ...current]);
    setTitle(""); setShowModal(false); setStatus("All"); setFeed("All feeds"); setNotice("Item saved as draft.");
  };

  const statusTone = (value: NewsStatus) => value === "Published" ? ["#dbeafe", "#2563eb"] : value === "Scheduled" ? ["#DCFCE7", "#166534"] : value === "Draft" ? ["#f0f3f7", "#36405a"] : value === "Corrected" ? ["#f0f3f7", "#475569"] : ["#fee2e2", "#dc2626"];

  if (queueError) return <main className="news-queue-error">
    <header className="news-queue-error__header">
      <div><p className="news-queue-error__breadcrumb">Engagement &amp; AI <span>/</span> News &amp; Editorial</p><h1>News &amp; Editorial</h1><p className="news-queue-error__description">Two feeds: Operational updates and Event news (DEC-NH-01).</p></div>
      <ActionButton variant="primary" icon={<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 2.5v11M2.5 8h11"/></svg>} onClick={() => setShowModal(true)}>Create item</ActionButton>
    </header>
    <section className="news-queue-error__panel" aria-label="Editorial queue error" role="status">
      <div className="news-queue-error__card">
        <span className="news-queue-error__icon"><svg aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="none"><circle cx="10" cy="10" r="7.2" stroke="currentColor" strokeWidth="1.4"/><path d="m7.6 7.6 4.8 4.8m0-4.8-4.8 4.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg></span>
        <h2>Couldn’t load the editorial queue</h2>
        <p>Something went wrong on our side. Your<br className="news-queue-error__desktop-break"/> drafts are safe. Try again.</p>
        <button type="button" onClick={() => setQueueError(false)}>Try again</button>
      </div>
    </section>
    {showModal && <div role="presentation" className="news-queue-error__modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowModal(false); }}><section role="dialog" aria-modal="true" aria-labelledby="news-error-create-title" className="news-queue-error__modal"><h2 id="news-error-create-title">Create item</h2><p>New editorial items are saved as drafts until approved.</p><label>Title<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Enter a title"/></label><div><button type="button" onClick={() => setShowModal(false)}>Cancel</button><ActionButton variant="primary" onClick={createItem}>Save draft</ActionButton></div></section></div>}
  </main>;

  return <main style={{ color: "#101828", fontFamily: "var(--font-tajawal), sans-serif" }}>
    <header style={{ display: "flex", minHeight: 86, alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
      <div style={{ display: "grid", minWidth: 0, gap: 8 }}><p style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#677189", fontSize: 13, fontWeight: 500, lineHeight: "16px" }}>Engagement &amp; AI <span>/</span> News &amp; Editorial</p><h1 style={{ margin: 0, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "31px" }}>News &amp; Editorial</h1><p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "17px" }}>Two feeds: Operational updates and Event news — only about events on this platform (DEC-NH-01). Nothing is published without approval (NH-005, NH-009).</p></div>
      <ActionButton variant="primary" icon={<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 2.5v11M2.5 8h11"/></svg>} onClick={() => setShowModal(true)}>Create item</ActionButton>
    </header>

    <nav aria-label="News feeds" style={{ display: "flex", height: 36, gap: 20, borderBottom: "1px solid #e3e8ef", marginBottom: 20, overflowX: "auto" }}>
      {[ ["All feeds", ""], ["Operational updates", "9"], ["Event news", "17"] ].map(([label, count]) => <button key={label} type="button" onClick={() => setFeed(label)} style={{ display: "inline-flex", flex: "0 0 auto", height: 36, alignItems: "center", gap: 8, border: 0, borderBottom: feed === label ? "2px solid #DB6714" : "2px solid transparent", background: "transparent", padding: "0 4px 8px", color: feed === label ? "#0b1f45" : "#677189", fontFamily: "inherit", fontSize: 14, lineHeight: "22px", fontWeight: 500, cursor: "pointer" }}>{label}{count && <small style={{ borderRadius: 999, background: "#f0f3f7", padding: "2px 6px", color: "#677189", fontSize: 10.5 }}>{count}</small>}</button>)}
    </nav>

    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 22 }}>{counts.map((label, index) => { const [name, number] = label.split(" "); const selected = index === 1 ? status === "Draft" : status === name && index !== 0; return <button key={`${label}-${index}`} type="button" onClick={() => setStatus(selected ? "All" : name)} style={{ display: "inline-flex", height: 32, alignItems: "center", gap: 6, border: `1px solid ${selected ? "#DB6714" : "#c2cad6"}`, borderRadius: 999, background: selected ? "#FDF0E7" : "#fff", padding: "0 12px", color: selected ? "#9A460E" : "#36405a", fontFamily: "inherit", fontSize: 11.5, fontWeight: 700, cursor: "pointer" }}>{name}<span style={{ color: selected ? "#9A460E" : "#677189", fontWeight: 500 }}>{number}</span></button>; })}</div>

    <section aria-label="Editorial items" style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <div style={{ boxSizing: "border-box", display: "flex", minHeight: 68, flexWrap: "wrap", alignItems: "center", gap: 8, borderBottom: "1px solid #e3e8ef", padding: "14px" }}>
        <label style={{ boxSizing: "border-box", display: "flex", width: 278, maxWidth: "100%", height: 38, flex: "0 1 278px", alignItems: "center", gap: 9, borderRadius: 9, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label="Search by title, author or source" placeholder="Search title, author or source..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", fontFamily: "inherit", fontSize: 12.5 }}/></label>
        <select aria-label="Filter by type" value={type} onChange={(event) => setType(event.target.value)} style={{ ...inputStyle, width: 87, height: 38, borderRadius: 9, padding: "0 9px" }}><option value="All">Type: All</option>{[...new Set(items.map((item) => item.type))].map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)} style={{ ...inputStyle, width: 111, height: 38, borderRadius: 9, padding: "0 9px" }}><option value="All">Category: All</option>{[...new Set(items.map((item) => item.category))].map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="Filter by language" value={language} onChange={(event) => setLanguage(event.target.value)} style={{ ...inputStyle, width: 130, height: 40, borderRadius: 10, padding: "0 10px 0 12px" }}><option value="Any">Language: Any</option><option value="Bilingual">Bilingual</option><option value="EN">EN</option><option value="AR">AR</option></select>
        <button type="button" onClick={exportCsv} style={{ display: "inline-flex", width: 67, height: 38, alignItems: "center", justifyContent: "center", marginLeft: "auto", border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", color: "#36405a", fontFamily: "inherit", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Export</button>
      </div>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 920, borderCollapse: "collapse", textAlign: "left" }}><thead><tr style={{ height: 40, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>{["TITLE", "TYPE", "LANG.", "AUTHOR", "AI", "SOURCE", "STATUS", "VER.", ""].map((heading) => <th key={heading} style={{ padding: "0 12px", whiteSpace: "nowrap" }}>{heading}</th>)}</tr></thead><tbody>
        {visible.map((item) => { const tone = statusTone(item.status); return <tr key={`${item.title}-${item.version}`} style={{ height: 58, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 12.5, lineHeight: "18px" }}><td style={{ maxWidth: 240, overflow: "hidden", padding: "0 12px", color: "#101828", fontSize: 14, fontWeight: 500, lineHeight: "22px", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title === "Speaker spotlight: Nour Saleh" || item.title === "Day 1 parking update" ? <button type="button" onClick={() => router.push(item.title === "Day 1 parking update" ? "/news/day-1-parking-update" : "/news/edit/speaker-spotlight")} style={{ border: 0, background: "transparent", padding: 0, color: "inherit", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left" }}>{item.title}</button> : item.title}</td><td style={{ padding: "0 12px", whiteSpace: "nowrap" }}>{item.type === "Event alert · urgent" || item.type === "Sponsored" ? <span style={{ display: "inline-flex", minHeight: 22, alignItems: "center", gap: 5, borderRadius: 999, background: item.type === "Sponsored" ? "#f0f3f7" : "#fee2e2", padding: "2px 8px", color: item.type === "Sponsored" ? "#475569" : "#dc2626", fontSize: 11, fontWeight: 700 }}><i style={{ width: 5, height: 5, borderRadius: "50%", background: "currentColor" }}/>{item.type}</span> : item.type}</td><td style={{ padding: "0 12px", whiteSpace: "nowrap" }}>{item.language}</td><td style={{ padding: "0 12px", whiteSpace: "nowrap" }}>{item.author}</td><td style={{ padding: "0 12px" }}>{item.ai === "AI assisted" ? <span style={{ borderRadius: 999, background: "#f0f3f7", padding: "4px 8px", color: "#475569", fontSize: 10.5, fontWeight: 700 }}>● AI assisted</span> : "—"}</td><td style={{ maxWidth: 110, overflow: "hidden", padding: "0 12px", color: item.source === "Speaker record" ? "#9A460E" : "#36405a", fontWeight: item.source === "Speaker record" ? 700 : 400, textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.source}</td><td style={{ padding: "0 12px" }}><span style={{ display: "inline-flex", minHeight: 22, alignItems: "center", gap: 5, borderRadius: 999, background: tone[0], padding: "2px 8px", color: tone[1], fontSize: 13, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><i style={{ width: 5, height: 5, borderRadius: "50%", background: tone[1] }}/>{item.status}</span></td><td style={{ padding: "0 12px" }}>{item.version}</td><td style={{ padding: "0 8px", textAlign: "center" }}><button type="button" aria-label={`Actions for ${item.title}`} onClick={() => setNotice(`${item.title} · ${item.status}`)} style={{ border: 0, background: "transparent", color: "#677189", fontSize: 17, cursor: "pointer" }}>···</button></td></tr>; })}
        {!visible.length && <tr><td colSpan={9} style={{ padding: 24, color: "#677189", textAlign: "center" }}>No editorial items match these filters.</td></tr>}
      </tbody></table></div>
      <footer style={{ display: "flex", minHeight: 60, alignItems: "center", justifyContent: "space-between", gap: 12, padding: "8px 14px", color: "#677189", fontSize: 11 }}><span>Showing 1-{visible.length} of {search || feed !== "All feeds" || type !== "All" || category !== "All" || language !== "Any" ? visible.length : 31}</span><div style={{ display: "flex", gap: 6 }}>{["‹", "1", "›"].map((value) => <button key={value} type="button" style={{ display: "grid", width: 34, height: 34, placeItems: "center", border: "1px solid #e3e8ef", borderRadius: 8, background: value === "1" ? "#9A460E" : "#fff", color: value === "1" ? "#fff" : "#36405a", fontFamily: "inherit", fontWeight: 700, cursor: "pointer" }}>{value}</button>)}</div></footer>
    </section>

    {showModal && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowModal(false); }} style={{ position: "fixed", zIndex: 50, inset: 0, display: "grid", placeItems: "center", background: "rgba(11,31,69,.35)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="news-create-title" style={{ width: "min(100%, 440px)", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}><h2 id="news-create-title" style={{ margin: 0, color: "#0b1f45", fontSize: 20 }}>Create item</h2><p style={{ color: "#677189", fontSize: 14 }}>New editorial items are saved as drafts until approved.</p><label style={{ display: "grid", gap: 7, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Title<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Enter a title" style={{ height: 42, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 10, padding: "0 12px", font: "400 14px var(--font-tajawal), sans-serif" }}/></label><div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 22 }}><button type="button" onClick={() => setShowModal(false)} style={{ height: 40, border: 0, background: "transparent", padding: "0 12px", color: "#9A460E", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Cancel</button><ActionButton variant="primary" onClick={createItem}>Save draft</ActionButton></div></section></div>}
    {notice && <button type="button" onClick={() => setNotice("")} style={{ position: "fixed", zIndex: 60, right: 24, bottom: 24, border: "1px solid #e3e8ef", borderRadius: 10, background: "#fff", padding: "12px 16px", color: "#36405a", font: "inherit", boxShadow: "0 4px 18px rgba(15,23,41,.12)", cursor: "pointer" }}>{notice} ×</button>}
  </main>;
}
