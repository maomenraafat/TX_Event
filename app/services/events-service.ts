import { getFreshAuthSession } from "./auth-service";

export type AdminEvent = Record<string, unknown>;
export type AdminAgendaGridResult =
  | { status: "loaded"; grid: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventSessionsResult =
  | { status: "loaded"; result: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventBoothsResult =
  | { status: "loaded"; booths: Array<Record<string, unknown>> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventFaqResult =
  | { status: "loaded"; items: Array<Record<string, unknown>> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventPagesResult =
  | { status: "loaded"; pages: Array<Record<string, unknown>> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventPartnersResult =
  | { status: "loaded"; partners: Array<Record<string, unknown>> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminEventPartnerResult =
  | { status: "created"; partner?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminEventPartnerResult =
  | { status: "deleted" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventPartnerResult =
  | { status: "loaded"; partner: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminEventPartnerResult =
  | { status: "updated"; partner?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminEventPartnerContactResult =
  | { status: "created"; contact?: Record<string, unknown>; devInviteToken?: string }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "email_in_use" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminEventPartnerContactResult =
  | { status: "deleted" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type PublishAdminEventPartnerResult =
  | { status: "published"; partner?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventPartnerRevisionsResult =
  | { status: "loaded"; revisions: Array<Record<string, unknown>> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UnpublishAdminEventPartnerResult =
  | { status: "unpublished"; partner?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminEventPageResult =
  | { status: "created"; page?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminEventPageResult =
  | { status: "deleted" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventPageResult =
  | { status: "loaded"; page: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminEventPageResult =
  | { status: "updated"; page?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type PublishAdminEventPageResult =
  | { status: "published"; page?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventPageRevisionsResult =
  | { status: "loaded"; revisions: Array<Record<string, unknown>> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UnpublishAdminEventPageResult =
  | { status: "unpublished"; page?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventFaqItemResult =
  | { status: "loaded"; faq: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventFaqRevisionsResult =
  | { status: "loaded"; revisions: Array<Record<string, unknown>> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminEventFaqResult =
  | { status: "created"; faq?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminEventFaqResult =
  | { status: "deleted" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminEventFaqResult =
  | { status: "updated"; faq?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type PublishAdminEventFaqResult =
  | { status: "published"; faq?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type UnpublishAdminEventFaqResult =
  | { status: "unpublished"; faq?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type VerifyAdminEventFaqResult =
  | { status: "verified"; faq?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type CommitAdminEventImportResult =
  | { status: "committed"; result?: unknown }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type ValidateAdminEventImportResult =
  | { status: "validated"; result: unknown }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "too_large" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminEventBoothResult =
  | { status: "created"; booth?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminEventBoothResult =
  | { status: "deleted" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventBoothResult =
  | { status: "loaded"; booth: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminEventBoothResult =
  | { status: "updated"; booth?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminEventSessionResult =
  | { status: "created"; session?: Record<string, unknown>; validationErrors?: unknown[] }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminEventSessionResult =
  | { status: "deleted" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "published" | "has_savers" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventSessionResult =
  | { status: "loaded"; session: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminSessionRuleChangesResult =
  | { status: "loaded"; changes: Array<Record<string, unknown>> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminEventSessionResult =
  | { status: "updated"; session?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "capacity_below_booked" | "session_validation_failed" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type CancelAdminEventSessionResult =
  | { status: "cancelled"; session?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type PublishAdminEventSessionResult =
  | { status: "published"; session?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "session_validation_failed" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type UnpublishAdminEventSessionResult =
  | { status: "unpublished"; session?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminAgendaReferenceResult =
  | { status: "loaded"; reference: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminAgendaPreviewResult =
  | { status: "loaded"; preview: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminSessionTypesResult =
  | { status: "loaded"; sessionTypes: Array<Record<string, unknown>> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminSessionTypeResult =
  | { status: "created"; sessionType?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminSessionTypeResult =
  | { status: "deleted" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "in_use" | "not_configured" | "service_unavailable" | "error" };
export type AdminSessionTypeDetailsResult =
  | { status: "loaded"; sessionType: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminSessionTypeResult =
  | { status: "updated"; sessionType?: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminAttendee = Record<string, unknown>;
export type AdminRegistrationForm = Record<string, unknown>;
export type AdminRegistrationFormsResult =
  | { status: "loaded"; forms: AdminRegistrationForm[] }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminRegistrationFormResult =
  | { status: "loaded"; form: AdminRegistrationForm }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminEventFormResult =
  | { status: "created"; form?: AdminRegistrationForm }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminEventFormResult =
  | { status: "updated"; form?: AdminRegistrationForm }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminEventFormResult =
  | { status: "deleted" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "has_submissions" | "not_configured" | "service_unavailable" | "error" };
export type ArchiveAdminEventFormResult =
  | { status: "archived" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type PublishAdminEventFormResult =
  | { status: "published" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminCoupon = Record<string, unknown>;
export type AdminCouponsPage = { coupons: AdminCoupon[]; page: number; pageSize: number; total: number; totalPages: number };
export type AdminCouponsResult =
  | { status: "loaded"; result: AdminCouponsPage }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminCouponDetailsResult =
  | { status: "loaded"; coupon: AdminCoupon }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminCouponResult =
  | { status: "created"; coupon?: AdminCoupon }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "coupon_code_taken" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminCouponResult =
  | { status: "deleted" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "coupon_in_use" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminCouponResult =
  | { status: "updated"; coupon?: AdminCoupon }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "coupon_code_taken" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminEntitlementMatrix = { rows: Array<Record<string, unknown>>; passes: Array<Record<string, unknown>> };
export type AdminEntitlementMatrixResult =
  | { status: "loaded"; matrix: AdminEntitlementMatrix }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminAttendeesPage = { attendees: AdminAttendee[]; page: number; pageSize: number; total: number; totalPages: number };
export type AdminAttendeesResult =
  | { status: "loaded"; result: AdminAttendeesPage }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "validation_error" | "service_unavailable" | "error" };
export type AdminOrder = Record<string, unknown>;
export type AdminOrdersPage = { orders: AdminOrder[]; page: number; pageSize: number; total: number; totalPages: number; counters: Record<string, unknown> };
export type AdminOrdersResult =
  | { status: "loaded"; result: AdminOrdersPage }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminRefundRequestsPage = { requests: AdminOrder[]; page: number; pageSize: number; total: number; totalPages: number; counters: Record<string, unknown> };
export type AdminRefundRequestsResult =
  | { status: "loaded"; result: AdminRefundRequestsPage }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminRefundDetailsResult =
  | { status: "loaded"; refund: AdminOrder }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type ApproveAdminRefundResult =
  | { status: "approved"; refund?: AdminOrder }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type RejectAdminRefundResult =
  | { status: "rejected"; refund?: AdminOrder }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type ReissueAdminTicketResult =
  | { status: "reissued"; ticket?: AdminOrder }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type RevokeAdminTicketResult =
  | { status: "revoked"; ticket?: AdminOrder }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminOrderDetailsResult =
  | { status: "loaded"; order: AdminOrder }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminPassesResult =
  | { status: "loaded"; passes: AdminPass[] }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminPass = Record<string, unknown>;
export type AdminPassDetailsResult =
  | { status: "loaded"; pass: AdminPass }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminPassHistoryResult =
  | { status: "loaded"; history: AdminPass[] }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminPassResult =
  | { status: "created"; pass?: AdminPass }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminPassResult =
  | { status: "deleted" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "pass_has_orders" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminPassResult =
  | { status: "updated"; pass?: AdminPass }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type ReplaceAdminPassEntitlementsResult =
  | { status: "updated"; rules?: Array<Record<string, unknown>> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminPassQuotaResult =
  | { status: "updated"; pass?: AdminPass }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "quota_below_committed" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type RequestAdminOrderRefundResult =
  | { status: "created"; refund?: AdminOrder }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminAttendeeDetailsResult =
  | { status: "loaded"; attendee: AdminAttendee }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminAttendeeResult =
  | { status: "updated"; attendee?: AdminAttendee }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type EventStatusCounts = {
  all: number;
  draft: number;
  published: number;
  open: number;
  closed: number;
  archived: number;
};
export type AdminEventsPage = {
  events: AdminEvent[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  statusCounts: EventStatusCounts;
};
export type AdminEventsResult =
  | { status: "loaded"; result: AdminEventsPage }
  | { status: "not_signed_in" | "session_expired" | "not_configured" | "validation_error" | "service_unavailable" | "error" };
export type CreateAdminEventResult =
  | { status: "created"; event: AdminEvent; interests: unknown[]; interestIds: string[] }
  | { status: "not_signed_in" | "session_expired" | "forbidden" | "unknown_interest" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventDetails = {
  event: AdminEvent;
  permissions: unknown[];
  readiness: unknown;
  venues: unknown[];
  versionHistory: unknown[];
  interests: unknown[];
  interestIds: string[];
};
export type AdminEventDetailsResult =
  | { status: "loaded"; details: AdminEventDetails }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventVersionsResult =
  | { status: "loaded"; versions: unknown[] }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminEventResult =
  | { status: "updated"; event: AdminEvent; interests: unknown[]; interestIds: string[] }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "event_locked" | "archived_read_only" | "unknown_interest" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventStatus = "draft" | "published" | "open" | "closed" | "archived";
export type UpdateAdminEventStatusResult =
  | { status: "updated"; event: AdminEvent; interests: unknown[]; interestIds: string[] }
  | { status: "publish_blocked"; checks: unknown[] }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "invalid_transition" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventReadiness = {
  ready: boolean;
  passed: number;
  total: number;
  blocking: unknown;
  warnings: unknown;
  checks: Array<{ key: unknown; ok: unknown; severity: unknown; message: unknown }>;
};
export type AdminEventReadinessResult =
  | { status: "loaded"; readiness: AdminEventReadiness }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventRoomsResult =
  | { status: "loaded"; rooms: unknown[] }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventTracksResult =
  | { status: "loaded"; tracks: unknown[] }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventVenuesResult =
  | { status: "loaded"; venues: unknown[] }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventZonesResult =
  | { status: "loaded"; zones: unknown[] }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminEventZoneResult =
  | { status: "created"; zone: unknown }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminEventZoneResult =
  | { status: "removed" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventZoneResult =
  | { status: "loaded"; zone: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminEventZoneResult =
  | { status: "updated"; zone: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminEventVenueResult =
  | { status: "created"; venue: unknown }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminEventVenueResult =
  | { status: "removed" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventVenueResult =
  | { status: "loaded"; venue: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminEventVenueResult =
  | { status: "updated"; venue: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminEventTrackResult =
  | { status: "created"; track: unknown }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminEventTrackResult =
  | { status: "removed" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventTrackResult =
  | { status: "loaded"; track: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminEventTrackResult =
  | { status: "updated"; track: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type CreateAdminEventRoomResult =
  | { status: "created"; room: unknown }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };
export type DeleteAdminEventRoomResult =
  | { status: "removed" }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type AdminEventRoomResult =
  | { status: "loaded"; room: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "not_configured" | "service_unavailable" | "error" };
export type UpdateAdminEventRoomResult =
  | { status: "updated"; room: Record<string, unknown> }
  | { status: "not_signed_in" | "session_expired" | "no_event_role" | "forbidden" | "validation_error" | "not_configured" | "service_unavailable" | "error" };

const emptyCounts = (): EventStatusCounts => ({ all: 0, draft: 0, published: 0, open: 0, closed: 0, archived: 0 });

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function errorCode(payload: unknown): string {
  const record = asRecord(payload);
  const error = asRecord(record?.error);
  const code = record?.code ?? (typeof record?.error === "string" ? record.error : error?.code);
  return typeof code === "string" ? code.toUpperCase() : "";
}

function numeric(record: Record<string, unknown> | null, ...keys: string[]): number | undefined {
  for (const key of keys) {
    const value = record?.[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  }
  return undefined;
}

export async function getAdminEventSessions(eventId: string, filters: {
  trackId?: string;
  roomId?: string;
  type?: string;
  access?: string;
  status?: "draft" | "published" | "cancelled";
  date?: string;
  q?: string;
  sort?: "startsAt" | "title" | "status" | "capacity" | "bookedCount";
  dir?: "asc" | "desc";
  page?: string | number;
  pageSize?: string | number;
}): Promise<AdminEventSessionsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };
  const query = new URLSearchParams();
  for (const key of ["trackId", "roomId", "type", "access", "status", "date", "q", "sort", "dir", "page", "pageSize"] as const) {
    const value = filters[key];
    if (value !== undefined && String(value).trim()) query.set(key, String(value).trim());
  }
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/sessions${query.size ? `?${query}` : ""}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const result = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  return result ? { status: "loaded", result } : { status: "error" };
}

export async function getAdminEventBooths(eventId: string): Promise<AdminEventBoothsResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/booths`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = envelope?.data ?? envelope?.result ?? payload;
  const record = asRecord(data);
  const rows = Array.isArray(data) ? data : [record?.booths, record?.items].find(Array.isArray);
  if (!Array.isArray(rows)) return { status: "error" };
  return { status: "loaded", booths: rows.flatMap((item): Array<Record<string, unknown>> => { const row = asRecord(item); return row ? [row] : []; }) };
}

export async function getAdminEventFaq(eventId: string, filters: {
  language?: "en" | "ar";
  missing?: "en" | "ar";
  status?: "draft" | "published";
  category?: string;
  q?: string;
} = {}): Promise<AdminEventFaqResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  const query = new URLSearchParams();
  for (const key of ["language", "missing", "status", "category", "q"] as const) {
    const value = filters[key]?.trim();
    if (value) query.set(key, value);
  }
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/faq${query.size ? `?${query}` : ""}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = envelope?.data ?? envelope?.result ?? payload;
  const record = asRecord(data);
  const rows = Array.isArray(data) ? data : [record?.items, record?.faqs, record?.faqItems].find(Array.isArray);
  if (!Array.isArray(rows)) return { status: "error" };
  return { status: "loaded", items: rows.flatMap((item): Array<Record<string, unknown>> => { const row = asRecord(item); return row ? [row] : []; }) };
}

export async function getAdminEventPages(eventId: string, filters: {
  language?: "en" | "ar";
  missing?: "en" | "ar";
  status?: "draft" | "published";
  category?: string;
  q?: string;
} = {}): Promise<AdminEventPagesResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  const query = new URLSearchParams();
  for (const key of ["language", "missing", "status", "category", "q"] as const) {
    const value = filters[key]?.trim();
    if (value) query.set(key, value);
  }
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/pages${query.size ? `?${query}` : ""}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = envelope?.data ?? envelope?.result ?? payload;
  const record = asRecord(data);
  const rows = Array.isArray(data) ? data : [record?.pages, record?.items].find(Array.isArray);
  if (!Array.isArray(rows)) return { status: "error" };
  return { status: "loaded", pages: rows.flatMap((item): Array<Record<string, unknown>> => { const row = asRecord(item); return row ? [row] : []; }) };
}

export async function getAdminEventPartners(eventId: string, filters: {
  kind?: "sponsor" | "exhibitor" | "investor_partner";
  status?: "draft" | "published";
  category?: string;
  q?: string;
} = {}): Promise<AdminEventPartnersResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  const query = new URLSearchParams();
  for (const key of ["kind", "status", "category", "q"] as const) {
    const value = filters[key]?.trim();
    if (value) query.set(key, value);
  }
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/partners${query.size ? `?${query}` : ""}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = envelope?.data ?? envelope?.result ?? payload;
  const record = asRecord(data);
  const rows = Array.isArray(data) ? data : [record?.partners, record?.items].find(Array.isArray);
  if (!Array.isArray(rows)) return { status: "error" };
  return { status: "loaded", partners: rows.flatMap((item): Array<Record<string, unknown>> => { const row = asRecord(item); return row ? [row] : []; }) };
}

export async function createAdminEventPartner(eventId: string, input: {
  kind?: "sponsor" | "exhibitor" | "investor_partner";
  name: { en?: string | null; ar?: string | null };
  category?: string | null;
  tier?: string | null;
  boothId?: string | null;
  websiteUrl?: string | null;
  description?: { en?: string | null; ar?: string | null };
  logoUrl?: string | null;
}): Promise<CreateAdminEventPartnerResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/partners`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const partner = asRecord(data?.partner) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "created", ...(partner ? { partner } : {}) };
}

export async function deleteAdminEventPartner(eventId: string, partnerId: string): Promise<DeleteAdminEventPartnerResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/partners/${encodeURIComponent(partnerId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  if (response.ok) return { status: "deleted" };
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const code = errorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
  return { status: "error" };
}

export async function getAdminEventPartner(eventId: string, partnerId: string): Promise<AdminEventPartnerResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/partners/${encodeURIComponent(partnerId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const partner = asRecord(data?.partner) ?? asRecord(data?.item) ?? data;
  return partner ? { status: "loaded", partner } : { status: "error" };
}

export async function updateAdminEventPartner(eventId: string, partnerId: string, input: {
  kind?: "sponsor" | "exhibitor" | "investor_partner";
  name?: { en?: string | null; ar?: string | null };
  category?: string | null;
  tier?: string | null;
  boothId?: string | null;
  websiteUrl?: string | null;
  description?: { en?: string | null; ar?: string | null };
  logoUrl?: string | null;
}): Promise<UpdateAdminEventPartnerResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/partners/${encodeURIComponent(partnerId)}`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const partner = asRecord(data?.partner) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "updated", ...(partner ? { partner } : {}) };
}

export async function createAdminEventPartnerContact(eventId: string, partnerId: string, input: {
  name: string;
  email: string;
  access?: "admin" | "representative";
  invite?: boolean;
}): Promise<CreateAdminEventPartnerContactResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/partners/${encodeURIComponent(partnerId)}/contacts`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "EMAIL_IN_USE") return { status: "email_in_use" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const contact = asRecord(data?.contact) ?? data ?? undefined;
  const devInviteToken = typeof data?.devInviteToken === "string" ? data.devInviteToken : undefined;
  return { status: "created", ...(contact ? { contact } : {}), ...(devInviteToken ? { devInviteToken } : {}) };
}

export async function deleteAdminEventPartnerContact(
  eventId: string,
  partnerId: string,
  contactId: string,
): Promise<DeleteAdminEventPartnerContactResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/partners/${encodeURIComponent(partnerId)}/contacts/${encodeURIComponent(contactId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  if (response.ok) return { status: "deleted" };
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const code = errorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
  return { status: "error" };
}

export async function publishAdminEventPartner(eventId: string, partnerId: string): Promise<PublishAdminEventPartnerResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/partners/${encodeURIComponent(partnerId)}/publish`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const partner = asRecord(data?.partner) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "published", ...(partner ? { partner } : {}) };
}

export async function getAdminEventPartnerRevisions(eventId: string, partnerId: string): Promise<AdminEventPartnerRevisionsResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/partners/${encodeURIComponent(partnerId)}/revisions`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = envelope?.data ?? envelope?.result ?? payload;
  const record = asRecord(data);
  const rows = Array.isArray(data) ? data : [record?.revisions, record?.items].find(Array.isArray);
  if (!Array.isArray(rows)) return { status: "error" };
  return { status: "loaded", revisions: rows.flatMap((item): Array<Record<string, unknown>> => { const row = asRecord(item); return row ? [row] : []; }) };
}

export async function unpublishAdminEventPartner(eventId: string, partnerId: string): Promise<UnpublishAdminEventPartnerResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/partners/${encodeURIComponent(partnerId)}/unpublish`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const partner = asRecord(data?.partner) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "unpublished", ...(partner ? { partner } : {}) };
}

export async function createAdminEventPage(eventId: string, input: {
  slug: string;
  kind?: "practical_info" | "legal" | "general";
  title: { en?: string | null; ar?: string | null };
  body?: { en?: string | null; ar?: string | null };
  lastVerifiedAt?: string | null;
  sortOrder?: number;
}): Promise<CreateAdminEventPageResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/pages`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const page = asRecord(data?.page) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "created", ...(page ? { page } : {}) };
}

export async function deleteAdminEventPage(eventId: string, pageId: string): Promise<DeleteAdminEventPageResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/pages/${encodeURIComponent(pageId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  if (response.ok) return { status: "deleted" };
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const code = errorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
  return { status: "error" };
}

export async function getAdminEventPage(eventId: string, pageId: string): Promise<AdminEventPageResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/pages/${encodeURIComponent(pageId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const page = asRecord(data?.page) ?? asRecord(data?.item) ?? data;
  return page ? { status: "loaded", page } : { status: "error" };
}

export async function updateAdminEventPage(eventId: string, pageId: string, input: {
  slug?: string;
  kind?: "practical_info" | "legal" | "general";
  title?: { en?: string | null; ar?: string | null };
  body?: { en?: string | null; ar?: string | null };
  lastVerifiedAt?: string | null;
  sortOrder?: number;
}): Promise<UpdateAdminEventPageResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/pages/${encodeURIComponent(pageId)}`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const page = asRecord(data?.page) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "updated", ...(page ? { page } : {}) };
}

export async function publishAdminEventPage(eventId: string, pageId: string): Promise<PublishAdminEventPageResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/pages/${encodeURIComponent(pageId)}/publish`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const page = asRecord(data?.page) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "published", ...(page ? { page } : {}) };
}

export async function getAdminEventPageRevisions(eventId: string, pageId: string): Promise<AdminEventPageRevisionsResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/pages/${encodeURIComponent(pageId)}/revisions`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = envelope?.data ?? envelope?.result ?? payload;
  const record = asRecord(data);
  const rows = Array.isArray(data) ? data : [record?.revisions, record?.items].find(Array.isArray);
  if (!Array.isArray(rows)) return { status: "error" };
  return { status: "loaded", revisions: rows.flatMap((item): Array<Record<string, unknown>> => { const row = asRecord(item); return row ? [row] : []; }) };
}

export async function unpublishAdminEventPage(eventId: string, pageId: string): Promise<UnpublishAdminEventPageResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/pages/${encodeURIComponent(pageId)}/unpublish`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const page = asRecord(data?.page) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "unpublished", ...(page ? { page } : {}) };
}

export async function getAdminEventFaqItem(eventId: string, faqId: string): Promise<AdminEventFaqItemResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/faq/${encodeURIComponent(faqId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const faq = asRecord(data?.faq) ?? asRecord(data?.item) ?? data;
  return faq ? { status: "loaded", faq } : { status: "error" };
}

export async function getAdminEventFaqRevisions(eventId: string, faqId: string): Promise<AdminEventFaqRevisionsResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/faq/${encodeURIComponent(faqId)}/revisions`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = envelope?.data ?? envelope?.result ?? payload;
  const record = asRecord(data);
  const rows = Array.isArray(data) ? data : [record?.revisions, record?.items].find(Array.isArray);
  if (!Array.isArray(rows)) return { status: "error" };
  return { status: "loaded", revisions: rows.flatMap((item): Array<Record<string, unknown>> => { const row = asRecord(item); return row ? [row] : []; }) };
}

export async function createAdminEventFaq(eventId: string, input: {
  question: { en?: string | null; ar?: string | null };
  answer: { en?: string | null; ar?: string | null };
  category?: string | null;
  lastVerifiedAt?: string | null;
  sortOrder?: number;
}): Promise<CreateAdminEventFaqResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/faq`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const faq = asRecord(data?.faq) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "created", ...(faq ? { faq } : {}) };
}

export async function deleteAdminEventFaq(eventId: string, faqId: string): Promise<DeleteAdminEventFaqResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/faq/${encodeURIComponent(faqId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  if (response.ok) return { status: "deleted" };
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const code = errorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
  return { status: "error" };
}

export async function updateAdminEventFaq(eventId: string, faqId: string, input: {
  question?: { en?: string | null; ar?: string | null };
  answer?: { en?: string | null; ar?: string | null };
  category?: string | null;
  lastVerifiedAt?: string | null;
  sortOrder?: number;
}): Promise<UpdateAdminEventFaqResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/faq/${encodeURIComponent(faqId)}`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const faq = asRecord(data?.faq) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "updated", ...(faq ? { faq } : {}) };
}

export async function publishAdminEventFaq(eventId: string, faqId: string): Promise<PublishAdminEventFaqResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/faq/${encodeURIComponent(faqId)}/publish`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const faq = asRecord(data?.faq) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "published", ...(faq ? { faq } : {}) };
}

export async function unpublishAdminEventFaq(eventId: string, faqId: string): Promise<UnpublishAdminEventFaqResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/faq/${encodeURIComponent(faqId)}/unpublish`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const faq = asRecord(data?.faq) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "unpublished", ...(faq ? { faq } : {}) };
}

export async function verifyAdminEventFaq(eventId: string, faqId: string): Promise<VerifyAdminEventFaqResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/faq/${encodeURIComponent(faqId)}/verify`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const faq = asRecord(data?.faq) ?? asRecord(data?.item) ?? data ?? undefined;
  return { status: "verified", ...(faq ? { faq } : {}) };
}

export async function commitAdminEventImport(
  eventId: string,
  payload: Record<string, unknown>,
): Promise<CommitAdminEventImportResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/import/commit`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: JSON.stringify({ ...payload, mode: "valid_only" }),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let body: unknown;
  try { body = await response.json(); } catch { body = undefined; }
  if (!response.ok) {
    const code = errorCode(body);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(body);
  return { status: "committed", result: envelope?.data ?? envelope?.result ?? body };
}

export async function validateAdminEventImport(
  eventId: string,
  input: string | Record<string, unknown>,
  options: { kind?: "speakers" | "partners" } = {},
): Promise<ValidateAdminEventImportResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  const isCsv = typeof input === "string";
  if (isCsv && !options.kind) return { status: "validation_error" };
  const contentType = isCsv ? "text/csv" : "application/json";
  const query = new URLSearchParams();
  if (isCsv && options.kind) query.set("kind", options.kind);
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/import/validate${query.size ? `?${query}` : ""}`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": contentType, Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: isCsv ? input : JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let body: unknown;
  try { body = await response.json(); } catch { body = undefined; }
  if (!response.ok) {
    const code = errorCode(body);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (response.status === 413 || code === "IMPORT_TOO_LARGE") return { status: "too_large" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(body);
  return { status: "validated", result: envelope?.data ?? envelope?.result ?? body };
}

export async function createAdminEventBooth(eventId: string, input: {
  code: string;
  zoneId?: string | null;
  locationNote?: { en?: string | null; ar?: string | null };
}): Promise<CreateAdminEventBoothResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/booths`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const booth = asRecord(data?.booth) ?? data ?? undefined;
  return { status: "created", ...(booth ? { booth } : {}) };
}

export async function deleteAdminEventBooth(eventId: string, boothId: string): Promise<DeleteAdminEventBoothResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/booths/${encodeURIComponent(boothId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  if (response.ok) return { status: "deleted" };
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const code = errorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
  return { status: "error" };
}

export async function getAdminEventBooth(eventId: string, boothId: string): Promise<AdminEventBoothResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/booths/${encodeURIComponent(boothId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const booth = asRecord(data?.booth) ?? data;
  return booth ? { status: "loaded", booth } : { status: "error" };
}

export async function updateAdminEventBooth(eventId: string, boothId: string, input: {
  code?: string;
  zoneId?: string | null;
  locationNote?: { en?: string | null; ar?: string | null };
}): Promise<UpdateAdminEventBoothResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/booths/${encodeURIComponent(boothId)}`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const booth = asRecord(data?.booth) ?? data ?? undefined;
  return { status: "updated", ...(booth ? { booth } : {}) };
}

export async function createAdminEventSession(eventId: string, input: Record<string, unknown>): Promise<CreateAdminEventSessionResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/sessions`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const sessionRecord = asRecord(data?.session) ?? data ?? undefined;
  const validation = asRecord(data?.validation);
  return { status: "created", ...(sessionRecord ? { session: sessionRecord } : {}), ...(Array.isArray(validation?.errors) ? { validationErrors: validation.errors } : {}) };
}

export async function deleteAdminEventSession(eventId: string, sessionId: string): Promise<DeleteAdminEventSessionResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/sessions/${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  if (response.ok) return { status: "deleted" };
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const code = errorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (code === "SESSION_PUBLISHED") return { status: "published" };
  if (code === "SESSION_HAS_SAVERS") return { status: "has_savers" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
  return { status: "error" };
}

export async function getAdminEventSession(eventId: string, sessionId: string): Promise<AdminEventSessionResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/sessions/${encodeURIComponent(sessionId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const sessionRecord = asRecord(data?.session) ?? data;
  return sessionRecord ? { status: "loaded", session: sessionRecord } : { status: "error" };
}

export async function getAdminEventSessionRuleChanges(eventId: string, sessionId: string): Promise<AdminSessionRuleChangesResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/sessions/${encodeURIComponent(sessionId)}/rule-changes`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = envelope?.data ?? envelope?.result ?? payload;
  const record = asRecord(data);
  const rows = Array.isArray(data) ? data : [record?.changes, record?.ruleChanges, record?.items].find(Array.isArray);
  if (!Array.isArray(rows)) return { status: "error" };
  return { status: "loaded", changes: rows.flatMap((item): Array<Record<string, unknown>> => { const row = asRecord(item); return row ? [row] : []; }) };
}

export async function updateAdminEventSession(eventId: string, sessionId: string, input: Record<string, unknown>): Promise<UpdateAdminEventSessionResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/sessions/${encodeURIComponent(sessionId)}`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "CAPACITY_BELOW_BOOKED") return { status: "capacity_below_booked" };
    if (code === "SESSION_VALIDATION_FAILED") return { status: "session_validation_failed" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const sessionRecord = asRecord(data?.session) ?? data ?? undefined;
  return { status: "updated", ...(sessionRecord ? { session: sessionRecord } : {}) };
}

export async function cancelAdminEventSession(eventId: string, sessionId: string, reason: string): Promise<CancelAdminEventSessionResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/sessions/${encodeURIComponent(sessionId)}/cancel`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      body: JSON.stringify({ reason }),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const sessionRecord = asRecord(data?.session) ?? data ?? undefined;
  return { status: "cancelled", ...(sessionRecord ? { session: sessionRecord } : {}) };
}

export async function publishAdminEventSession(eventId: string, sessionId: string): Promise<PublishAdminEventSessionResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/sessions/${encodeURIComponent(sessionId)}/publish`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "SESSION_VALIDATION_FAILED") return { status: "session_validation_failed" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const sessionRecord = asRecord(data?.session) ?? data ?? undefined;
  return { status: "published", ...(sessionRecord ? { session: sessionRecord } : {}) };
}

export async function unpublishAdminEventSession(eventId: string, sessionId: string): Promise<UnpublishAdminEventSessionResult> {
  const auth = await getFreshAuthSession();
  if (!auth) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/sessions/${encodeURIComponent(sessionId)}/unpublish`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `${auth.tokenType} ${auth.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const sessionRecord = asRecord(data?.session) ?? data ?? undefined;
  return { status: "unpublished", ...(sessionRecord ? { session: sessionRecord } : {}) };
}

export async function getAdminEventAgendaGrid(eventId: string, filters: {
  date?: string;
  trackId?: string;
  type?: string;
  status?: "draft" | "published" | "cancelled";
}): Promise<AdminAgendaGridResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  const query = new URLSearchParams();
  if (filters.date) query.set("date", filters.date);
  if (filters.trackId) query.set("trackId", filters.trackId);
  if (filters.type) query.set("type", filters.type);
  if (filters.status) query.set("status", filters.status);

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/agenda/grid${query.size ? `?${query}` : ""}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const grid = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  return grid ? { status: "loaded", grid } : { status: "error" };
}

export async function getAdminEventAgendaReference(eventId: string): Promise<AdminAgendaReferenceResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/agenda/reference`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const reference = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  return reference ? { status: "loaded", reference } : { status: "error" };
}

export async function previewAdminEventAgenda(eventId: string, passTypeId: string): Promise<AdminAgendaPreviewResult> {
  if (!passTypeId.trim()) return { status: "validation_error" };
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  const query = new URLSearchParams({ passTypeId });
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/preview/agenda?${query}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const preview = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  return preview ? { status: "loaded", preview } : { status: "error" };
}

export async function getAdminEventSessionTypes(eventId: string): Promise<AdminSessionTypesResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/session-types`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = envelope?.data ?? envelope?.result ?? payload;
  const rows = Array.isArray(data) ? data : [asRecord(data).sessionTypes, asRecord(data).items, asRecord(data).types].find(Array.isArray);
  if (!Array.isArray(rows)) return { status: "error" };
  return { status: "loaded", sessionTypes: rows.flatMap((item): Array<Record<string, unknown>> => { const row = asRecord(item); return row ? [row] : []; }) };
}

export async function createAdminEventSessionType(eventId: string, input: {
  key: string;
  name: { en: string | null; ar: string | null };
  defaultBookingRule: "first_come" | "booking_required" | "invite_only";
  color?: string | null;
}): Promise<CreateAdminSessionTypeResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/session-types`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const sessionType = asRecord(data?.sessionType) ?? data ?? undefined;
  return { status: "created", ...(sessionType ? { sessionType } : {}) };
}

export async function getAdminEventSessionType(eventId: string, sessionTypeId: string): Promise<AdminSessionTypeDetailsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/session-types/${encodeURIComponent(sessionTypeId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const sessionType = asRecord(data?.sessionType) ?? data;
  return sessionType ? { status: "loaded", sessionType } : { status: "error" };
}

export async function updateAdminEventSessionType(eventId: string, sessionTypeId: string, input: {
  name?: { en?: string | null; ar?: string | null };
  defaultBookingRule?: "first_come" | "booking_required" | "invite_only";
  color?: string | null;
}): Promise<UpdateAdminSessionTypeResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };
  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/session-types/${encodeURIComponent(sessionTypeId)}`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const sessionType = asRecord(data?.sessionType) ?? data ?? undefined;
  return { status: "updated", ...(sessionType ? { sessionType } : {}) };
}

export async function deleteAdminEventSessionType(eventId: string, sessionTypeId: string): Promise<DeleteAdminSessionTypeResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/session-types/${encodeURIComponent(sessionTypeId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  if (response.ok) return { status: "deleted" };
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const code = errorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (response.status === 409) return { status: "in_use" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
  return { status: "error" };
}

export async function getAdminEventAttendees(eventId: string, filters: {
  page?: number;
  pageSize?: number;
  q?: string;
  passTypeId?: string;
  ticketStatus?: string;
  consent?: string;
}): Promise<AdminAttendeesResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  const query = new URLSearchParams();
  query.set("page", String(Math.max(1, Math.floor(filters.page ?? 1))));
  query.set("pageSize", String(Math.min(200, Math.max(1, Math.floor(filters.pageSize ?? 25)))));
  for (const key of ["q", "passTypeId", "ticketStatus", "consent"] as const) {
    const value = filters[key]?.trim();
    if (value) query.set(key, value);
  }

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/attendees?${query}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const rawData = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(rawData);
  const list = Array.isArray(rawData)
    ? rawData
    : [data?.attendees, data?.items, data?.results, data?.rows, envelope?.attendees, envelope?.items, envelope?.rows].find(Array.isArray);
  if (!Array.isArray(list)) return { status: "error" };

  const pagination = asRecord(data?.pagination) ?? asRecord(data?.meta) ?? asRecord(envelope?.pagination) ?? asRecord(envelope?.meta) ?? data;
  const page = numeric(pagination, "page", "currentPage") ?? filters.page ?? 1;
  const pageSize = numeric(pagination, "pageSize", "limit", "perPage") ?? filters.pageSize ?? 25;
  const total = numeric(pagination, "total", "totalItems", "count") ?? list.length;
  const totalPages = numeric(pagination, "totalPages", "pages") ?? Math.max(1, Math.ceil(total / pageSize));
  return {
    status: "loaded",
    result: {
      attendees: list.flatMap((item): AdminAttendee[] => { const record = asRecord(item); return record ? [record] : []; }),
      page, pageSize, total, totalPages: Math.max(1, totalPages),
    },
  };
}

export async function getAdminEventForms(eventId: string, filters: {
  status?: "draft" | "published" | "archived";
  q?: string;
}): Promise<AdminRegistrationFormsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  const query = new URLSearchParams();
  if (filters.status) query.set("status", filters.status);
  if (filters.q?.trim()) query.set("q", filters.q.trim());

  let response: Response;
  try {
    const suffix = query.size ? `?${query.toString()}` : "";
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/forms${suffix}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const dataValue = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(dataValue);
  const forms = Array.isArray(dataValue)
    ? dataValue
    : [data?.forms, data?.items, data?.results, envelope?.forms, envelope?.items].find(Array.isArray);
  if (!Array.isArray(forms)) return { status: "error" };
  return {
    status: "loaded",
    forms: forms.flatMap((form): AdminRegistrationForm[] => { const record = asRecord(form); return record ? [record] : []; }),
  };
}

export async function getAdminEventForm(eventId: string, formId: string): Promise<AdminRegistrationFormResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/forms/${encodeURIComponent(formId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const form = asRecord(data?.form) ?? data;
  return form ? { status: "loaded", form } : { status: "error" };
}

export async function createAdminEventForm(eventId: string, input: {
  name: string;
  passTypeIds?: string[];
  fields?: Array<Record<string, unknown>>;
  consents?: Array<Record<string, unknown>>;
}): Promise<CreateAdminEventFormResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/forms`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify({ ...input, passTypeIds: input.passTypeIds ?? [], fields: input.fields ?? [], consents: input.consents ?? [] }),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const form = asRecord(data?.form) ?? data;
  return form ? { status: "created", form } : { status: "created" };
}

export async function deleteAdminEventForm(eventId: string, formId: string): Promise<DeleteAdminEventFormResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/forms/${encodeURIComponent(formId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (response.status === 409) return { status: "has_submissions" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  return { status: "deleted" };
}

export async function archiveAdminEventForm(eventId: string, formId: string): Promise<ArchiveAdminEventFormResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/forms/${encodeURIComponent(formId)}/archive`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  return { status: "archived" };
}

export async function publishAdminEventForm(eventId: string, formId: string): Promise<PublishAdminEventFormResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/forms/${encodeURIComponent(formId)}/publish`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  return { status: "published" };
}

export async function updateAdminEventForm(eventId: string, formId: string, input: {
  name?: string;
  passTypeIds?: string[];
  fields?: Array<Record<string, unknown>>;
  consents?: Array<Record<string, unknown>>;
}): Promise<UpdateAdminEventFormResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/forms/${encodeURIComponent(formId)}`, {
      method: "PATCH",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const form = asRecord(data?.form) ?? data;
  return form ? { status: "updated", form } : { status: "updated" };
}

export async function getAdminEventAttendee(eventId: string, userId: string): Promise<AdminAttendeeDetailsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/attendees/${encodeURIComponent(userId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const attendee = asRecord(data?.attendee) ?? asRecord(data?.member) ?? data;
  return attendee ? { status: "loaded", attendee } : { status: "error" };
}

export async function updateAdminEventAttendee(
  eventId: string,
  userId: string,
  input: {
    reason: string;
    fullName?: string;
    phone?: string | null;
    headline?: string | null;
    preferredLanguage?: "en" | "ar";
    answers?: Record<string, unknown>;
  },
): Promise<UpdateAdminAttendeeResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/attendees/${encodeURIComponent(userId)}`, {
      method: "PATCH",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const attendee = asRecord(data?.attendee) ?? (data && ("user" in data || "profile" in data) ? data : undefined);
  return attendee ? { status: "updated", attendee } : { status: "updated" };
}

export async function getAdminEventPasses(eventId: string, filters: {
  status?: "draft" | "on_sale" | "paused" | "sold_out" | "archived";
  q?: string;
}): Promise<AdminPassesResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  const query = new URLSearchParams();
  if (filters.status) query.set("status", filters.status);
  if (filters.q?.trim()) query.set("q", filters.q.trim().slice(0, 100));

  let response: Response;
  try {
    const queryString = query.toString();
    const suffix = queryString ? `?${queryString}` : "";
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/passes${suffix}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const rawData = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(rawData);
  const passes = Array.isArray(rawData)
    ? rawData
    : [data?.passes, data?.items, data?.results, data?.rows, envelope?.passes, envelope?.items].find(Array.isArray);
  if (!Array.isArray(passes)) return { status: "error" };
  return { status: "loaded", passes: passes.flatMap((pass): AdminPass[] => { const record = asRecord(pass); return record ? [record] : []; }) };
}

export async function getAdminEventPass(eventId: string, passId: string): Promise<AdminPassDetailsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/passes/${encodeURIComponent(passId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const pass = asRecord(data?.pass) ?? asRecord(data?.passType) ?? data;
  return pass ? { status: "loaded", pass } : { status: "error" };
}

export async function getAdminEventPassHistory(eventId: string, passId: string): Promise<AdminPassHistoryResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/passes/${encodeURIComponent(passId)}/history`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const rawData = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(rawData);
  const history = Array.isArray(rawData) ? rawData : [data?.history, data?.items, data?.revisions, envelope?.history, envelope?.items].find(Array.isArray);
  if (!Array.isArray(history)) return { status: "error" };
  return { status: "loaded", history: history.flatMap((entry): AdminPass[] => { const record = asRecord(entry); return record ? [record] : []; }) };
}

export async function createAdminEventPass(eventId: string, input: Record<string, unknown>): Promise<CreateAdminPassResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/passes`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const pass = asRecord(data?.pass) ?? data ?? undefined;
  return { status: "created", ...(pass ? { pass } : {}) };
}

export async function deleteAdminEventPass(eventId: string, passId: string): Promise<DeleteAdminPassResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/passes/${encodeURIComponent(passId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (response.status === 409 && code === "PASS_HAS_ORDERS") return { status: "pass_has_orders" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }
  return { status: "deleted" };
}

export async function updateAdminEventPass(eventId: string, passId: string, input: Record<string, unknown>): Promise<UpdateAdminPassResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/passes/${encodeURIComponent(passId)}`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const pass = asRecord(data?.pass) ?? asRecord(data?.passType) ?? data;
  return { status: "updated", ...(pass ? { pass } : {}) };
}

export async function replaceAdminEventPassEntitlements(
  eventId: string,
  passId: string,
  input: { rules: Array<Record<string, unknown>>; note?: string },
): Promise<ReplaceAdminPassEntitlementsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/passes/${encodeURIComponent(passId)}/entitlements`, {
      method: "PUT",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const rules = Array.isArray(data?.rules) ? data.rules.flatMap((rule): Array<Record<string, unknown>> => { const record = asRecord(rule); return record ? [record] : []; }) : undefined;
  return { status: "updated", ...(rules ? { rules } : {}) };
}

export async function updateAdminEventPassQuota(
  eventId: string,
  passId: string,
  input: { quota: number | null; note?: string },
): Promise<UpdateAdminPassQuotaResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/passes/${encodeURIComponent(passId)}/quota`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(input),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (response.status === 409 || code.includes("QUOTA_BELOW")) return { status: "quota_below_committed" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const pass = asRecord(data?.pass) ?? asRecord(data?.passType) ?? data;
  return { status: "updated", ...(pass ? { pass } : {}) };
}

export async function getAdminEventOrders(eventId: string, filters: {
  page?: number;
  pageSize?: number;
  status?: "pending" | "paid" | "failed" | "cancelled" | "refunded" | "partially_refunded";
  passTypeId?: string;
  from?: string;
  to?: string;
  q?: string;
}): Promise<AdminOrdersResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  const query = new URLSearchParams();
  query.set("page", String(Math.max(1, Math.floor(filters.page ?? 1))));
  query.set("pageSize", String(Math.min(200, Math.max(1, Math.floor(filters.pageSize ?? 25)))));
  if (filters.status) query.set("status", filters.status);
  if (filters.passTypeId) query.set("passTypeId", filters.passTypeId);
  if (filters.from) query.set("from", filters.from);
  if (filters.to) query.set("to", filters.to);
  if (filters.q?.trim()) query.set("q", filters.q.trim().slice(0, 100));

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/orders?${query}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const rawData = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(rawData);
  const orders = Array.isArray(rawData)
    ? rawData
    : [data?.orders, data?.items, data?.results, data?.rows, envelope?.orders, envelope?.items].find(Array.isArray);
  if (!Array.isArray(orders)) return { status: "error" };

  const pagination = asRecord(data?.pagination) ?? asRecord(data?.meta) ?? asRecord(envelope?.pagination) ?? asRecord(envelope?.meta) ?? data;
  const page = numeric(pagination, "page", "currentPage") ?? filters.page ?? 1;
  const pageSize = numeric(pagination, "pageSize", "limit", "perPage") ?? filters.pageSize ?? 25;
  const total = numeric(pagination, "total", "totalItems", "count") ?? orders.length;
  const totalPages = numeric(pagination, "totalPages", "pages") ?? Math.max(1, Math.ceil(total / pageSize));
  const counters = asRecord(data?.counters) ?? asRecord(envelope?.counters) ?? {};
  return {
    status: "loaded",
    result: {
      orders: orders.flatMap((order): AdminOrder[] => { const record = asRecord(order); return record ? [record] : []; }),
      page,
      pageSize,
      total,
      totalPages: Math.max(1, totalPages),
      counters,
    },
  };
}

export async function getAdminEventRefunds(eventId: string, filters: {
  page?: number;
  pageSize?: number;
  status?: "awaiting_approval" | "gateway_pending" | "refunded" | "rejected" | "failed";
  q?: string;
  from?: string;
  to?: string;
}): Promise<AdminRefundRequestsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  const query = new URLSearchParams();
  query.set("page", String(Math.max(1, Math.floor(filters.page ?? 1))));
  query.set("pageSize", String(Math.min(200, Math.max(1, Math.floor(filters.pageSize ?? 25)))));
  if (filters.status) query.set("status", filters.status);
  if (filters.q?.trim()) query.set("q", filters.q.trim().slice(0, 100));
  if (filters.from) query.set("from", filters.from);
  if (filters.to) query.set("to", filters.to);

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/refunds?${query}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const rawData = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(rawData);
  const requests = Array.isArray(rawData) ? rawData : [data?.refunds, data?.requests, data?.items, data?.results, data?.rows, envelope?.refunds, envelope?.requests].find(Array.isArray);
  if (!Array.isArray(requests)) return { status: "error" };
  const pagination = asRecord(data?.pagination) ?? asRecord(data?.meta) ?? asRecord(envelope?.pagination) ?? asRecord(envelope?.meta) ?? data;
  const page = numeric(pagination, "page", "currentPage") ?? filters.page ?? 1;
  const pageSize = numeric(pagination, "pageSize", "limit", "perPage") ?? filters.pageSize ?? 25;
  const total = numeric(pagination, "total", "totalItems", "count") ?? requests.length;
  const totalPages = numeric(pagination, "totalPages", "pages") ?? Math.max(1, Math.ceil(total / pageSize));
  const counters = asRecord(data?.counters) ?? asRecord(envelope?.counters) ?? {};
  return {
    status: "loaded",
    result: {
      requests: requests.flatMap((request): AdminOrder[] => { const record = asRecord(request); return record ? [record] : []; }),
      page,
      pageSize,
      total,
      totalPages: Math.max(1, totalPages),
      counters,
    },
  };
}

export async function getAdminEventRefund(eventId: string, refundId: string): Promise<AdminRefundDetailsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/refunds/${encodeURIComponent(refundId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const refund = asRecord(data?.refund) ?? asRecord(data?.refundRequest) ?? data;
  return refund ? { status: "loaded", refund } : { status: "error" };
}

export async function approveAdminEventRefund(eventId: string, refundId: string): Promise<ApproveAdminRefundResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/refunds/${encodeURIComponent(refundId)}/approve`, {
      method: "POST",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const refund = asRecord(data?.refund) ?? asRecord(data?.refundRequest) ?? data ?? undefined;
  return { status: "approved", ...(refund ? { refund } : {}) };
}

export async function rejectAdminEventRefund(eventId: string, refundId: string, note?: string): Promise<RejectAdminRefundResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/refunds/${encodeURIComponent(refundId)}/reject`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify(note?.trim() ? { note: note.trim() } : {}),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const refund = asRecord(data?.refund) ?? asRecord(data?.refundRequest) ?? data ?? undefined;
  return { status: "rejected", ...(refund ? { refund } : {}) };
}

export async function reissueAdminEventTicket(eventId: string, ticketId: string, input: {
  reasonCode: "payment_settled" | "checked_in" | "refund_approved" | "fraud" | "duplicate_issue" | "holder_correction" | "admin_revoke" | "reissued" | "expired" | "other" | "buyer_cancelled";
  note?: string;
}): Promise<ReissueAdminTicketResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/tickets/${encodeURIComponent(ticketId)}/reissue`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify({ reasonCode: input.reasonCode, ...(input.note?.trim() ? { note: input.note.trim() } : {}) }),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const ticket = asRecord(data?.ticket) ?? asRecord(data?.newTicket) ?? data ?? undefined;
  return { status: "reissued", ...(ticket ? { ticket } : {}) };
}

export async function revokeAdminEventTicket(eventId: string, ticketId: string, input: {
  reasonCode: "payment_settled" | "checked_in" | "refund_approved" | "fraud" | "duplicate_issue" | "holder_correction" | "admin_revoke" | "reissued" | "expired" | "other" | "buyer_cancelled";
  note?: string;
}): Promise<RevokeAdminTicketResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/tickets/${encodeURIComponent(ticketId)}/revoke`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify({ reasonCode: input.reasonCode, ...(input.note?.trim() ? { note: input.note.trim() } : {}) }),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const ticket = asRecord(data?.ticket) ?? data ?? undefined;
  return { status: "revoked", ...(ticket ? { ticket } : {}) };
}

export async function getAdminEventOrder(eventId: string, orderId: string): Promise<AdminOrderDetailsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/orders/${encodeURIComponent(orderId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const order = asRecord(data?.order) ?? data;
  return order ? { status: "loaded", order } : { status: "error" };
}

export async function requestAdminOrderRefund(eventId: string, orderId: string, input: {
  amountMinor?: number;
  reason: string;
  ticketIds?: string[];
}): Promise<RequestAdminOrderRefundResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/orders/${encodeURIComponent(orderId)}/refunds`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify({
        ...(input.amountMinor === undefined ? {} : { amountMinor: input.amountMinor }),
        reason: input.reason,
        ...(input.ticketIds?.length ? { ticketIds: input.ticketIds } : {}),
      }),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const refund = asRecord(data?.refund) ?? data ?? undefined;
  return { status: "created", ...(refund ? { refund } : {}) };
}

export async function getAdminEventCoupons(eventId: string, filters: {
  status?: "active" | "disabled";
  page?: number;
  pageSize?: number;
}): Promise<AdminCouponsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  const query = new URLSearchParams();
  query.set("page", String(Math.max(1, Math.floor(filters.page ?? 1))));
  query.set("pageSize", String(Math.max(1, Math.floor(filters.pageSize ?? 25))));
  if (filters.status) query.set("status", filters.status);

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/coupons?${query}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const rawData = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(rawData);
  const coupons = Array.isArray(rawData)
    ? rawData
    : [data?.coupons, data?.items, data?.results, data?.rows, envelope?.coupons, envelope?.items].find(Array.isArray);
  if (!Array.isArray(coupons)) return { status: "error" };

  const pagination = asRecord(data?.pagination) ?? asRecord(data?.meta) ?? asRecord(envelope?.pagination) ?? asRecord(envelope?.meta) ?? data;
  const page = numeric(pagination, "page", "currentPage") ?? filters.page ?? 1;
  const pageSize = numeric(pagination, "pageSize", "limit", "perPage") ?? filters.pageSize ?? 25;
  const total = numeric(pagination, "total", "totalItems", "count") ?? coupons.length;
  const totalPages = numeric(pagination, "totalPages", "pages") ?? Math.max(1, Math.ceil(total / pageSize));
  return {
    status: "loaded",
    result: {
      coupons: coupons.flatMap((coupon): AdminCoupon[] => { const record = asRecord(coupon); return record ? [record] : []; }),
      page, pageSize, total, totalPages: Math.max(1, totalPages),
    },
  };
}

export async function getAdminEventEntitlementMatrix(eventId: string): Promise<AdminEntitlementMatrixResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/entitlements/matrix`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const matrix = asRecord(data?.matrix) ?? data;
  const rows = [matrix?.rows, matrix?.items, matrix?.matrixRows].find(Array.isArray);
  const passes = [matrix?.passes, matrix?.passTypes, matrix?.columns].find(Array.isArray);
  if (!rows || !passes) return { status: "error" };
  return {
    status: "loaded",
    matrix: {
      rows: rows.flatMap((row): Array<Record<string, unknown>> => { const record = asRecord(row); return record ? [record] : []; }),
      passes: passes.flatMap((pass): Array<Record<string, unknown>> => { const record = asRecord(pass); return record ? [record] : []; }),
    },
  };
}

export async function getAdminEventCoupon(eventId: string, couponId: string): Promise<AdminCouponDetailsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/coupons/${encodeURIComponent(couponId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const coupon = asRecord(data?.coupon) ?? data;
  return coupon ? { status: "loaded", coupon } : { status: "error" };
}

export async function updateAdminEventCoupon(eventId: string, couponId: string, input: {
  code?: string;
  description?: string | null;
  percentOff?: number | null;
  amountOffMinor?: number | null;
  maxRedemptions?: number | null;
  startsAt?: string | null;
  endsAt?: string | null;
  status?: "active" | "disabled";
}): Promise<UpdateAdminCouponResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/coupons/${encodeURIComponent(couponId)}`, {
      method: "PATCH",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify({ ...input, ...(input.code ? { code: input.code.toUpperCase() } : {}) }),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "COUPON_CODE_TAKEN" || response.status === 409) return { status: "coupon_code_taken" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const coupon = asRecord(data?.coupon) ?? data;
  return coupon ? { status: "updated", coupon } : { status: "updated" };
}

export async function createAdminEventCoupon(eventId: string, input: {
  code: string;
  description?: string | null;
  percentOff?: number | null;
  amountOffMinor?: number | null;
  maxRedemptions?: number | null;
  startsAt?: string | null;
  endsAt?: string | null;
  status?: "active" | "disabled";
}): Promise<CreateAdminCouponResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/coupons`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `${session.tokenType} ${session.accessToken}`,
      },
      body: JSON.stringify({ ...input, code: input.code.toUpperCase() }),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "COUPON_CODE_TAKEN" || response.status === 409) return { status: "coupon_code_taken" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const coupon = asRecord(data?.coupon) ?? data;
  return coupon ? { status: "created", coupon } : { status: "created" };
}

export async function deleteAdminEventCoupon(eventId: string, couponId: string): Promise<DeleteAdminCouponResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/coupons/${encodeURIComponent(couponId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "COUPON_IN_USE") return { status: "coupon_in_use" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  return { status: "deleted" };
}

export async function getAdminEvents(filters: {
  q?: string;
  status?: string;
  city?: string;
  from?: string;
  to?: string;
  organizationId?: string;
  page?: number;
  pageSize?: number;
}): Promise<AdminEventsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  const query = new URLSearchParams();
  for (const key of ["q", "status", "city", "from", "to", "organizationId"] as const) {
    const value = filters[key]?.trim();
    if (value) query.set(key, value);
  }
  query.set("page", String(Math.max(1, Math.floor(filters.page ?? 1))));
  query.set("pageSize", String(Math.min(100, Math.max(1, Math.floor(filters.pageSize ?? 10)))));

  let response: Response;
  try {
    response = await fetch(`/api/admin/events?${query.toString()}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const dataValue = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(dataValue);
  const events = Array.isArray(dataValue)
    ? dataValue
    : [data?.events, data?.items, data?.results, envelope?.events, envelope?.items].find(Array.isArray);
  if (!Array.isArray(events)) return { status: "error" };

  const pagination = asRecord(data?.pagination) ?? asRecord(data?.meta) ?? asRecord(envelope?.pagination) ?? asRecord(envelope?.meta) ?? data;
  const currentPage = numeric(pagination, "page", "currentPage") ?? filters.page ?? 1;
  const pageSize = numeric(pagination, "pageSize", "limit", "perPage") ?? filters.pageSize ?? 10;
  const total = numeric(pagination, "total", "totalItems", "count") ?? events.length;
  const totalPages = numeric(pagination, "totalPages", "pages") ?? Math.max(1, Math.ceil(total / pageSize));
  const countsRecord = asRecord(data?.statusCounts) ?? asRecord(envelope?.statusCounts);
  const statusCounts = emptyCounts();
  for (const key of Object.keys(statusCounts) as Array<keyof EventStatusCounts>) {
    statusCounts[key] = numeric(countsRecord, key) ?? 0;
  }

  return {
    status: "loaded",
    result: {
      events: events.flatMap((event): AdminEvent[] => {
        const record = asRecord(event);
        return record ? [record] : [];
      }),
      page: currentPage,
      pageSize,
      total,
      totalPages: Math.max(1, totalPages),
      statusCounts,
    },
  };
}

export async function createAdminEvent(input: Record<string, unknown>): Promise<CreateAdminEventResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch("/api/admin/events", {
      method: "POST",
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

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "UNKNOWN_INTEREST") return { status: "unknown_interest" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? envelope;
  const createdEvent = asRecord(data?.event) ?? data;
  return createdEvent ? {
    status: "created",
    event: createdEvent,
    interests: Array.isArray(data?.interests) ? data.interests : Array.isArray(createdEvent.interests) ? createdEvent.interests : [],
    interestIds: Array.isArray(data?.interestIds) ? data.interestIds.filter((id): id is string => typeof id === "string") : Array.isArray(createdEvent.interestIds) ? createdEvent.interestIds.filter((id): id is string => typeof id === "string") : [],
  } : { status: "error" };
}

export async function getAdminEventDetails(eventId: string): Promise<AdminEventDetailsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  if (!data) return { status: "error" };
  const event = asRecord(data.event) ?? data;
  return {
    status: "loaded",
    details: {
      event,
      permissions: Array.isArray(data.permissions) ? data.permissions : Array.isArray(event.permissions) ? event.permissions : [],
      readiness: data.readiness ?? event.readiness ?? null,
      venues: Array.isArray(data.venues) ? data.venues : Array.isArray(event.venues) ? event.venues : [],
      versionHistory: Array.isArray(data.versionHistory) ? data.versionHistory.slice(0, 5) : Array.isArray(event.versionHistory) ? event.versionHistory.slice(0, 5) : [],
      interests: Array.isArray(data.interests) ? data.interests : Array.isArray(event.interests) ? event.interests : [],
      interestIds: Array.isArray(data.interestIds) ? data.interestIds.filter((id): id is string => typeof id === "string") : Array.isArray(event.interestIds) ? event.interestIds.filter((id): id is string => typeof id === "string") : [],
    },
  };
}

export async function getAdminEventVersions(eventId: string): Promise<AdminEventVersionsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/versions`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const rawData = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(rawData);
  const versions = Array.isArray(rawData)
    ? rawData
    : Array.isArray(data?.versions)
      ? data.versions
      : Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data?.results)
          ? data.results
          : [];
  return { status: "loaded", versions };
}

export async function updateAdminEvent(eventId: string, input: Record<string, unknown>): Promise<UpdateAdminEventResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}`, {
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

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (["EVENT_ARCHIVED", "ARCHIVED_READ_ONLY"].includes(code)) return { status: "archived_read_only" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "EVENT_LOCKED" || response.status === 409) return { status: "event_locked" };
    if (code === "UNKNOWN_INTEREST") return { status: "unknown_interest" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const event = asRecord(data?.event) ?? data ?? {};
  return {
    status: "updated",
    event,
    interests: Array.isArray(data?.interests) ? data.interests : Array.isArray(event.interests) ? event.interests : [],
    interestIds: Array.isArray(data?.interestIds) ? data.interestIds.filter((id): id is string => typeof id === "string") : Array.isArray(event.interestIds) ? event.interestIds.filter((id): id is string => typeof id === "string") : [],
  };
}

export async function getAdminEventReadiness(eventId: string): Promise<AdminEventReadinessResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/readiness`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  if (!data) return { status: "error" };
  const checks = Array.isArray(data.checks) ? data.checks.flatMap((item): AdminEventReadiness["checks"] => {
    const check = asRecord(item);
    return check ? [{ key: check.key, ok: check.ok, severity: check.severity, message: check.message }] : [];
  }) : [];
  const passed = numeric(data, "passed") ?? checks.filter((check) => check.ok === true).length;
  return {
    status: "loaded",
    readiness: {
      ready: data.ready === true,
      passed,
      total: numeric(data, "total") ?? checks.length,
      blocking: data.blocking ?? 0,
      warnings: data.warnings ?? 0,
      checks,
    },
  };
}

export async function getAdminEventRooms(eventId: string): Promise<AdminEventRoomsResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/rooms`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const rawData = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(rawData);
  const rooms = Array.isArray(rawData)
    ? rawData
    : Array.isArray(data?.rooms)
      ? data.rooms
      : Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data?.results)
          ? data.results
          : [];
  return { status: "loaded", rooms };
}

export async function getAdminEventTracks(eventId: string): Promise<AdminEventTracksResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/tracks`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const rawData = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(rawData);
  const tracks = Array.isArray(rawData)
    ? rawData
    : Array.isArray(data?.tracks)
      ? data.tracks
      : Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data?.results)
          ? data.results
          : [];
  return { status: "loaded", tracks };
}

export async function getAdminEventVenues(eventId: string): Promise<AdminEventVenuesResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/venues`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const rawData = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(rawData);
  const venues = Array.isArray(rawData)
    ? rawData
    : Array.isArray(data?.venues)
      ? data.venues
      : Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data?.results)
          ? data.results
          : [];
  return { status: "loaded", venues };
}

export async function getAdminEventZones(eventId: string): Promise<AdminEventZonesResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/zones`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const rawData = envelope?.data ?? envelope?.result ?? payload;
  const data = asRecord(rawData);
  const zones = Array.isArray(rawData)
    ? rawData
    : Array.isArray(data?.zones)
      ? data.zones
      : Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data?.results)
          ? data.results
          : [];
  return { status: "loaded", zones };
}

export async function getAdminEventZone(eventId: string, zoneId: string): Promise<AdminEventZoneResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/zones/${encodeURIComponent(zoneId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const zone = asRecord(data?.zone) ?? data ?? asRecord(payload);
  return zone ? { status: "loaded", zone } : { status: "error" };
}

export async function updateAdminEventZone(eventId: string, zoneId: string, zone: {
  code: string;
  name: { en: string | null; ar: string | null };
  floor: string | null;
  sortOrder: number;
}): Promise<UpdateAdminEventZoneResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/zones/${encodeURIComponent(zoneId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(zone),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const updated = asRecord(data?.zone) ?? data ?? { ...zone, id: zoneId };
  return { status: "updated", zone: updated };
}

export async function createAdminEventZone(eventId: string, zone: {
  code: string;
  name: { en: string | null; ar: string | null };
  floor?: string | null;
  sortOrder?: number;
  venueId: string;
}): Promise<CreateAdminEventZoneResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/zones`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(zone),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  return { status: "created", zone: data?.zone ?? data ?? { ...zone } };
}

export async function deleteAdminEventZone(eventId: string, zoneId: string): Promise<DeleteAdminEventZoneResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/zones/${encodeURIComponent(zoneId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  if (response.ok) return { status: "removed" };
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const code = errorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
  return { status: "error" };
}

export async function createAdminEventVenue(eventId: string, venue: Record<string, unknown>): Promise<CreateAdminEventVenueResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/venues`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(venue),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  return { status: "created", venue: data?.venue ?? data ?? venue };
}

export async function deleteAdminEventVenue(eventId: string, venueId: string): Promise<DeleteAdminEventVenueResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/venues/${encodeURIComponent(venueId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  if (response.ok) return { status: "removed" };
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const code = errorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
  return { status: "error" };
}

export async function getAdminEventVenue(eventId: string, venueId: string): Promise<AdminEventVenueResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/venues/${encodeURIComponent(venueId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const venue = asRecord(data?.venue) ?? data ?? asRecord(payload);
  return venue ? { status: "loaded", venue } : { status: "error" };
}

export async function updateAdminEventVenue(eventId: string, venueId: string, venue: Record<string, unknown>): Promise<UpdateAdminEventVenueResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/venues/${encodeURIComponent(venueId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(venue),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const updated = asRecord(data?.venue) ?? data ?? { ...venue, id: venueId };
  return { status: "updated", venue: updated };
}

export async function createAdminEventTrack(eventId: string, track: {
  name: { en: string | null; ar: string | null };
  color?: string | null;
  sortOrder?: number;
}): Promise<CreateAdminEventTrackResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/tracks`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(track),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  return { status: "created", track: data?.track ?? data ?? { ...track } };
}

export async function deleteAdminEventTrack(eventId: string, trackId: string): Promise<DeleteAdminEventTrackResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/tracks/${encodeURIComponent(trackId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  if (response.ok) return { status: "removed" };
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const code = errorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
  return { status: "error" };
}

export async function getAdminEventTrack(eventId: string, trackId: string): Promise<AdminEventTrackResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/tracks/${encodeURIComponent(trackId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const track = asRecord(data?.track) ?? data ?? asRecord(payload);
  return track ? { status: "loaded", track } : { status: "error" };
}

export async function updateAdminEventTrack(eventId: string, trackId: string, track: {
  name: { en: string | null; ar: string | null };
  color: string | null;
  sortOrder: number;
}): Promise<UpdateAdminEventTrackResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/tracks/${encodeURIComponent(trackId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(track),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const updated = asRecord(data?.track) ?? data ?? { ...track, id: trackId };
  return { status: "updated", track: updated };
}

export async function createAdminEventRoom(eventId: string, room: {
  name: { en: string | null; ar: string | null };
  zoneId?: string | null;
  venueId: string;
  capacity?: number | null;
  floorLabel?: string | null;
  walkingMinutesFromGate?: Record<string, number>;
  sortOrder?: number;
}): Promise<CreateAdminEventRoomResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/rooms`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(room),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  return { status: "created", room: data?.room ?? data ?? payload };
}

export async function deleteAdminEventRoom(eventId: string, roomId: string): Promise<DeleteAdminEventRoomResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/rooms/${encodeURIComponent(roomId)}`, {
      method: "DELETE",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  if (response.ok) return { status: "removed" };
  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const code = errorCode(payload);
  if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
  if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
  if (response.status === 404) return { status: "no_event_role" };
  if (response.status === 403) return { status: "forbidden" };
  if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
  return { status: "error" };
}

export async function getAdminEventRoom(eventId: string, roomId: string): Promise<AdminEventRoomResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/rooms/${encodeURIComponent(roomId)}`, {
      method: "GET",
      headers: { Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const room = asRecord(data?.room) ?? data ?? asRecord(payload);
  return room ? { status: "loaded", room } : { status: "error" };
}

export async function updateAdminEventRoom(eventId: string, roomId: string, room: {
  name?: { en: string | null; ar: string | null };
  zoneId?: string | null;
  venueId?: string;
  capacity?: number | null;
  floorLabel?: string | null;
  walkingMinutesFromGate?: Record<string, number>;
  sortOrder?: number;
}): Promise<UpdateAdminEventRoomResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/rooms/${encodeURIComponent(roomId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify(room),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const envelope = asRecord(payload);
  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const updated = asRecord(data?.room) ?? data ?? { ...room, id: roomId };
  return { status: "updated", room: updated };
}

export async function updateAdminEventStatus(eventId: string, to: AdminEventStatus, note?: string): Promise<UpdateAdminEventStatusResult> {
  const session = await getFreshAuthSession();
  if (!session) return { status: "not_signed_in" };

  let response: Response;
  try {
    response = await fetch(`/api/admin/events/${encodeURIComponent(eventId)}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `${session.tokenType} ${session.accessToken}` },
      body: JSON.stringify({ to, ...(note?.trim() ? { note: note.trim() } : {}) }),
      cache: "no-store",
    });
  } catch {
    return { status: "service_unavailable" };
  }

  let payload: unknown;
  try { payload = await response.json(); } catch { payload = undefined; }
  const envelope = asRecord(payload);
  const error = asRecord(envelope?.error);
  const errorData = asRecord(error?.details) ?? asRecord(error?.data);
  const failingChecks = Array.isArray(envelope?.checks)
    ? envelope.checks
    : Array.isArray(error?.checks)
      ? error.checks
      : Array.isArray(errorData?.checks)
        ? errorData.checks
        : [];

  if (!response.ok) {
    const code = errorCode(payload);
    if (code === "API_NOT_CONFIGURED") return { status: "not_configured" };
    if (code === "PUBLISH_BLOCKED") return { status: "publish_blocked", checks: failingChecks };
    if (code === "INVALID_STATUS_TRANSITION") return { status: "invalid_transition" };
    if (response.status === 401 || code === "SESSION_EXPIRED" || code === "SESSION_REVOKED") return { status: "session_expired" };
    if (response.status === 404) return { status: "no_event_role" };
    if (response.status === 403) return { status: "forbidden" };
    if (code === "VALIDATION_FAILED" || response.status === 400 || response.status === 422) return { status: "validation_error" };
    if (code === "AUTH_SERVICE_UNAVAILABLE" || [502, 503, 504].includes(response.status)) return { status: "service_unavailable" };
    return { status: "error" };
  }

  const data = asRecord(envelope?.data) ?? asRecord(envelope?.result) ?? envelope;
  const event = asRecord(data?.event) ?? data ?? { status: to };
  return {
    status: "updated",
    event,
    interests: Array.isArray(data?.interests) ? data.interests : Array.isArray(event.interests) ? event.interests : [],
    interestIds: Array.isArray(data?.interestIds) ? data.interestIds.filter((id): id is string => typeof id === "string") : Array.isArray(event.interestIds) ? event.interestIds.filter((id): id is string => typeof id === "string") : [],
  };
}
