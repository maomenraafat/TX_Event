import { Suspense } from "react";
import AuthShell from "../auth-shell";
import SetPasswordForm from "./set-password-form";

export default function SetPasswordPage({ searchParams }: PageProps<"/set-password">) {
  return (
    <Suspense fallback={<AuthShell><p className="auth-feedback" role="status">Loading your secure link…</p></AuthShell>}>
      <SetPasswordPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SetPasswordPageContent({ searchParams }: Pick<PageProps<"/set-password">, "searchParams">) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";
  return <SetPasswordForm token={token} />;
}
