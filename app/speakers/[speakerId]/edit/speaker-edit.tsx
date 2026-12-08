"use client";

import { useState } from "react";

const css = String.raw`.speaker-edit { color:#101828; font-family:var(--font-tajawal),sans-serif; }
.sp-head { display:flex; align-items:flex-end; justify-content:space-between; gap:16px; margin-bottom:18px; }
.sp-breadcrumb { margin:0 0 6px; color:#677189; font-size:12px; font-weight:400; line-height:18px; }
.sp-head h1 { margin:0; color:#0e1c3d; font-size:26px; font-weight:700; line-height:34px; }
.sp-meta { margin:4px 0 0; color:#677189; font-size:14px; font-weight:400; line-height:22px; }
.sp-actions { display:flex; align-items:center; gap:10px; }
.sp-button { display:inline-flex; height:38px; align-items:center; justify-content:center; border:1px solid #c2cad6; border-radius:9px; background:#fff; padding:0 14px; color:#36405a; font:700 13px/18px var(--font-tajawal),sans-serif; text-align:center; cursor:pointer; transition:filter 140ms ease,box-shadow 140ms ease,transform 140ms ease; }
.sp-button:hover { filter:brightness(.98); box-shadow:0 2px 6px rgb(15 23 41 / 10%); }
.sp-button:active { transform:translateY(.5px); box-shadow:0 1px 3px rgb(15 23 41 / 14%); }
.sp-button--primary { border-color:#bd520b; background:#bd520b; color:#fff; }
.sp-status { display:inline-flex; align-items:center; gap:6px; border-radius:999px; background:#dceaff; padding:5px 10px; color:#2563eb; font-size:13px; font-weight:700; line-height:18px; }
.sp-status svg { width:14px; height:14px; flex:0 0 14px; fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; stroke-linejoin:round; }
.sp-status svg circle { fill:currentColor; stroke:none; }
.sp-alert { display:flex; align-items:flex-start; gap:14px; margin-bottom:16px; border-radius:12px; background:#fee2e2; padding:14px 16px; }
.sp-alert-icon { display:grid; width:26px; height:26px; flex:0 0 26px; place-items:center; color:#dc2626; }
.sp-alert-icon svg { width:26px; height:26px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.sp-alert-close { display:grid; width:20px; height:20px; place-items:center; border:0; background:transparent; color:#677189; cursor:pointer; }
.sp-alert-close svg { width:16px; height:16px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; }
.sp-alert-content { display:grid; gap:3px; flex:1; }
.sp-alert-content strong { color:#101828; font-size:14px; font-weight:500; line-height:22px; }
.sp-alert-content span { color:#36405a; font-size:14px; font-weight:400; line-height:22px; }
.sp-alert button { border:0; background:transparent; color:#677189; font-size:18px; cursor:pointer; }
.sp-grid { display:grid; grid-template-columns:minmax(0,2fr) minmax(250px,1fr); align-items:start; gap:14px; }
.sp-main,.sp-side { display:grid; min-width:0; gap:14px; }
.sp-card { min-width:0; overflow:hidden; border:1px solid #e3e8ef; border-radius:14px; background:#fff; padding:16px; box-shadow:0 1px 3px rgba(15,23,41,.05); }
.sp-card-heading { display:grid; gap:3px; margin-bottom:14px; }
.sp-card-heading h2 { margin:0; color:#0e1c3d; font-size:16px; font-weight:700; line-height:24px; }
.sp-card-heading p { margin:0; color:#677189; font-size:12px; line-height:18px; }
.sp-fields { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px 16px; }
.sp-field { display:grid; min-width:0; gap:5px; color:#36405a; font-size:13px; font-weight:700; line-height:18px; }
.sp-field input,.sp-field textarea { box-sizing:border-box; width:100%; min-width:0; height:38px; border:1px solid #c2cad6; border-radius:8px; background:#fff; padding:0 10px; color:#101828; font:400 14px/22px var(--font-tajawal),sans-serif; }
.sp-field textarea { height:54px; resize:vertical; padding:7px 10px; }
.sp-field input[aria-invalid=true] { border-color:#ef2929; }
.sp-field small { min-height:18px; color:#677189; font-size:12px; font-weight:400; line-height:18px; }
.sp-field small.sp-error { color:#dc2626; }
.sp-card-sidehead { display:flex; align-items:center; justify-content:space-between; gap:10px; }
.sp-side-pair { display:grid; gap:4px; margin-top:12px; }
.sp-side-pair small { color:#7b879f; font-size:12px; line-height:18px; }
.sp-side-pair span { color:#101828; font-size:14px; line-height:22px; }
.sp-file { margin-top:12px; color:#101828; font-size:14px; line-height:22px; }
.sp-info { display:flex; gap:10px; border-radius:12px; background:#dceaff; padding:12px; }
.sp-info-icon { display:grid; width:18px; height:18px; flex:0 0 18px; place-items:center; color:#2563eb; }
.sp-info-icon svg { width:18px; height:18px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.sp-info div { display:grid; gap:3px; color:#101828; font-size:14px; font-weight:500; line-height:22px; }
.sp-info span { color:#36405a; font-size:14px; font-weight:400; line-height:22px; }
.sp-session-head { display:flex; align-items:center; justify-content:space-between; gap:10px; margin:-16px -16px 0; border-bottom:1px solid #e3e8ef; padding:12px 16px; }
.sp-session-head .sp-card-heading { margin:0; }
.sp-table { width:calc(100% + 32px); margin:0 -16px -16px; border-collapse:collapse; table-layout:fixed; }
.sp-table th { height:30px; border-bottom:1px solid #e3e8ef; background:#f7f9fb; padding:0 12px; color:#677189; font-size:11px; font-weight:700; line-height:16px; letter-spacing:.06em; text-align:left; }
.sp-table td { height:43px; border-bottom:1px solid #e3e8ef; padding:0 12px; color:#101828; font-size:13px; line-height:18px; }
.sp-table tr:last-child td { border-bottom:0; }
.sp-pill { display:inline-flex; align-items:center; gap:5px; border-radius:999px; background:#dceaff; padding:4px 9px; color:#2563eb; font-size:13px; font-weight:700; line-height:18px; }
.sp-pill--draft { background:#eef2f6; color:#475467; }
.sp-pill svg { width:13px; height:13px; flex:0 0 13px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.sp-pill svg circle { fill:currentColor; stroke:none; }
.sp-toast { position:fixed; right:24px; bottom:24px; z-index:40; border:1px solid #e3e8ef; border-radius:10px; background:#fff; padding:12px 16px; color:#36405a; font-size:13px; box-shadow:0 4px 18px rgba(15,23,41,.12); }
@media(max-width:850px){.sp-grid{grid-template-columns:1fr}.sp-side{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.sp-head{align-items:flex-start;flex-direction:column}.sp-grid,.sp-side{grid-template-columns:1fr}.sp-fields{gap:10px}.sp-footer{flex-wrap:wrap}}`;

