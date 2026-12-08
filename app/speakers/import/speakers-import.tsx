"use client";

import { useRef, useState, type ChangeEvent } from "react";

type Issue = { row: number; name: string; problem: string; detail: string; kind: "duplicate" | "missing" | "unsafe" };

const initialIssues: Issue[] = [
  { row: 7, name: "Karim Fawzy", problem: "Duplicate", detail: "Matches existing speaker (same email)", kind: "duplicate" },
  { row: 12, name: "Mona Hassan", problem: "Duplicate", detail: "Appears twice in file (rows 12, 31)", kind: "duplicate" },
  { row: 19, name: "—", problem: "Missing mandatory field", detail: "Full name (English) empty", kind: "missing" },
  { row: 24, name: "GreenGrid", problem: "Missing mandatory field", detail: "Type empty", kind: "missing" },
  { row: 40, name: "Souq Logistics", problem: "Unsafe link", detail: "Website uses http:// redirect", kind: "unsafe" },
];

const css = String.raw`.speaker-import{color:#101828;font-family:var(--font-tajawal),sans-serif}
.si-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:24px}
.si-breadcrumb{margin:0 0 6px;color:#677189;font-size:12px;line-height:18px}
.si-head h1{margin:0;color:#0e1c3d;font-size:26px;font-weight:700;line-height:34px}
.si-head p:last-child{margin:4px 0 0;color:#677189;font-size:12px;line-height:18px}
.si-button{display:inline-flex;height:38px;align-items:center;justify-content:center;border:1px solid #c2cad6;border-radius:9px;background:#fff;padding:0 14px;color:#36405a;font:700 13px/18px var(--font-tajawal),sans-serif;text-align:center;cursor:pointer;transition:filter 140ms ease,box-shadow 140ms ease,transform 140ms ease}
.si-button:hover{filter:brightness(.98);box-shadow:0 2px 6px rgb(15 23 41 / 10%)}
.si-button:active{transform:translateY(.5px);box-shadow:0 1px 3px rgb(15 23 41 / 14%)}
.si-card{overflow:hidden;border:1px solid #e3e8ef;border-radius:14px;background:#fff;box-shadow:0 1px 3px rgba(15,23,41,.05)}
.si-file-card{margin-bottom:22px;padding:18px 20px}
.si-file-top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.si-file-name{margin:0;color:#0e1c3d;font-size:14px;font-weight:700;line-height:22px}
.si-file-meta{margin:2px 0 0;color:#677189;font-size:12px;line-height:18px}
.si-counts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;margin-top:16px}
.si-count{display:grid;gap:5px}
.si-count label{color:#7b879f;font-size:12px;line-height:18px}
.si-badge{display:inline-flex;width:max-content;min-width:30px;align-items:center;justify-content:center;gap:6px;border-radius:999px;padding:3px 9px;font-size:13px;font-weight:700;line-height:18px}
.si-badge:before{width:6px;height:6px;border-radius:50%;background:currentColor;content:""}
.si-valid{background:#dcfce7;color:#15803d}.si-duplicate{background:#fff1c2;color:#a64b00}.si-error{background:#fee2e2;color:#dc2626}
.si-table-head{padding:14px 20px 12px}
.si-table-head h2{margin:0;color:#101828;font-size:16px;font-weight:700;line-height:24px}
.si-table-head p{margin:3px 0 0;color:#7b879f;font-size:12px;line-height:18px}
.si-table-wrap{overflow-x:auto}
.si-table{width:100%;min-width:760px;border-collapse:collapse;table-layout:fixed}
.si-table th{height:36px;border-top:1px solid #e3e8ef;border-bottom:1px solid #e3e8ef;background:#f7f9fb;padding:0 14px;color:#677189;font-size:11px;font-weight:700;line-height:16px;letter-spacing:.06em;text-align:left}
.si-table td{height:48px;border-bottom:1px solid #e3e8ef;padding:0 14px;color:#36405a;font-size:14px;line-height:22px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.si-table th:nth-child(1){width:7%}.si-table th:nth-child(2){width:21%}.si-table th:nth-child(3){width:22%}.si-table th:nth-child(4){width:50%}
.si-table td:first-child,.si-table td:nth-child(2){color:#101828}
.si-table tr:last-child td{border-bottom:0}
.si-footer{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:22px;border:1px solid #e3e8ef;border-radius:14px;background:#fff;padding:12px 20px;box-shadow:0 1px 3px rgba(15,23,41,.05)}
.si-footer-note{display:flex;align-items:center;gap:8px;color:#677189;font-size:12px;line-height:18px}
.si-footer-note svg{width:16px;height:16px;flex:0 0 16px;fill:none;stroke:currentColor;stroke-width:1.5}
.si-actions{display:flex;align-items:center;gap:28px}.si-cancel{border:0;background:transparent;color:#9a460e;font:700 13px/18px var(--font-tajawal),sans-serif;cursor:pointer}.si-import{height:38px;border:0;border-radius:9px;background:#bd520b;padding:0 15px;color:#fff;font:700 13px/18px var(--font-tajawal),sans-serif;cursor:pointer;transition:filter 140ms ease,box-shadow 140ms ease,transform 140ms ease}.si-import:hover{filter:brightness(.98);box-shadow:0 2px 6px rgb(15 23 41 / 10%)}.si-import:active{transform:translateY(.5px)}
.si-toast{position:fixed;right:24px;bottom:24px;z-index:40;border:1px solid #e3e8ef;border-radius:10px;background:#fff;padding:12px 16px;color:#36405a;font-size:13px;box-shadow:0 4px 18px rgba(15,23,41,.12)}
@media(max-width:650px){.si-head{align-items:flex-start;flex-direction:column}.si-counts{grid-template-columns:repeat(2,minmax(0,1fr))}.si-footer{align-items:flex-start;flex-direction:column}.si-actions{width:100%;justify-content:flex-end}}`;

