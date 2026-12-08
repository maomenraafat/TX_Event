"use client";

import { useState } from "react";

type Contact = { initials: string; name: string; email: string; access: "Partner admin" | "Representative" };

const styles = String.raw`.partner-edit{color:#101828;font-family:var(--font-tajawal),sans-serif}
.pe-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:18px}
.pe-breadcrumb{margin:0 0 6px;color:#677189;font-size:12px;font-weight:400;line-height:18px}
.pe-head h1{margin:0;color:#0e1c3d;font-size:26px;font-weight:700;line-height:34px}
.pe-meta{margin:4px 0 0;color:#677189;font-size:14px;line-height:22px}
.pe-head-actions{display:flex;align-items:center;gap:8px}
.pe-status{display:inline-flex;align-items:center;gap:5px;border-radius:999px;background:#dceaff;padding:5px 10px;color:#2563eb;font-size:13px;font-weight:700;line-height:18px}
.pe-status svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pe-status svg circle{fill:currentColor;stroke:none}
.pe-button{display:inline-flex;height:38px;align-items:center;justify-content:center;border:1px solid #c2cad6;border-radius:9px;background:#fff;padding:0 14px;color:#36405a;font:700 13px/18px var(--font-tajawal),sans-serif;text-align:center;cursor:pointer;transition:filter 140ms ease,box-shadow 140ms ease,transform 140ms ease}
.pe-button:hover{filter:brightness(.98);box-shadow:0 2px 6px rgb(15 23 41 / 10%)}
.pe-button:active{transform:translateY(.5px);box-shadow:0 1px 3px rgb(15 23 41 / 14%)}
.pe-primary{border-color:#bd520b;background:#bd520b;color:#fff}
.pe-grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(260px,1fr);align-items:start;gap:14px}
.pe-main,.pe-side{display:grid;min-width:0;gap:14px}
.pe-card{min-width:0;overflow:hidden;border:1px solid #e3e8ef;border-radius:14px;background:#fff;padding:16px;box-shadow:0 1px 3px rgba(15,23,41,.05)}
.pe-card-title{display:grid;gap:3px;margin-bottom:14px}
.pe-card-title h2{margin:0;color:#0e1c3d;font-size:16px;font-weight:700;line-height:24px}
.pe-card-title p{margin:0;color:#677189;font-size:12px;line-height:18px}
.pe-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px}
.pe-field{display:grid;min-width:0;gap:5px;color:#36405a;font-size:13px;font-weight:700;line-height:18px}
.pe-field input,.pe-field textarea{box-sizing:border-box;width:100%;min-width:0;height:38px;border:1px solid #c2cad6;border-radius:8px;background:#fff;padding:0 10px;color:#101828;font:400 14px/22px var(--font-tajawal),sans-serif}
.pe-field textarea{height:52px;resize:none;padding:7px 10px}
.pe-field small{min-height:18px;color:#677189;font-size:12px;font-weight:400;line-height:18px}
.pe-contact-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:-16px -16px 0;border-bottom:1px solid #e3e8ef;padding:12px 16px}
.pe-contact-head .pe-card-title{margin:0}
.pe-table{width:calc(100% + 32px);margin:0 -16px -16px;border-collapse:collapse;table-layout:fixed}
.pe-table th{height:30px;border-bottom:1px solid #e3e8ef;background:#f7f9fb;padding:0 12px;color:#677189;font-size:11px;font-weight:700;line-height:16px;letter-spacing:.06em;text-align:left}
.pe-table td{height:43px;border-bottom:1px solid #e3e8ef;padding:0 12px;color:#101828;font-size:14px;line-height:22px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pe-table tr:last-child td{border-bottom:0}
.pe-person{display:flex;align-items:center;gap:8px}
.pe-avatar{display:grid;width:26px;height:26px;flex:0 0 26px;place-items:center;border-radius:50%;background:#eef2f6;color:#182f63;font-size:13px;font-weight:700;line-height:18px}
.pe-access{display:inline-flex;align-items:center;gap:6px;border-radius:999px;background:#eef2f6;padding:4px 9px;color:#475467;font-size:13px;font-weight:700;line-height:18px}
.pe-access:before{width:6px;height:6px;border-radius:50%;background:currentColor;content:""}
.pe-access--admin{background:#dceaff;color:#2563eb}
.pe-notice{display:flex;align-items:flex-start;gap:10px;border-radius:12px;background:#dceaff;padding:12px}
.pe-info-icon{display:grid;width:16px;height:16px;flex:0 0 16px;place-items:center;border:1.5px solid #2563eb;border-radius:50%;color:#2563eb;font-size:11px;font-weight:700}
.pe-notice-copy{display:grid;gap:3px;color:#101828;font-size:14px;font-weight:500;line-height:22px}
.pe-notice-copy span{color:#36405a;font-size:14px;font-weight:400;line-height:22px}
.pe-close{margin-left:auto;border:0;background:transparent;color:#677189;font-size:18px;cursor:pointer}
.pe-pub-entry{display:flex;align-items:center;gap:8px;margin-top:10px;color:#36405a;font-size:14px;line-height:22px}
.pe-clock{width:14px;height:14px;flex:0 0 14px;fill:none;stroke:#677189;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.pe-footer{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;border:1px solid #e3e8ef;border-radius:12px;background:#fff;padding:9px 12px;box-shadow:0 1px 3px rgba(15,23,41,.05)}
.pe-footer-state{display:inline-flex;align-items:center;gap:7px;color:#677189;font-size:14px;font-weight:400;line-height:22px}
.pe-footer-state svg{width:14px;height:14px;fill:none;stroke:#677189;stroke-width:1.7}
.pe-footer-actions{display:flex;align-items:center;gap:8px}
.pe-unpublish{border:0;background:#dc2626;color:#fff}
.pe-toast{position:fixed;right:24px;bottom:24px;z-index:40;border:1px solid #e3e8ef;border-radius:10px;background:#fff;padding:12px 16px;color:#36405a;font-size:13px;box-shadow:0 4px 18px rgba(15,23,41,.12)}
@media(max-width:850px){.pe-grid{grid-template-columns:1fr}.pe-side{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.pe-head{align-items:flex-start;flex-direction:column}.pe-grid,.pe-side{grid-template-columns:1fr}.pe-fields{gap:10px}.pe-head-actions{flex-wrap:wrap}.pe-footer{align-items:flex-start;flex-direction:column}.pe-footer-actions{width:100%;justify-content:flex-end}}`;

