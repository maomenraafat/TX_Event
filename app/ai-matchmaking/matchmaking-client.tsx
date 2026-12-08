"use client";

import { useState } from "react";
import { ActionButton } from "../components/action-button";

const tabs = ["Settings & eligibility", "Ranking weights", "Analytics"] as const;
type Tab = typeof tabs[number];
const passes = [
  { name: "Visitor", discoverable: false, meetings: false, suggested: false },
  { name: "Standard", discoverable: true, meetings: false, suggested: true },
  { name: "Engage", discoverable: true, meetings: false, suggested: true },
  { name: "Business", discoverable: true, meetings: true, suggested: true },
  { name: "Exhibitor", discoverable: true, meetings: true, suggested: true },
  { name: "Investor", discoverable: true, meetings: true, suggested: true },
];
const enforcedRules = [
  "Only attendees with current networking consent (NW-001)",
  "Hidden, opted-out, blocked, inactive and ineligible people excluded (AIM-003, NW-006)",
  "Professional-fit features only — no protected or sensitive attributes (AIM-005)",
  "Every suggestion shows at least one reason",
];
const rankingFactors = [
  ["Compatible meeting objectives", 20, "Complementary goals"],
  ["Role complementarity", 30, "Investor ↔ founder"],
  ["Shared professional interests", 20, "Shared fintech interest"],
  ["Sector relevance", 15, "Same sector"],
  ["Stage / geographic relevance", 10, "Seed stage · MENA"],
  ["Preferred working language", 5, "Speaks Arabic"],
] as const;

function ShieldIcon() {
  return <svg aria-hidden="true" viewBox="0 0 18 18" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d="m9 2 6 2v4.5c0 3.5-2.4 5.8-6 7.5-3.6-1.7-6-4-6-7.5V4z"/></svg>;
}

function AnalyticsIcon({ kind }: { kind: string }) {
  const common = { viewBox: "0 0 20 20", width: 19, height: 19, fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg aria-hidden="true" {...common}>
    {kind === "users" && <><circle cx="7" cy="7" r="3"/><path d="M1.8 17v-1a5.2 5.2 0 0 1 10.4 0v1M13 4.5a3 3 0 0 1 0 5.8M15 12a4 4 0 0 1 3.2 4v1"/></>}
    {kind === "eye" && <><path d="M1.5 10s3-5.5 8.5-5.5 8.5 5.5 8.5 5.5-3 5.5-8.5 5.5S1.5 10 1.5 10Z"/><circle cx="10" cy="10" r="2.5"/></>}
    {kind === "send" && <><path d="m18.5 2-7.2 16-2.7-7.1L1.5 8.2 18.5 2Z"/><path d="m8.6 10.9 4.2-4.1"/></>}
    {kind === "check" && <path d="m3.5 10.5 4.2 4.2 8.8-9"/>}
  </svg>;
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onChange} className={"mm-switch"}><span className={"mm-switchThumb"}/></button>;
}

function CardHeading({ title, meta }: { title: string; meta: string }) {
  return <header><h2 className={"mm-cardTitle"}>{title}</h2><p className={"mm-cardMeta"}>{meta}</p></header>;
}

