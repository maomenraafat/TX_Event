export type SignInCredentials = {
  email: string;
  password: string;
  deviceLabel?: string;
};

export type AuthMembership = {
  organization: unknown;
  event: unknown;
  role: unknown;
  permissions: unknown;
  orgWide?: boolean;
};

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn?: number;
  accessTokenExpiresAt?: number;
  refreshExpiresAt?: string;
  user?: unknown;
  memberships: AuthMembership[];
};

export type SignInStatus =
  | { status: "authenticated"; session: AuthSession }
  | { status: "invalid_credentials" | "account_disabled" | "invite_pending" | "account_locked" | "not_configured" | "validation_error" | "service_unavailable" | "invalid_response" | "error" };

export type RefreshStatus =
  | { status: "refreshed"; session: AuthSession }
  | { status: "no_session" | "session_expired" | "not_configured" | "service_unavailable" | "invalid_response" | "error" };

export type PasswordResetStatus =
  | { status: "reset" }
  | { status: "token_invalid" | "validation_error" | "not_configured" | "service_unavailable" | "error" };

export type InvitationContext = {
  fullName: string;
  email: string;
  roles: Array<{ role: unknown; organization: unknown; event: unknown }>;
};

export type InvitationContextStatus =
  | { status: "loaded"; invitation: InvitationContext }
  | { status: "invalid" | "not_configured" | "service_unavailable" | "error" };

export type PasswordResetRequestStatus =
  | { status: "sent"; devToken?: string }
  | { status: "validation_error" | "not_configured" | "service_unavailable" | "error" };

export type ChangePasswordStatus =
  | { status: "changed" }
  | { status: "not_signed_in" | "session_expired" | "current_password_invalid" | "validation_error" | "not_configured" | "service_unavailable" | "error" };

export type MembershipsStatus =
  | { status: "loaded"; memberships: AuthMembership[] }
  | { status: "not_signed_in" | "session_expired" | "not_configured" | "service_unavailable" | "error" };

export type RolesMatrix = {
  roles: unknown[];
  permissions: Array<{ permission: unknown; roles: unknown[] }>;
  extraPermissions: unknown[];
};

export type RolesMatrixStatus =
  | { status: "loaded"; matrix: RolesMatrix }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };

export type EventTeamMember = {
  userId: unknown;
  assignmentId?: unknown;
  fullName: unknown;
  email: unknown;
  status: unknown;
  roles: unknown[];
  permissions: unknown[];
  otherEvents: unknown;
  lastActiveAt: unknown;
};

export type EventTeamStatus =
  | { status: "loaded"; members: EventTeamMember[] }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };

export type CreateEventTeamMemberStatus =
  | { status: "created"; member: unknown; devInviteToken?: string }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };

export type RemoveEventTeamMemberStatus =
  | { status: "removed" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };

export type UpdateEventTeamMemberStatus =
  | { status: "updated" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };

export type AssignableExtraPermission = "supervisor" | "emergency_publishing" | "finance_access" | "content_create";

const SESSION_KEY = "tx-events-auth-session";
let refreshInFlight: Promise<RefreshStatus> | null = null;

