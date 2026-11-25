"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import AuthShell from "../auth-shell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    setSent(true);
  }

  if (sent) {
    return (
      <AuthShell>
        <section className="reset-card" aria-labelledby="reset-sent-title">
          <span className="reset-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="m21 3-7.3 18-3.2-7.5L3 10.3 21 3Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="m10.5 13.5 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
          </span>
          <h1 id="reset-sent-title">Check your email</h1>
          <p>If an account exists for {email}, we sent a link to reset your password. The link works for 30 minutes.</p>
          <a className="secondary-button" href="/login">Back to sign in</a>
          <p className="try-another">Wrong email? <button type="button" onClick={() => setSent(false)}>Try another email</button></p>
        </section>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <section className="reset-card" aria-labelledby="reset-title">
        <h1 id="reset-title">Reset your password</h1>
        <p>Enter your work email and we’ll send a password reset link if an account exists.</p>
        <form className="reset-form" onSubmit={handleSubmit}>
          <label htmlFor="reset-email">Email</label>
          <input id="reset-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" />
          <button className="submit-button" type="submit">Send reset link</button>
        </form>
        <a className="reset-back-link" href="/login">Back to sign in</a>
      </section>
    </AuthShell>
  );
}
