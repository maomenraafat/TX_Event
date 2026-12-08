"use client";

import { useState } from "react";
import { ActionButton } from "../../../components/action-button";

function ClockIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="8" cy="8" r="5.5"/><path d="M8 4.5V8l2.5 1.5"/></svg>;
}

export default function OrderDetail() {
  const [notice, setNotice] = useState("");
  const [refundInfo, setRefundInfo] = useState(true);

  return <main className="od-page">
    <style>{`
      .od-page{color:#101828;font-family:var(--font-tajawal),sans-serif}
      .od-header{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;margin-bottom:22px}
      .od-breadcrumb{margin:0 0 6px;color:#677189;font-size:12px;line-height:18px}
      .od-title{margin:0;color:#0e1c3d;font-size:26px;font-weight:700;line-height:34px}
      .od-meta{margin:7px 0 0;color:#677189;font-size:14px;line-height:22px}
      .od-actions{display:flex;align-items:center;gap:10px;flex:0 0 auto}
      .od-paid{display:inline-flex;height:24px;align-items:center;gap:7px;border-radius:999px;background:#dcfce7;padding:0 11px;color:#15803d;font-size:13px;font-weight:700;line-height:18px;white-space:nowrap}
      .od-paid:before{width:7px;height:7px;border-radius:50%;background:currentColor;content:""}
      .od-layout{display:grid;grid-template-columns:minmax(0,2fr) minmax(280px,1fr);align-items:start;gap:18px}
      .od-main{display:grid;gap:18px;min-width:0}
      .od-card{overflow:hidden;border:1px solid #e3e8ef;border-radius:14px;background:#fff;box-shadow:0 1px 3px rgb(15 23 41 / 6%)}
      .od-card-head{padding:14px 20px}
      .od-card-title{margin:0;color:#0e1c3d;font-size:16px;font-weight:700;line-height:24px}
      .od-card-sub{margin:4px 0 0;color:#7b879e;font-size:12px;line-height:18px}
      .od-table-wrap{overflow-x:auto}
      .od-table{width:100%;min-width:600px;border-collapse:collapse;table-layout:fixed;text-align:left}
      .od-table th{height:38px;border-top:1px solid #e3e8ef;border-bottom:1px solid #e3e8ef;background:#f7f9fb;padding:0 14px;color:#677189;font-size:11px;font-weight:700;line-height:16px;letter-spacing:.06em;white-space:nowrap}
      .od-table td{height:54px;border-bottom:1px solid #e3e8ef;padding:0 14px;color:#101828;font-size:14px;line-height:22px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .od-table tr:last-child td{border-bottom:0}
      .od-ticket{color:#0a3f8b;text-decoration:none}
      .od-holder{display:flex;align-items:center;gap:10px}
      .od-avatar{display:grid;width:32px;height:32px;flex:0 0 32px;place-items:center;border-radius:50%;background:#f0f3f7;color:#182f63;font-size:12px;font-weight:700}
      .od-status{display:inline-flex;min-height:24px;align-items:center;gap:6px;border-radius:999px;background:#dbeafe;padding:0 10px;color:#2563eb;font-size:13px;font-weight:700;line-height:18px}
      .od-status:before{width:6px;height:6px;border-radius:50%;background:currentColor;content:""}
      .od-action{border:0;background:transparent;padding:4px 0;color:#9a460e;font:700 13px/18px var(--font-tajawal),sans-serif;text-align:left;white-space:nowrap}
      .od-payment-table th,.od-payment-table td{padding-left:14px;padding-right:10px}
      .od-gateway{display:inline-flex;min-height:24px;align-items:center;gap:7px;border-radius:999px;padding:0 10px;font-size:13px;font-weight:700;line-height:18px}
      .od-gateway--failed{background:#fee2e2;color:#dc2626}
      .od-gateway--settled{background:#dcfce7;color:#15803d}
      .od-gateway:before{width:6px;height:6px;border-radius:50%;background:currentColor;content:""}
      .od-verified{display:flex;align-items:center;gap:8px}
      .od-check{color:#536789;font-size:18px;font-weight:700}
      .od-history{display:grid;gap:12px;margin:0;padding:0 20px 18px;list-style:none;color:#36405a;font-size:14px;line-height:22px}
      .od-history li{display:flex;align-items:flex-start;gap:9px}
      .od-history svg{flex:0 0 15px;margin-top:3px;color:#677189}
      .od-sidebar{display:grid;gap:18px}
      .od-summary{padding:16px 20px}
      .od-summary-title{margin:0 0 16px;color:#0e1c3d;font-size:16px;font-weight:700;line-height:24px}
      .od-summary-list{display:grid;gap:15px;margin:0}
      .od-summary-row{display:grid;gap:4px}
      .od-summary-row dt{color:#7b879e;font-size:12px;line-height:18px}
      .od-summary-row dd{margin:0;color:#101828;font-size:14px;line-height:22px}
      .od-refund{position:relative;display:flex;align-items:flex-start;gap:10px;border-radius:12px;background:#dbeafe;padding:14px 34px 14px 14px;color:#2563eb}
      .od-info{display:grid;width:18px;height:18px;flex:0 0 18px;place-items:center;border:1.5px solid currentColor;border-radius:50%;font-size:12px;font-weight:700;line-height:16px}
      .od-refund-copy{color:#101828}
      .od-refund-title{margin:0 0 3px;font-size:14px;font-weight:500;line-height:22px}
      .od-refund-text{margin:0;color:#36405a;font-size:14px;line-height:22px}
      .od-dismiss{position:absolute;top:8px;right:9px;display:grid;width:24px;height:24px;place-items:center;border:0;border-radius:6px;background:transparent;color:#677189;font-size:20px;line-height:1}
      @media(max-width:850px){.od-layout{grid-template-columns:1fr}.od-header{align-items:flex-start;flex-direction:column}.od-actions{flex-wrap:wrap}}
    `}</style>

    <header className="od-header"><div><p className="od-breadcrumb">Tickets &amp; Orders&nbsp; / &nbsp;Orders&nbsp; / &nbsp;#10391</p><h1 className="od-title">Order #10391</h1><p className="od-meta">Ahmed Samir · paid 2 Feb 2026 14:21 · EGP 2,400</p></div><div className="od-actions"><span className="od-paid">Paid</span><ActionButton variant="secondary" fontSize={13} lineHeight="18px" onClick={()=>setNotice("Invoice INV-2026-03391 downloaded")}>Download invoice</ActionButton><ActionButton variant="secondary" fontSize={13} lineHeight="18px" onClick={()=>setNotice("Refund request opened")}>Request refund</ActionButton></div></header>

    <div className="od-layout"><div className="od-main">
      <section className="od-card"><div className="od-card-head"><h2 className="od-card-title">Tickets</h2><p className="od-card-sub">Statuses per §9.2 · QR is opaque and unique (TK-006)</p></div><div className="od-table-wrap"><table className="od-table"><colgroup><col style={{width:"22%"}}/><col style={{width:"24%"}}/><col style={{width:"18%"}}/><col style={{width:"18%"}}/><col style={{width:"18%"}}/></colgroup><thead><tr><th>TICKET</th><th>HOLDER</th><th>PASS</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody><tr><td><a href="#ticket-TKT-8F3A" className="od-ticket">TKT-8F3A...</a></td><td><span className="od-holder"><span className="od-avatar">AS</span>Ahmed Samir</span></td><td>Business</td><td><span className="od-status">Checked in</span></td><td><button type="button" className="od-action" onClick={()=>setNotice("Ticket revoke / reissue action opened")}>Revoke / reissue...</button></td></tr></tbody></table></div></section>

      <section className="od-card"><div className="od-card-head"><h2 className="od-card-title">Payment attempts</h2><p className="od-card-sub">Gateway callbacks are signature-verified and idempotent (TK-005)</p></div><div className="od-table-wrap"><table className="od-table od-payment-table"><colgroup><col style={{width:"14%"}}/><col style={{width:"24%"}}/><col style={{width:"24%"}}/><col style={{width:"20%"}}/><col style={{width:"18%"}}/></colgroup><thead><tr><th>ATTEMPT</th><th>GATEWAY STATUS</th><th>VERIFIED</th><th>AMOUNT</th><th>TIME</th></tr></thead><tbody><tr><td>#1</td><td><span className="od-gateway od-gateway--failed">Failed</span></td><td><span className="od-verified"><b className="od-check">✓</b>Signature OK</span></td><td>EGP 2,400</td><td>2 Feb 14:12</td></tr><tr><td>#2</td><td><span className="od-gateway od-gateway--settled">Settled</span></td><td><span className="od-verified"><b className="od-check">✓</b>Signature OK</span></td><td>EGP 2,400</td><td>2 Feb 14:21</td></tr></tbody></table></div></section>

      <section className="od-card"><div className="od-card-head"><h2 className="od-card-title">Ticket status history</h2><p className="od-card-sub">Immutable audit (TK-007)</p></div><ul className="od-history"><li><ClockIcon/><span>2 Feb 14:21 · pending → active · system (payment settled)</span></li><li><ClockIcon/><span>12 Mar 09:12 · active → checked_in · Gate A-03</span></li></ul></section>
    </div>

    <aside className="od-sidebar"><section className="od-card od-summary"><h2 className="od-summary-title">Order summary</h2><dl className="od-summary-list"><div className="od-summary-row"><dt>Pass</dt><dd>1 × Business</dd></div><div className="od-summary-row"><dt>Subtotal</dt><dd>EGP 2,400</dd></div><div className="od-summary-row"><dt>Fees / taxes</dt><dd>As configured</dd></div><div className="od-summary-row"><dt>Total paid</dt><dd>EGP 2,400</dd></div><div className="od-summary-row"><dt>Invoice</dt><dd>INV-2026-03391</dd></div></dl></section>
      {refundInfo && <section className="od-refund"><span className="od-info">i</span><div className="od-refund-copy"><p className="od-refund-title">Refunds</p><p className="od-refund-text">No refund requests yet. Finance requests a refund and the Owner approves it. After the event opens, only the Owner can refund.</p></div><button type="button" className="od-dismiss" aria-label="Dismiss refund information" onClick={()=>setRefundInfo(false)}>×</button></section>}</aside></div>
    {notice && <button type="button" onClick={()=>setNotice("")} style={{position:"fixed",zIndex:30,right:24,bottom:24,border:"1px solid #e3e8ef",borderRadius:10,background:"#fff",padding:"12px 16px",color:"#36405a",font:"500 14px/22px var(--font-tajawal),sans-serif",boxShadow:"0 4px 18px rgb(15 23 41 / 12%)"}}>{notice} ×</button>}
  </main>;
}