function getErrorCode(payload: unknown): string | undefined {
  if (!payload || typeof payload !== "object") return undefined;
  const body = payload as Record<string, unknown>;
  if (typeof body.code === "string") return body.code.toUpperCase();
  if (typeof body.error === "string") return body.error.toUpperCase();
  if (body.error && typeof body.error === "object") {
    const nestedCode = (body.error as Record<string, unknown>).code;
    if (typeof nestedCode === "string") return nestedCode.toUpperCase();
  }
  return undefined;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function firstString(...values: unknown[]): string | undefined {
  return values.find((value): value is string => typeof value === "string" && value.length > 0);
}

function normalizeAuthSession(value: unknown, fallback?: AuthSession): AuthSession | null {
  let envelope = asRecord(value);
  if (!envelope) return null;

  // Support common API response envelopes without exposing token data in logs.
  for (let depth = 0; depth < 3; depth += 1) {
    const nested = asRecord(envelope.data) ?? asRecord(envelope.result) ?? asRecord(envelope.session);
    if (!nested) break;
    envelope = nested;
  }

  const tokens = asRecord(envelope.tokens) ?? envelope;
  const accessToken = firstString(tokens.accessToken, tokens.access_token, envelope.accessToken, envelope.access_token);
  const refreshToken = firstString(tokens.refreshToken, tokens.refresh_token, envelope.refreshToken, envelope.refresh_token);
  if (!accessToken || !refreshToken) return null;

  const rawExpiresIn = tokens.expiresIn ?? tokens.expires_in ?? envelope.expiresIn ?? envelope.expires_in;
  const parsedExpiresIn = typeof rawExpiresIn === "number"
    ? rawExpiresIn
    : typeof rawExpiresIn === "string" && rawExpiresIn.trim() !== ""
      ? Number(rawExpiresIn)
      : undefined;
  const refreshExpiresAt = firstString(
    tokens.refreshExpiresAt,
    tokens.refresh_expires_at,
    envelope.refreshExpiresAt,
    envelope.refresh_expires_at,
  );
  const memberships = Array.isArray(envelope.memberships) ? envelope.memberships : fallback?.memberships ?? [];
  const accessTokenExpiresAt = parsedExpiresIn !== undefined && Number.isFinite(parsedExpiresIn)
    ? Date.now() + parsedExpiresIn * 1000
    : fallback?.accessTokenExpiresAt;

  return {
    accessToken,
    refreshToken,
    tokenType: firstString(tokens.tokenType, tokens.token_type, envelope.tokenType, envelope.token_type) ?? fallback?.tokenType ?? "Bearer",
    ...(parsedExpiresIn !== undefined && Number.isFinite(parsedExpiresIn)
      ? { expiresIn: parsedExpiresIn }
      : fallback?.expiresIn !== undefined ? { expiresIn: fallback.expiresIn } : {}),
    ...(accessTokenExpiresAt !== undefined ? { accessTokenExpiresAt } : {}),
    ...(refreshExpiresAt ? { refreshExpiresAt } : fallback?.refreshExpiresAt ? { refreshExpiresAt: fallback.refreshExpiresAt } : {}),
    ...(envelope.user !== undefined ? { user: envelope.user } : fallback?.user !== undefined ? { user: fallback.user } : {}),
    memberships: memberships as AuthMembership[],
  };
}

function isAuthSession(value: unknown): value is AuthSession {
  const session = asRecord(value);
  return typeof session?.accessToken === "string" && typeof session.refreshToken === "string";
}

export async function signIn(credentials: SignInCredentials): Promise<SignInStatus> {
  let response: Response;
  try {
    response = await fetch("/api/auth/staff/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        email: credentials.email.trim(),
        password: credentials.password,
        ...(credentials.deviceLabel ? { deviceLabel: credentials.deviceLabel } : {}),
      }),
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (!response.ok) {
    const code = getErrorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (code === "ACCOUNT_LOCKED" || response.status === 429) return { status: "account_locked" };
    if (code === "ACCOUNT_DISABLED") return { status: "account_disabled" };
    if (code === "INVITE_PENDING") return { status: "invite_pending" };
    if (code === "INVALID_CREDENTIALS" || response.status === 401) return { status: "invalid_credentials" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || response.status === 502 || response.status === 503 || response.status === 504) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const session = normalizeAuthSession(payload);
  if (!session) return { status: "invalid_response" };
  if (typeof window !== "undefined") {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
  return { status: "authenticated", session };
}

export async function resetPassword(token: string, newPassword: string): Promise<PasswordResetStatus> {
  let response: Response;
  try {
    response = await fetch("/api/auth/password/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ token, newPassword }),
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (response.ok) {
    clearAuthSession();
    return { status: "reset" };
  }

  const code = getErrorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (code === "TOKEN_INVALID") return { status: "token_invalid" };
  if (code === "VALIDATION_FAILED" || response.status === 422) return { status: "validation_error" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || response.status === 502 || response.status === 503 || response.status === 504) {
    return { status: "service_unavailable" };
  }
  return { status: "error" };
}

export async function getInvitationContext(token: string): Promise<InvitationContextStatus> {
  let response: Response;
  try {
    response = await fetch(`/api/auth/invite/${encodeURIComponent(token)}`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = getErrorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 404 || code === "INVITE_INVALID") return { status: "invalid" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  let envelope = asRecord(payload);
  if (!envelope) return { status: "error" };
  envelope = asRecord(envelope.data) ?? asRecord(envelope.result) ?? envelope;
  if (typeof envelope.fullName !== "string" || typeof envelope.email !== "string" || !Array.isArray(envelope.roles)) {
    return { status: "error" };
  }
  return {
    status: "loaded",
    invitation: {
      fullName: envelope.fullName,
      email: envelope.email,
      roles: envelope.roles.flatMap((value) => {
        const role = asRecord(value);
        return role ? [{ role: role.role, organization: role.organization, event: role.event }] : [];
      }),
    },
  };
}

export async function requestPasswordReset(email: string): Promise<PasswordResetRequestStatus> {
  let response: Response;
  try {
    response = await fetch("/api/auth/password/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (!response.ok) {
    const code = getErrorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || response.status === 502 || response.status === 503 || response.status === 504) {
      return { status: "service_unavailable" };
    }
    return { status: "error" };
  }

  const result = asRecord(payload);
  if (result?.sent !== true) return { status: "error" };
  return {
    status: "sent",
    ...(typeof result.devToken === "string" && result.devToken.length > 0 ? { devToken: result.devToken } : {}),
  };
}

export async function changeOwnPassword(currentPassword: string, newPassword: string): Promise<ChangePasswordStatus> {
  const session = getAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch("/api/auth/password/change", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (!response.ok) {
    const code = getErrorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (["CURRENT_PASSWORD_INVALID", "INVALID_CURRENT_PASSWORD", "INVALID_CREDENTIALS"].includes(code ?? "")) {
      return { status: "current_password_invalid" };
    }
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (code === "VALIDATION_FAILED" || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || response.status === 502 || response.status === 503 || response.status === 504) {
      return { status: "service_unavailable" };
    }
    return { status: "error" };
  }

  const result = asRecord(asRecord(payload)?.data) ?? asRecord(payload);
  return result?.changed === true ? { status: "changed" } : { status: "error" };
}

export async function getMyMemberships(): Promise<MembershipsStatus> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch("/api/auth/memberships", {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (!response.ok) {
    const code = getErrorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || response.status === 502 || response.status === 503 || response.status === 504) {
      return { status: "service_unavailable" };
    }
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = envelope?.data;
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(data)
      ? data
      : Array.isArray(envelope?.memberships)
        ? envelope.memberships
        : asRecord(data)?.memberships;
  if (!Array.isArray(list)) return { status: "error" };
  return { status: "loaded", memberships: list as AuthMembership[] };
}

export async function getEventRolesMatrix(eventId: string): Promise<RolesMatrixStatus> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/roles/matrix`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (!response.ok) {
    const code = getErrorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || response.status === 502 || response.status === 503 || response.status === 504) {
      return { status: "service_unavailable" };
    }
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? envelope;
  if (!data || !Array.isArray(data.roles) || !Array.isArray(data.permissions) || !Array.isArray(data.extraPermissions)) {
    return { status: "error" };
  }

  const permissions = data.permissions.flatMap((item) => {
    const permission = asRecord(item);
    return permission && Array.isArray(permission.roles)
      ? [{ permission: permission.permission, roles: permission.roles }]
      : [];
  });
  return {
    status: "loaded",
    matrix: { roles: data.roles, permissions, extraPermissions: data.extraPermissions },
  };
}

export async function getEventTeam(
  eventId: string,
  filters: { q?: string; role?: string } = {},
): Promise<EventTeamStatus> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  const query = new URLSearchParams();
  if (filters.q?.trim()) query.set("q", filters.q.trim());
  if (filters.role?.trim()) query.set("role", filters.role.trim());
  const queryString = query.toString();

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/team${queryString ? `?${queryString}` : ""}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (!response.ok) {
    const code = getErrorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || response.status === 502 || response.status === 503 || response.status === 504) {
      return { status: "service_unavailable" };
    }
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = envelope?.data;
  const list = Array.isArray(payload) ? payload : Array.isArray(data) ? data : asRecord(data)?.members;
  if (!Array.isArray(list)) return { status: "error" };

  return {
    status: "loaded",
    members: list.flatMap((item): EventTeamMember[] => {
      const member = asRecord(item);
      return member ? [{
        userId: member.userId,
        assignmentId: member.assignmentId ?? asRecord(member.roles?.[0])?.assignmentId,
        fullName: member.fullName,
        email: member.email,
        status: member.status,
        roles: Array.isArray(member.roles) ? member.roles : [],
        permissions: Array.isArray(member.permissions) ? member.permissions : [],
        otherEvents: member.otherEvents,
        lastActiveAt: member.lastActiveAt,
      }] : [];
    }),
  };
}

export async function updateEventTeamMember(
  eventId: string,
  userId: string,
  input: { role?: "event_manager" | "finance" | "gate_staff"; permissions?: AssignableExtraPermission[]; assignmentId?: string },
): Promise<UpdateEventTeamMemberStatus> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/team/${encodeURIComponent(userId)}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  if (response.ok) return { status: "updated" };
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const code = getErrorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || response.status === 502 || response.status === 503 || response.status === 504) {
    return { status: "service_unavailable" };
  }
  return { status: "error" };
}

export async function createEventTeamMember(
  eventId: string,
  input: { fullName: string; email: string; role: "event_manager" | "finance" | "gate_staff"; permissions?: AssignableExtraPermission[] },
): Promise<CreateEventTeamMemberStatus> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/team`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify({
        fullName: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        role: input.role,
        permissions: input.permissions ?? [],
      }),
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (!response.ok) {
    const code = getErrorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || response.status === 502 || response.status === 503 || response.status === 504) {
      return { status: "service_unavailable" };
    }
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const result = asRecord(envelope?.data) ?? envelope;
  if (!result || result.member === undefined) return { status: "error" };
  return {
    status: "created",
    member: result.member,
    ...(typeof result.devInviteToken === "string" && result.devInviteToken ? { devInviteToken: result.devInviteToken } : {}),
  };
}

export async function removeEventTeamMember(eventId: string, userId: string): Promise<RemoveEventTeamMemberStatus> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/team/${encodeURIComponent(userId)}`, {
      method: "DELETE",
      headers: {
        Accept: "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  if (response.status === 204) return { status: "removed" };

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (response.ok) return { status: "removed" };

  const code = getErrorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || response.status === 502 || response.status === 503 || response.status === 504) {
    return { status: "service_unavailable" };
  }
  return { status: "error" };
}

export function refreshAuthSession(): Promise<RefreshStatus> {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = performRefresh().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

async function performRefresh(): Promise<RefreshStatus> {
  const currentSession = getAuthSession();
  if (!currentSession) return { status: "no_session" };

  let response: Response;
  try {
    response = await fetch("/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ refreshToken: currentSession.refreshToken }),
    });
  } catch {
    // The API may have rotated the token before the connection failed.
    clearAuthSession();
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (!response.ok) {
    const code = getErrorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    clearAuthSession();
    if (response.status === 401 || ["INVALID_REFRESH_TOKEN", "SESSION_REVOKED", "SESSION_EXPIRED", "ACCOUNT_DISABLED"].includes(code ?? "")) {
      return { status: "session_expired" };
    }
    if (code === "AUTH_SERVICE_UNAVAILABLE" || response.status === 502 || response.status === 503 || response.status === 504) {
      return { status: "service_unavailable" };
    }
    return { status: "error" };
  }

  const nextSession = normalizeAuthSession(payload, currentSession);
  if (!nextSession) {
    // The API may have rotated the refresh token already; don't retry the old token.
    clearAuthSession();
    return { status: "invalid_response" };
  }

  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
  return { status: "refreshed", session: nextSession };
}

export async function getFreshAuthSession(): Promise<AuthSession | null> {
  const session = getAuthSession();
  if (!session) return null;
  if (session.accessTokenExpiresAt !== undefined && session.accessTokenExpiresAt > Date.now() + 60_000) {
    return session;
  }
  if (session.accessTokenExpiresAt === undefined && session.expiresIn === undefined) return session;

  const result = await refreshAuthSession();
  return result.status === "refreshed" ? result.session : null;
}

export function getAuthSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.sessionStorage.getItem(SESSION_KEY);
    if (!stored) return null;
    const session: unknown = JSON.parse(stored);
    return isAuthSession(session) ? session : null;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  if (typeof window !== "undefined") window.sessionStorage.removeItem(SESSION_KEY);
}
