"use client";

import type { ReactNode } from "react";
import { TxBrandMark } from "./components/tx-brand-mark";

function TxLogo() {
  return (
    <a href="/" aria-label="TX EVENTS home" className="tx-logo">
      <TxBrandMark />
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
