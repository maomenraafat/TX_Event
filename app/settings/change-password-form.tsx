"use client";

import { useState, type FormEvent } from "react";
import { changeOwnPassword } from "../services/auth-service";

export function ChangePasswordForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<{ text: string; success: boolean } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const values = new FormData(form);
    const currentPassword = String(values.get("currentPassword") ?? "");
    const newPassword = String(values.get("newPassword") ?? "");
    const confirmPassword = String(values.get("confirmPassword") ?? "");
    const confirmInput = form.elements.namedItem("confirmPassword") as HTMLInputElement | null;
    if (newPassword !== confirmPassword) {
      confirmInput?.setCustomValidity("Passwords do not match.");
      form.reportValidity();
      setNotice({ text: "The new passwords do not match.", success: false });
      return;
    }
    confirmInput?.setCustomValidity("");

    setIsSubmitting(true);
    setNotice(null);
    try {
      const result = await changeOwnPassword(currentPassword, newPassword);
      if (result.status === "changed") {
        form.reset();
        setNotice({ text: "Password changed. Other sessions have been signed out; this session remains active.", success: true });
        return;
      }

      const messages = {
        not_signed_in: "Sign in before changing your password.",
        session_expired: "Your session has expired. Sign in again, then retry.",
        current_password_invalid: "The current password is incorrect.",
        validation_error: "The API rejected the password change. Check the entered values and try again.",
        not_configured: "Password change is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t connect to the password service. Please try again shortly.",
        error: "The password change failed. Please try again.",
      };
      setNotice({ text: messages[result.status], success: false });
    } catch {
      setNotice({ text: "We couldn’t change your password. Please try again.", success: false });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="settings-card settings-security-card" id="change-password">
      <header className="settings-card-heading">
        <h2>Change password</h2>
        <p>Change the password for your signed-in account.</p>
      </header>
      <form className="settings-password-form" onSubmit={handleSubmit} onChange={(event) => {
        const target = event.target;
        if (target instanceof HTMLInputElement && target.name === "confirmPassword") target.setCustomValidity("");
      }}>
        <label className="settings-field">
          <span>Current password</span>
          <input name="currentPassword" type="password" autoComplete="current-password" minLength={1} maxLength={200} required disabled={isSubmitting} />
        </label>
        <label className="settings-field">
          <span>New password</span>
          <input name="newPassword" type="password" autoComplete="new-password" minLength={1} maxLength={200} required disabled={isSubmitting} />
        </label>
        <label className="settings-field">
          <span>Confirm new password</span>
          <input name="confirmPassword" type="password" autoComplete="new-password" minLength={1} maxLength={200} required disabled={isSubmitting} />
        </label>
        <button className="settings-save settings-password-submit" type="submit" disabled={isSubmitting}>{isSubmitting ? "Changing…" : "Change password"}</button>
      </form>
      {notice && <p className={`settings-password-notice${notice.success ? " is-success" : ""}`} role="status">{notice.text}</p>}
    </section>
  );
}
