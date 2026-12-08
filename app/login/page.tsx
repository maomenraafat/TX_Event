import { Suspense } from "react";
import LoginScreen from "../login-screen";
import AccountDisabledScreen from "../account-disabled-screen";

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return <Suspense fallback={<LoginScreen />}>
    <LoginPageContent searchParams={searchParams} />
  </Suspense>;
}

async function LoginPageContent({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const params = await searchParams;
  if (params.error === "disabled") return <AccountDisabledScreen />;
  return <LoginScreen showError={params.error === "invalid"} />;
}
