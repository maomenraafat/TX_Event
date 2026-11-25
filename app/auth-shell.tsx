"use client";

import type { ReactNode } from "react";

function TxLogo() {
  return (
    <a href="/" aria-label="TX EVENTS home" className="tx-logo">
      <svg viewBox="0 0 100 72" aria-hidden="true">
        <path d="M10 8h28l20 23L78 8h18L45 64H10l30-33L10 8Zm46 26 16 19h25L73 29 56 34Z" fill="currentColor" />
      </svg>
      <span>TX EVENTS</span>
    </a>
  );
}

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="login-shell">
      <section className="brand-panel" aria-label="About TX EVENTS">
        <TxLogo />
        <div className="brand-copy">
          <h1>Run every event in one place</h1>
          <p>Agenda, tickets, check-in, news and AI for organizers — in English and Arabic.</p>
          <ul>
            <li>One sign-in for every role</li>
            <li>Access given by your organization’s owner</li>
            <li>Every action is recorded</li>
          </ul>
        </div>
        <p className="copyright">© 2026 Transformix · TX EVENTS</p>
      </section>
      <section className="form-panel">{children}</section>
    </main>
  );
}
