"use client";

import { useEffect, useState, type FormEvent } from "react";
import AuthShell from "../auth-shell";
import { getInvitationContext, resetPassword, type InvitationContext } from "../services/auth-service";

const passwordPattern = "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{10,200}";

function displayName(value: unknown): string {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  const record = value as Record<string, unknown>;
  const nested = record.name;
  if (typeof nested === "string") return nested;
  if (nested && typeof nested === "object" && !Array.isArray(nested)) {
    const localized = nested as Record<string, unknown>;
    if (typeof localized.en === "string") return localized.en;
    if (typeof localized.ar === "string") return localized.ar;
  }
  return [record.en, record.ar, record.key, record.label].find((item): item is string => typeof item === "string") ?? "";
}

export default function SetPasswordForm({ token }: { token: string }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [invitation, setInvitation] = useState<InvitationContext | null>(null);
  const [feedback, setFeedback] = useState(token ? "" : "This password link is missing its token. Open the full link from your email.");

  useEffect(() => {
    if (!token) return;
    let active = true;
    getInvitationContext(token).then((result) => {
      if (active && result.status === "loaded") setInvitation(result.invitation);
    }).catch(() => {
      // Invitation details are optional; reset-password tokens use the same screen.
    });
    return () => { active = false; };
  }, [token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const newPassword = String(data.get("newPassword") ?? "");
    const confirmPassword = String(data.get("confirmPassword") ?? "");
    const confirmInput = form.elements.namedItem("confirmPassword") as HTMLInputElement | null;
    if (newPassword !== confirmPassword) {
      confirmInput?.setCustomValidity("Passwords do not match.");
      form.reportValidity();
      setFeedback("The passwords do not match.");
      return;
    }
    confirmInput?.setCustomValidity("");

    setIsSubmitting(true);
    setFeedback("");
    try {
      const result = await resetPassword(token, newPassword);
      if (result.status === "reset") {
        setIsComplete(true);
        return;
      }

      const messages = {
        token_invalid: "This password link has expired or was already used. Request a new link.",
        validation_error: "Use at least 10 characters with an uppercase letter, a lowercase letter, and a number.",
        not_configured: "Password reset is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t connect to the password reset service. Please try again shortly.",
        error: "The password reset request failed. Please try again.",
      };
      setFeedback(messages[result.status]);
    } catch {
      setFeedback("We couldn’t reset your password. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell>
      <section className="password-card" aria-labelledby="set-password-title">
        <h1 id="set-password-title">{isComplete ? "Password updated" : "Set a new password"}</h1>
        {isComplete ? (
          <>
            <p>Your password has been updated. If this was an invitation, your account is now active. All previous sessions have been signed out.</p>
            <a className="secondary-button" href="/login">Continue to sign in</a>
          </>
        ) : (
          <>
            {invitation && <div className="invitation-context" aria-label="Invitation details">
              <strong>{invitation.fullName}</strong>
              <span>{invitation.email}</span>
              {invitation.roles.length > 0 && <ul>{invitation.roles.map((item, index) => {
                const role = displayName(item.role).replaceAll(/[_-]+/g, " ") || "Team member";
                const org = displayName(item.organization);
                const event = displayName(item.event);
                return <li key={`${role}-${index}`}>{role}{org ? ` · ${org}` : ""}{event ? ` · ${event}` : ""}</li>;
              })}</ul>}
            </div>}
            <p>Choose a password with at least 10 characters, including uppercase, lowercase, and a number.</p>
            {feedback && <p className="auth-feedback" role="status">{feedback}</p>}
            <form className="password-form" onSubmit={handleSubmit} onChange={(event) => {
              const target = event.target;
              if (target instanceof HTMLInputElement && target.name === "confirmPassword") target.setCustomValidity("");
            }}>
              <div className="password-field">
                <label htmlFor="new-password">New password</label>
                <input id="new-password" name="newPassword" type="password" autoComplete="new-password" minLength={10} maxLength={200} pattern={passwordPattern} title="Use at least 10 characters with uppercase, lowercase, and a number" required disabled={!token || isSubmitting} />
              </div>
              <div className="password-field">
                <label htmlFor="confirm-password">Confirm new password</label>
                <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={10} maxLength={200} pattern={passwordPattern} required disabled={!token || isSubmitting} />
              </div>
              <button className="submit-button" type="submit" disabled={!token || isSubmitting}>
                {isSubmitting ? "Saving…" : "Save new password"}
              </button>
            </form>
            <a className="reset-back-link" href="/login">Back to sign in</a>
          </>
        )}
      </section>
    </AuthShell>
  );
}
