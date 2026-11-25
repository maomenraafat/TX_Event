"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import AuthShell from "../auth-shell";

export default function SetPasswordPage() {
  const [passwordMismatch, setPasswordMismatch] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    setPasswordMismatch(values.get("newPassword") !== values.get("confirmPassword"));
  }

  return (
    <AuthShell>
      <section className="password-card" aria-labelledby="set-password-title">
        <div className="welcome-card">
          <span className="welcome-avatar" aria-hidden="true">SM</span>
          <div>
            <p className="welcome-title">Welcome, Lina</p>
            <p className="welcome-details">Registration / finance · Future Founders Summit 2026 · Transformix Events</p>
          </div>
        </div>

        <h1 id="set-password-title">Set a new password</h1>

        <form className="password-form" onSubmit={handleSubmit}>
          <div className="password-field">
            <label htmlFor="account-email">Email</label>
            <input id="account-email" type="email" value="lina.adel@txevents.example" disabled />
            <p className="field-hint">Your sign-in email</p>
          </div>

          <div className="password-field">
            <label htmlFor="temporary-password">Temporary password</label>
            <input id="temporary-password" name="temporaryPassword" type="password" autoComplete="current-password" required />
          </div>

          <div className="password-field">
            <label htmlFor="new-password">New password</label>
            <input id="new-password" name="newPassword" type="password" autoComplete="new-password" minLength={10} pattern="(?=.*[0-9]).{10,}" title="Use at least 10 characters and include a number" required />
            <p className="field-hint">At least 10 characters with a number</p>
          </div>

          <div className="password-field">
            <label htmlFor="confirm-password">Confirm new password</label>
            <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required aria-invalid={passwordMismatch || undefined} aria-describedby={passwordMismatch ? "password-mismatch" : undefined} />
            {passwordMismatch && <p className="field-error" id="password-mismatch">Passwords do not match. Try again.</p>}
          </div>

          <button className="submit-button" type="submit">Save &amp; continue</button>
        </form>
      </section>
    </AuthShell>
  );
}