const ClockIcon = () => <svg aria-hidden="true" className="pe-clock" viewBox="0 0 16 16"><circle cx="8" cy="8" r="5.5"/><path d="M8 4.5V8l2.3 1.5"/></svg>;
const EyeIcon = () => <svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6Z"/><circle cx="10" cy="10" r="2.7"/></svg>;

export default function PartnerEdit() {
  const [noticeVisible, setNoticeVisible] = useState(true);
  const [contacts, setContacts] = useState<Contact[]>([
    { initials: "HA", name: "Hana Ali", email: "hana@paylink.example", access: "Partner admin" },
    { initials: "YO", name: "Youssef Omar", email: "youssef@paylink.example", access: "Representative" },
    { initials: "DF", name: "Dina Fares", email: "dina@paylink.example", access: "Representative" },
  ]);
  const [notice, setNotice] = useState("");

  return <main className="partner-edit">
    <style>{styles}</style>
    <header className="pe-head"><div><p className="pe-breadcrumb">Speakers &amp; Exhibitors&nbsp; / &nbsp;PayLink</p><h1>PayLink</h1><p className="pe-meta">Sponsor · Gold · Booth B-12 · Published v3</p></div><div className="pe-head-actions"><span className="pe-status"><EyeIcon/>Published</span><button className="pe-button" onClick={() => setNotice("Partner preview opened.")}>Preview</button><button className="pe-button pe-primary" onClick={() => setNotice("Partner changes saved and published.")}>Save &amp; publish</button></div></header>
    <div className="pe-grid">
      <div className="pe-main">
        <section className="pe-card"><div className="pe-card-title"><h2>Company profile</h2><p>EV-003 · EV-004</p></div><div className="pe-fields"><label className="pe-field">Company name (English) *<input defaultValue="PayLink"/><small>Shown on booth and app</small></label><label className="pe-field" dir="rtl">اسم الشركة (عربي)<input defaultValue="باي لينك"/><small>يظهر في التطبيق</small></label><label className="pe-field">Type *<input defaultValue="Sponsor"/><small>Exhibitor · Sponsor</small></label><label className="pe-field">Category / tier *<input defaultValue="Gold"/><small>Managed in Categories &amp; booths</small></label><label className="pe-field">Website *<input defaultValue="https://paylink.example"/><small>Checked for safety (EV-005)</small></label><label className="pe-field">Booth<input defaultValue="CICC · Ground · Z2 · B-12"/><small>Free booths only — Proposed</small></label><label className="pe-field">Description (English)<textarea defaultValue="Payments infrastructure for MENA..."/><small>Max 300 characters</small></label><label className="pe-field" dir="rtl">الوصف (عربي)<textarea defaultValue="بنية تحتية للمدفوعات..."/><small>بحد أقصى ٣٠٠ حرف</small></label></div></section>
        <section className="pe-card"><div className="pe-contact-head"><div className="pe-card-title"><h2>Assigned contacts / partner users</h2><p>EX-002 · access limited to PayLink in this event</p></div><button className="pe-button" onClick={() => { setContacts((items) => [...items, { initials: "NM", name: "New partner admin", email: "invite pending", access: "Partner admin" }]); setNotice("Partner admin invitation created."); }}>Create partner admin account</button></div><table className="pe-table"><thead><tr><th>NAME</th><th>EMAIL</th><th>ACCESS</th></tr></thead><tbody>{contacts.map((contact) => <tr key={contact.email}><td><span className="pe-person"><i className="pe-avatar">{contact.initials}</i>{contact.name}</span></td><td>{contact.email}</td><td><span className={`pe-access${contact.access === "Partner admin" ? " pe-access--admin" : ""}`}>{contact.access}</span></td></tr>)}</tbody></table></section>
      </div>
      <div className="pe-side">
        {noticeVisible && <aside className="pe-notice"><span className="pe-info-icon">i</span><div className="pe-notice-copy">Partner access<span>Create PayLink’s admin account — they add the rest of their team in the exhibitor portal. You can remove any contact here.</span></div><button className="pe-close" aria-label="Dismiss notice" onClick={() => setNoticeVisible(false)}>×</button></aside>}
        <section className="pe-card"><div className="pe-card-title"><h2>Publication</h2><p>EV-006</p></div><div className="pe-pub-entry"><ClockIcon/>Authored by Omar K.</div><div className="pe-pub-entry"><ClockIcon/>Edited by Omar K. · 2 h ago</div><div className="pe-pub-entry"><ClockIcon/>Published v3 by Sara M.</div></section>
      </div>
    </div>
    <footer className="pe-footer"><span className="pe-footer-state"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="m3 8 3.2 3.2L13 4.5"/></svg>No unsaved changes</span><div className="pe-footer-actions"><button className="pe-button pe-unpublish" onClick={() => setNotice("Partner profile unpublished.")}>Unpublish</button><button className="pe-button" onClick={() => setNotice("Draft saved.")}>Save draft</button><button className="pe-button pe-primary" onClick={() => setNotice("Partner changes saved and published.")}>Save &amp; publish</button></div></footer>
    {notice && <button className="pe-toast" onClick={() => setNotice("")}>{notice}　×</button>}
  </main>;
}
