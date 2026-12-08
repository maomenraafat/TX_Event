"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ActionButton } from "../../../components/action-button";

const fieldStyle = { boxSizing: "border-box" as const, width: "100%", height: 42, border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", padding: "0 12px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" };

function SparkIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 2.5 11.6 8.4 17.5 10l-5.9 1.6L10 17.5l-1.6-5.9L2.5 10l5.9-1.6L10 2.5Z"/><path d="m15.5 2 .5 1.5 1.5.5-1.5.5L15.5 6l-.5-1.5-1.5-.5 1.5-.5.5-1.5Z"/></svg>;
}

function GlobeIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="10" cy="10" r="7.5"/><path d="M2.7 10h14.6M10 2.5c2 2 3 4.5 3 7.5s-1 5.5-3 7.5c-2-2-3-4.5-3-7.5s1-5.5 3-7.5Z"/></svg>;
}

export default function NewsItemEditor() {
  const router = useRouter();
  const [type, setType] = useState("Event news");
  const [category, setCategory] = useState("Speakers");
  const [headlineEn, setHeadlineEn] = useState("Speaker spotlight: Nour Saleh on seed-stage fintech");
  const [headlineAr, setHeadlineAr] = useState("تعرف على المتحدثة: نور صالح");
  const [excerptEn, setExcerptEn] = useState("Meet the Delta Ventures partner before her office hours on 12 Mar.");
  const [excerptAr, setExcerptAr] = useState("قابلها قبل الساعات المكتبية يوم 12 مارس.");
  const [linkedRecord, setLinkedRecord] = useState("");
  const [showAlert, setShowAlert] = useState(true);
  const [notice, setNotice] = useState("");
  const [insertedProfile, setInsertedProfile] = useState(false);
  const [insertedTranslation, setInsertedTranslation] = useState(false);
  const publishReady = Boolean(headlineEn.trim() && headlineAr.trim() && excerptEn.trim() && excerptAr.trim() && linkedRecord.trim());

  const insertProfileDraft = () => {
    setExcerptEn("Nour Saleh is a partner at Delta Ventures, where she backs early-stage fintech founders across the region.");
    setInsertedProfile(true);
    setNotice("Speaker profile suggestion inserted. Review it before publishing.");
  };

  const insertTranslation = () => {
    setHeadlineAr("نور صالح: دعم مؤسسي التكنولوجيا المالية في مراحلها الأولى");
    setExcerptAr("نور صالح شريكة في دلتا فنتشرز، وتدعم مؤسسي التكنولوجيا المالية في المراحل المبكرة في المنطقة.");
    setInsertedTranslation(true);
    setNotice("Arabic translation inserted. Review it before publishing.");
  };

  return <main className="nei-page">
    <style>{`
      .nei-page{color:#101828;font-family:var(--font-tajawal),sans-serif;padding-bottom:80px}
      .nei-header{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 18px}
      .nei-crumb{margin:0 0 5px;color:#677189;font-size:12px;line-height:18px}
      .nei-title{margin:0;color:#0e1c3d;font-size:26px;font-weight:700;line-height:34px}
      .nei-meta{margin:5px 0 0;color:#677189;font-size:12px;line-height:18px}
      .nei-head-actions{display:flex;align-items:center;gap:10px;flex:0 0 auto}
      .nei-draft{display:inline-flex;height:24px;align-items:center;gap:6px;border-radius:999px;background:#f0f3f7;padding:0 10px;color:#475467;font-size:13px;font-weight:700;line-height:18px}
      .nei-draft:before{width:6px;height:6px;border-radius:50%;background:currentColor;content:""}
      .nei-alert{display:flex;align-items:flex-start;gap:10px;margin-bottom:18px;border-radius:12px;background:#fee2e2;padding:12px 14px;color:#dc2626}
      .nei-alert-copy{flex:1;color:#101828}
      .nei-alert-title{margin:0;font-size:14px;font-weight:500;line-height:22px}
      .nei-alert-text{margin:1px 0 0;color:#36405a;font-size:14px;line-height:22px}
      .nei-close{display:grid;width:24px;height:24px;place-items:center;border:0;border-radius:6px;background:transparent;color:#677189;font-size:20px;line-height:1}
      .nei-layout{display:grid;grid-template-columns:minmax(0,2fr) minmax(250px,1fr);align-items:start;gap:18px}
      .nei-main{display:grid;gap:14px;min-width:0}
      .nei-card{overflow:hidden;border:1px solid #e3e8ef;border-radius:14px;background:#fff;box-shadow:0 1px 3px rgb(15 23 41 / 6%)}
      .nei-card-pad{padding:14px 16px}
      .nei-card-head{margin-bottom:14px}
      .nei-card-title{margin:0;color:#0e1c3d;font-size:16px;font-weight:700;line-height:24px}
      .nei-card-sub{margin:3px 0 0;color:#7b879e;font-size:12px;line-height:18px}
      .nei-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
      .nei-field{display:grid;min-width:0;gap:5px;color:#36405a;font-size:13px;font-weight:700;line-height:18px}
      .nei-field small{color:#7b879e;font-size:12px;font-weight:400;line-height:18px}
      .nei-disabled{background:#f0f3f7;color:#7b879e}
      .nei-error{display:flex;align-items:flex-start;gap:5px;color:#dc2626!important}
      .nei-error:before{content:"ⓘ";font-size:13px;line-height:18px}
      .nei-aside{display:grid;gap:14px}
      .nei-aside-card{padding:14px 16px}
      .nei-ai-item{display:grid;grid-template-columns:24px 1fr;gap:9px;margin-top:10px;border:1px solid #e3e8ef;border-radius:11px;padding:10px}
      .nei-ai-icon{display:grid;width:24px;height:24px;place-items:center;border-radius:7px;background:#f0f3f7;color:#182f63}
      .nei-ai-title{margin:0;color:#0e1c3d;font-size:14px;font-weight:500;line-height:22px}
      .nei-ai-copy{margin:3px 0 0;color:#677189;font-size:12px;line-height:18px}
      .nei-insert{margin-top:5px;border:0;background:transparent;padding:0;color:#9a460e;font:700 13px/18px var(--font-tajawal),sans-serif}
      .nei-checks{display:grid;gap:10px;margin:10px 0 0;padding:0;list-style:none;color:#36405a;font-size:14px;line-height:22px}
      .nei-checks li{display:flex;align-items:center;gap:7px}
      .nei-check{color:#15803d;font-size:15px;font-weight:700}
      .nei-check--bad{color:#dc2626}
      .nei-footer{position:fixed;z-index:10;right:24px;bottom:14px;left:calc(264px + 24px);display:flex;min-height:58px;align-items:center;justify-content:space-between;gap:12px;border:1px solid #e3e8ef;border-radius:12px;background:#fff;padding:9px 14px;box-shadow:0 2px 8px rgb(15 23 41 / 8%)}
      .nei-footer-error{display:flex;align-items:center;gap:7px;color:#dc2626;font-size:12px;line-height:18px}
      .nei-footer-actions{display:flex;align-items:center;gap:9px}
      .nei-delete{height:38px;border:0;border-radius:7px;background:transparent;padding:0 10px;color:#9a460e;font:700 13px/18px var(--font-tajawal),sans-serif}
      .nei-save{display:inline-flex;height:38px;align-items:center;justify-content:center;border:1px solid #c2cad6;border-radius:9px;background:#fff;padding:0 13px;color:#36405a;font:700 13px/18px var(--font-tajawal),sans-serif}
      .nei-publish{display:inline-flex;height:38px;align-items:center;justify-content:center;border:1px solid #9a460e;border-radius:9px;background:#b9500b;padding:0 14px;color:#fff;font:700 13px/18px var(--font-tajawal),sans-serif}
      .nei-publish:disabled{opacity:.55;cursor:not-allowed}
      @media(max-width:820px){.nei-layout{grid-template-columns:1fr}.nei-header{align-items:flex-start;flex-direction:column}.nei-head-actions{flex-wrap:wrap}.nei-footer{right:14px;left:14px}}
      @media(max-width:560px){.nei-grid{grid-template-columns:1fr}.nei-footer{align-items:flex-start;flex-direction:column}.nei-footer-actions{align-self:flex-end}}
    `}</style>

    <header className="nei-header"><div><p className="nei-crumb">News &amp; Editorial&nbsp; / &nbsp;Speaker spotlight: Nour Saleh</p><h1 className="nei-title">Edit item</h1><p className="nei-meta">Draft v1 · authored by Mai K. 20 min ago · AI suggestions are not part of the item until you insert them (NH-008)</p></div><div className="nei-head-actions"><span className="nei-draft">Draft</span><ActionButton variant="secondary" fontSize={13} lineHeight="18px" onClick={()=>setNotice("Preview opened")}>Preview</ActionButton></div></header>

    {showAlert && <div className="nei-alert" role="alert"><svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10" cy="10" r="8"/><path d="m7 7 6 6m0-6-6 6"/></svg><div className="nei-alert-copy"><p className="nei-alert-title">Can’t publish yet</p><p className="nei-alert-text">Link the speaker, session or exhibitor this item is about. News must be about events on this platform.</p></div><button type="button" className="nei-close" aria-label="Dismiss publishing warning" onClick={()=>setShowAlert(false)}>×</button></div>}

    <div className="nei-layout"><div className="nei-main">
      <section className="nei-card nei-card-pad"><div className="nei-card-head"><h2 className="nei-card-title">Item type &amp; feed</h2><p className="nei-card-sub">NH-002 · NH-015</p></div><div className="nei-grid"><label className="nei-field">Type *<select value={type} onChange={(event)=>setType(event.target.value)} style={fieldStyle}>{["Event news", "Event alert", "Agenda update", "Announcement", "Sponsored"].map((item)=><option key={item}>{item}</option>)}</select><small>Event alert · Agenda update · Announcement · Sponsored · Event news</small></label><label className="nei-field">Feed<input readOnly value={type === "Event alert" || type === "Agenda update" ? "Operational updates" : "Event news"} className="nei-disabled" style={fieldStyle}/><small>Set by type</small></label><label className="nei-field" style={{gridColumn:"1/-1"}}>Category *<select value={category} onChange={(event)=>setCategory(event.target.value)} style={fieldStyle}>{["Speakers", "Agenda", "People", "Sponsors", "Logistics", "General"].map((item)=><option key={item}>{item}</option>)}</select><small>Used for filters</small></label></div></section>

      <section className="nei-card nei-card-pad"><div className="nei-card-head"><h2 className="nei-card-title">Content</h2><p className="nei-card-sub">Arabic and English · fallback per event setting (EV-004)</p></div><div className="nei-grid"><label className="nei-field">Headline (English) *<input maxLength={90} value={headlineEn} onChange={(event)=>setHeadlineEn(event.target.value)} style={fieldStyle}/><small>Max 90 characters</small></label><label className="nei-field" dir="rtl">العنوان (عربي) *<input dir="rtl" maxLength={90} value={headlineAr} onChange={(event)=>setHeadlineAr(event.target.value)} style={fieldStyle}/><small>يجب ألا يتجاوز ٩٠ حرفًا</small></label><label className="nei-field">Excerpt (English) *<textarea maxLength={200} rows={2} value={excerptEn} onChange={(event)=>setExcerptEn(event.target.value)} style={{...fieldStyle,height:"auto",minHeight:58,padding:"8px 12px",resize:"none"}}/><small>Max 200 characters</small></label><label className="nei-field" dir="rtl">المقتطف (عربي) *<textarea dir="rtl" maxLength={200} rows={2} value={excerptAr} onChange={(event)=>setExcerptAr(event.target.value)} style={{...fieldStyle,height:"auto",minHeight:58,padding:"8px 12px",resize:"none"}}/><small>يجب ألا يتجاوز ٢٠٠ حرف</small></label></div></section>

      <section className="nei-card nei-card-pad"><div className="nei-card-head"><h2 className="nei-card-title">Linked event record</h2><p className="nei-card-sub">Every item links to a record on this platform (DEC-NH-01)</p></div><div className="nei-grid"><label className="nei-field">Event *<select style={fieldStyle} defaultValue="Future Founders Summit 2026"><option>Future Founders Summit 2026</option></select><small>Current event</small></label><label className="nei-field">Linked record *<input value={linkedRecord} onChange={(event)=>setLinkedRecord(event.target.value)} placeholder="Choose a speaker, session or exhibitor" style={{...fieldStyle,borderColor:linkedRecord.trim()?"#c2cad6":"#dc2626"}}/><small className={linkedRecord.trim()?"":"nei-error"}>{linkedRecord.trim()?"Linked to this event":"Choose the session, speaker or exhibitor this item is about"}</small></label></div></section>
    </div>

    <aside className="nei-aside"><section className="nei-card nei-aside-card"><h2 className="nei-card-title">AI draft assist</h2><p className="nei-card-sub">Suggestions stay separate until inserted (NH-008)</p><article className="nei-ai-item"><span className="nei-ai-icon"><SparkIcon/></span><div><h3 className="nei-ai-title">Draft from speaker profile</h3><p className="nei-ai-copy">Suggested excerpt from Nour Saleh’s bio – review before inserting</p><button type="button" className="nei-insert" onClick={insertProfileDraft}>{insertedProfile?"Inserted ✓":"Insert →"}</button></div></article><article className="nei-ai-item"><span className="nei-ai-icon"><GlobeIcon/></span><div><h3 className="nei-ai-title">Translate to Arabic</h3><p className="nei-ai-copy">Suggested Arabic headline and excerpt</p><button type="button" className="nei-insert" onClick={insertTranslation}>{insertedTranslation?"Inserted ✓":"Insert →"}</button></div></article></section>
      <section className="nei-card nei-aside-card"><h2 className="nei-card-title">Before publishing</h2><p className="nei-card-sub">NH-009</p><ul className="nei-checks"><li><span className="nei-check">✓</span>Headline EN / AR present</li><li><span className="nei-check">✓</span>Excerpt within limit</li><li><span className={`nei-check${linkedRecord.trim()?"":" nei-check--bad"}`}>{linkedRecord.trim()?"✓":"×"}</span>{linkedRecord.trim()?"Linked event record selected":"Linked record missing"}</li><li><span className="nei-check">✓</span>AI use disclosed</li></ul></section></aside></div>

    <footer className="nei-footer"><span className="nei-footer-error"><svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 1.8 14.4 13H1.6L8 1.8Z"/><path d="M8 5.5v3.2m0 2.1v.1"/></svg>{publishReady?"Ready to publish":"1 error · Publish is disabled"}</span><div className="nei-footer-actions"><button type="button" className="nei-delete" onClick={()=>{setNotice("Draft deleted");router.push("/news");}}>Delete draft</button><button type="button" className="nei-save" onClick={()=>setNotice("Draft saved")}>Save draft</button><button type="button" className="nei-publish" disabled={!publishReady} onClick={()=>setNotice("Item submitted for approval")}>Publish</button></div></footer>
    {notice && <button type="button" onClick={()=>setNotice("")} style={{position:"fixed",zIndex:30,right:24,bottom:90,border:"1px solid #e3e8ef",borderRadius:10,background:"#fff",padding:"12px 16px",color:"#36405a",font:"500 14px/22px var(--font-tajawal),sans-serif",boxShadow:"0 4px 18px rgb(15 23 41 / 12%)"}}>{notice} ×</button>}
  </main>;
}
