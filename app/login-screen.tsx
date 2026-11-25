"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import AuthShell from "./auth-shell";
import { signIn } from "./lib/auth-api";

export default function LoginScreen({ showError = false }: { showError?: boolean }) {
  const router = useRouter();
  const [showAlert, setShowAlert] = useState(showError);
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<"invalid_credentials" | "not_configured" | null>(showError ? "invalid_credentials" : null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const passwordInput = form.elements.namedItem("password") as HTMLInputElement;
    passwordInput.setCustomValidity(passwordInput.value.trim() ? "" : "Enter your password.");
    if (!form.reportValidity()) return;

    setAuthError(null);
    setShowAlert(false);
    setIsSubmitting(true);
    const formData = new FormData(form);
    try {
      const result = await signIn({
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      });
      if (result === "authenticated") {
        router.push("/select-event");
        return;
      }
      if (result === "account_disabled") {
        router.push("/login?error=disabled");
        return;
      }
      setAuthError(result);
      setShowAlert(true);
    } catch {
      setAuthError("not_configured");
      setShowAlert(true);
    } finally {
      setIsSubmitting(false);
    }
  }

  const invalidCredentials = authError === "invalid_credentials";
  const hasAuthError = authError !== null;

  return (
    <AuthShell>
      <div className="login-form-wrap">
        <header className="form-heading">
          <h2>Sign in</h2>
          <p>Use the email and password from your welcome email.</p>
        </header>

        {hasAuthError && showAlert && (
          <div className={`login-error-banner${invalidCredentials ? "" : " service-unavailable"}`} role="alert">
            <span className="error-icon" aria-hidden="true">×</span>
            <div>
              <p className="error-title">{invalidCredentials ? "Email or password is incorrect" : "Sign-in is not connected yet"}</p>
              <p>{invalidCredentials ? "Try again, or reset your password. After 5 tries sign-in pauses for 15 minutes." : "Connect the authentication API to sign in. Your password has not been sent anywhere."}</p>
            </div>
            <button type="button" aria-label="Dismiss error" onClick={() => setShowAlert(false)}>×</button>
          </div>
        )}

        <form className={`login-form${invalidCredentials ? " error-state" : ""}`} onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" autoComplete="username" required placeholder="you@company.com" defaultValue="sara@txevents.example" onChange={() => { setAuthError(null); setShowAlert(false); }} />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="password-input-wrap">
              <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required placeholder="••••••••" defaultValue={showError ? "wrongpass" : undefined} className={invalidCredentials ? "invalid" : undefined} aria-invalid={invalidCredentials || undefined} aria-describedby={invalidCredentials ? "password-error" : undefined} onChange={(event) => { event.currentTarget.setCustomValidity(""); setAuthError(null); setShowAlert(false); }} />
              <button className="password-visibility" type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                  {showPassword ? <><path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1.1-1.3 2.5-2.6 3.7M6.2 6.2C3.9 7.7 2.8 10 2.5 12c.5 1.3 1.5 3 3 4.3A10 10 0 0 0 12 19c1.1 0 2.1-.2 3-.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></> : <><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><circle cx="12" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.8"/></>}
                </svg>
              </button>
            </div>
            {invalidCredentials && <p className="field-error" id="password-error"><span aria-hidden="true">!</span>Check your password and try again</p>}
          </div>

          <div className="form-options">
            {!invalidCredentials && <label className="remember-option" htmlFor="remember"><input id="remember" name="remember" type="checkbox" /><span>Keep me signed in</span></label>}
            <a href="/forgot-password">Forgot password?</a>
          </div>
          <button className="submit-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Signing in…" : "Sign in"}</button>
        </form>

        <p className="account-note">No self sign-up. Your organization’s owner creates your account — the platform team creates owners’ accounts.</p>
      </div>
    </AuthShell>
  );
}
