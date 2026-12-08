const agendaStyles = String.raw`.agenda-page { color: #101828; font-family: var(--font-tajawal), sans-serif; }
.agenda-page-header { display: flex; min-height: 86px; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.agenda-page-heading { display: grid; min-width: 0; gap: 4px; }
.agenda-breadcrumb { display: flex; align-items: center; gap: 8px; margin: 0; color: #677189; font-size: 13px; font-weight: 500; line-height: 16px; }
.agenda-page-heading h1 { margin: 0; color: #0b1f45; font-size: 26px; font-weight: 700; line-height: 31px; }
.agenda-summary { margin: 0; color: #677189; font-size: 14px; line-height: 17px; }
.agenda-header-actions { display: flex; flex: 0 0 auto; align-items: center; gap: 12px; }
.agenda-day-tabs { display: flex; height: 36px; align-items: stretch; gap: 20px; overflow-x: auto; border-bottom: 1px solid #e3e8ef; margin-bottom: 20px; }
.agenda-day-tabs button { display: inline-flex; height: 36px; flex: 0 0 auto; align-items: center; gap: 8px; border: 0; border-bottom: 2px solid transparent; background: transparent; padding: 0 4px 8px; color: #677189; font-family: inherit; font-size: 14px; font-weight: 500; line-height: 22px; cursor: pointer; }
.agenda-day-tabs button[aria-current="date"] { border-bottom-color: #DB6714; color: #0b1f45; font-weight: 500; }
.agenda-day-tabs small { display: grid; min-width: 20px; height: 20px; place-items: center; border-radius: 999px; background: #f0f3f7; padding: 0 5px; color: #677189; font-size: 11px; line-height: 14px; }
.agenda-day-tabs button[aria-current="date"] small { background: #FDF0E7; color: #9A460E; }
.agenda-board-card { box-sizing: border-box; display: grid; min-height: 700px; grid-template-rows: 40px 1fr 16px; gap: 16px; border: 1px solid #e3e8ef; border-radius: 16px; background: #fff; padding: 20px 22px; box-shadow: 0 1px 3px rgba(15,23,41,.06); }
.agenda-toolbar { display: flex; min-width: 0; align-items: center; gap: 10px; }
.agenda-search { box-sizing: border-box; display: flex; width: 314px; max-width: 100%; height: 40px; flex: 0 1 314px; align-items: center; gap: 10px; border-radius: 10px; background: #f0f3f7; padding: 0 12px; color: #677189; }
.agenda-search svg { flex: 0 0 16px; }
.agenda-search input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: #36405a; font-family: inherit; font-size: 13.5px; line-height: 17px; }
.agenda-search input::placeholder { color: #677189; opacity: 1; }
.agenda-toolbar select { box-sizing: border-box; width: auto; height: 40px; flex: 0 0 auto; border: 1px solid #e3e8ef; border-radius: 10px; background: #fff; padding: 0 12px; color: #36405a; font-family: inherit; font-size: 13px; line-height: 17px; }
.agenda-toolbar select:nth-of-type(1) { min-width: 100px; }
.agenda-toolbar select:nth-of-type(2) { min-width: 98px; }
.agenda-toolbar select:nth-of-type(3) { min-width: 106px; }
.agenda-toolbar > button { margin-left: auto; }
.agenda-schedule { min-width: 0; overflow-x: auto; }
.agenda-room-heading { display: grid; min-width: 900px; height: 34px; grid-template-columns: 56px repeat(5, minmax(0, 1fr)); align-items: start; color: #677189; }
.agenda-room-heading > span:not(:first-child) { box-sizing: border-box; height: 16px; overflow: hidden; margin-top: 10px; padding: 0 8px; font-size: 11px; font-weight: 700; line-height: 16px; letter-spacing: .06em; text-align: center; text-overflow: ellipsis; white-space: nowrap; }
.agenda-room-heading > span:nth-child(2) { width: 76px; justify-self: center; }
.agenda-calendar { display: grid; min-width: 900px; grid-template-columns: 56px minmax(0, 1fr); }
.agenda-time-axis { position: relative; height: 504px; }
.agenda-time-axis span { position: absolute; left: 0; transform: translateY(-50%); color: #677189; font-size: 12px; line-height: 15px; }
.agenda-time-axis span:first-child { transform: none; }
.agenda-grid { position: relative; height: 504px; overflow: hidden; border-top: 1px solid #e3e8ef; }
.agenda-room-column { position: absolute; top: 0; bottom: 0; width: 20%; border-left: 1px solid #e3e8ef; }
.agenda-room-column:last-of-type { border-right: 1px solid #e3e8ef; }
.agenda-hour-line { position: absolute; z-index: 1; right: 0; left: 0; height: 1px; background: #e3e8ef; pointer-events: none; }
.agenda-session { position: absolute; z-index: 2; box-sizing: border-box; display: flex; min-width: 0; flex-direction: column; align-items: flex-start; gap: 4px; overflow: hidden; border: 1px solid #2563ff; border-left-width: 3px; border-radius: 8px; background: #fff; padding: 8px 8px 8px 10px; color: #0b1f45; font-family: inherit; text-align: left; cursor: pointer; }
.agenda-session strong { display: -webkit-box; overflow: hidden; width: 100%; color: #0b1f45; font-size: 13px; font-weight: 700; line-height: 18px; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.agenda-session > span { display: -webkit-box; overflow: hidden; width: 100%; color: #677189; font-size: 12px; font-weight: 400; line-height: 16px; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.agenda-session--draft { border: 1px dashed #c2cad6; background: #f7f9fb; }
.agenda-session--overlap { border: 1.5px dashed #b45309; background: #fef3c7; padding: 8px 1px 8px 8px; }
.agenda-overlap-label { display: flex; align-items: center; gap: 6px; color: #b45309; font-size: 12px; font-weight: 700; line-height: 15px; }
.agenda-overlap-label i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.agenda-empty { position: absolute; z-index: 3; top: 45%; right: 0; left: 0; margin: 0; color: #677189; font-size: 14px; text-align: center; }
.agenda-legend { display: flex; min-width: 0; align-items: center; gap: 18px; overflow: hidden; color: #36405a; font-size: 11px; line-height: 16px; white-space: nowrap; }
.agenda-legend > span { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 6px; }
.agenda-legend i { width: 12px; height: 12px; flex: 0 0 12px; border-radius: 3px; }
.agenda-legend-published { background: #2563ff; }
.agenda-legend-draft { background: #c2cad6; }
.agenda-legend-overlap { background: #b45309; }
.agenda-drag-note { color: #677189; }
.agenda-session-notice { position: fixed; z-index: 30; right: 24px; bottom: 24px; display: flex; align-items: center; gap: 16px; border: 1px solid #e3e8ef; border-radius: 10px; background: #fff; padding: 14px 16px; color: #36405a; font: inherit; font-size: 13px; box-shadow: 0 4px 18px rgba(15,23,41,.12); cursor: pointer; }
.agenda-session-notice span { color: #677189; font-size: 18px; }
.agenda-modal-backdrop { position: fixed; z-index: 50; inset: 0; display: grid; place-items: center; background: rgba(11,31,69,.35); padding: 20px; }
.agenda-modal { position: relative; box-sizing: border-box; width: min(100%, 480px); border: 1px solid #e3e8ef; border-radius: 16px; background: #fff; padding: 24px; box-shadow: 0 8px 28px rgba(15,23,41,.16); }
.agenda-modal h2 { margin: 0; color: #0b1f45; font-size: 20px; line-height: 26px; }
.agenda-modal > p { margin: 6px 0 20px; color: #677189; font-size: 14px; line-height: 20px; }
.agenda-modal > label, .agenda-modal-fields label { display: grid; gap: 7px; margin-top: 14px; color: #36405a; font-size: 13px; font-weight: 700; line-height: 18px; }
.agenda-modal input, .agenda-modal select { box-sizing: border-box; width: 100%; height: 42px; border: 1px solid #c2cad6; border-radius: 10px; background: #fff; padding: 0 12px; color: #101828; font: inherit; font-size: 14px; font-weight: 400; }
.agenda-modal-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.agenda-time-control { position: relative; }
.agenda-time-control input { padding-right: 40px; font-variant-numeric: tabular-nums; }
.agenda-time-stepper { position: absolute; top: 1px; right: 1px; display: grid; width: 30px; height: 40px; overflow: hidden; border-radius: 0 9px 9px 0; }
.agenda-time-stepper button { display: grid; place-items: center; border: 0; background: #f7f9fb; color: #36405a; font: inherit; font-size: 12px; line-height: 1; cursor: pointer; }
.agenda-time-stepper button + button { border-top: 1px solid #e3e8ef; }
.agenda-time-stepper button:hover { background: #e9eef5; }
.agenda-modal-close { position: absolute; top: 14px; right: 16px; border: 0; background: transparent; color: #677189; font-size: 22px; cursor: pointer; }
.agenda-modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 22px; }
.agenda-modal-actions > button:not(:last-child) { height: 40px; border: 0; background: transparent; padding: 0 12px; color: #9A460E; font: inherit; font-size: 13px; font-weight: 700; cursor: pointer; }
.agenda-resource-list { display: grid; gap: 10px; }
.agenda-resource-list b { display: flex; justify-content: space-between; border: 1px solid #e3e8ef; border-radius: 10px; padding: 12px; color: #101828; font-size: 14px; }
.agenda-resource-list span { color: #677189; font-weight: 500; }
.agenda-board-card--list { min-height: 0; grid-template-rows: 40px auto; gap: 16px; padding: 14px 0 0; overflow: hidden; }
.agenda-board-card--list .agenda-toolbar { padding: 0 14px; }
.agenda-all-days { min-width: 0; overflow-x: auto; }
.agenda-all-days-table { width: 100%; min-width: 930px; border-collapse: collapse; table-layout: fixed; }
.agenda-all-days-table th { height: 34px; border-top: 1px solid #e3e8ef; border-bottom: 1px solid #e3e8ef; background: #f7f9fb; padding: 0 12px; color: #677189; font-size: 10px; font-weight: 700; letter-spacing: .06em; text-align: left; white-space: nowrap; }
.agenda-all-days-table td { height: 52px; border-bottom: 1px solid #e3e8ef; padding: 0 12px; color: #101828; font-size: 12px; line-height: 18px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.agenda-all-days-table th:first-child, .agenda-all-days-table td:first-child { padding-left: 14px; }
.agenda-all-days-table th:nth-child(1) { width: 20%; } .agenda-all-days-table th:nth-child(2) { width: 11%; } .agenda-all-days-table th:nth-child(3) { width: 14%; } .agenda-all-days-table th:nth-child(4) { width: 9%; } .agenda-all-days-table th:nth-child(5) { width: 10%; } .agenda-all-days-table th:nth-child(6) { width: 12%; } .agenda-all-days-table th:nth-child(7) { width: 12%; } .agenda-all-days-table th:nth-child(8) { width: 10%; } .agenda-all-days-table th:nth-child(9) { width: 24px; }
.agenda-all-days-table td:first-child small { display: block; overflow: hidden; color: #7b879f; font-size: 10px; line-height: 14px; text-overflow: ellipsis; }
.agenda-state { display: inline-flex; align-items: center; gap: 5px; max-width: 100%; border-radius: 999px; padding: 3px 9px; font-size: 13px; font-weight: 700; line-height: 18px; }
.agenda-state svg { width: 16px; height: 16px; flex: 0 0 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.agenda-state--published { background: #dceaff; color: #2563eb; } .agenda-state--draft { background: #eef2f6; color: #475467; } .agenda-state--overlap { background: #fff1c2; color: #a64b00; }
.agenda-capacity-bar { display: block; width: 86px; height: 5px; overflow: hidden; margin-top: 5px; border-radius: 99px; background: #e3e8ef; } .agenda-capacity-bar i { display: block; height: 100%; border-radius: inherit; background: #182f63; }
.agenda-full { display: inline-flex; align-items: center; border-radius: 999px; background: #fff1c2; padding: 4px 10px; color: #a64b00; font-size: 10px; font-weight: 700; line-height: 16px; }
.agenda-row-menu { border: 0; background: transparent; color: #677189; font-size: 16px; cursor: pointer; }
.agenda-row-open { border:0; background:transparent; padding:0; color:inherit; font:inherit; text-align:left; cursor:pointer; }
.agenda-row-open:hover { color:#182f63; text-decoration:underline; }
.agenda-pagination { display: flex; min-width: 0; height: 48px; align-items: center; justify-content: space-between; padding: 0 14px; color: #7b879f; font-size: 10px; }
.agenda-pagination > div { display: flex; align-items: center; gap: 6px; }
.agenda-pagination button { display: grid; width: 31px; height: 31px; place-items: center; border: 1px solid #e3e8ef; border-radius: 7px; background: #fff; color: #36405a; font: inherit; cursor: pointer; }
.agenda-pagination button.current { border-color: #bd520b; background: #bd520b; color: #fff; font-size: 13px; font-weight: 700; line-height: 18px; }
@media (max-width: 900px) {
  .agenda-page-header { align-items: flex-start; flex-direction: column; }
  .agenda-header-actions { width: 100%; flex-wrap: wrap; }
  .agenda-board-card { min-height: 640px; padding: 16px; }
  .agenda-board-card--list { min-height: 0; padding: 14px 0 0; }
  .agenda-toolbar { height: auto; flex-wrap: wrap; }
  .agenda-search { flex-basis: 100%; }
  .agenda-toolbar > button { margin-left: 0; }
  .agenda-legend { overflow-x: auto; }
}
`;

export default agendaStyles;
