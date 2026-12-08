"use client";

import { useState } from "react";
import { ActionButton } from "../../../components/action-button";

type FormField = { name: string; type: string; rules: string };
const startingFields: FormField[] = [
  { name: "Full name *", type: "Short text", rules: "Required · EN/AR label" },
  { name: "Email *", type: "Email", rules: "Required · verified by OTP (RG-001)" },
  { name: "Company", type: "Short text", rules: "Optional" },
  { name: "Role / job title *", type: "Single choice", rules: "Required" },
  { name: "Interests", type: "Interests (tags)", rules: "Used for agenda & matching" },
];
const consentRows = [
  { name: "Marketing communications", purpose: "Purpose", detail: "Optional", status: "good" },
  { name: "Networking visibility", purpose: "Purpose", detail: "Optional", status: "good" },
  { name: "AI matchmaking", purpose: "Purpose", detail: "Separate from networking (AIM-001)", status: "good" },
  { name: "Exhibitor lead sharing", purpose: "Purpose missing", detail: "Add purpose text", status: "missing" },
];

const inputStyle = { boxSizing: "border-box" as const, width: "100%", height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 12px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" };

function PlusIcon() {
  return <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M8 3v10M3 8h10"/></svg>;
}

function ErrorIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10" cy="10" r="8"/><path d="m7 7 6 6m0-6-6 6"/></svg>;
}

