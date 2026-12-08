"use client";

import { useState } from "react";
import { ActionButton } from "../../components/action-button";

type ItemVersion = { version: string; status: "Published" | "Corrected" | "Retracted"; editor: string; publisher: string; time: string; ai: string; en: string; ar: string };
const originalVersions: ItemVersion[] = [
  { version: "v3", status: "Published", editor: "Sara M.", publisher: "Omar K.", time: "12 Mar 08:05", ai: "\u2014", en: "Parking P2 is full. Use P4 with shuttle every 10 min.", ar: "موقف P2 ممتلئ. استخدم P4 مع حافلة كل ١٠ دقائق." },
  { version: "v2", status: "Corrected", editor: "Sara M.", publisher: "Omar K.", time: "11 Mar 19:40", ai: "\u2014", en: "Parking P2 is almost full. Use P4 with shuttle every 10 min.", ar: "موقف P2 أوشك على الامتلاء. استخدم P4 مع حافلة كل ١٠ دقائق." },
  { version: "v1", status: "Published", editor: "Sara M.", publisher: "Omar K.", time: "11 Mar 18:10", ai: "Translated", en: "Parking is available at P2 and P4.", ar: "يتوفر موقف للسيارات في P2 وP4." },
];

export default function PublishedItemHistory() {
  const [versions, setVersions] = useState(originalVersions);
  const [selectedVersion, setSelectedVersion] = useState("v3");
  const [itemStatus, setItemStatus] = useState<"Published" | "Corrected" | "Retracted">("Published");
  const [currentEn, setCurrentEn] = useState(originalVersions[0].en);
  const [currentAr, setCurrentAr] = useState(originalVersions[0].ar);
  const [showGuidance, setShowGuidance] = useState(true);
  const [showCorrect, setShowCorrect] = useState(false);
  const [showRetract, setShowRetract] = useState(false);
  const [correctEn, setCorrectEn] = useState(originalVersions[0].en);
  const [correctAr, setCorrectAr] = useState(originalVersions[0].ar);
  const [notice, setNotice] = useState("");
  const selected = versions.find((item) => item.version === selectedVersion) ?? versions[0];

  const selectVersion = (version: ItemVersion) => {
    setSelectedVersion(version.version);
    setCurrentEn(version.en);
    setCurrentAr(version.ar);
  };

  const publishCorrection = () => {
    const nextVersion = `v${Math.max(...versions.map((item) => Number(item.version.slice(1)))) + 1}`;
    const correction: ItemVersion = { version: nextVersion, status: "Corrected", editor: "Sara M.", publisher: "Sara M.", time: "12 Mar now", ai: "—", en: correctEn, ar: correctAr };
    setVersions((current) => [correction, ...current]);
    setSelectedVersion(nextVersion);
    setCurrentEn(correctEn);
    setCurrentAr(correctAr);
    setItemStatus("Corrected");
    setShowCorrect(false);
    setNotice(`${nextVersion} published with the Corrected label.`);
  };

  const retractItem = () => {
    const nextVersion = `v${Math.max(...versions.map((item) => Number(item.version.slice(1)))) + 1}`;
    const retraction: ItemVersion = { ...selected, version: nextVersion, status: "Retracted", editor: "Sara M.", publisher: "—", time: "12 Mar now" };
    setVersions((current) => [retraction, ...current]);
    setSelectedVersion(nextVersion);
    setItemStatus("Retracted");
    setShowRetract(false);
    setNotice("Item retracted from the app. Version history is preserved.");
  };

  return <main className="pih-page">
    <style>{`
      .pih-page{color:#101828;font-family:var(--font-tajawal),sans-serif;padding-bottom:24px}
      .pih-head{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:22px}
      .pih-crumb{margin:0 0 5px;color:#677189;font-size:12px;line-height:18px}
      .pih-title{margin:0;color:#0e1c3d;font-size:26px;font-weight:700;line-height:34px}
      .pih-meta{margin:7px 0 0;color:#677189;font-size:14px;line-height:22px}
      .pih-actions{display:flex;align-items:center;gap:10px;flex:0 0 auto}
      .pih-status{display:inline-flex;height:24px;align-items:center;gap:6px;border-radius:999px;background:#dbeafe;padding:0 10px;color:#2563eb;font-size:13px;font-weight:700;line-height:18px;white-space:nowrap}
      .pih-status:before{width:7px;height:7px;border-radius:50%;background:currentColor;content:""}
      .pih-retract{height:38px;border:1px solid #dc2626;border-radius:9px;background:#dc2626;padding:0 14px;color:#fff;font:700 13px/18px var(--font-tajawal),sans-serif}
      .pih-layout{display:grid;grid-template-columns:minmax(0,2fr) minmax(280px,1fr);align-items:start;gap:18px}
      .pih-main{display:grid;gap:18px;min-width:0}
      .pih-side{display:grid;gap:18px}
      .pih-card{overflow:hidden;border:1px solid #e3e8ef;border-radius:14px;background:#fff;box-shadow:0 1px 3px rgb(15 23 41 / 6%)}
      .pih-card-head{padding:14px 20px}
      .pih-card-title{margin:0;color:#0e1c3d;font-size:16px;font-weight:700;line-height:24px}
      .pih-card-sub{margin:4px 0 0;color:#7b879e;font-size:12px;line-height:18px}
      .pih-table-wrap{overflow-x:auto}
      .pih-table{width:100%;min-width:660px;border-collapse:collapse;table-layout:fixed;text-align:left}
      .pih-table th{height:38px;border-top:1px solid #e3e8ef;border-bottom:1px solid #e3e8ef;background:#f7f9fb;padding:0 13px;color:#677189;font-size:11px;font-weight:700;line-height:16px;letter-spacing:.06em;white-space:nowrap}
      .pih-table td{height:51px;border-bottom:1px solid #e3e8ef;padding:0 13px;color:#36405a;font-size:14px;line-height:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .pih-table tr:last-child td{border-bottom:0}
      .pih-version{border:0;background:transparent;padding:0;color:#182f63;font:500 14px/22px var(--font-tajawal),sans-serif}
      .pih-ver-status{display:inline-flex;min-height:22px;align-items:center;gap:5px;border-radius:999px;padding:2px 8px;font-size:13px;font-weight:700;line-height:18px}
      .pih-ver-status:before{width:6px;height:6px;border-radius:50%;background:currentColor;content:""}
      .pih-ver-status--published{background:#dbeafe;color:#2563eb}
      .pih-ver-status--corrected{background:#fff2c2;color:#b45309}
      .pih-ver-status--retracted{background:#fee2e2;color:#dc2626}
      .pih-pub-record{padding:16px 20px}
      .pih-record-ref{margin:4px 0 16px;color:#7b879e;font-size:12px;line-height:18px}
      .pih-record-list{display:grid;gap:15px;margin:0}
      .pih-record-row{display:grid;gap:3px}
      .pih-record-row dt{color:#7b879e;font-size:12px;line-height:18px}
      .pih-record-row dd{margin:0;color:#101828;font-size:14px;line-height:22px}
      .pih-content{padding:16px 20px}
      .pih-content-langs{display:flex;gap:8px;margin:6px 0 16px;color:#7b879e;font-size:12px;line-height:18px}
      .pih-content-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
      .pih-content-label{margin:0 0 4px;color:#7b879e;font-size:12px;line-height:18px}
      .pih-content-copy{margin:0;color:#101828;font-size:14px;line-height:22px}
      .pih-info{position:relative;display:flex;align-items:flex-start;gap:11px;border-radius:12px;background:#dbeafe;padding:14px 34px 14px 15px;color:#2563eb}
      .pih-info-copy{flex:1;color:#101828}
      .pih-info-title{margin:0 0 3px;font-size:14px;font-weight:500;line-height:22px}
      .pih-info-text{margin:0;color:#36405a;font-size:14px;line-height:22px}
      .pih-dismiss{position:absolute;top:8px;right:9px;display:grid;width:24px;height:24px;place-items:center;border:0;border-radius:6px;background:transparent;color:#677189;font-size:20px;line-height:1}
      .pih-modal-overlay{position:fixed;z-index:50;inset:0;display:grid;place-items:center;background:rgba(11,31,69,.35);padding:20px}
      .pih-modal{width:min(100%,520px);box-sizing:border-box;border:1px solid #e3e8ef;border-radius:16px;background:#fff;padding:24px;box-shadow:0 8px 28px rgb(15 23 41 / 16%)}
      .pih-modal-title{margin:0;color:#0e1c3d;font-size:20px;font-weight:700;line-height:28px}
      .pih-modal-copy{margin:6px 0 18px;color:#677189;font-size:14px;line-height:22px}
      .pih-modal-label{display:grid;gap:6px;margin:14px 0;color:#36405a;font-size:13px;font-weight:700;line-height:18px}
      .pih-modal-textarea{box-sizing:border-box;width:100%;min-height:68px;border:1px solid #c2cad6;border-radius:9px;padding:9px 12px;color:#36405a;font:400 14px/22px var(--font-tajawal),sans-serif;resize:none}
      .pih-modal-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:22px}
      @media(max-width:850px){.pih-layout{grid-template-columns:1fr}.pih-head{align-items:flex-start;flex-direction:column}.pih-actions{flex-wrap:wrap}}
      @media(max-width:560px){.pih-content-grid{grid-template-columns:1fr}}
    `}</style>

    <header className="pih-head"><div><p className="pih-crumb">News &amp; Editorial&nbsp; / &nbsp;Day 1 parking update</p><h1 className="pih-title">Day 1 parking update</h1><p className="pih-meta">Announcement · {itemStatus} {selected.version} · Operational updates · all attendees</p></div><div className="pih-actions"><span className="pih-status">{itemStatus}</span><button type="button" className="pih-retract" onClick={()=>setShowRetract(true)} disabled={itemStatus === "Retracted"}>Retract...</button><ActionButton variant="secondary" fontSize={13} lineHeight="18px" onClick={()=>{setCorrectEn(currentEn);setCorrectAr(currentAr);setShowCorrect(true);}}>Correct</ActionButton></div></header>

    <div className="pih-layout"><div className="pih-main">
      <section className="pih-card"><div className="pih-card-head"><h2 className="pih-card-title">Version history</h2><p className="pih-card-sub">Source, original date, editor and status kept per version (§7.4, EV-006)</p></div><div className="pih-table-wrap"><table className="pih-table"><colgroup><col style={{width:"12%"}}/><col style={{width:"19%"}}/><col style={{width:"18%"}}/><col style={{width:"18%"}}/><col style={{width:"20%"}}/><col style={{width:"13%"}}/></colgroup><thead><tr>{["VERSION", "STATUS", "EDITED BY", "PUBLISHED BY", "TIMESTAMP", "AI"].map((heading)=><th key={heading}>{heading}</th>)}</tr></thead><tbody>{versions.map((version)=><tr key={version.version} style={{background:selectedVersion===version.version?"#fff":"#fff"}}><td><button type="button" className="pih-version" aria-current={selectedVersion===version.version?"true":undefined} onClick={()=>selectVersion(version)}>{version.version}</button></td><td><span className={`pih-ver-status pih-ver-status--${version.status.toLowerCase()}`}>{version.status}</span></td><td>{version.editor}</td><td>{version.publisher}</td><td>{version.time}</td><td>{version.ai}</td></tr>)}</tbody></table></div></section>
      <section className="pih-card pih-content"><h2 className="pih-card-title">Current content ({selected.version})</h2><div className="pih-content-langs"><span>EN</span><span>·</span><span>AR</span></div><div className="pih-content-grid"><div><p className="pih-content-label">English</p><p className="pih-content-copy">{currentEn}</p></div><div dir="rtl"><p className="pih-content-label">العربية</p><p className="pih-content-copy">{currentAr}</p></div></div></section>
    </div>

    <aside className="pih-side"><section className="pih-card pih-pub-record"><h2 className="pih-card-title">Publication record</h2><p className="pih-record-ref">EV-006</p><dl className="pih-record-list"><div className="pih-record-row"><dt>Author</dt><dd>Sara Mahmoud</dd></div><div className="pih-record-row"><dt>First published</dt><dd>11 Mar 18:10</dd></div><div className="pih-record-row"><dt>Last published</dt><dd>{selected.time}</dd></div><div className="pih-record-row"><dt>Published by</dt><dd>{selected.publisher === "—" ? "Omar Khaled" : selected.publisher === "Omar K." ? "Omar Khaled" : selected.publisher}</dd></div><div className="pih-record-row"><dt>Feed</dt><dd>Operational updates</dd></div></dl></section>
      {showGuidance && <aside className="pih-info"><svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="10" cy="10" r="8"/><path d="M10 9v5m0-8h.01" strokeLinecap="round"/></svg><div className="pih-info-copy"><p className="pih-info-title">Correct or retract?</p><p className="pih-info-text">Correct publishes a new version with a “corrected” label. Retract removes it from the app; the history stays here.</p></div><button type="button" aria-label="Dismiss guidance" className="pih-dismiss" onClick={()=>setShowGuidance(false)}>×</button></aside>}</aside></div>

    {showCorrect && <div className="pih-modal-overlay" role="presentation" onMouseDown={(event)=>{if(event.target===event.currentTarget)setShowCorrect(false);}}><section className="pih-modal" role="dialog" aria-modal="true" aria-labelledby="correct-item-title"><h2 className="pih-modal-title" id="correct-item-title">Publish a corrected version</h2><p className="pih-modal-copy">The correction will be published as a new version and marked Corrected. Earlier versions stay in the history.</p><label className="pih-modal-label">English<textarea className="pih-modal-textarea" value={correctEn} onChange={(event)=>setCorrectEn(event.target.value)}/></label><label className="pih-modal-label" dir="rtl">العربية<textarea className="pih-modal-textarea" dir="rtl" value={correctAr} onChange={(event)=>setCorrectAr(event.target.value)}/></label><div className="pih-modal-actions"><ActionButton variant="secondary" fontSize={13} lineHeight="18px" onClick={()=>setShowCorrect(false)}>Cancel</ActionButton><ActionButton variant="primary" fontSize={13} lineHeight="18px" onClick={publishCorrection}>Publish correction</ActionButton></div></section></div>}
    {showRetract && <div className="pih-modal-overlay" role="presentation" onMouseDown={(event)=>{if(event.target===event.currentTarget)setShowRetract(false);}}><section className="pih-modal" role="dialog" aria-modal="true" aria-labelledby="retract-item-title"><h2 className="pih-modal-title" id="retract-item-title">Retract this item?</h2><p className="pih-modal-copy">It will be removed from the app for attendees. The publication record and version history will remain available to your team.</p><div className="pih-modal-actions"><ActionButton variant="secondary" fontSize={13} lineHeight="18px" onClick={()=>setShowRetract(false)}>Cancel</ActionButton><button type="button" className="pih-retract" onClick={retractItem}>Retract item</button></div></section></div>}
    {notice && <button type="button" onClick={()=>setNotice("")} style={{position:"fixed",zIndex:60,right:24,bottom:24,border:"1px solid #e3e8ef",borderRadius:10,background:"#fff",padding:"12px 16px",color:"#36405a",font:"500 14px/22px var(--font-tajawal),sans-serif",boxShadow:"0 4px 18px rgb(15 23 41 / 12%)"}}>{notice} ×</button>}
  </main>;
}