export default function SpeakerEdit() {
  const [alertVisible, setAlertVisible] = useState(true);
  const [website, setWebsite] = useState("http://delta-vc.example/redirect?u=...");
  const [notice, setNotice] = useState("");
  const badWebsite = !/^https:\/\//i.test(website);

  return <main className="speaker-edit">
    <style>{css}</style>
    <header className="sp-head"><div><p className="sp-breadcrumb">Speakers &amp; Exhibitors&nbsp; / &nbsp;Nour Saleh</p><h1>Nour Saleh</h1><p className="sp-meta">Mentor · Published v6 · last edited by Omar K. 1 h ago (EV-006)</p></div><div className="sp-actions"><span className="sp-status"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6Z"/><circle cx="10" cy="10" r="2.7"/></svg>Published</span><button className="sp-button" onClick={() => setNotice("Preview opened.")}>Preview</button><button className="sp-button sp-button--primary" onClick={() => setNotice(badWebsite ? "Use a direct https:// link before publishing." : "Speaker profile changes published.")}>Publish changes</button></div></header>
    {alertVisible && <section className="sp-alert" role="alert"><span className="sp-alert-icon"><svg aria-hidden="true" viewBox="0 0 26 26"><circle cx="13" cy="13" r="11"/><path d="m9 9 8 8m0-8-8 8"/></svg></span><div className="sp-alert-content"><strong>1 field needs attention</strong><span>The website link failed the safety check. Use a direct https:// link to publish.</span></div><button className="sp-alert-close" aria-label="Dismiss alert" onClick={() => setAlertVisible(false)}><svg aria-hidden="true" viewBox="0 0 20 20"><path d="m5 5 10 10M15 5 5 15"/></svg></button></section>}
    <div className="sp-grid">
      <div className="sp-main">
        <section className="sp-card"><div className="sp-card-heading"><h2>Identity</h2><p>Required fields · Proposed (SRS doesn’t list them)</p></div><div className="sp-fields"><label className="sp-field">Full name (English) *<input defaultValue="Nour Saleh"/><small>Shown on profile</small></label><label className="sp-field" dir="rtl">الاسم الكامل (عربي)<input defaultValue="نور صالح"/><small>يظهر في الملف</small></label><label className="sp-field">Role *<select defaultValue="Mentor"><option>Mentor</option><option>Speaker</option></select><small>Speaker · Mentor (EV-002)</small></label><label className="sp-field">Job title (English)<input defaultValue="Partner"/><small>Optional</small></label><label className="sp-field">Company<input defaultValue="Delta Ventures"/><small>Optional</small></label><label className="sp-field">Website / LinkedIn<input aria-invalid={badWebsite} value={website} onChange={(event) => setWebsite(event.target.value)}/><small className={badWebsite ? "sp-error" : ""}>{badWebsite ? "ⓘ Unsafe or unverified link — use a direct https:// URL (EV-005)" : "Public profile link"}</small></label><label className="sp-field">Bio (English)<textarea defaultValue="Invests in seed-stage fintech across MENA..."/><small>Shown on profile and session pages</small></label><label className="sp-field">Bio (Arabic)<textarea placeholder="Empty — English shown as fallback"/><small>Locale fallback (EV-004)</small></label></div></section>
        <section className="sp-card"><div className="sp-session-head"><div className="sp-card-heading"><h2>Attached sessions</h2><p>Linked from Agenda (EV-002)</p></div><button className="sp-button" onClick={() => setNotice("Choose a session to attach.")}>Attach session</button></div><table className="sp-table"><thead><tr><th>SESSION</th><th>DATE · TIME</th><th>ROOM</th><th>STATUS</th></tr></thead><tbody><tr><td>Founder office hours</td><td>12 Mar · 11:45</td><td>Room 3</td><td><span className="sp-pill sp-pill--draft">✎ Draft</span></td></tr><tr><td>Investor panel: Series A</td><td>12 Mar · 11:30</td><td>Room 3</td><td><span className="sp-pill"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6Z"/><circle cx="10" cy="10" r="2.7"/></svg>Published</span></td></tr></tbody></table></section>
      </div>
      <div className="sp-side">
        <section className="sp-card"><div className="sp-card-heading"><h2>Publication</h2><p>EV-006</p></div><div className="sp-side-pair"><small>Status</small><span><span className="sp-pill"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6Z"/><circle cx="10" cy="10" r="2.7"/></svg>Published</span></span></div><div className="sp-side-pair"><small>Authored by</small><span>Omar Khaled · 4 Nov</span></div><div className="sp-side-pair"><small>Last edited</small><span>Omar Khaled · 1 h ago</span></div><div className="sp-side-pair"><small>Before that</small><span>Sara Mahmoud · 2 d ago</span></div></section>
        <section className="sp-card"><div className="sp-card-sidehead"><div className="sp-card-heading"><h2>Photo</h2><p>JPG or PNG</p></div><label className="sp-button">Replace<input type="file" accept="image/jpeg,image/png" hidden onChange={() => setNotice("Photo selected for replacement.")}/></label></div><div className="sp-side-pair"><small>File</small><span>nour-saleh.jpg · 1.2 MB</span></div></section>
        <aside className="sp-info"><span className="sp-info-icon"><svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/><path d="M10 9v5m0-8h.01"/></svg></span><div>Speaker profiles are edited by your team<span>Speakers can’t edit their own profile yet.</span></div><button aria-label="Dismiss notice" onClick={(event) => event.currentTarget.parentElement?.remove()} style={{ marginLeft:"auto", alignSelf:"flex-start", border:0, background:"transparent", color:"#677189", fontSize:18, cursor:"pointer" }}>×</button></aside>
      </div>
    </div>
    {notice && <button className="sp-toast" onClick={() => setNotice("")}>{notice}　×</button>}
  </main>;
}