export default function SpeakersImport() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("speakers-gts-2026.csv");
  const [issues, setIssues] = useState(initialIssues);
  const [totalRows, setTotalRows] = useState(52);
  const [notice, setNotice] = useState("");
  const validRows = Math.max(0, totalRows - 1 - issues.length);

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const rows = (await file.text()).split(/\r?\n/).filter((line) => line.trim()).length;
    setTotalRows(rows);
    setIssues([]);
  };

  const downloadTemplate = () => {
    const csv = "Full name (English),Full name (Arabic),Type,Category,Booth,Email,Website,Description (English),Description (Arabic)\r\n";
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "speakers-partners-template.csv"; anchor.click(); URL.revokeObjectURL(url);
  };

  return <main className="speaker-import">
    <style>{css}</style>
    <header className="si-head"><div><p className="si-breadcrumb">Speakers &amp; Exhibitors&nbsp; / &nbsp;Import</p><h1>Import speakers &amp; partners</h1><p>Upload a CSV. Rows are checked for duplicates, missing mandatory fields and unsafe links before anything is saved (EV-005).</p></div><button className="si-button" onClick={downloadTemplate}>Download template</button></header>
    <input ref={inputRef} type="file" accept=".csv,text/csv" hidden onChange={readFile}/>
    <section className="si-card si-file-card"><div className="si-file-top"><div><p className="si-file-name">{fileName}</p><p className="si-file-meta">{totalRows} rows · uploaded 14:40</p></div><button className="si-button" onClick={() => inputRef.current?.click()}>Replace file</button></div><div className="si-counts"><div className="si-count"><label>Valid rows</label><span className="si-badge si-valid">{validRows}</span></div><div className="si-count"><label>Duplicates</label><span className="si-badge si-duplicate">{issues.filter((issue) => issue.kind === "duplicate").length}</span></div><div className="si-count"><label>Missing mandatory fields</label><span className="si-badge si-error">{issues.filter((issue) => issue.kind === "missing").length}</span></div><div className="si-count"><label>Unsafe links</label><span className="si-badge si-error">{issues.filter((issue) => issue.kind === "unsafe").length}</span></div></div></section>
    <section className="si-card"><header className="si-table-head"><h2>Rows that will be skipped</h2><p>Fix in the file and re-upload, or import valid rows only</p></header><div className="si-table-wrap"><table className="si-table"><thead><tr><th>ROW</th><th>NAME</th><th>PROBLEM</th><th>DETAIL</th></tr></thead><tbody>{issues.map((issue) => <tr key={`${issue.row}-${issue.kind}`}><td>{issue.row}</td><td>{issue.name}</td><td><span className={`si-badge ${issue.kind === "duplicate" ? "si-duplicate" : "si-error"}`}>{issue.problem}</span></td><td>{issue.detail}</td></tr>)}</tbody></table></div>{issues.length === 0 && <p style={{ padding: "18px 20px", color: "#15803d", fontSize: 14, lineHeight: "22px" }}>No rows will be skipped.</p>}</section>
    <footer className="si-footer"><span className="si-footer-note"><svg aria-hidden="true" viewBox="0 0 18 18"><circle cx="9" cy="9" r="7"/><path d="M9 8v4m0-7h.01"/></svg>Nothing is saved until you import. Imported items arrive as Draft.</span><div className="si-actions"><button className="si-cancel" onClick={() => setNotice("Import cancelled.")}>Cancel</button><button className="si-import" onClick={() => setNotice(`${validRows} valid rows imported as drafts.`)}>Import {validRows} valid rows</button></div></footer>
    {notice && <button className="si-toast" onClick={() => setNotice("")}>{notice}　×</button>}
  </main>;
}
