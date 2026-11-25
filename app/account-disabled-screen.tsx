import AuthShell from "./auth-shell";

export default function AccountDisabledScreen() {
  return (
    <AuthShell>
      <section className="disabled-card" aria-labelledby="disabled-title">
        <span className="disabled-icon" aria-hidden="true">×</span>
        <h1 id="disabled-title">This account is turned off</h1>
        <p>Your organization’s owner turned it off. Contact them to turn it back on.</p>
        <a className="secondary-button" href="/login">Back to sign in</a>
      </section>
    </AuthShell>
  );
}
