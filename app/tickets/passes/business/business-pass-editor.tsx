"use client";

import { useState } from "react";
import { ActionButton } from "../../../components/action-button";

const inputStyle = { boxSizing: "border-box" as const, width: "100%", height: 42, border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", padding: "0 12px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" };

function Field({ label, value, helper, error, rtl }: { label: string; value: string; helper?: string; error?: string; rtl?: boolean }) {
  return <label className="bp-field"><span dir={rtl ? "rtl" : undefined} style={rtl ? { textAlign: "right" } : undefined}>{label}</span><input dir={rtl ? "rtl" : undefined} defaultValue={value} style={{ ...inputStyle, borderColor: error ? "#dc2626" : "#c2cad6" }}/>{error ? <small className="bp-error">{error}</small> : helper ? <small className="bp-helper">{helper}</small> : null}</label>;
}

export default function BusinessPassEditor() {
  const [notice, setNotice] = useState("");
  return <main className="bp-page">
    <style>{`
      .bp-page{color:#101828;font-family:var(--font-tajawal),sans-serif;padding-bottom:82px}
      .bp-header{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 18px}
      .bp-breadcrumb{margin:0 0 5px;color:#677189;font-size:12px;line-height:18px}
      .bp-title{margin:0;color:#0e1c3d;font-size:26px;font-weight:700;line-height:34px}
      .bp-meta{margin:6px 0 0;color:#677189;font-size:14px;line-height:22px}
      .bp-header-actions{display:flex;align-items:center;gap:10px;flex:0 0 auto}
      .bp-on{display:inline-flex;align-items:center;gap:6px;border-radius:999px;background:#dcfce7;padding:3px 10px;color:#15803d;font-size:13px;font-weight:700;line-height:18px}
      .bp-on:before{width:6px;height:6px;border-radius:50%;background:currentColor;content:""}
      .bp-layout{display:grid;grid-template-columns:minmax(0,2fr) minmax(260px,.96fr);align-items:start;gap:18px}
      .bp-main{display:grid;gap:18px;min-width:0}
      .bp-card{border:1px solid #e3e8ef;border-radius:14px;background:#fff;padding:16px;box-shadow:0 1px 3px rgb(15 23 41 / 6%)}
      .bp-card-head{margin-bottom:16px}
      .bp-card-title{margin:0;color:#0e1c3d;font-size:16px;font-weight:700;line-height:24px}
      .bp-card-sub{margin:4px 0 0;color:#7b879e;font-size:12px;line-height:18px}
      .bp-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 18px}
      .bp-field{display:grid;min-width:0;gap:6px;color:#36405a;font-size:13px;font-weight:700;line-height:18px}
      .bp-field small{font-size:12px;font-weight:400;line-height:18px}
      .bp-helper{color:#7b879e}
      .bp-error{display:flex;align-items:flex-start;gap:5px;color:#dc2626}
      .bp-error:before{content:"ⓘ";font-size:13px;line-height:18px}
      .bp-span2{grid-column:1/-1}
      .bp-sidebar{display:grid;gap:18px}
      .bp-preview-title{margin:0 0 12px;color:#0e1c3d;font-size:16px;font-weight:700;line-height:24px}
      .bp-preview-ref{margin:-8px 0 14px;color:#7b879e;font-size:12px;line-height:18px}
      .bp-preview-list{display:grid;gap:12px;margin:0;padding:0;list-style:none}
      .bp-preview-list li{display:flex;align-items:flex-start;gap:9px;color:#36405a;font-size:14px;line-height:22px}
      .bp-eye{width:14px;height:14px;flex:0 0 14px;margin-top:3px;color:#182f63}
      .bp-history{display:grid;gap:12px;margin:0;padding:0;list-style:none;color:#36405a;font-size:14px;line-height:22px}
      .bp-history li{display:flex;align-items:flex-start;gap:8px}
      .bp-history svg{width:14px;height:14px;flex:0 0 14px;margin-top:3px;color:#677189}
      .bp-savebar{position:fixed;z-index:10;right:24px;bottom:16px;left:calc(264px + 24px);display:flex;min-height:60px;align-items:center;justify-content:space-between;gap:16px;border:1px solid #e3e8ef;border-radius:14px;background:#fff;padding:10px 16px;box-shadow:0 2px 8px rgb(15 23 41 / 8%)}
      .bp-save-error{display:flex;align-items:center;gap:7px;color:#dc2626;font-size:13px;line-height:18px}
      .bp-save-error svg{width:14px;height:14px;flex:0 0 14px}
      .bp-save-actions{display:flex;align-items:center;gap:10px}
      .bp-cancel{height:40px;border:0;border-radius:8px;background:transparent;padding:0 12px;color:#9a460e;font:700 13px/18px var(--font-tajawal),sans-serif}
      @media(max-width:900px){.bp-layout{grid-template-columns:1fr}.bp-savebar{right:16px;left:16px}}
      @media(max-width:640px){.bp-header{align-items:flex-start;flex-direction:column}.bp-header-actions{flex-wrap:wrap}.bp-fields{grid-template-columns:1fr}.bp-span2{grid-column:auto}.bp-savebar{align-items:flex-start;flex-direction:column}.bp-save-actions{align-self:flex-end}}
    `}</style>

    <header className="bp-header"><div><p className="bp-breadcrumb">Tickets &amp; Orders&nbsp; / &nbsp;Pass types&nbsp; / &nbsp;Business</p><h1 className="bp-title">Business pass</h1><p className="bp-meta">On sale · 140 sold of 200 · rights are re-checked on the server (TK-003)</p></div><div className="bp-header-actions"><span className="bp-on">On</span><ActionButton variant="secondary" fontSize={13} lineHeight="18px" onClick={()=>setNotice("Pass page preview opened")}>Preview pass page</ActionButton></div></header>

    <div className="bp-layout"><div className="bp-main">
      <section className="bp-card"><div className="bp-card-head"><h2 className="bp-card-title">Basics</h2><p className="bp-card-sub">AR / EN (EV-004)</p></div><div className="bp-fields">
        <Field label="Name (English) *" value="Business" helper="Shown to buyers"/><Field label="الاسم (عربي) *" value="أعمال" rtl helper="يظهر للمشترين"/>
        <Field label="Price *" value="2,400" helper="Currency: EGP (event setting)"/><Field label="Quota *" value="120" error="Below tickets already sold (140). Proposed rule from TK-008 — confirm"/>
        <Field label="Sales window" value="1 Feb - 11 Mar 2026" helper="Event time zone"/>
      </div></section>

      <section className="bp-card"><div className="bp-card-head"><h2 className="bp-card-title">Entitlements</h2><p className="bp-card-sub">Venue · day · zone · session · benefit (TK-001)</p></div><div className="bp-fields">
        <Field label="Venues *" value="CICC, Investor Lounge" helper="Must be published venues"/><Field label="Days *" value="12, 13, 14 Mar" helper="Event days"/>
        <Field label="Zones *" value="Exhibition hall, Main stage, Startup, Lounge" helper="From venue zones"/><Field label="Session access" value="Per session type – see matrix" helper="TK-002"/>
        <Field label="Benefits" value="Meetings eligible, lounge access" helper="Shown to buyers before purchase (TK-009)"/><Field label="Re-entry rule" value="Multiple entries per day" helper="Same ticket twice within 1 minute counts as Duplicate"/>
      </div></section>
    </div>

    <aside className="bp-sidebar"><section className="bp-card"><h2 className="bp-preview-title">What buyers see</h2><p className="bp-preview-ref">TK-009</p><ul className="bp-preview-list"><li><svg className="bp-eye" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1.5 8s2.2-4 6.5-4 6.5 4 6.5 4-2.2 4-6.5 4-6.5-4-6.5-4Z"/><circle cx="8" cy="8" r="1.6"/></svg><span>3 days · CICC + Investor Lounge</span></li><li><svg className="bp-eye" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1.5 8s2.2-4 6.5-4 6.5 4 6.5 4-2.2 4-6.5 4-6.5-4-6.5-4Z"/><circle cx="8" cy="8" r="1.6"/></svg><span>Main stage, Startup, Lounge</span></li><li><svg className="bp-eye" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1.5 8s2.2-4 6.5-4 6.5 4 6.5 4-2.2 4-6.5 4-6.5-4-6.5-4Z"/><circle cx="8" cy="8" r="1.6"/></svg><span>Workshops: booking required</span></li><li><svg className="bp-eye" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1.5 8s2.2-4 6.5-4 6.5 4 6.5 4-2.2 4-6.5 4-6.5-4-6.5-4Z"/><circle cx="8" cy="8" r="1.6"/></svg><span>Upgrade message for Investor-only sessions</span></li></ul></section>
      <section className="bp-card"><h2 className="bp-preview-title">Change history</h2><p className="bp-preview-ref">Rights changes are audited</p><ul className="bp-history"><li><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="5.5"/><path d="M8 4.5V8l2.5 1.5"/></svg><span>v3 · Sara M. · 2 d ago – added Lounge zone</span></li><li><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="8" r="5.5"/><path d="M8 4.5V8l2.5 1.5"/></svg><span>v2 · Sara M. · 9 d ago – price set</span></li></ul></section></aside></div>

    <footer className="bp-savebar"><span className="bp-save-error"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 1.8 14.4 13H1.6L8 1.8Z"/><path d="M8 5.5v3.2m0 2.1v.1"/></svg>1 error · Save is disabled</span><div className="bp-save-actions"><button type="button" className="bp-cancel" onClick={()=>setNotice("Changes cancelled")}>Cancel</button><ActionButton variant="primary" fontSize={13} lineHeight="18px" onClick={()=>setNotice("Resolve the quota error before saving")}>Save pass type</ActionButton></div></footer>
    {notice && <button type="button" onClick={()=>setNotice("")} style={{position:"fixed",zIndex:30,right:24,bottom:90,border:"1px solid #e3e8ef",borderRadius:10,background:"#fff",padding:"12px 16px",color:"#36405a",font:"500 14px/22px var(--font-tajawal),sans-serif",boxShadow:"0 4px 18px rgb(15 23 41 / 12%)"}}>{notice} ×</button>}
  </main>;
}
