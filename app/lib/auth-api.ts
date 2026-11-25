export type SignInCredentials = {
  email: string;
  password: string;
};

export type SignInStatus =
  | "authenticated"
  | "invalid_credentials"
  | "account_disabled"
  | "not_configured";

/**
 * Temporary local demo account until the authentication API is connected.
 * Replace this implementation with the supplied API endpoint and response mapping.
 */
export async function signIn({ email, password }: SignInCredentials): Promise<SignInStatus> {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail === "sara@txevents.example" && password.trim().length > 0) {
    return "authenticated";
  }
  return "invalid_credentials";
}
