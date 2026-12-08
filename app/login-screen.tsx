"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import AuthShell from "./auth-shell";
import { signIn } from "./services/auth-service";

type AuthView = "signin" | "signup";

function Field({ id, label, type = "text", autoComplete, required = true, minLength, defaultValue, children }: {
  id: string; label: string; type?: string; autoComplete?: string; required?: boolean; minLength?: number; defaultValue?: string; children?: ReactNode;
}) {
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <div className={children ? "password-input-wrap" : undefined}>
      <input id={id} name={id} type={type} autoComplete={autoComplete} required={required} minLength={minLength} defaultValue={defaultValue} placeholder={type === "email" ? "you@company.com" : undefined} />
      {children}
    </div>
  </div>;
}

function PasswordToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  return <button className="password-visibility" type="button" aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} onClick={onToggle}>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.8"/>{visible && <path d="m3 3 18 18" stroke="currentColor" strokeWidth="1.8"/>}</svg>
  </button>;
}

export default function LoginScreen({ showError = false }: { showError?: boolean }) {
  const router = useRouter();
  const [view, setView] = useState<AuthView>("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(showError ? "Your email or password is incorrect. Please try again." : "");

  const switchView = (nextView: AuthView) => {
    setFeedback("");
    setView(nextView);
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    if (view === "signup") {
      const data = new FormData(form);
      if (data.get("password") !== data.get("confirm-password")) {
        const confirmPassword = form.elements.namedItem("confirm-password") as HTMLInputElement | null;
        confirmPassword?.setCustomValidity("Passwords do not match.");
        form.reportValidity();
        setFeedback("Passwords do not match.");
        return;
      }
      (form.elements.namedItem("confirm-password") as HTMLInputElement | null)?.setCustomValidity("");
      setView("signin");
      setFeedback("Account creation is not connected yet. Sign in with your staff account.");
      return;
    }
    setIsSubmitting(true);
    setFeedback("");
    const data = new FormData(form);
    try {
      const email = String(data.get("email") ?? "").trim().toLowerCase();
      const password = String(data.get("password") ?? "");
      const result = await signIn({
        email,
        password,
      });
      if (result.status === "authenticated") {
        const user = result.session.user;
        const mustChangePassword = user !== null
          && typeof user === "object"
          && "mustChangePassword" in user
          && user.mustChangePassword === true;
        router.push(mustChangePassword ? "/settings#change-password" : "/select-event");
        return;
      }
      const messages = {
        invalid_credentials: "Email or password is incorrect. Please try again.",
        account_disabled: "This account has been disabled. Contact your organization owner.",
        invite_pending: "Accept your invitation before signing in.",
        account_locked: "Too many failed attempts. Your account is locked for 15 minutes.",
        not_configured: "Sign-in is not configured. Set API_BASE_URL and try again.",
        validation_error: "The sign-in API rejected the request. Check your email and password, then try again.",
        service_unavailable: "We couldn’t connect to the sign-in API. Please try again shortly.",
        invalid_response: "The sign-in API responded with an unexpected format. Contact support.",
        error: "The sign-in API returned an unexpected error. Please try again.",
      };
      setFeedback(messages[result.status]);
    } catch {
      setFeedback("We couldn’t sign you in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const headings: Record<AuthView, [string, string]> = {
    signin: ["Sign in", "Use the email and password from your welcome email."],
    signup: ["Create your account", "Join your organization on TX EVENTS."],
  };
  const [title, description] = headings[view];

  return <AuthShell>
    <section className="login-form-wrap auth-view" key={view} aria-labelledby="auth-heading">
      <header className="form-heading"><h2 id="auth-heading">{title}</h2><p>{description}</p></header>
      {feedback && <p className="auth-feedback" role="status">{feedback}</p>}
      <form className="login-form" onSubmit={handleSubmit} onChange={(event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement && target.name === "confirm-password") target.setCustomValidity("");
      }}>
        {view === "signup" && <Field id="full-name" label="Full name" autoComplete="name" />}
        <Field id="email" label="Email" type="email" autoComplete={view === "signin" ? "username" : "email"} />
        <Field id="password" label="Password" type={showPassword ? "text" : "password"} autoComplete={view === "signin" ? "current-password" : "new-password"} minLength={8}>
          <PasswordToggle visible={showPassword} onToggle={() => setShowPassword((value) => !value)} />
        </Field>
        {view === "signup" && <Field id="confirm-password" label="Confirm password" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" minLength={8}>
          <PasswordToggle visible={showConfirmPassword} onToggle={() => setShowConfirmPassword((value) => !value)} />
        </Field>}
        {view === "signin" && <div className="form-options">
          <label className="remember-option" htmlFor="remember"><input id="remember" name="remember" type="checkbox" /><span>Remember me</span></label>
          <button className="auth-text-button" type="button" onClick={() => router.push("/forgot-password")}>Forgot password?</button>
        </div>}
        <button className="submit-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Signing in…" : view === "signin" ? "Sign in" : "Create account"}</button>
      </form>
      <p className="auth-switch-copy">{view === "signin" ? <>Don’t have an account? <button type="button" className="auth-text-button" onClick={() => switchView("signup")}>Sign up</button></> : <>Already have an account? <button type="button" className="auth-text-button" onClick={() => switchView("signin")}>Sign in</button></>}</p>
    </section>
  </AuthShell>;
}
