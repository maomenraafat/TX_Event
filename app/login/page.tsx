import LoginScreen from "../login-screen";
import AccountDisabledScreen from "../account-disabled-screen";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  if (params.error === "disabled") return <AccountDisabledScreen />;
  return <LoginScreen showError={params.error === "invalid"} />;
}
