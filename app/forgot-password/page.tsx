"use client";

import { useState, type FormEvent } from "react";
import AuthShell from "../auth-shell";
import { requestPasswordReset } from "../services/auth-service";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;

    setIsSubmitting(true);
    setFeedback("");
    try {
      const result = await requestPasswordReset(email);
      if (result.status === "sent") {
        setSent(true);
        setDevToken(result.devToken ?? null);
        return;
      }

      const messages = {
        validation_error: "Enter a valid work email address and try again.",
        not_configured: "Password reset is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t connect to the password reset service. Please try again shortly.",
        error: "We couldn’t submit the reset request. Please try again.",
      };
      setFeedback(messages[result.status]);
    } catch {
      setFeedback("We couldn’t submit the reset request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell>
      <section className="reset-card" aria-labelledby="reset-title">
        {sent ? (
          <>
            <span className="reset-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none"><path d="m21 3-7.3 18-3.2-7.5L3 10.3 21 3Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/><path d="m10.5 13.5 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
            </span>
            <h1 id="reset-title">Check your email</h1>
            <p>If an account exists for {email.trim()}, a password reset link will be sent. The link is valid for 30 minutes.</p>
            {devToken && <a className="secondary-button" href={`/set-password?token=${encodeURIComponent(devToken)}`}>Continue with development token</a>}
            <a className="reset-back-link" href="/login">Back to sign in</a>
          </>
        ) : (
          <>
            <h1 id="reset-title">Reset your password</h1>
            <p>Enter your work email and we’ll send a reset link if an account exists.</p>
            {feedback && <p className="auth-feedback" role="alert">{feedback}</p>}
            <form className="reset-form" onSubmit={handleSubmit}>
              <label htmlFor="reset-email">Email</label>
              <input id="reset-email" type="email" autoComplete="email" maxLength={255} required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" disabled={isSubmitting} />
              <button className="submit-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending…" : "Send reset link"}</button>
            </form>
            <a className="reset-back-link" href="/login">Back to sign in</a>
          </>
        )}
      </section>
    </AuthShell>
  );
}