export default function RegistrationFormEditor() {
  const [fields, setFields] = useState(startingFields);
  const [selected, setSelected] = useState(3);
  const [showWarning, setShowWarning] = useState(true);
  const [required, setRequired] = useState(true);
  const [notice, setNotice] = useState("");
  const selectedField = fields[selected] ?? fields[0];

  const addField = () => {
    const next = [...fields, { name: "New field", type: "Short text", rules: "Optional" }];
    setFields(next);
    setSelected(next.length - 1);
    setNotice("New field added");
  };

  return <main className="rfe-page">
    <style>{`
      .rfe-page{color:#101828;font-family:var(--font-tajawal),sans-serif}
      .rfe-header{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 22px}
      .rfe-breadcrumb{margin:0 0 6px;color:#677189;font-size:12px;line-height:18px}
      .rfe-title{margin:0;color:#0e1c3d;font-size:26px;font-weight:700;line-height:34px}
      .rfe-meta{margin:7px 0 0;color:#677189;font-size:14px;line-height:22px}
      .rfe-actions{display:flex;align-items:center;gap:10px;flex:0 0 auto}
      .rfe-status{display:inline-flex;height:24px;align-items:center;gap:6px;border-radius:999px;background:#dbeafe;padding:0 10px;color:#2563eb;font-size:13px;font-weight:700;line-height:18px;white-space:nowrap}
      .rfe-status-icon{display:block;width:14px;height:14px;flex:0 0 14px}
      .rfe-alert{display:flex;align-items:flex-start;gap:10px;margin-bottom:20px;border-radius:12px;background:#fee2e2;padding:12px 14px;color:#b91c1c}
      .rfe-alert-copy{min-width:0;flex:1;color:#101828}
      .rfe-alert-title{margin:0;font-family:var(--font-tajawal),sans-serif;font-size:14px;font-weight:500;line-height:22px}
      .rfe-alert-text{margin:2px 0 0;color:#36405a;font-family:var(--font-tajawal),sans-serif;font-size:14px;font-weight:400;line-height:22px}
      .rfe-close{display:grid;width:24px;height:24px;flex:0 0 24px;place-items:center;border:0;border-radius:6px;background:transparent;color:#677189;font-size:20px;line-height:1}
      .rfe-layout{display:grid;grid-template-columns:minmax(0,2fr) minmax(280px,1fr);align-items:start;gap:18px}
      .rfe-main{display:grid;gap:18px;min-width:0}
      .rfe-card{overflow:hidden;border:1px solid #e3e8ef;border-radius:14px;background:#fff;box-shadow:0 1px 3px rgb(15 23 41 / 6%)}
      .rfe-card-head{display:flex;min-height:64px;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px}
      .rfe-card-title{margin:0;color:#0e1c3d;font-size:16px;font-weight:700;line-height:24px}
      .rfe-card-subtitle{margin:4px 0 0;color:#7b879e;font-size:12px;line-height:18px}
      .rfe-table-wrap{overflow-x:auto}
      .rfe-table{width:100%;min-width:560px;border-collapse:collapse;table-layout:fixed;text-align:left}
      .rfe-table th{height:36px;border-top:1px solid #e3e8ef;border-bottom:1px solid #e3e8ef;background:#f7f9fb;padding:0 14px;color:#677189;font-size:11px;font-weight:700;line-height:16px;letter-spacing:.06em;white-space:nowrap}
      .rfe-table td{height:48px;border-bottom:1px solid #e3e8ef;padding:0 14px;color:#36405a;font-size:14px;line-height:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .rfe-table tr:last-child td{border-bottom:0}
      .rfe-field-name{display:flex;align-items:center;gap:12px;color:#101828}
      .rfe-drag{color:#71809e;font-size:15px;line-height:18px}
      .rfe-field-row{cursor:pointer}
      .rfe-field-row:hover td{background:#f7f9fb}
      .rfe-field-row.is-selected td{background:#f7f9fb}
      .rfe-consent-table td{height:45px}
      .rfe-purpose{display:inline-flex;min-width:60px;min-height:20px;box-sizing:border-box;align-items:center;justify-content:center;gap:6px;border-radius:999px;background:#dcfce7;padding:1px 8px;color:#15803d;font-size:13px;font-weight:700;line-height:18px;white-space:normal;text-align:center}
      .rfe-purpose:before{width:6px;height:6px;flex:0 0 6px;border-radius:50%;background:currentColor;content:""}
      .rfe-purpose--missing{background:#fee2e2;color:#dc2626}
      .rfe-settings{padding:16px 18px}
      .rfe-setting-title{margin:0;color:#0e1c3d;font-size:16px;font-weight:700;line-height:24px}
      .rfe-setting-subtitle{margin:4px 0 16px;color:#7b879e;font-size:12px;line-height:18px}
      .rfe-setting{display:grid;gap:6px;margin-bottom:17px}
      .rfe-setting label{color:#36405a;font-size:13px;font-weight:700;line-height:18px}
      .rfe-helper{margin:0;color:#8a94a8;font-size:12px;line-height:18px}
      .rfe-required{display:flex;align-items:center;justify-content:space-between;margin-top:4px;border:1px solid #e3e8ef;border-radius:12px;padding:16px 18px;color:#101828;font-size:14px;font-weight:500;line-height:22px;box-shadow:0 1px 3px rgb(15 23 41 / 6%)}
      .rfe-switch{position:relative;width:36px;height:22px;border:0;border-radius:999px;background:#c2cad6;padding:0;transition:background 160ms ease}
      .rfe-switch[aria-checked=true]{background:#b9500b}
      .rfe-switch:after{position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;content:"";transition:transform 160ms ease}
      .rfe-switch[aria-checked=true]:after{transform:translateX(14px)}
      @media(max-width:850px){.rfe-layout{grid-template-columns:1fr}.rfe-header{align-items:flex-start;flex-direction:column}.rfe-actions{flex-wrap:wrap}}
    `}</style>

    <header className="rfe-header">
      <div>
        <p className="rfe-breadcrumb">Registration forms&nbsp; / &nbsp;Main registration</p>
        <h1 className="rfe-title">Main registration</h1>
        <p className="rfe-meta">Published v4 · edits create a new version · AR / EN labels per field (EV-004)</p>
      </div>
      <div className="rfe-actions"><span className="rfe-status"><svg className="rfe-status-icon" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 8s2.2-4 6.5-4 6.5 4 6.5 4-2.2 4-6.5 4-6.5-4-6.5-4Z"/><circle cx="8" cy="8" r="1.8"/></svg>Published</span><ActionButton variant="secondary" fontSize={13} lineHeight="18px" onClick={() => setNotice("Form preview opened")}>Preview</ActionButton><ActionButton variant="primary" fontSize={13} lineHeight="18px" onClick={() => setNotice("Changes published")}>Publish changes</ActionButton></div>
    </header>

    {showWarning && <div className="rfe-alert" role="alert"><ErrorIcon/><div className="rfe-alert-copy"><p className="rfe-alert-title">1 consent needs a data purpose</p><p className="rfe-alert-text">“Exhibitor lead sharing” has no purpose text. Each consent must say why the data is used.</p></div><button type="button" className="rfe-close" aria-label="Dismiss warning" onClick={() => setShowWarning(false)}>×</button></div>}

    <div className="rfe-layout">
      <div className="rfe-main">
        <section className="rfe-card" aria-label="About you form fields">
          <div className="rfe-card-head"><div><h2 className="rfe-card-title">Section · About you</h2><p className="rfe-card-subtitle">Drag to reorder</p></div><ActionButton variant="secondary" fontSize={13} lineHeight="18px" icon={<PlusIcon/>} onClick={addField}>Add field</ActionButton></div>
          <div className="rfe-table-wrap"><table className="rfe-table"><colgroup><col style={{width:"34%"}}/><col style={{width:"28%"}}/><col style={{width:"38%"}}/></colgroup><thead><tr><th>FIELD</th><th>TYPE</th><th>RULES</th></tr></thead><tbody>{fields.map((field,index)=><tr key={`${field.name}-${index}`} className={`rfe-field-row${selected===index?" is-selected":""}`} onClick={()=>setSelected(index)}><td><span className="rfe-field-name"><span className="rfe-drag">·</span>{field.name}</span></td><td>{field.type}</td><td>{field.rules}</td></tr>)}</tbody></table></div>
        </section>

        <section className="rfe-card" aria-label="Form consents">
          <div className="rfe-card-head"><div><h2 className="rfe-card-title">Section · Consents</h2><p className="rfe-card-subtitle">RG-006 · separate, unticked by default — Proposed</p></div></div>
          <div className="rfe-table-wrap"><table className="rfe-table rfe-consent-table"><colgroup><col style={{width:"36%"}}/><col style={{width:"32%"}}/><col style={{width:"32%"}}/></colgroup><thead><tr><th>CONSENT</th><th>PURPOSE</th><th></th></tr></thead><tbody>{consentRows.map((consent)=><tr key={consent.name}><td><span className="rfe-field-name"><span className="rfe-drag">·</span>{consent.name}</span></td><td><span className={`rfe-purpose${consent.status==="missing"?" rfe-purpose--missing":""}`}>{consent.purpose}</span></td><td>{consent.detail}</td></tr>)}</tbody></table></div>
        </section>
      </div>

      <aside className="rfe-card rfe-settings" aria-label="Field settings">
        <h2 className="rfe-setting-title">Field settings</h2><p className="rfe-setting-subtitle">{selectedField?.name.replace(" *", "")}</p>
        <div className="rfe-setting"><label htmlFor="field-label-en">Label (English) *</label><input id="field-label-en" style={inputStyle} value={selectedField?.name.replace(" *", "") ?? ""} onChange={(event)=>setFields((current)=>current.map((field,index)=>index===selected?{...field,name:`${event.target.value}${required?" *":""}`}:field))}/><p className="rfe-helper">Shown on the form</p></div>
        <div className="rfe-setting"><label htmlFor="field-label-ar" dir="rtl" style={{textAlign:"right"}}>التسمية (عربي) *</label><input id="field-label-ar" dir="rtl" style={inputStyle} defaultValue="المسمى الوظيفي"/><p className="rfe-helper" dir="rtl" style={{textAlign:"right"}}>تظهر في النموذج</p></div>
        <div className="rfe-setting"><label htmlFor="field-options">Options</label><input id="field-options" type="text" defaultValue="Founder, Investor, Corporate, Student, Other" style={{...inputStyle,height:54,padding:"0 16px"}}/><p className="rfe-helper">One per line</p></div>
        <div className="rfe-required"><span>Required</span><button type="button" className="rfe-switch" role="switch" aria-checked={required} aria-label="Required" onClick={()=>setRequired((value)=>!value)}/></div>
      </aside>
    </div>
    {notice && <button type="button" onClick={()=>setNotice("")} style={{position:"fixed",zIndex:30,right:24,bottom:24,border:"1px solid #e3e8ef",borderRadius:10,background:"#fff",padding:"12px 16px",color:"#36405a",font:"500 14px/22px var(--font-tajawal),sans-serif",boxShadow:"0 4px 18px rgb(15 23 41 / 12%)"}}>{notice} ×</button>}
  </main>;
}