export default function MatchmakingClient() {
  const [tab, setTab] = useState<Tab>("Settings & eligibility");
  const [matchmakingEnabled, setMatchmakingEnabled] = useState(true);
  const [sparseFallback, setSparseFallback] = useState(false);
  const [meetingTypes, setMeetingTypes] = useState("1:1 at meeting area, Online call");
  const [defaultLength, setDefaultLength] = useState("30 min");
  const [rankingWeights, setRankingWeights] = useState([25, 30, 20, 15, 10, 5]);
  const [weightsWarning, setWeightsWarning] = useState(true);
  const [notice, setNotice] = useState("");
  const updateRankingWeight = (index: number, value: number) => setRankingWeights((current) => current.map((weight, i) => i === index ? value : weight));
  const rankingTotal = rankingWeights.reduce((sum, value) => sum + value, 0);

  return <main style={{ color: "#101828", fontFamily: "var(--font-tajawal), sans-serif" }}>
    <header style={{ display: "flex", minHeight: 90, alignItems: "center", justifyContent: "space-between", gap: 14, marginBottom: 8 }}>
      <div style={{ display: "grid", minWidth: 0, gap: 5 }}>
        <p style={{ display: "flex", alignItems: "center", gap: 7, margin: 0, color: "var(--color-neutral-500)", fontSize: "var(--type-caption-size)", fontWeight: 400, lineHeight: "var(--type-caption-line-height)" }}>AI Matchmaking <span>/</span> {tab === "Ranking weights" ? "Ranking weights" : tab === "Analytics" ? "Analytics" : "Settings & eligibility"}</p>
        <h1 style={{ margin: 0, color: "var(--color-navy-900)", fontSize: "var(--type-h1-size)", fontWeight: "var(--type-h1-weight)", lineHeight: "var(--type-h1-line-height)" }}>AI Matchmaking</h1>
        <p style={{ margin: 0, color: "var(--color-neutral-500)", fontSize: "var(--type-body-size)", lineHeight: "var(--type-body-line-height)" }}>{tab === "Ranking weights" ? "Draft default weights from SRS §7.3 – not trained or validated. Adjust within policy; total must be 100." : tab === "Analytics" ? "Aggregated only – no message content or individual match inputs (AIM-012, OP-009)." : "Consent-based people suggestions with explanations. Attendees must opt in to networking and, separately, to AI ranking (AIM-001)."}</p>
      </div>
      <ActionButton variant={tab === "Analytics" ? "secondary" : "primary"} onClick={() => tab === "Ranking weights" ? (rankingTotal === 100 ? setNotice("Ranking weights saved.") : setNotice(`Weights total ${rankingTotal}; adjust them to 100 before saving.`)) : tab === "Analytics" ? setNotice("Aggregated analytics export is ready.") : setNotice("Matchmaking settings saved.")}>{tab === "Ranking weights" ? "Save weights" : tab === "Analytics" ? "Export (aggregated)" : "Save settings"}</ActionButton>
    </header>

    <nav aria-label="Matchmaking settings" className={"mm-tabs"}>
      {tabs.map((item) => <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => setTab(item)} className={"mm-tab"}>{item}</button>)}
    </nav>

    {tab === "Settings & eligibility" ? <div className={"mm-layout"}>
      <div className={"mm-leftColumn"}>
        <section className={`${"mm-card"} ${"mm-cardPadding"}`}>
          <CardHeading title="Matchmaking" meta="AIM-010 · AIM-018"/>
          <div className={"mm-settingRow"}>
            <div><p className={"mm-settingName"}>AI match suggestions for this event</p><p className={"mm-settingHint"}>Attendees can switch AI matching off and still use manual people search (AIM-018).</p></div>
            <Toggle checked={matchmakingEnabled} onChange={() => setMatchmakingEnabled((value) => !value)} label="Enable AI match suggestions for this event"/>
          </div>
          <div className={"mm-settingRow"}>
            <div><p className={"mm-settingName"}>Sparse-profile fallback <span className={"mm-badge"}>● Always on</span></p><p className={"mm-settingHint"}>Shows interest/sector browsing when profiles are thin (AIM-009). Always on in SRS.</p></div>
            <Toggle checked={sparseFallback} onChange={() => setSparseFallback((value) => !value)} label="Enable sparse-profile fallback"/>
          </div>
        </section>

        <section className={"mm-card"}>
          <div className={"mm-cardPadding"} style={{ paddingBottom: 12 }}><CardHeading title="Who can be matched and meet" meta="Eligible passes and roles (NW-007, AIM-004) · values Proposed"/></div>
          <div className={"mm-tableWrap"}><table className={"mm-table"}>
            <thead><tr><th>PASS / ROLE</th><th>DISCOVERABLE</th><th>CAN REQUEST MEETINGS</th><th>CAN BE SUGGESTED</th></tr></thead>
            <tbody>{passes.map((pass) => <tr key={pass.name}><td>{pass.name}</td>{([pass.discoverable, pass.meetings, pass.suggested]).map((allowed, index) => <td key={`${pass.name}-${index}`}><span className={"mm-access"}><span aria-hidden="true" style={{ color: allowed ? "#64748b" : "#8490a5", fontSize: 14, fontWeight: 500 }}>{allowed ? "✓" : "×"}</span>{allowed ? "Yes" : "No"}</span></td>)}</tr>)}</tbody>
          </table></div>
        </section>

        <section className={`${"mm-card"} ${"mm-cardPadding"}`}>
          <CardHeading title="Meeting types" meta="AIM-010"/>
          <div className={"mm-meetingGrid"}>
            <label className={"mm-fieldLabel"}>Meeting types *<input className={"mm-field"} value={meetingTypes} onChange={(event) => setMeetingTypes(event.target.value)}/><span className={"mm-fieldHint"}>Proposed values</span></label>
            <label className={"mm-fieldLabel"}>Default length<input className={"mm-field"} value={defaultLength} onChange={(event) => setDefaultLength(event.target.value)}/><span className={"mm-fieldHint"}>Proposed values</span></label>
          </div>
        </section>
      </div>

      <aside className={"mm-rightColumn"}>
        <section className={`${"mm-card"} ${"mm-cardPadding"}`}>
          <CardHeading title="Always enforced" meta="Not configurable (§7.3)"/>
          <ul className={"mm-enforcedList"}>{enforcedRules.map((rule) => <li key={rule} className={"mm-enforcedItem"}><span style={{ display: "inline-flex", flex: "0 0 14px", marginTop: 2, color: "var(--color-navy-900)" }}><ShieldIcon/></span>{rule}</li>)}</ul>
        </section>
      </aside>
    </div> : tab === "Ranking weights" ? <div style={{ display: "grid", gap: 20 }}>
      {weightsWarning && rankingTotal !== 100 && <aside style={{ display: "flex", alignItems: "flex-start", gap: 12, borderRadius: 12, background: "#fee2e2", padding: "13px 16px", color: "#dc2626" }}><span style={{ display: "grid", width: 18, height: 18, flex: "0 0 18px", placeItems: "center", border: "2px solid currentColor", borderRadius: "50%", fontSize: 12, fontWeight: 700 }}>!</span><div style={{ flex: 1 }}><p style={{ margin: 0, color: "#101828", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}>Weights must add up to 100</p><p style={{ margin: "3px 0 0", color: "#475569", fontSize: 14, lineHeight: "22px" }}>Current total is {rankingTotal}. Lower one or more factors before saving.</p></div><button type="button" aria-label="Dismiss weights warning" onClick={() => setWeightsWarning(false)} style={{ border: 0, background: "transparent", color: "#677189", fontSize: 20, cursor: "pointer" }}>x</button></aside>}
      <div className={"mm-layout"}>
        <section className={"mm-card"} style={{ overflow: "hidden" }}><div className={"mm-cardPadding"} style={{ paddingBottom: 14 }}><CardHeading title="Relevance score (0-100)" meta="Applied only after hard eligibility filtering (SRS 7.3)"/></div>
          <div className={"mm-tableWrap"}><table className={"mm-table"} style={{ tableLayout: "fixed" }}><colgroup><col style={{width:"36%"}}/><col style={{width:"18%"}}/><col style={{width:"18%"}}/><col style={{width:"28%"}}/></colgroup><thead><tr><th>FACTOR</th><th>SRS DEFAULT</th><th>THIS EVENT</th><th>EXAMPLE REASON LABEL</th></tr></thead><tbody>{rankingFactors.map(([factor, base, example], index) => <tr key={factor}><td>{factor}</td><td style={{color:"#677189"}}>{base}</td><td><input type="number" min={0} max={100} aria-label={`${factor} weight`} value={rankingWeights[index]} onChange={(event) => updateRankingWeight(index, Number(event.target.value))} style={{width:52,border:0,outline:0,background:"transparent",padding:0,color:"#0e1c3d",font:"500 14px/22px var(--font-tajawal),sans-serif"}}/></td><td style={{color:"#475569"}}>{example}</td></tr>)}<tr><td>Total</td><td style={{color:"#677189"}}>100</td><td>{rankingTotal === 100 ? <strong>{rankingTotal}</strong> : <span style={{display:"inline-flex",alignItems:"center",gap:5,borderRadius:999,background:"#fee2e2",padding:"2px 9px",color:"#dc2626",fontSize:13,fontWeight:700}}><i style={{width:6,height:6,borderRadius:"50%",background:"currentColor"}}/>{rankingTotal}</span>}</td><td/></tr></tbody></table></div>
        </section>
        <aside className={"mm-rightColumn"}>
          <section className={`${"mm-card"} ${"mm-cardPadding"}`}><CardHeading title="Never used for ranking" meta="SRS 7.3 ? 10.2"/><ul className={"mm-enforcedList"}>{["Sensitive demographics", "Private messages", "Inferred political or religious traits", "Other non-job-relevant personal information"].map((rule) => <li key={rule} className={"mm-enforcedItem"}><span aria-hidden="true" style={{display:"inline-flex",flex:"0 0 14px",marginTop:1,color:"#dc2626",fontSize:18,lineHeight:"16px"}}>x</span>{rule}</li>)}</ul></section>
          <section className={`${"mm-card"} ${"mm-cardPadding"}`}><CardHeading title="Diversity" meta="SRS 7.3"/><p style={{margin:"14px 0 4px",color:"#7b879e",fontSize:12,lineHeight:"18px"}}>Rule</p><p style={{margin:0,color:"#101828",fontSize:14,lineHeight:"22px"}}>Basic recency / diversity - prevents identical high-score flooding</p></section>
        </aside>
      </div>
    </div> : <div style={{ display: "grid", gap: 24 }}>
      <style>{`.mm-analyticsMetrics{grid-template-columns:repeat(4,minmax(0,1fr))}@media(max-width:760px){.mm-analyticsMetrics{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:480px){.mm-analyticsMetrics{grid-template-columns:1fr}}.mm-analyticsTable tbody tr{height:56px}`}</style>
      <section aria-label="Matchmaking analytics summary" className="mm-analyticsMetrics" style={{ display: "grid", gap: 20 }}>
        {[["Opted in to AI ranking", "1,142", "54%", "of networking-consented", "users"], ["Suggestion views", "18,400", "match_impression (§13.2)", "", "eye"], ["Meeting requests", "312", "meeting_requested", "", "send"], ["Accepted", "198", "63%", "request → accepted", "check"]].map(([title, value, badge, note, icon]) => <article key={title} className={"mm-card"} style={{ minHeight: 144, boxSizing: "border-box", padding: 20 }}><div style={{ display: "flex", alignItems: "center", gap: 10, color: "#677189", fontSize: 14, lineHeight: "22px" }}><span style={{ display: "grid", width: 36, height: 36, flex: "0 0 36px", placeItems: "center", borderRadius: 10, background: "#f0f3f7", color: "#182f63", fontSize: 18, fontWeight: 700 }}><AnalyticsIcon kind={icon}/></span>{title}</div><strong style={{ display: "block", marginTop: 7, color: "#0e1c3d", fontSize: 26, fontWeight: 700, lineHeight: "34px" }}>{value}</strong><div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8, color: "#7b879e", fontSize: 12, lineHeight: "18px" }}>{note ? badge.includes("%") ? <><span style={{ borderRadius: 999, background: title === "Accepted" ? "#dcfce7" : "#f0f3f7", padding: "3px 8px", color: "#475569", fontWeight: 700 }}>●&nbsp; {badge}</span><span>{note}</span></> : <span>{badge}</span> : null}</div></article>)}
      </section>
      <section className={"mm-card"} style={{ overflow: "hidden" }}><div className={"mm-cardPadding"} style={{ paddingBottom: 14 }}><CardHeading title="Reason categories" meta="Which reasons lead to accepted meetings (AIM-012)"/></div><div className={"mm-tableWrap"}><table className={"mm-table mm-analyticsTable"} style={{ tableLayout: "fixed" }}><colgroup><col style={{width:"30%"}}/><col style={{width:"18%"}}/><col style={{width:"18%"}}/><col style={{width:"34%"}}/></colgroup><thead><tr><th>REASON CATEGORY</th><th>SHOWN</th><th>REQUESTS</th><th>ACCEPTED</th></tr></thead><tbody>{[["Complementary goals","6,210","121","78","64%"],["Shared interest","5,480","96","61","64%"],["Same sector","3,900","52","33","63%"],["Language","1,100","18","11","61%"]].map(([reason, shown, requests, accepted, rate]) => <tr key={reason}><td>{reason}</td><td>{shown}</td><td>{requests}</td><td><span style={{display:"block",fontSize:12,color:"#36405a",lineHeight:"18px"}}>{accepted} · {rate}</span><span style={{display:"block",width:100,height:6,marginTop:4,borderRadius:999,background:"#e3e8ef"}}><i style={{display:"block",width:rate,height:"100%",borderRadius:999,background:"#182f63"}}/></span></td></tr>)}</tbody></table></div></section>
    </div>}

    {notice && <button type="button" className={"mm-notice"} onClick={() => setNotice("")} role="status">{notice} · Dismiss</button>}
  </main>;
}
