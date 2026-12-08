"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ActionButton } from "../components/action-button";
import { useGlobalPageSearch } from "../components/toolbar-search";
import { approveAdminEventRefund, createAdminEventCoupon, createAdminEventPass, deleteAdminEventCoupon, deleteAdminEventPass, getAdminEventCoupon, getAdminEventCoupons, getAdminEventEntitlementMatrix, getAdminEventOrder, getAdminEventOrders, getAdminEventPass, getAdminEventPassHistory, getAdminEventPasses, getAdminEventRefund, getAdminEventRefunds, rejectAdminEventRefund, reissueAdminEventTicket, replaceAdminEventPassEntitlements, requestAdminOrderRefund, revokeAdminEventTicket, updateAdminEventCoupon, updateAdminEventPass, updateAdminEventPassQuota, type AdminCoupon, type AdminEntitlementMatrix, type AdminOrder, type AdminPass } from "../services/events-service";

type Pass = { id: string; name: string; price: string; sold: number; quota: number | null; seatsLeft: string; days: string; zones: string; benefits: string; status: "draft" | "on_sale" | "paused" | "sold_out" | "archived" };
type Order = { id: string; resourceId: string; buyer: string; items: string; amount: string; payment: string; tickets: string; created: string; pass: string; passTypeId: string };
type RefundRequest = { id: string; resourceId: string; order: string; buyer: string; amount: string; requester: string; step: "Owner approval" | "Gateway"; status: "Awaiting approval" | "Gateway pending" | "Refunded" | "Rejected" | "Failed" };

function refundStatusLabel(value: unknown): RefundRequest["status"] {
  const status = orderText(value, "awaiting_approval").toLowerCase().replaceAll(" ", "_");
  return ({ awaiting_approval: "Awaiting approval", gateway_pending: "Gateway pending", refunded: "Refunded", rejected: "Rejected", failed: "Failed" } as Record<string, RefundRequest["status"]))[status] ?? "Awaiting approval";
}

function refundRow(value: AdminOrder): RefundRequest {
  const rawOrder = value.order && typeof value.order === "object" ? value.order as Record<string, unknown> : {};
  const rawRequester = value.requestedBy && typeof value.requestedBy === "object" ? value.requestedBy as Record<string, unknown> : {};
  const status = refundStatusLabel(value.status);
  return {
    id: orderText(value.refundNumber ?? value.requestNumber ?? value.number ?? value.id, "—"),
    resourceId: orderText(value.id, ""),
    order: orderText(value.orderNumber ?? rawOrder.orderNumber ?? rawOrder.number ?? value.orderId ?? rawOrder.id, "—"),
    buyer: orderText(value.buyerName ?? value.fullName ?? (value.buyer && typeof value.buyer === "object" ? (value.buyer as Record<string, unknown>).fullName : value.buyer), "—"),
    amount: orderText(value.amountFormatted ?? value.amount ?? value.amountMinor, "—"),
    requester: orderText(value.requestedByName ?? rawRequester.fullName ?? rawRequester.name ?? value.requester, "—"),
    step: status === "Awaiting approval" ? "Owner approval" : "Gateway",
    status,
  };
}

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>;
}

function couponValue(coupon: AdminCoupon, key: string, fallback = "—"): string {
  const value = coupon[key];
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number") return String(value);
  return fallback;
}

function orderText(value: unknown, fallback = "—"): string {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const item = value as Record<string, unknown>;
    const primary = item.name ?? item.label ?? item.title ?? item.fullName ?? item.email ?? item.formatted ?? item.summary ?? item.status ?? item.gatewayStatus ?? item.invoiceNumber ?? item.number ?? item.code ?? item.id ?? item.en;
    if (primary !== undefined) return orderText(primary, fallback);
    const parts = Object.entries(item).filter(([, nested]) => nested === null || ["string", "number", "boolean"].includes(typeof nested)).map(([key, nested]) => `${orderFieldLabel(key)}: ${orderText(nested)}`);
    return parts.join(" · ") || fallback;
  }
  return fallback;
}

function orderRow(order: AdminOrder, index: number): Order {
  const buyerValue = order.buyer ?? order.customer ?? order.attendee ?? order.user;
  const buyer = buyerValue && typeof buyerValue === "object" && !Array.isArray(buyerValue)
    ? orderText((buyerValue as Record<string, unknown>).fullName ?? (buyerValue as Record<string, unknown>).name ?? (buyerValue as Record<string, unknown>).email)
    : orderText(buyerValue ?? order.buyerName ?? order.customerName ?? order.email);
  const rawItems = order.itemsSummary ?? order.items ?? order.lineItems ?? order.lines;
  const items = typeof rawItems === "string"
    ? rawItems
    : Array.isArray(rawItems)
      ? rawItems.map((raw) => {
        const item = raw && typeof raw === "object" ? raw as Record<string, unknown> : {};
        const quantity = item.quantity ?? item.count ?? 1;
        const name = orderText(item.passType ?? item.pass ?? item.name ?? item.title, "Ticket");
        return `${quantity} × ${name}`;
      }).join(", ") || "—"
      : orderText(rawItems);
  const amountValue = order.amount ?? order.totalAmount ?? order.amountFormatted ?? order.total;
  const amountRecord = amountValue && typeof amountValue === "object" && !Array.isArray(amountValue) ? amountValue as Record<string, unknown> : null;
  const amount = amountRecord
    ? orderText(amountRecord.formatted ?? amountRecord.display ?? amountRecord.amount, "—")
    : typeof amountValue === "number" && typeof order.currency === "string" ? `${order.currency} ${amountValue.toLocaleString()}` : orderText(amountValue);
  const rawStatus = orderText(order.paymentStatus ?? order.status, "pending").toLowerCase().replaceAll(" ", "_");
  const payment = ({ partially_refunded: "Partially refunded", cancelled: "Cancelled" } as Record<string, string>)[rawStatus]
    ?? rawStatus.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  const createdRaw = order.createdAt ?? order.placedAt ?? order.created ?? order.paidAt;
  const createdDate = typeof createdRaw === "string" ? new Date(createdRaw) : null;
  const created = createdDate && !Number.isNaN(createdDate.getTime()) ? createdDate.toLocaleDateString() : orderText(createdRaw);
  const firstItem = Array.isArray(rawItems) && rawItems[0] && typeof rawItems[0] === "object" ? rawItems[0] as Record<string, unknown> : {};
  const passRecord = firstItem.passType && typeof firstItem.passType === "object" ? firstItem.passType as Record<string, unknown> : {};
  return {
    id: orderText(order.orderNumber ?? order.number ?? order.code ?? order.id ?? order.orderId, `Order ${index + 1}`),
    resourceId: orderText(order.id ?? order.orderId ?? order.orderNumber ?? order.number, ""),
    buyer,
    items,
    amount,
    payment,
    tickets: orderText(order.ticketsSummary ?? order.ticketSummary ?? order.tickets, "Not issued"),
    created,
    pass: orderText(firstItem.passType ?? firstItem.pass ?? firstItem.passName ?? firstItem.name ?? passRecord.name, "—"),
    passTypeId: orderText(order.passTypeId ?? firstItem.passTypeId ?? passRecord.id, ""),
  };
}

function orderRecords(value: unknown): Array<Record<string, unknown>> {
  if (Array.isArray(value)) return value.flatMap((item) => item && typeof item === "object" && !Array.isArray(item) ? [item as Record<string, unknown>] : []);
  return value && typeof value === "object" ? [value as Record<string, unknown>] : [];
}

function orderFieldLabel(value: string): string {
  return value.replaceAll(/([A-Z])/g, " $1").replaceAll("_", " ").replace(/^\w/, (letter) => letter.toUpperCase());
}

function passValue(value: unknown, fallback = "—"): string {
  if (Array.isArray(value)) return value.map((item) => orderText(item, "")).filter(Boolean).join(", ") || fallback;
  return orderText(value, fallback);
}

function passRow(pass: AdminPass, index: number): Pass {
  const sold = Number(pass.sold ?? pass.soldCount ?? pass.quantitySold ?? 0);
  const rawQuota = pass.quota ?? pass.capacity ?? pass.totalSeats;
  const quota = rawQuota == null ? null : Number(rawQuota);
  const rawStatus = passValue(pass.status, "draft").toLowerCase().replaceAll(" ", "_");
  const status = (["draft", "on_sale", "paused", "sold_out", "archived"].includes(rawStatus) ? rawStatus : "draft") as Pass["status"];
  const rawPrice = pass.price ?? pass.priceFormatted ?? pass.amount;
  return {
    id: passValue(pass.id ?? pass.passTypeId, `pass-${index}`),
    name: passValue(pass.name ?? pass.title ?? pass.label, "Untitled pass"),
    price: rawPrice !== undefined ? passValue(rawPrice) : pass.priceMinor !== undefined ? `${passValue(pass.currency, "EGP")} ${passValue(pass.priceMinor)} minor` : "—",
    sold: Number.isFinite(sold) ? sold : 0,
    quota: Number.isFinite(quota) ? quota : 0,
    seatsLeft: passValue(pass.seatsLeft ?? pass.remainingSeats ?? (quota !== null && Number.isFinite(quota - sold) ? quota - sold : undefined)),
    days: passValue(pass.days ?? pass.daySummary ?? pass.validDays),
    zones: passValue(pass.zones ?? pass.zoneSummary),
    benefits: passValue(pass.benefits ?? pass.benefitSummary),
    status,
  };
}

function passStatusLabel(status: Pass["status"]): string {
  return ({ draft: "Draft", on_sale: "On sale", paused: "Paused", sold_out: "Sold out", archived: "Archived" })[status];
}

function emptyPassDraft() {
  return {
    key: "", nameEn: "", nameAr: "", descriptionEn: "", descriptionAr: "", priceMinor: "0", currency: "EGP", quota: "",
    status: "draft" as Pass["status"], applicationRequired: false, allocated: false, days: "1", benefitsEn: "", benefitsAr: "",
    upgradeEn: "", upgradeAr: "", meetingEligible: false, allowReentry: false, popular: false, maxPerOrder: "10", gate: "",
    saleStartsAt: "", saleEndsAt: "", sortOrder: "0",
  };
}

function couponDate(value: unknown): string {
  if (typeof value !== "string" || !value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

function couponDateTimeInput(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

function matrixLabel(item: Record<string, unknown>): string {
  for (const key of ["label", "name", "title", "key", "code", "id"]) {
    const value = item[key];
    if (typeof value === "string" && value.trim()) return value.trim();
    if (value && typeof value === "object" && !Array.isArray(value)) {
      const localized = value as Record<string, unknown>;
      const label = localized.en ?? localized.ar;
      if (typeof label === "string" && label.trim()) return label.trim();
    }
  }
  return "—";
}

function matrixCell(row: Record<string, unknown>, pass: Record<string, unknown>, index: number): { label: string; denied: boolean } {
  const id = typeof pass.id === "string" ? pass.id : typeof pass.passTypeId === "string" ? pass.passTypeId : "";
  const key = typeof pass.key === "string" ? pass.key : typeof pass.code === "string" ? pass.code : "";
  const rawCells = row.cells ?? row.values ?? row.entitlements;
  const cells = rawCells && typeof rawCells === "object" ? rawCells as Record<string, unknown> : null;
  const cell = Array.isArray(rawCells) ? rawCells[index] : cells ? cells[id] ?? cells[key] ?? (id ? undefined : cells[String(index)]) : row[id] ?? row[key];
  const cellRecord = cell && typeof cell === "object" && !Array.isArray(cell) ? cell as Record<string, unknown> : null;
  const access = cellRecord ? cellRecord.access : cell;
  const quota = cellRecord?.quota;
  let accessLabel: string;
  if (access === true) accessLabel = "?";
  else if (access === false || access == null) accessLabel = "—";
  else accessLabel = String(access);
  const quotaLabel = typeof quota === "number" || typeof quota === "string" ? ` · ${quota}` : "";
  return { label: `${accessLabel}${quotaLabel}`, denied: access === false || access == null || access === "none" || access === "denied" };
}

export default function TicketsClient() {
  const router = useRouter();
  const [passes, setPasses] = useState<Pass[]>([]);
  const [passesLoading, setPassesLoading] = useState(false);
  const [passesError, setPassesError] = useState("");
  const [passesRefresh, setPassesRefresh] = useState(0);
  const [deletingPassId, setDeletingPassId] = useState("");
  const [selectedPassId, setSelectedPassId] = useState("");
  const [passDetails, setPassDetails] = useState<AdminPass | null>(null);
  const [passDetailsLoading, setPassDetailsLoading] = useState(false);
  const [passDetailsError, setPassDetailsError] = useState("");
  const [passHistory, setPassHistory] = useState<AdminPass[]>([]);
  const [passHistoryLoading, setPassHistoryLoading] = useState(false);
  const [passHistoryError, setPassHistoryError] = useState("");
  const [passEditing, setPassEditing] = useState(false);
  const [passSaving, setPassSaving] = useState(false);
  const [passEditNameEn, setPassEditNameEn] = useState("");
  const [passEditNameAr, setPassEditNameAr] = useState("");
  const [passEditPrice, setPassEditPrice] = useState("");
  const [passEditCurrency, setPassEditCurrency] = useState("EGP");
  const [passEditStatus, setPassEditStatus] = useState<Pass["status"]>("draft");
  const [passEditDays, setPassEditDays] = useState("1");
  const [passEditBenefits, setPassEditBenefits] = useState("[]");
  const [passEditNote, setPassEditNote] = useState("");
  const [passRulesJson, setPassRulesJson] = useState("[]");
  const [passRulesNote, setPassRulesNote] = useState("");
  const [passRulesSaving, setPassRulesSaving] = useState(false);
  const [passRulesError, setPassRulesError] = useState("");
  const [passQuotaDraft, setPassQuotaDraft] = useState("");
  const [passQuotaNote, setPassQuotaNote] = useState("");
  const [passQuotaSaving, setPassQuotaSaving] = useState(false);
  const [passQuotaError, setPassQuotaError] = useState("");
  const [tab, setTab] = useState<"Pass types" | "Orders" | "Refund requests" | "Discount codes">("Pass types");
  const [search, setSearch] = useState("");
  useGlobalPageSearch(setSearch);
  const [status, setStatus] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [orderPassFilter, setOrderPassFilter] = useState("All");
  const [orderFrom, setOrderFrom] = useState("");
  const [orderTo, setOrderTo] = useState("");
  const [orderPage, setOrderPage] = useState(1);
  const [ordersResult, setOrdersResult] = useState<{ orders: AdminOrder[]; total: number; totalPages: number; page: number; counters: Record<string, unknown> } | null>(null);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [ordersPageRefresh, setOrdersPageRefresh] = useState(0);
  const ordersPageSize = 25;
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [orderDetails, setOrderDetails] = useState<AdminOrder | null>(null);
  const [orderDetailsLoading, setOrderDetailsLoading] = useState(false);
  const [orderDetailsError, setOrderDetailsError] = useState("");
  const [reissueTicketId, setReissueTicketId] = useState("");
  const [ticketActionMode, setTicketActionMode] = useState<"reissue" | "revoke">("reissue");
  const [reissueReasonCode, setReissueReasonCode] = useState<"payment_settled" | "checked_in" | "refund_approved" | "fraud" | "duplicate_issue" | "holder_correction" | "admin_revoke" | "reissued" | "expired" | "other" | "buyer_cancelled">("holder_correction");
  const [reissueNote, setReissueNote] = useState("");
  const [reissueLoading, setReissueLoading] = useState(false);
  const [reissueError, setReissueError] = useState("");
  const [showOrderRefundForm, setShowOrderRefundForm] = useState(false);
  const [orderRefundSaving, setOrderRefundSaving] = useState(false);
  const [orderRefundAmount, setOrderRefundAmount] = useState("");
  const [orderRefundReason, setOrderRefundReason] = useState("");
  const [orderRefundTicketIds, setOrderRefundTicketIds] = useState<string[]>([]);
  const [orderRefundError, setOrderRefundError] = useState("");
  const [refundBucket, setRefundBucket] = useState<RefundRequest["status"] | "All">("All");
  const [refundStatus, setRefundStatus] = useState("All");
  const [showRefundInfo, setShowRefundInfo] = useState(true);
  const [refundRows, setRefundRows] = useState<RefundRequest[]>([]);
  const [refundMenu, setRefundMenu] = useState("");
  const [selectedRefundId, setSelectedRefundId] = useState("");
  const [refundDetails, setRefundDetails] = useState<AdminOrder | null>(null);
  const [refundDetailsLoading, setRefundDetailsLoading] = useState(false);
  const [refundDetailsError, setRefundDetailsError] = useState("");
  const [refundApprovalLoading, setRefundApprovalLoading] = useState(false);
  const [refundApprovalError, setRefundApprovalError] = useState("");
  const [refundRejectionOpen, setRefundRejectionOpen] = useState(false);
  const [refundRejectionNote, setRefundRejectionNote] = useState("");
  const [refundRejectionLoading, setRefundRejectionLoading] = useState(false);
  const [refundRejectionError, setRefundRejectionError] = useState("");
  const [refundPageRefresh, setRefundPageRefresh] = useState(0);
  const [refundLoading, setRefundLoading] = useState(false);
  const [refundError, setRefundError] = useState("");
  const [refundTotal, setRefundTotal] = useState(0);
  const [refundTotalPages, setRefundTotalPages] = useState(1);
  const [refundCounters, setRefundCounters] = useState<Record<string, unknown>>({});
  const [refundPage, setRefundPage] = useState(1);
  const refundsPerPage = 25;
  const [refundFrom, setRefundFrom] = useState("");
  const [refundTo, setRefundTo] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [passSaving, setPassSaving] = useState(false);
  const [passDraft, setPassDraft] = useState(emptyPassDraft);
  const [error, setError] = useState("");
  const [entitlementMatrix, setEntitlementMatrix] = useState<AdminEntitlementMatrix | null>(null);
  const [entitlementMatrixLoading, setEntitlementMatrixLoading] = useState(false);
  const [entitlementMatrixError, setEntitlementMatrixError] = useState("");
  const [notice, setNotice] = useState("");
  const [eventId, setEventId] = useState("");
  const [couponStatus, setCouponStatus] = useState("All");
  const [couponPage, setCouponPage] = useState(1);
  const [couponRefresh, setCouponRefresh] = useState(0);
  const [couponResult, setCouponResult] = useState<{ coupons: AdminCoupon[]; total: number; totalPages: number } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [deletingCouponId, setDeletingCouponId] = useState("");
  const [couponError, setCouponError] = useState("");
  const [selectedCouponId, setSelectedCouponId] = useState("");
  const [couponDetails, setCouponDetails] = useState<AdminCoupon | null>(null);
  const [couponDetailsLoading, setCouponDetailsLoading] = useState(false);
  const [couponDetailsError, setCouponDetailsError] = useState("");
  const [couponEditing, setCouponEditing] = useState(false);
  const [couponUpdating, setCouponUpdating] = useState(false);
  const [couponEditCode, setCouponEditCode] = useState("");
  const [couponEditDescription, setCouponEditDescription] = useState("");
  const [couponEditDiscountType, setCouponEditDiscountType] = useState<"percent" | "amount">("percent");
  const [couponEditPercent, setCouponEditPercent] = useState("");
  const [couponEditAmount, setCouponEditAmount] = useState("");
  const [couponEditMaxRedemptions, setCouponEditMaxRedemptions] = useState("");
  const [couponEditStartsAt, setCouponEditStartsAt] = useState("");
  const [couponEditEndsAt, setCouponEditEndsAt] = useState("");
  const [couponEditStatus, setCouponEditStatus] = useState<"active" | "disabled">("active");
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [couponSaving, setCouponSaving] = useState(false);
  const [couponFormError, setCouponFormError] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponDescription, setCouponDescription] = useState("");
  const [couponDiscountType, setCouponDiscountType] = useState<"percent" | "amount">("percent");
  const [couponPercent, setCouponPercent] = useState("");
  const [couponAmount, setCouponAmount] = useState("");
  const [couponMaxRedemptions, setCouponMaxRedemptions] = useState("");
  const [couponStartsAt, setCouponStartsAt] = useState("");
  const [couponEndsAt, setCouponEndsAt] = useState("");
  const [couponCreateStatus, setCouponCreateStatus] = useState<"active" | "disabled">("active");
  const couponPageSize = 25;
  useEffect(() => {
    setEventId(window.sessionStorage.getItem("tx-events-active-event-id") ?? "");
  }, []);
  useEffect(() => { setCouponPage(1); }, [search]);
  useEffect(() => { setOrderPage(1); }, [eventId, orderFrom, orderPassFilter, orderTo, paymentFilter, search]);
  useEffect(() => {
    if (tab !== "Orders") return;
    if (!eventId) {
      setOrdersResult(null);
      setOrdersError("Choose an event before viewing its orders.");
      setOrdersLoading(false);
      return;
    }
    let active = true;
    setOrdersLoading(true);
    getAdminEventOrders(eventId, {
      page: orderPage,
      pageSize: ordersPageSize,
      status: paymentFilter === "All" ? undefined : paymentFilter as "pending" | "paid" | "failed" | "cancelled" | "refunded" | "partially_refunded",
      passTypeId: orderPassFilter === "All" ? undefined : orderPassFilter,
      from: orderFrom ? new Date(`${orderFrom}T00:00:00`).toISOString() : undefined,
      to: orderTo ? new Date(`${orderTo}T23:59:59.999`).toISOString() : undefined,
      q: search.trim().slice(0, 100) || undefined,
    }).then((result) => {
      if (!active) return;
      if (result.status === "loaded") {
        setOrdersResult(result.result);
        setOrdersError("");
      } else {
        const messages: Record<string, string> = {
          not_signed_in: "Sign in to view orders.",
          session_expired: "Your session expired. Sign in again.",
          no_event_role: "You do not have access to this event.",
          forbidden: "Your role does not allow you to view orders.",
          validation_error: "The order filters are invalid.",
          not_configured: "The API is not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t reach the order service. Please try again.",
          error: "We couldn’t load orders. Please try again.",
        };
        setOrdersResult(null);
        setOrdersError(messages[result.status]);
      }
      setOrdersLoading(false);
    }).catch(() => {
      if (!active) return;
      setOrdersResult(null);
      setOrdersError("We couldn’t load orders. Please try again.");
      setOrdersLoading(false);
    });
    return () => { active = false; };
  }, [eventId, orderFrom, orderPage, orderPassFilter, orderTo, ordersPageRefresh, paymentFilter, search, tab]);
  useEffect(() => {
    if (tab !== "Refund requests") return;
    if (!eventId) {
      setRefundRows([]);
      setRefundError("Choose an event before viewing refund requests.");
      setRefundLoading(false);
      return;
    }
    let active = true;
    const selectedStatus = refundStatus === "All" ? refundBucket : refundStatus;
    const statusMap: Record<string, "awaiting_approval" | "gateway_pending" | "refunded" | "rejected" | "failed"> = {
      "Awaiting approval": "awaiting_approval", "Gateway pending": "gateway_pending", Refunded: "refunded", Rejected: "rejected", Failed: "failed",
    };
    setRefundLoading(true);
    getAdminEventRefunds(eventId, {
      page: refundPage,
      pageSize: refundsPerPage,
      status: statusMap[selectedStatus],
      q: search,
      from: refundFrom ? new Date(`${refundFrom}T00:00:00`).toISOString() : undefined,
      to: refundTo ? new Date(`${refundTo}T23:59:59.999`).toISOString() : undefined,
    }).then((result) => {
      if (!active) return;
      if (result.status === "loaded") {
        setRefundRows(result.result.requests.map(refundRow));
        setRefundTotal(result.result.total);
        setRefundTotalPages(result.result.totalPages);
        setRefundCounters(result.result.counters);
        setRefundError("");
      } else {
        const messages: Record<string, string> = {
          not_signed_in: "Sign in to view refund requests.", session_expired: "Your session expired. Sign in again.",
          no_event_role: "You do not have access to this event.", forbidden: "Your role does not allow viewing refund requests.",
          validation_error: "The refund request filters are invalid.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t reach the refund service. Please try again.", error: "We couldn’t load refund requests. Please try again.",
        };
        setRefundRows([]);
        setRefundTotal(0);
        setRefundCounters({});
        setRefundError(messages[result.status]);
      }
      setRefundLoading(false);
    }).catch(() => {
      if (!active) return;
      setRefundRows([]);
      setRefundTotal(0);
      setRefundCounters({});
      setRefundError("We couldn’t load refund requests. Please try again.");
      setRefundLoading(false);
    });
    return () => { active = false; };
  }, [eventId, refundBucket, refundFrom, refundPage, refundPageRefresh, refundStatus, refundTo, refundsPerPage, search, tab]);
  useEffect(() => {
    if (tab !== "Discount codes") return;
    if (!eventId) {
      setCouponLoading(false);
      setCouponError("Choose an event before viewing its discount codes.");
      return;
    }
    let active = true;
    setCouponLoading(true);
    getAdminEventCoupons(eventId, {
      status: couponStatus === "All" ? undefined : couponStatus as "active" | "disabled",
      page: couponPage,
      pageSize: couponPageSize,
    }).then((result) => {
      if (!active) return;
      if (result.status === "loaded") {
        setCouponResult(result.result);
        setCouponError("");
      } else {
        const messages: Record<string, string> = {
          not_signed_in: "Sign in to view discount codes.", session_expired: "Your session expired. Sign in again.",
          no_event_role: "You do not have access to this event.", forbidden: "Your role does not allow you to view discount codes.",
          validation_error: "The discount code filters are invalid.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t reach the discount code service. Please try again.", error: "We couldn’t load discount codes. Please try again.",
        };
        setCouponResult(null);
        setCouponError(messages[result.status]);
      }
      setCouponLoading(false);
    }).catch(() => {
      if (!active) return;
      setCouponResult(null);
      setCouponError("We couldn’t load discount codes. Please try again.");
      setCouponLoading(false);
    });
    return () => { active = false; };
  }, [couponPage, couponRefresh, couponStatus, eventId, tab]);
  useEffect(() => {
    if (tab !== "Pass types") return;
    if (!eventId) {
      setPasses([]);
      setPassesError("Choose an event before viewing pass types.");
      setPassesLoading(false);
      return;
    }
    let active = true;
    setPassesLoading(true);
    getAdminEventPasses(eventId, {
      status: status === "All" ? undefined : status as "draft" | "on_sale" | "paused" | "sold_out" | "archived",
      q: search.trim().slice(0, 100) || undefined,
    }).then((result) => {
      if (!active) return;
      if (result.status === "loaded") {
        setPasses(result.passes.map(passRow));
        setPassesError("");
      } else {
        const messages: Record<string, string> = {
          not_signed_in: "Sign in to view pass types.",
          session_expired: "Your session expired. Sign in again.",
          no_event_role: "You do not have access to this event.",
          forbidden: "Your role does not allow you to view pass types.",
          validation_error: "The pass type filters are invalid.",
          not_configured: "The API is not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t reach the pass type service. Please try again.",
          error: "We couldn’t load pass types. Please try again.",
        };
        setPasses([]);
        setPassesError(messages[result.status]);
      }
      setPassesLoading(false);
    }).catch(() => {
      if (!active) return;
      setPasses([]);
      setPassesError("We couldn’t load pass types. Please try again.");
      setPassesLoading(false);
    });
    return () => { active = false; };
  }, [eventId, passesRefresh, search, status, tab]);
  useEffect(() => {
    if (tab !== "Pass types") return;
    if (!eventId) {
      setEntitlementMatrix(null);
      setEntitlementMatrixError("Choose an event to view its entitlement matrix.");
      setEntitlementMatrixLoading(false);
      return;
    }
    let active = true;
    setEntitlementMatrixLoading(true);
    getAdminEventEntitlementMatrix(eventId).then((result) => {
      if (!active) return;
      if (result.status === "loaded") {
        setEntitlementMatrix(result.matrix);
        setEntitlementMatrixError("");
      } else {
        const messages: Record<string, string> = {
          not_signed_in: "Sign in to view entitlements.",
          session_expired: "Your session expired. Sign in again.",
          no_event_role: "You do not have access to this event.",
          forbidden: "Your role does not allow you to view entitlements.",
          not_configured: "The API is not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t reach the entitlement service. Please try again.",
          error: "We couldn’t load the entitlement matrix. Please try again.",
        };
        setEntitlementMatrix(null);
        setEntitlementMatrixError(messages[result.status]);
      }
      setEntitlementMatrixLoading(false);
    }).catch(() => {
      if (!active) return;
      setEntitlementMatrix(null);
      setEntitlementMatrixError("We couldn’t load the entitlement matrix. Please try again.");
      setEntitlementMatrixLoading(false);
    });
    return () => { active = false; };
  }, [eventId, tab]);
  const visibleCoupons = useMemo(() => (couponResult?.coupons ?? []).filter((coupon) => {
    const query = search.trim().toLowerCase();
    return !query || `${coupon.code ?? ""} ${coupon.description ?? ""}`.toLowerCase().includes(query);
  }), [couponResult, search]);
  const visiblePasses = useMemo(() => passes.filter((item) => {
    const query = search.trim().toLowerCase();
    return (!query || `${item.name} ${item.price} ${item.zones} ${item.benefits}`.toLowerCase().includes(query)) && (status === "All" || item.status === status);
  }), [passes, search, status]);
  const visibleOrders = useMemo(() => (ordersResult?.orders ?? []).map(orderRow), [ordersResult]);
  const viewOrder = async (order: Order) => {
    if (!eventId || !order.resourceId) {
      setSelectedOrderId(order.id);
      setOrderDetails(null);
      setOrderDetailsError("This order response does not include an order ID.");
      return;
    }
    setSelectedOrderId(order.resourceId);
    setOrderDetails(null);
    setOrderDetailsError("");
    setOrderDetailsLoading(true);
    const result = await getAdminEventOrder(eventId, order.resourceId);
    setOrderDetailsLoading(false);
    if (result.status === "loaded") {
      setOrderDetails(result.order);
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in to view this order.",
      session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or order.",
      forbidden: "Your role does not allow you to view this order.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the order service. Please try again.",
      error: "We couldn’t load this order. Please try again.",
    };
    setOrderDetailsError(messages[result.status]);
  };
  const closeOrderDetails = () => {
    setSelectedOrderId("");
    setOrderDetails(null);
    setOrderDetailsError("");
    setReissueTicketId("");
    setReissueNote("");
    setReissueError("");
    setShowOrderRefundForm(false);
    setOrderRefundAmount("");
    setOrderRefundReason("");
    setOrderRefundTicketIds([]);
    setOrderRefundError("");
  };
  const submitOrderRefund = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!eventId || !selectedOrderId) return;
    const amountMinor = orderRefundAmount.trim() ? Number(orderRefundAmount) : undefined;
    if (amountMinor !== undefined && (!Number.isInteger(amountMinor) || amountMinor < 1)) {
      setOrderRefundError("Enter a whole amount of at least 1 minor unit, or leave it blank for the refundable remainder.");
      return;
    }
    if (orderRefundReason.trim().length < 3 || orderRefundReason.length > 500) {
      setOrderRefundError("Enter a reason between 3 and 500 characters.");
      return;
    }
    setOrderRefundSaving(true);
    setOrderRefundError("");
    const result = await requestAdminOrderRefund(eventId, selectedOrderId, {
      amountMinor,
      reason: orderRefundReason.trim(),
      ticketIds: orderRefundTicketIds,
    });
    setOrderRefundSaving(false);
    if (result.status !== "created") {
      const messages: Record<string, string> = {
        not_signed_in: "Sign in before requesting a refund.",
        session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event or order.",
        forbidden: "Your role does not allow refund requests.",
        validation_error: "Check the refund amount, reason, and selected tickets.",
        not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the refund service. Please try again.",
        error: "We couldn’t submit this refund request. Please try again.",
      };
      setOrderRefundError(messages[result.status]);
      return;
    }
    const refundNumber = orderText(result.refund?.refundNumber ?? result.refund?.number ?? result.refund?.code, "");
    setNotice(`${refundNumber ? `${refundNumber} ` : "Refund request "}submitted for owner approval.`);
    setShowOrderRefundForm(false);
    setOrderRefundAmount("");
    setOrderRefundReason("");
    setOrderRefundTicketIds([]);
    const refreshed = await getAdminEventOrder(eventId, selectedOrderId);
    if (refreshed.status === "loaded") setOrderDetails(refreshed.order);
    setOrdersPageRefresh((current) => current + 1);
  };
  const submitTicketAction = async () => {
    if (!eventId || !reissueTicketId || reissueLoading || reissueNote.length > 500) return;
    setReissueLoading(true);
    setReissueError("");
    const result = ticketActionMode === "reissue"
      ? await reissueAdminEventTicket(eventId, reissueTicketId, { reasonCode: reissueReasonCode, note: reissueNote })
      : await revokeAdminEventTicket(eventId, reissueTicketId, { reasonCode: reissueReasonCode, note: reissueNote });
    setReissueLoading(false);
    if (result.status !== "reissued" && result.status !== "revoked") {
      const messages: Record<string, string> = {
        not_signed_in: "Sign in to reissue this ticket.", session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event or ticket.", forbidden: "Your role does not allow ticket management.",
        validation_error: "Check the reason code and note.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the ticket service. Please try again.", error: "We couldn’t reissue this ticket. Please try again.",
      };
      setReissueError(messages[result.status]);
      return;
    }
    setNotice(ticketActionMode === "reissue" ? "Ticket reissued. The old ticket is revoked and linked to the replacement." : "Ticket revoked. The status history and audit were recorded.");
    setReissueTicketId("");
    setReissueNote("");
    const refreshed = await getAdminEventOrder(eventId, selectedOrderId);
    if (refreshed.status === "loaded") setOrderDetails(refreshed.order);
    setOrdersPageRefresh((current) => current + 1);
  };
  const orderDetailItems = orderRecords(orderDetails?.items ?? orderDetails?.lineItems ?? orderDetails?.orderItems);
  const orderDetailTickets = orderRecords(orderDetails?.tickets ?? orderDetails?.issuedTickets);
  const orderPaymentAttempts = orderRecords(orderDetails?.paymentAttempts ?? orderDetails?.payments ?? orderDetails?.attempts);
  const orderRefunds = orderRecords(orderDetails?.refunds ?? orderDetails?.refundRequests);
  const orderTicketHistory = [
    ...orderRecords(orderDetails?.ticketStatusHistory ?? orderDetails?.statusHistory ?? orderDetails?.history),
    ...orderDetailTickets.flatMap((ticket) => orderRecords(ticket.statusHistory ?? ticket.history)),
  ];
  const orderSummary = orderRecords(orderDetails?.summary)[0] ?? {};
  const orderInvoice = orderDetails?.invoiceNumber ?? (orderDetails?.invoice && typeof orderDetails.invoice === "object" ? (orderDetails.invoice as Record<string, unknown>).number ?? (orderDetails.invoice as Record<string, unknown>).invoiceNumber : orderDetails?.invoice);
  const remainingRefundableAmount = orderDetails?.remainingRefundableAmountMinor ?? orderDetails?.remainingRefundableMinor ?? orderSummary.remainingRefundableAmountMinor;
  const orderRefundTicketChoices = orderDetailTickets.flatMap((ticket) => {
    const id = orderText(ticket.id ?? ticket.ticketId, "");
    return id ? [{ id, label: orderText(ticket.code ?? ticket.ticketNumber ?? ticket.publicId, id), status: orderText(ticket.status, "") }] : [];
  });
  const visibleRefunds = refundRows;
  const refundPageCount = refundTotalPages;
  const refundCount = (statusName: RefundRequest["status"]) => {
    const key = ({ "Awaiting approval": "awaiting_approval", "Gateway pending": "gateway_pending", Refunded: "refunded", Rejected: "rejected", Failed: "failed" } as const)[statusName];
    const value = refundCounters[key];
    return typeof value === "number" ? value : Number(value ?? 0) || 0;
  };
  const updateRefundStatus = (requestId: string, nextStatus: RefundRequest["status"]) => {
    setRefundRows((current) => current.map((request) => request.id === requestId ? { ...request, status: nextStatus, step: nextStatus === "Gateway pending" ? "Gateway" : nextStatus === "Awaiting approval" ? "Owner approval" : request.step } : request));
    setRefundMenu("");
    setNotice(`${requestId} updated to ${nextStatus}.`);
  };

  const viewRefund = async (request: RefundRequest) => {
    if (!eventId || !request.resourceId) return;
    setSelectedRefundId(request.resourceId);
    setRefundDetails(null);
    setRefundDetailsError("");
    setRefundDetailsLoading(true);
    const result = await getAdminEventRefund(eventId, request.resourceId);
    setRefundDetailsLoading(false);
    if (result.status === "loaded") {
      setRefundDetails(result.refund);
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in to view this refund.", session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or refund.", forbidden: "Your role does not allow viewing this refund.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the refund service. Please try again.", error: "We couldn’t load this refund. Please try again.",
    };
    setRefundDetailsError(messages[result.status]);
  };

  const approveRefund = async () => {
    if (!eventId || !selectedRefundId || refundApprovalLoading) return;
    setRefundApprovalLoading(true);
    setRefundApprovalError("");
    const result = await approveAdminEventRefund(eventId, selectedRefundId);
    setRefundApprovalLoading(false);
    if (result.status !== "approved") {
      const messages: Record<string, string> = {
        not_signed_in: "Sign in to approve this refund.", session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event or refund.", forbidden: "Only the event owner can approve this refund.",
        not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the refund service. Please try again.", error: "We couldn’t approve this refund. Please try again.",
      };
      setRefundApprovalError(messages[result.status]);
      return;
    }
    setRefundPageRefresh((value) => value + 1);
    const details = await getAdminEventRefund(eventId, selectedRefundId);
    if (details.status === "loaded") setRefundDetails(details.refund);
    setNotice("Refund approval submitted to the payment gateway.");
  };

  const rejectRefund = async () => {
    if (!eventId || !selectedRefundId || refundRejectionLoading || refundRejectionNote.length > 500) return;
    setRefundRejectionLoading(true);
    setRefundRejectionError("");
    const result = await rejectAdminEventRefund(eventId, selectedRefundId, refundRejectionNote);
    setRefundRejectionLoading(false);
    if (result.status !== "rejected") {
      const messages: Record<string, string> = {
        not_signed_in: "Sign in to reject this refund.", session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event or refund.", forbidden: "Your role does not allow rejecting this refund.",
        not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the refund service. Please try again.", error: "We couldn’t reject this refund. Please try again.",
      };
      setRefundRejectionError(messages[result.status]);
      return;
    }
    const request = refundRows.find((item) => item.resourceId === selectedRefundId);
    if (request) updateRefundStatus(request.id, "Rejected");
    setRefundDetails((current) => current ? { ...current, status: "rejected" } : current);
    setRefundPageRefresh((value) => value + 1);
    const details = await getAdminEventRefund(eventId, selectedRefundId);
    if (details.status === "loaded") setRefundDetails(details.refund);
    setRefundRejectionOpen(false);
    setNotice("Refund request rejected.");
  };

  const exportCsv = () => {
    const rows = tab === "Discount codes"
      ? [["Code", "Description", "Percent off", "Amount off minor", "Max redemptions", "Redeemed", "Remaining", "Starts at", "Ends at", "Status"], ...visibleCoupons.map((coupon) => [coupon.code, coupon.description, coupon.percentOff, coupon.amountOffMinor, coupon.maxRedemptions, coupon.redeemedCount, coupon.remaining, coupon.startsAt, coupon.endsAt, coupon.status])]
      : tab === "Orders"
      ? [["Order", "Buyer", "Items", "Amount", "Payment", "Tickets", "Created"], ...visibleOrders.map((item) => [item.id, item.buyer, item.items, item.amount, item.payment, item.tickets, item.created])]
      : [["Pass type", "Price", "Sold", "Quota", "Days", "Zones", "Benefits", "Status"], ...visiblePasses.map((item) => [item.name, item.price, item.sold, item.quota, item.days, item.zones, item.benefits, item.status])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = tab === "Discount codes" ? "discount-codes.csv" : tab === "Orders" ? "orders.csv" : "ticket-passes.csv"; anchor.click(); URL.revokeObjectURL(url);
  };

  const savePass = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!eventId) { setError("Choose an event before creating a pass type."); return; }
    if (!/^[a-z][a-z0-9_]{0,39}$/.test(passDraft.key.trim())) { setError("Use a lowercase key with letters, numbers, and underscores (up to 40 characters)."); return; }
    if ((!passDraft.nameEn.trim() && !passDraft.nameAr.trim()) || passDraft.nameEn.length > 120 || passDraft.nameAr.length > 120) { setError("Enter a translated name up to 120 characters in at least one language."); return; }
    const priceMinor = Number(passDraft.priceMinor);
    const quota = passDraft.quota.trim() ? Number(passDraft.quota) : null;
    const maxPerOrder = Number(passDraft.maxPerOrder);
    const sortOrder = Number(passDraft.sortOrder);
    const dayTokens = passDraft.days.split(",").map((value) => value.trim()).filter(Boolean);
    const days = dayTokens.map(Number);
    const benefitsEn = passDraft.benefitsEn.split("\n").map((value) => value.trim()).filter(Boolean);
    const benefitsAr = passDraft.benefitsAr.split("\n").map((value) => value.trim()).filter(Boolean);
    if (!Number.isInteger(priceMinor) || priceMinor < 0 || priceMinor > 100000000) { setError("Price must be a whole amount from 0 to 100,000,000 minor units."); return; }
    if (passDraft.currency.trim().length !== 3) { setError("Currency must be a three-letter code."); return; }
    if (quota !== null && (!Number.isInteger(quota) || quota < 0)) { setError("Quota must be zero or greater, or left blank for unlimited."); return; }
    if (!days.length || days.length > 30 || days.some((day) => !Number.isInteger(day) || day < 1)) { setError("Enter between 1 and 30 positive event day numbers."); return; }
    if (benefitsEn.length > 20 || benefitsAr.length > 20 || Math.max(benefitsEn.length, benefitsAr.length) > 20) { setError("Add no more than 20 benefits per language."); return; }
    if (!Number.isInteger(maxPerOrder) || maxPerOrder < 1 || maxPerOrder > 100) { setError("Maximum per order must be from 1 to 100."); return; }
    if (passDraft.gate.length > 20 || (passDraft.gate.length > 0 && !passDraft.gate.trim())) { setError("Gate must be 1 to 20 characters when provided."); return; }
    if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 10000) { setError("Sort order must be a whole number from 0 to 10,000."); return; }
    const benefitCount = Math.max(benefitsEn.length, benefitsAr.length);
    if (benefitsEn.some((benefit) => benefit.length > 200) || benefitsAr.some((benefit) => benefit.length > 200)) { setError("Each translated benefit can contain up to 200 characters."); return; }
    if (passDraft.descriptionEn.length > 1000 || passDraft.descriptionAr.length > 1000 || passDraft.upgradeEn.length > 300 || passDraft.upgradeAr.length > 300) { setError("Check description and upgrade message lengths."); return; }
    const benefitRows = Array.from({ length: benefitCount }, (_, index) => ({ en: benefitsEn[index] || null, ar: benefitsAr[index] || null }));
    const input: Record<string, unknown> = {
      key: passDraft.key.trim(),
      name: { en: passDraft.nameEn.trim() || null, ar: passDraft.nameAr.trim() || null },
      description: { en: passDraft.descriptionEn.trim() || null, ar: passDraft.descriptionAr.trim() || null },
      priceMinor,
      currency: passDraft.currency.trim().toUpperCase(),
      quota,
      status: passDraft.status,
      applicationRequired: passDraft.applicationRequired,
      allocated: passDraft.allocated,
      days,
      benefits: benefitRows,
      upgradeMessage: { en: passDraft.upgradeEn.trim() || null, ar: passDraft.upgradeAr.trim() || null },
      meetingEligible: passDraft.meetingEligible,
      allowReentry: passDraft.allowReentry,
      popular: passDraft.popular,
      maxPerOrder,
      gate: passDraft.gate.trim() || null,
      saleStartsAt: passDraft.saleStartsAt ? new Date(passDraft.saleStartsAt).toISOString() : null,
      saleEndsAt: passDraft.saleEndsAt ? new Date(passDraft.saleEndsAt).toISOString() : null,
      sortOrder,
    };
    setPassSaving(true);
    setError("");
    const result = await createAdminEventPass(eventId, input);
    setPassSaving(false);
    if (result.status !== "created") {
      const messages: Record<string, string> = {
        not_signed_in: "Sign in before creating pass types.",
        session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event.",
        forbidden: "Your role does not allow creating pass types.",
        validation_error: "Check the pass key, price, days, and other pass settings.",
        not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the pass type service. Please try again.",
        error: "We couldn’t create the pass type. Please try again.",
      };
      setError(messages[result.status]);
      return;
    }
    setNotice(`${passDraft.nameEn.trim() || passDraft.nameAr.trim()} created.`);
    setPassDraft(emptyPassDraft());
    setShowModal(false);
    setPassesRefresh((current) => current + 1);
  };

  const removePass = async (pass: Pass) => {
    if (!eventId || !pass.id || !window.confirm(`Delete pass type "${pass.name}"?`)) return;
    setDeletingPassId(pass.id);
    const result = await deleteAdminEventPass(eventId, pass.id);
    setDeletingPassId("");
    if (result.status === "deleted") {
      setNotice(`${pass.name} deleted.`);
      setPassesRefresh((current) => current + 1);
      return;
    }
    if (result.status === "pass_has_orders") {
      setNotice(`${pass.name} has orders and can’t be deleted. Archive it by changing its status to archived.`);
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in before deleting pass types.",
      session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event.",
      forbidden: "Your role does not allow deleting pass types.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the pass type service. Please try again.",
      error: "We couldn’t delete the pass type. Please try again.",
    };
    setNotice(messages[result.status]);
  };

  const viewPass = async (pass: Pass) => {
    if (!eventId || !pass.id) return;
    setSelectedPassId(pass.id);
    setPassDetails(null);
    setPassDetailsError("");
    setPassDetailsLoading(true);
    setPassHistory([]);
    setPassHistoryError("");
    setPassHistoryLoading(true);
    const [result, historyResult] = await Promise.all([getAdminEventPass(eventId, pass.id), getAdminEventPassHistory(eventId, pass.id)]);
    setPassDetailsLoading(false);
    setPassHistoryLoading(false);
    if (historyResult.status === "loaded") setPassHistory(historyResult.history);
    else {
      const historyMessages: Record<string, string> = {
        not_signed_in: "Sign in to view this pass history.", session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event or pass history.", forbidden: "Your role does not allow viewing pass history.",
        not_configured: "The API is not configured. Set API_BASE_URL and try again.", service_unavailable: "We couldn’t reach the pass history service. Please try again.",
        error: "We couldn’t load pass history. Please try again.",
      };
      setPassHistoryError(historyMessages[historyResult.status]);
    }
    if (result.status === "loaded") {
      setPassDetails(result.pass);
      setPassQuotaDraft(result.pass.quota == null ? "" : String(result.pass.quota));
      setPassQuotaNote("");
      setPassQuotaError("");
      setPassRulesJson(JSON.stringify(Array.isArray(result.pass.rules) ? result.pass.rules : [], null, 2));
      setPassRulesNote("");
      setPassRulesError("");
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in to view this pass type.",
      session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or pass type.",
      forbidden: "Your role does not allow you to view pass types.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the pass type service. Please try again.",
      error: "We couldn’t load this pass type. Please try again.",
    };
    setPassDetailsError(messages[result.status]);
  };

  const beginPassEdit = () => {
    if (!passDetails) return;
    const localizedName = passDetails.name && typeof passDetails.name === "object" ? passDetails.name as Record<string, unknown> : {};
    setPassEditNameEn(orderText(localizedName.en, ""));
    setPassEditNameAr(orderText(localizedName.ar, ""));
    setPassEditPrice(passDetails.priceMinor == null ? "0" : String(passDetails.priceMinor));
    setPassEditCurrency(orderText(passDetails.currency, "EGP"));
    const currentStatus = orderText(passDetails.status, "draft").toLowerCase() as Pass["status"];
    setPassEditStatus(["draft", "on_sale", "paused", "sold_out", "archived"].includes(currentStatus) ? currentStatus : "draft");
    setPassEditDays(Array.isArray(passDetails.days) ? passDetails.days.join(", ") : "1");
    setPassEditBenefits(JSON.stringify(Array.isArray(passDetails.benefits) ? passDetails.benefits : [], null, 2));
    setPassEditNote("");
    setPassEditing(true);
  };

  const savePassChanges = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!eventId || !selectedPassId || !passDetails) return;
    const priceMinor = Number(passEditPrice);
    const days = passEditDays.split(",").map((value) => Number(value.trim()));
    let benefits: unknown;
    try { benefits = JSON.parse(passEditBenefits); } catch { setPassDetailsError("Benefits must be valid JSON."); return; }
    if (!Number.isInteger(priceMinor) || priceMinor < 0 || priceMinor > 100000000) { setPassDetailsError("Price must be a whole amount from 0 to 100,000,000 minor units."); return; }
    if (passEditCurrency.trim().length !== 3) { setPassDetailsError("Currency must be a three-letter code."); return; }
    if (!days.length || days.length > 30 || days.some((day) => !Number.isInteger(day) || day < 1)) { setPassDetailsError("Enter between 1 and 30 positive event day numbers."); return; }
    if (!Array.isArray(benefits) || benefits.length > 20 || benefits.some((item) => !item || typeof item !== "object" || Array.isArray(item) || Object.values(item as Record<string, unknown>).some((text) => text !== null && (typeof text !== "string" || text.length > 200)))) { setPassDetailsError("Benefits must be a JSON array of translated text objects, up to 20 items."); return; }
    if (passEditNote.length > 300) { setPassDetailsError("The revision note can contain up to 300 characters."); return; }
    setPassSaving(true);
    setPassDetailsError("");
    const result = await updateAdminEventPass(eventId, selectedPassId, {
      name: { en: passEditNameEn.trim() || null, ar: passEditNameAr.trim() || null },
      priceMinor,
      currency: passEditCurrency.trim().toUpperCase(),
      status: passEditStatus,
      days,
      benefits,
      note: passEditNote.trim() || undefined,
    });
    setPassSaving(false);
    if (result.status !== "updated") {
      const messages: Record<string, string> = {
        not_signed_in: "Sign in before editing pass types.", session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event or pass type.", forbidden: "Your role does not allow editing pass types.",
        validation_error: "Check the pass type details and try again.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the pass type service. Please try again.", error: "We couldn’t update this pass type. Please try again.",
      };
      setPassDetailsError(messages[result.status]);
      return;
    }
    if (result.pass) setPassDetails(result.pass);
    setPassEditing(false);
    setPassesRefresh((current) => current + 1);
    setNotice("Pass type updated.");
  };

  const savePassRules = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!eventId || !selectedPassId) return;
    let rules: unknown;
    try { rules = JSON.parse(passRulesJson); } catch { setPassRulesError("Rules must be valid JSON."); return; }
    if (!Array.isArray(rules) || rules.length > 500) { setPassRulesError("Rules must be an array with no more than 500 entries."); return; }
    if (passRulesNote.length > 300) { setPassRulesError("The revision note can contain up to 300 characters."); return; }
    setPassRulesSaving(true);
    setPassRulesError("");
    const result = await replaceAdminEventPassEntitlements(eventId, selectedPassId, {
      rules: rules as Array<Record<string, unknown>>,
      note: passRulesNote.trim() || undefined,
    });
    setPassRulesSaving(false);
    if (result.status !== "updated") {
      const messages: Record<string, string> = {
        not_signed_in: "Sign in before changing pass entitlements.", session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event or pass type.", forbidden: "Your role does not allow changing pass entitlements.",
        validation_error: "Check that each rule has a valid subject and access value, then try again.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the pass type service. Please try again.", error: "We couldn’t update pass entitlements. Please try again.",
      };
      setPassRulesError(messages[result.status]);
      return;
    }
    const savedRules = result.rules ?? rules as Array<Record<string, unknown>>;
    setPassRulesJson(JSON.stringify(savedRules, null, 2));
    setPassDetails((current) => current ? { ...current, rules: savedRules } : current);
    setPassRulesNote("");
    setPassesRefresh((current) => current + 1);
    setNotice("Pass entitlements replaced.");
  };

  const savePassQuota = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!eventId || !selectedPassId) return;
    const quota = passQuotaDraft.trim() ? Number(passQuotaDraft) : null;
    if (quota !== null && (!Number.isInteger(quota) || quota < 0)) { setPassQuotaError("Quota must be zero or a positive whole number; leave blank for unlimited."); return; }
    if (passQuotaNote.length > 300) { setPassQuotaError("The audit note can contain up to 300 characters."); return; }
    setPassQuotaSaving(true);
    setPassQuotaError("");
    const result = await updateAdminEventPassQuota(eventId, selectedPassId, { quota, note: passQuotaNote.trim() || undefined });
    setPassQuotaSaving(false);
    if (result.status !== "updated") {
      const messages: Record<string, string> = {
        not_signed_in: "Sign in before changing pass quota.", session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event or pass type.", forbidden: "Your role does not allow changing pass quota.",
        quota_below_committed: "Quota can’t be lower than the number of sold and reserved passes.",
        validation_error: "Enter a valid quota and try again.", not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the pass quota service. Please try again.", error: "We couldn’t update the pass quota. Please try again.",
      };
      setPassQuotaError(messages[result.status]);
      return;
    }
    setPassDetails((current) => current ? { ...current, ...(result.pass ?? {}), quota } : current);
    setPassQuotaNote("");
    setPassesRefresh((current) => current + 1);
    setNotice("Pass quota updated.");
  };

  const saveCoupon = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!eventId) { setCouponFormError("Choose an event before creating a discount code."); return; }
    const percentOff = couponDiscountType === "percent" ? Number(couponPercent) : null;
    const amountOffMinor = couponDiscountType === "amount" ? Number(couponAmount) : null;
    if (couponDiscountType === "percent" && (!Number.isInteger(percentOff) || (percentOff ?? 0) < 1 || (percentOff ?? 0) > 100)) {
      setCouponFormError("Percent off must be a whole number from 1 to 100.");
      return;
    }
    if (couponDiscountType === "amount" && (!Number.isInteger(amountOffMinor) || (amountOffMinor ?? 0) < 1 || (amountOffMinor ?? 0) > 100000000)) {
      setCouponFormError("Amount off must be a whole number from 1 to 100,000,000 minor units.");
      return;
    }
    setCouponSaving(true);
    setCouponFormError("");
    const result = await createAdminEventCoupon(eventId, {
      code: couponCode.trim().toUpperCase(),
      description: couponDescription.trim() || null,
      percentOff,
      amountOffMinor,
      maxRedemptions: couponMaxRedemptions ? Number(couponMaxRedemptions) : null,
      startsAt: couponStartsAt ? new Date(couponStartsAt).toISOString() : null,
      endsAt: couponEndsAt ? new Date(couponEndsAt).toISOString() : null,
      status: couponCreateStatus,
    });
    setCouponSaving(false);
    if (result.status !== "created") {
      const messages: Record<string, string> = {
        not_signed_in: "Sign in before creating discount codes.",
        session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event.",
        forbidden: "Your role does not allow creating discount codes.",
        coupon_code_taken: "This code is already used for the event. Choose another code.",
        validation_error: "Check the code and discount settings, then try again.",
        not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the discount code service. Please try again.",
        error: "We couldn’t create the discount code. Please try again.",
      };
      setCouponFormError(messages[result.status]);
      return;
    }
    setNotice(`${couponCode.trim().toUpperCase()} created.`);
    setShowCouponModal(false);
    setCouponCode(""); setCouponDescription(""); setCouponPercent(""); setCouponAmount("");
    setCouponMaxRedemptions(""); setCouponStartsAt(""); setCouponEndsAt(""); setCouponCreateStatus("active");
    setCouponPage(1);
    setCouponRefresh((current) => current + 1);
  };

  const removeCoupon = async (coupon: AdminCoupon) => {
    const couponId = couponValue(coupon, "id", "");
    const code = couponValue(coupon, "code", "discount code");
    if (!eventId || !couponId || !window.confirm(`Delete discount code ${code}?`)) return;
    setDeletingCouponId(couponId);
    const result = await deleteAdminEventCoupon(eventId, couponId);
    setDeletingCouponId("");
    if (result.status === "deleted") {
      setNotice(`${code} deleted.`);
      setCouponRefresh((current) => current + 1);
      return;
    }
    if (result.status === "coupon_in_use") {
      setNotice(`${code} is used by orders and cannot be deleted. Set its status to disabled instead.`);
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in before deleting discount codes.",
      session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event.",
      forbidden: "Your role does not allow deleting discount codes.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the discount code service. Please try again.",
      error: "We couldn’t delete the discount code. Please try again.",
    };
    setNotice(messages[result.status]);
  };

  const viewCoupon = async (coupon: AdminCoupon) => {
    const couponId = couponValue(coupon, "id", "");
    if (!eventId || !couponId) return;
    setSelectedCouponId(couponId);
    setCouponDetails(null);
    setCouponDetailsError("");
    setCouponDetailsLoading(true);
    const result = await getAdminEventCoupon(eventId, couponId);
    setCouponDetailsLoading(false);
    if (result.status === "loaded") {
      setCouponDetails(result.coupon);
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in to view this discount code.",
      session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or discount code.",
      forbidden: "Your role does not allow you to view discount codes.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the discount code service. Please try again.",
      error: "We couldn’t load this discount code. Please try again.",
    };
    setCouponDetailsError(messages[result.status]);
  };

  const closeCouponDetails = () => {
    setSelectedCouponId("");
    setCouponDetails(null);
    setCouponDetailsError("");
    setCouponEditing(false);
  };

  const beginCouponEdit = () => {
    if (!couponDetails) return;
    const percent = couponDetails.percentOff;
    setCouponEditCode(couponValue(couponDetails, "code", ""));
    setCouponEditDescription(couponValue(couponDetails, "description", ""));
    setCouponEditDiscountType(percent != null ? "percent" : "amount");
    setCouponEditPercent(percent == null ? "" : String(percent));
    setCouponEditAmount(couponDetails.amountOffMinor == null ? "" : String(couponDetails.amountOffMinor));
    setCouponEditMaxRedemptions(couponDetails.maxRedemptions == null ? "" : String(couponDetails.maxRedemptions));
    setCouponEditStartsAt(couponDateTimeInput(couponDetails.startsAt));
    setCouponEditEndsAt(couponDateTimeInput(couponDetails.endsAt));
    setCouponEditStatus(couponValue(couponDetails, "status", "disabled").toLowerCase() === "active" ? "active" : "disabled");
    setCouponDetailsError("");
    setCouponEditing(true);
  };

  const saveCouponChanges = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!eventId || !selectedCouponId || !couponDetails) return;
    const percentOff = couponEditDiscountType === "percent" ? Number(couponEditPercent) : null;
    const amountOffMinor = couponEditDiscountType === "amount" ? Number(couponEditAmount) : null;
    if (couponEditDiscountType === "percent" && (!Number.isInteger(percentOff) || (percentOff ?? 0) < 1 || (percentOff ?? 0) > 100)) {
      setCouponDetailsError("Percent off must be a whole number from 1 to 100.");
      return;
    }
    if (couponEditDiscountType === "amount" && (!Number.isInteger(amountOffMinor) || (amountOffMinor ?? 0) < 1 || (amountOffMinor ?? 0) > 100000000)) {
      setCouponDetailsError("Amount off must be a whole number from 1 to 100,000,000 minor units.");
      return;
    }
    const maxRedemptions = couponEditMaxRedemptions ? Number(couponEditMaxRedemptions) : null;
    if (maxRedemptions != null && (!Number.isInteger(maxRedemptions) || maxRedemptions < 1)) {
      setCouponDetailsError("Maximum redemptions must be a positive whole number.");
      return;
    }
    setCouponUpdating(true);
    setCouponDetailsError("");
    const result = await updateAdminEventCoupon(eventId, selectedCouponId, {
      code: couponEditCode.trim(),
      description: couponEditDescription.trim() || null,
      percentOff,
      amountOffMinor,
      maxRedemptions,
      startsAt: couponEditStartsAt ? new Date(couponEditStartsAt).toISOString() : null,
      endsAt: couponEditEndsAt ? new Date(couponEditEndsAt).toISOString() : null,
      status: couponEditStatus,
    });
    setCouponUpdating(false);
    if (result.status === "updated") {
      setCouponDetails(result.coupon ?? {
        ...couponDetails,
        code: couponEditCode.trim().toUpperCase(),
        description: couponEditDescription.trim() || null,
        percentOff,
        amountOffMinor,
        maxRedemptions,
        startsAt: couponEditStartsAt ? new Date(couponEditStartsAt).toISOString() : null,
        endsAt: couponEditEndsAt ? new Date(couponEditEndsAt).toISOString() : null,
        status: couponEditStatus,
      });
      setCouponEditing(false);
      setCouponRefresh((current) => current + 1);
      setNotice(`${couponEditCode.trim().toUpperCase()} updated.`);
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in before editing discount codes.",
      session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or discount code.",
      forbidden: "Your role does not allow editing discount codes.",
      coupon_code_taken: "This code is already used for the event. Choose another code.",
      validation_error: "Check the code and discount settings, then try again.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the discount code service. Please try again.",
      error: "We couldn’t update this discount code. Please try again.",
    };
    setCouponDetailsError(messages[result.status]);
  };

  return <main style={{ color: "#101828", fontFamily: "var(--font-tajawal), sans-serif" }}>
    <header style={{ display: "flex", minHeight: 86, alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
      <div style={{ display: "grid", minWidth: 0, gap: 8 }}>
        <p style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#677189", fontSize: 13, fontWeight: 500, lineHeight: "16px" }}>Audience &amp; commerce <span>/</span> Tickets &amp; Orders{tab !== "Pass types" && tab !== "Orders" && <><span>/</span>{tab}</>}</p>
        <h1 style={{ margin: 0, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "31px" }}>Tickets &amp; Orders</h1>
        <p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "22px" }}>{tab === "Refund requests" ? "Finance requests a refund, the Owner approves it, then the payment gateway refunds. Approved refunds cancel the ticket." : tab === "Discount codes" ? "Manage the event’s discount codes and redemption limits." : "Pass types define what each ticket can access. Rights are checked on the server for booking, meetings, entry and APIs (TK-003)."}</p>
      </div>
      {tab === "Pass types" && <ActionButton variant="primary" icon={<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 2.5v11M2.5 8h11"/></svg>} onClick={() => { setPassDraft(emptyPassDraft()); setError(""); setShowModal(true); }}>Create pass type</ActionButton>}
      {tab === "Discount codes" && <ActionButton variant="primary" icon={<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 2.5v11M2.5 8h11"/></svg>} onClick={() => { setCouponFormError(""); setShowCouponModal(true); }}>Create discount code</ActionButton>}
    </header>

    <nav aria-label="Ticket sections" style={{ display: "flex", height: 36, gap: 20, borderBottom: "1px solid #e3e8ef", marginBottom: 20 }}>
      {([ ["Pass types", String(passes.length)], ["Orders", ordersResult ? ordersResult.total.toLocaleString() : "—"], ["Refund requests", refundTotal.toLocaleString()], ["Discount codes", couponResult ? String(couponResult.total) : "—"] ] as const).map(([label, count]) => <button key={label} type="button" onClick={() => setTab(label)} style={{ display: "inline-flex", height: 36, alignItems: "center", gap: 8, border: 0, borderBottom: tab === label ? "2px solid #DB6714" : "2px solid transparent", background: "transparent", padding: "0 4px 8px", color: tab === label ? "#0b1f45" : "#677189", fontFamily: "inherit", fontSize: 14, lineHeight: "22px", fontWeight: 500, cursor: "pointer" }}>{label}<small style={{ borderRadius: 999, background: "#f0f3f7", padding: "2px 6px", color: "#677189", fontSize: 10.5 }}>{count}</small></button>)}
    </nav>

    {tab === "Pass types" ? <>
      <section aria-label="Pass types" style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
        <div style={{ boxSizing: "border-box", display: "flex", minHeight: 74, flexWrap: "wrap", alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", padding: "16px 18px" }}>
          <label style={{ boxSizing: "border-box", display: "flex", width: 310, maxWidth: "100%", height: 42, flex: "0 1 310px", alignItems: "center", gap: 10, borderRadius: 10, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label="Search pass types" placeholder="Search pass types..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", fontFamily: "inherit", fontSize: 13, lineHeight: "18px" }}/></label>
          <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)} style={{ boxSizing: "border-box", width: 142, height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 10px 0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 13, lineHeight: "18px" }}><option value="All">Status: All</option>{[["draft", "Draft"], ["on_sale", "On sale"], ["paused", "Paused"], ["sold_out", "Sold out"], ["archived", "Archived"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          <button type="button" onClick={exportCsv} style={{ display: "inline-flex", width: 74, height: 40, alignItems: "center", justifyContent: "center", marginLeft: "auto", border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", color: "#36405a", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Export</button>
        </div>
        <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 900, borderCollapse: "collapse", textAlign: "left" }}>
          <thead><tr style={{ height: 42, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>{["PASS TYPE", "PRICE", "SOLD / QUOTA", "DAYS", "ZONES", "BENEFITS", "STATUS", ""].map((label) => <th key={label} style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{label}</th>)}</tr></thead>
          <tbody>{visiblePasses.map((item) => <tr key={item.id} style={{ height: 61, borderTop: "1px solid #e3e8ef", color: "#36405a", fontSize: 14, lineHeight: "22px" }}>
            <td style={{ padding: "0 16px", color: "#101828", fontWeight: 500, lineHeight: "22px", whiteSpace: "nowrap" }}><button type="button" onClick={() => { void viewPass(item); }} disabled={!item.id} style={{ border: 0, background: "transparent", padding: 0, color: "inherit", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left", textDecoration: "underline", cursor: "pointer" }}>{item.name}</button></td><td style={{ padding: "0 16px", color: "#101828", fontWeight: 400, lineHeight: "22px", whiteSpace: "nowrap" }}>{item.price}</td>
            <td style={{ width: 150, padding: "0 16px" }}><span style={{ display: "block", marginBottom: 3, fontSize: 12 }}>{item.sold.toLocaleString()} / {item.quota == null ? "Unlimited" : item.quota.toLocaleString()}</span><span style={{ display: "block", color: "#677189", fontSize: 11, lineHeight: "15px" }}>{item.seatsLeft} seats left</span><span style={{ display: "block", width: 102, height: 6, marginTop: 4, overflow: "hidden", borderRadius: 999, background: "#e3e8ef" }}><i style={{ display: "block", width: `${item.quota ? Math.min(100, item.sold / item.quota * 100) : 0}%`, height: "100%", borderRadius: 999, background: "#0a3f8b" }}/></span></td>
            <td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{item.days}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{item.zones}</td><td style={{ padding: "0 16px", color: "#36405a", fontSize: 14, fontWeight: 400, lineHeight: "22px", whiteSpace: "nowrap" }}>{item.benefits}</td>
            <td style={{ padding: "0 16px" }}><span style={{ display: "inline-grid", minWidth: 72, minHeight: 20, placeItems: "center", borderRadius: 999, background: item.status === "on_sale" ? "#DCFCE7" : item.status === "paused" ? "#fff2c2" : item.status === "sold_out" ? "#fee2e2" : "#f0f3f7", padding: "2px 8px", color: item.status === "on_sale" ? "#166534" : item.status === "paused" ? "#b45309" : item.status === "sold_out" ? "#b42318" : "#36405a", fontSize: 13, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><span><i style={{ display: "inline-block", width: 6, height: 6, marginRight: 5, borderRadius: "50%", background: "currentColor", verticalAlign: "middle" }}/>{passStatusLabel(item.status)}</span></span></td>
            <td style={{ padding: "0 12px", textAlign: "center" }}><button type="button" aria-label={`Delete ${item.name}`} disabled={!item.id || deletingPassId === item.id} onClick={() => { void removePass(item); }} style={{ border: 0, borderRadius: 6, background: "transparent", padding: "6px 8px", color: "#b42318", font: "700 13px/18px var(--font-tajawal),sans-serif", cursor: deletingPassId === item.id ? "wait" : "pointer" }}>{deletingPassId === item.id ? "Deleting…" : "Delete"}</button></td>
          </tr>)}{visiblePasses.length === 0 && <tr><td colSpan={8} style={{ padding: 24, color: passesError ? "#b42318" : "#677189", textAlign: "center" }}>{passesLoading ? "Loading pass types…" : passesError || "No pass types match these filters."}</td></tr>}</tbody>
        </table></div>
      </section>

      <section aria-label="Entitlement matrix" style={{ boxSizing: "border-box", marginTop: 20, border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 20, boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
        <header style={{ marginBottom: 16 }}><h2 style={{ margin: 0, color: "#101828", fontSize: 16, fontWeight: 700, lineHeight: "24px" }}>Entitlement matrix</h2><p style={{ margin: "4px 0 0", color: "#677189", fontSize: 12, lineHeight: "18px" }}>Access and quota by zone, session group, or benefit for each pass.</p></header>
        {entitlementMatrixLoading ? <p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "22px" }}>Loading entitlement matrix…</p> : entitlementMatrixError ? <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 14, lineHeight: "22px" }}>{entitlementMatrixError}</p> : entitlementMatrix && <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 760, borderCollapse: "collapse", textAlign: "center" }}><thead><tr style={{ height: 42, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}><th style={{ minWidth: 220, padding: "0 16px", textAlign: "left" }}>ZONE / SESSION / BENEFIT</th>{entitlementMatrix.passes.map((pass, index) => <th key={String(pass.id ?? pass.passTypeId ?? `${matrixLabel(pass)}-${index}`)} style={{ padding: "0 10px", whiteSpace: "nowrap" }}>{matrixLabel(pass).toUpperCase()}</th>)}</tr></thead><tbody>{entitlementMatrix.rows.map((row, rowIndex) => <tr key={String(row.id ?? row.key ?? `${matrixLabel(row)}-${rowIndex}`)} style={{ minHeight: 53, borderBottom: "1px solid #e3e8ef", color: "#101828", fontSize: 14, fontWeight: 500, lineHeight: "22px" }}><td style={{ padding: "14px 16px", textAlign: "left" }}>{matrixLabel(row)}</td>{entitlementMatrix.passes.map((pass, columnIndex) => { const cell = matrixCell(row, pass, columnIndex); return <td key={String(pass.id ?? pass.passTypeId ?? columnIndex)} title={cell.label} style={{ padding: "8px 10px", color: cell.denied ? "#98a2b3" : "#9A460E", fontSize: 14, fontWeight: cell.denied ? 400 : 700 }}>{cell.label}</td>; })}</tr>)}</tbody></table>{(!entitlementMatrix.rows.length || !entitlementMatrix.passes.length) && <p style={{ margin: 0, padding: 24, color: "#677189", textAlign: "center", fontSize: 14 }}>No entitlement data is available for this event.</p>}</div>}
      </section>
    </> : tab === "Orders" ? <section aria-label="Orders" style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <div style={{ boxSizing: "border-box", display: "flex", minHeight: 76, flexWrap: "wrap", alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", padding: "16px 18px" }}>
        <label style={{ boxSizing: "border-box", display: "flex", width: 318, maxWidth: "100%", height: 42, flex: "0 1 318px", alignItems: "center", gap: 10, borderRadius: 10, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label="Search order number, buyer or email" placeholder="Search order #, buyer or email..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", fontFamily: "inherit", fontSize: 13, lineHeight: "18px" }}/></label>
        <select aria-label="Filter by payment status" value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)} style={{ boxSizing: "border-box", width: 164, height: 42, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 10px 0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 13 }}><option value="All">Payment: All</option>{[["pending", "Pending"], ["paid", "Paid"], ["failed", "Failed"], ["cancelled", "Cancelled"], ["refunded", "Refunded"], ["partially_refunded", "Partially refunded"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        <select aria-label="Filter by pass type" value={orderPassFilter} onChange={(event) => setOrderPassFilter(event.target.value)} style={{ boxSizing: "border-box", width: 140, height: 42, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 10px 0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 13 }}><option value="All">Pass: All</option>{[...new Map((ordersResult?.orders ?? []).map(orderRow).filter((order) => order.passTypeId).map((order) => [order.passTypeId, order.pass])).entries()].map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#677189", fontSize: 12 }}>From<input aria-label="Orders from date" type="date" value={orderFrom} onChange={(event) => setOrderFrom(event.target.value)} style={{ boxSizing: "border-box", height: 42, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 8px", color: "#36405a", fontFamily: "inherit", fontSize: 12 }}/></label>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#677189", fontSize: 12 }}>To<input aria-label="Orders to date" type="date" value={orderTo} onChange={(event) => setOrderTo(event.target.value)} style={{ boxSizing: "border-box", height: 42, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 8px", color: "#36405a", fontFamily: "inherit", fontSize: 12 }}/></label>
        <button type="button" onClick={exportCsv} style={{ display: "inline-flex", width: 76, height: 42, alignItems: "center", justifyContent: "center", marginLeft: "auto", border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", color: "#36405a", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Export</button>
      </div>
      {ordersResult && <div aria-label="Order counters" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, borderBottom: "1px solid #e3e8ef", padding: "10px 18px", color: "#677189", fontSize: 12, lineHeight: "18px" }}><strong style={{ color: "#36405a" }}>{ordersResult.total.toLocaleString()} total orders</strong>{Object.entries(ordersResult.counters).filter(([, value]) => typeof value === "string" || typeof value === "number").map(([key, value]) => <span key={key} style={{ borderRadius: 999, background: "#f0f3f7", padding: "3px 9px" }}>{key.replaceAll(/([A-Z])/g, " $1").replaceAll("_", " ")}: {typeof value === "number" ? value.toLocaleString() : value}</span>)}</div>}
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 920, borderCollapse: "collapse", textAlign: "left" }}><thead><tr style={{ height: 44, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>{["ORDER", "BUYER", "ITEMS", "AMOUNT", "PAYMENT", "TICKETS", "CREATED", ""].map((heading) => <th key={heading} style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{heading}</th>)}</tr></thead><tbody>
        {visibleOrders.map((order, index) => { const tone = order.payment === "Paid" ? ["#DCFCE7", "#166534"] : order.payment === "Refunded" || order.payment === "Partially refunded" || order.payment === "Cancelled" ? ["#f0f3f7", "#475569"] : order.payment === "Failed" ? ["#fee2e2", "#dc2626"] : ["#fff2c2", "#b45309"]; return <tr key={`${order.resourceId}-${index}`} style={{ height: 65, borderTop: "1px solid #e3e8ef", background: index % 2 ? "#f7f9fb" : "#fff", color: "#101828", fontSize: 14, lineHeight: "22px" }}><td style={{ padding: "0 16px", color: "#0a3f8b", fontWeight: 500 }}><button type="button" onClick={() => { void viewOrder(order); }} style={{ border: 0, background: "transparent", padding: 0, color: "inherit", font: "500 14px/22px var(--font-tajawal),sans-serif", cursor: "pointer" }}>{order.id}</button></td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{order.buyer}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{order.items}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{order.amount}</td><td style={{ padding: "0 16px" }}><span style={{ display: "inline-flex", minHeight: 24, alignItems: "center", gap: 6, borderRadius: 999, background: tone[0], padding: "0 10px", color: tone[1], fontSize: 12, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><i style={{ width: 6, height: 6, borderRadius: "50%", background: tone[1] }}/>{order.payment}</span></td><td style={{ padding: "0 16px", color: order.tickets === "Not issued" ? "#677189" : "#101828", whiteSpace: "nowrap" }}>{order.tickets}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{order.created}</td><td style={{ padding: "0 12px", textAlign: "center" }}><button type="button" aria-label={`View order ${order.id}`} onClick={() => { void viewOrder(order); }} style={{ border: 0, background: "transparent", color: "#677189", fontSize: 18, cursor: "pointer" }}>···</button></td></tr>; })}
        {!visibleOrders.length && <tr><td colSpan={8} style={{ padding: 26, color: ordersError ? "#b42318" : "#677189", textAlign: "center" }}>{ordersLoading ? "Loading orders…" : ordersError || "No orders match these filters."}</td></tr>}
      </tbody></table></div>
      <footer style={{ display: "flex", minHeight: 68, alignItems: "center", justifyContent: "space-between", gap: 12, borderTop: "1px solid #e3e8ef", padding: "12px 18px", color: "#677189", fontSize: 12 }}><span>{ordersLoading ? "Loading orders…" : `Showing ${ordersResult?.total ? (ordersResult.page - 1) * ordersPageSize + 1 : 0}-${(ordersResult?.page ?? 1) * ordersPageSize > (ordersResult?.total ?? 0) ? ordersResult?.total ?? 0 : (ordersResult?.page ?? 1) * ordersPageSize} of ${ordersResult?.total ?? 0}`}</span><div style={{ display: "flex", alignItems: "center", gap: 10 }}><button type="button" disabled={orderPage <= 1 || ordersLoading} onClick={() => setOrderPage((current) => Math.max(1, current - 1))} style={{ height: 36, border: "1px solid #e3e8ef", borderRadius: 8, background: "#fff", padding: "0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: orderPage <= 1 || ordersLoading ? "not-allowed" : "pointer" }}>Previous</button><span>Page {ordersResult?.page ?? orderPage} of {ordersResult?.totalPages ?? 1}</span><button type="button" disabled={orderPage >= (ordersResult?.totalPages ?? 1) || ordersLoading} onClick={() => setOrderPage((current) => current + 1)} style={{ height: 36, border: "1px solid #e3e8ef", borderRadius: 8, background: "#fff", padding: "0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: orderPage >= (ordersResult?.totalPages ?? 1) || ordersLoading ? "not-allowed" : "pointer" }}>Next</button></div></footer>
    </section> : tab === "Discount codes" ? <section aria-label="Discount codes" style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <div style={{ boxSizing: "border-box", display: "flex", minHeight: 66, flexWrap: "wrap", alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", padding: "14px 16px" }}>
        <label style={{ boxSizing: "border-box", display: "flex", width: 280, maxWidth: "100%", height: 38, flex: "0 1 280px", alignItems: "center", gap: 8, borderRadius: 9, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label="Search discount codes" placeholder="Search code or description..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", fontFamily: "inherit", fontSize: 13 }}/></label>
        <select aria-label="Filter discount codes by status" value={couponStatus} onChange={(event) => { setCouponStatus(event.target.value); setCouponPage(1); }} style={{ boxSizing: "border-box", width: 130, height: 38, border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", padding: "0 10px", color: "#36405a", fontFamily: "inherit", fontSize: 13 }}><option value="All">Status: All</option><option value="active">Active</option><option value="disabled">Disabled</option></select>
        <button type="button" onClick={exportCsv} style={{ display: "inline-flex", width: 76, height: 38, alignItems: "center", justifyContent: "center", marginLeft: "auto", border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", color: "#36405a", fontFamily: "inherit", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Export</button>
      </div>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 1050, borderCollapse: "collapse", textAlign: "left" }}><thead><tr style={{ height: 42, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, letterSpacing: ".06em" }}>{["CODE", "DESCRIPTION", "DISCOUNT", "REDEMPTIONS", "REMAINING", "STARTS", "ENDS", "STATUS", "ACTIONS"].map((heading) => <th key={heading} style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{heading}</th>)}</tr></thead><tbody>
        {visibleCoupons.map((coupon, index) => {
          const percentOff = coupon.percentOff;
          const amountOffMinor = coupon.amountOffMinor;
          const discount = percentOff != null ? `${couponValue(coupon, "percentOff")}%` : amountOffMinor != null ? `${couponValue(coupon, "amountOffMinor")} minor units` : "—";
          const statusValue = couponValue(coupon, "status", "disabled").toLowerCase();
          const active = statusValue === "active";
          const limit = coupon.maxRedemptions == null ? "Unlimited" : `${couponValue(coupon, "redeemedCount", "0")} / ${couponValue(coupon, "maxRedemptions")}`;
          const remaining = coupon.remaining == null ? "Unlimited" : couponValue(coupon, "remaining");
          return <tr key={couponValue(coupon, "id", `${couponValue(coupon, "code")}-${index}`)} style={{ height: 58, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 14, lineHeight: "22px" }}><td style={{ padding: "0 14px", fontWeight: 700, whiteSpace: "nowrap" }}><button type="button" onClick={() => { void viewCoupon(coupon); }} disabled={!couponValue(coupon, "id", "")} style={{ border: 0, borderRadius: 4, background: "transparent", padding: 0, color: "#0a3f8b", font: "inherit", fontWeight: 700, textDecoration: "underline", cursor: "pointer" }}>{couponValue(coupon, "code")}</button></td><td style={{ padding: "0 14px", color: "#36405a" }}>{couponValue(coupon, "description")}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{discount}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{limit}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{remaining}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{couponDate(coupon.startsAt)}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{couponDate(coupon.endsAt)}</td><td style={{ padding: "0 14px" }}><span style={{ display: "inline-flex", minHeight: 24, alignItems: "center", gap: 6, borderRadius: 999, background: active ? "#dcfce7" : "#f0f3f7", padding: "0 10px", color: active ? "#15803d" : "#475467", fontSize: 13, fontWeight: 700 }}>{active ? "Active" : "Disabled"}</span></td><td style={{ padding: "0 12px", textAlign: "center" }}><button type="button" disabled={!couponValue(coupon, "id", "") || deletingCouponId === couponValue(coupon, "id", "")} onClick={() => { void removeCoupon(coupon); }} style={{ border: 0, borderRadius: 6, background: "transparent", padding: "6px 8px", color: "#b42318", font: "700 13px/18px var(--font-tajawal),sans-serif", cursor: deletingCouponId === couponValue(coupon, "id", "") ? "wait" : "pointer" }}>{deletingCouponId === couponValue(coupon, "id", "") ? "Deleting…" : "Delete"}</button></td></tr>;
        })}
        {!visibleCoupons.length && <tr><td colSpan={9} style={{ padding: 28, color: "#677189", textAlign: "center" }}>{couponLoading ? "Loading discount codes…" : couponError || "No discount codes found."}</td></tr>}
      </tbody></table></div>
      <footer style={{ display: "flex", minHeight: 62, alignItems: "center", justifyContent: "space-between", gap: 12, borderTop: "1px solid #e3e8ef", padding: "10px 16px", color: "#677189", fontSize: 12 }}><span>Showing {couponResult?.total ? (couponPage - 1) * couponPageSize + 1 : 0}-{Math.min(couponPage * couponPageSize, couponResult?.total ?? 0)} of {(couponResult?.total ?? 0).toLocaleString("en-US")}</span><div style={{ display: "flex", alignItems: "center", gap: 8 }}><button type="button" aria-label="Previous page" disabled={couponPage <= 1 || couponLoading} onClick={() => setCouponPage((value) => Math.max(1, value - 1))} style={{ width: 36, height: 36, border: "1px solid #e3e8ef", borderRadius: 8, background: "#fff", color: "#36405a" }}>‹</button><span>{couponPage} / {couponResult?.totalPages ?? 1}</span><button type="button" aria-label="Next page" disabled={couponPage >= (couponResult?.totalPages ?? 1) || couponLoading} onClick={() => setCouponPage((value) => value + 1)} style={{ width: 36, height: 36, border: "1px solid #e3e8ef", borderRadius: 8, background: "#fff", color: "#36405a" }}>›</button></div></footer>
    </section> : <>
      <nav aria-label="Refund request status" style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "0 0 20px" }}>{([ ["All", refundTotal], ["Awaiting approval", refundCount("Awaiting approval")], ["Gateway pending", refundCount("Gateway pending")], ["Refunded", refundCount("Refunded")], ["Rejected", refundCount("Rejected")], ["Failed", refundCount("Failed")] ] as const).map(([label, count]) => <button key={label} type="button" onClick={() => { setRefundBucket(label as RefundRequest["status"] | "All"); setRefundStatus("All"); setRefundPage(1); }} aria-pressed={refundBucket === label} style={{ display: "inline-flex", height: 34, alignItems: "center", gap: 6, border: `1px solid ${refundBucket === label ? "#DB6714" : "#c2cad6"}`, borderRadius: 999, background: refundBucket === label ? "#fff2e8" : "#fff", padding: "0 12px", color: refundBucket === label ? "#9a460e" : "#36405a", font: "700 13px/18px var(--font-tajawal),sans-serif", whiteSpace: "nowrap" }}>{label}{count > 0 && <span style={{ fontWeight: 500 }}>{count}</span>}</button>)}</nav>
      <section aria-label="Refund requests" style={{ overflow: "hidden", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
        <div style={{ boxSizing: "border-box", display: "flex", minHeight: 66, flexWrap: "wrap", alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", padding: "14px 16px" }}>
          <label style={{ boxSizing: "border-box", display: "flex", width: 278, maxWidth: "100%", height: 38, flex: "0 1 278px", alignItems: "center", gap: 8, borderRadius: 9, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label="Search refund request or buyer" placeholder="Search order # or buyer..." value={search} onChange={(event) => { setSearch(event.target.value); setRefundPage(1); }} style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", fontFamily: "inherit", fontSize: 13, lineHeight: "18px" }}/></label>
          <select aria-label="Filter by refund status" value={refundStatus} onChange={(event) => { setRefundStatus(event.target.value); setRefundPage(1); }} style={{ boxSizing: "border-box", width: 150, height: 38, border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", padding: "0 10px", color: "#36405a", fontFamily: "inherit", fontSize: 13 }}><option value="All">Status: All</option>{["Awaiting approval", "Gateway pending", "Refunded", "Rejected", "Failed"].map((value) => <option key={value}>{value}</option>)}</select>
        </div>
        <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 900, borderCollapse: "collapse", textAlign: "left" }}><thead><tr style={{ height: 38, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, lineHeight: "16px", letterSpacing: ".06em" }}>{["REQUEST", "ORDER", "BUYER", "AMOUNT", "REQUESTED BY", "CURRENT STEP", "STATUS", ""].map((heading) => <th key={heading} style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{heading}</th>)}</tr></thead><tbody>{visibleRefunds.map((request) => { const awaiting = request.status === "Awaiting approval"; const statusTone = awaiting ? ["#fff2c2", "#b45309"] : request.status === "Gateway pending" ? ["#dbeafe", "#2563eb"] : request.status === "Refunded" ? ["#dcfce7", "#15803d"] : ["#fee2e2", "#dc2626"]; return <tr key={request.id} style={{ height: 56, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 14, lineHeight: "22px" }}><td style={{ padding: "0 14px", color: "#0a3f8b", fontWeight: 500, whiteSpace: "nowrap" }}><button type="button" onClick={() => { void viewRefund(request); }} disabled={request.id === "—"} style={{ border: 0, background: "transparent", padding: 0, color: "inherit", font: "500 14px/22px var(--font-tajawal),sans-serif", textDecoration: "underline", cursor: request.id === "—" ? "default" : "pointer" }}>{request.id}</button></td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{request.order}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{request.buyer}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{request.amount}</td><td style={{ padding: "0 14px", color: "#36405a", whiteSpace: "nowrap" }}>{request.requester}</td><td style={{ padding: "0 14px", whiteSpace: "nowrap" }}>{request.step}</td><td style={{ padding: "0 14px" }}><span style={{ display: "inline-flex", minHeight: 24, alignItems: "center", gap: 6, borderRadius: 999, background: statusTone[0], padding: "0 10px", color: statusTone[1], fontSize: 13, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><i style={{ width: 6, height: 6, borderRadius: "50%", background: "currentColor" }}/>{request.status}</span></td><td style={{ position: "relative", padding: "0 12px", textAlign: "center" }}><button type="button" aria-label={`Actions for ${request.id}`} aria-expanded={refundMenu === request.id} onClick={() => setRefundMenu(refundMenu === request.id ? "" : request.id)} style={{ border: 0, background: "transparent", color: "#677189", fontSize: 18 }}>···</button>{refundMenu === request.id && <div style={{ position: "absolute", zIndex: 8, top: 42, right: 8, display: "grid", minWidth: 164, border: "1px solid #e3e8ef", borderRadius: 9, background: "#fff", padding: 5, boxShadow: "0 4px 14px rgb(15 23 41 / 12%)" }}>{request.status === "Awaiting approval" && <><button type="button" onClick={() => updateRefundStatus(request.id, "Gateway pending")} style={{ border: 0, borderRadius: 6, background: "#fff", padding: "8px 10px", color: "#36405a", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left" }}>Approve request</button><button type="button" onClick={() => updateRefundStatus(request.id, "Rejected")} style={{ border: 0, borderRadius: 6, background: "#fff", padding: "8px 10px", color: "#dc2626", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left" }}>Reject request</button></>}{request.status === "Gateway pending" && <button type="button" onClick={() => updateRefundStatus(request.id, "Refunded")} style={{ border: 0, borderRadius: 6, background: "#fff", padding: "8px 10px", color: "#36405a", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left" }}>Mark as refunded</button>}{(request.status === "Refunded" || request.status === "Rejected") && <span style={{ padding: "8px 10px", color: "#677189", fontSize: 13 }}>No actions available</span>}</div>}</td></tr>; })}{visibleRefunds.length === 0 && <tr><td colSpan={8} style={{ padding: 26, color: refundError ? "#b42318" : "#677189", textAlign: "center" }}>{refundLoading ? "Loading refund requests…" : refundError || "No refund requests in this status."}</td></tr>}</tbody></table></div>
        <footer style={{ display: "flex", minHeight: 60, alignItems: "center", justifyContent: "space-between", gap: 12, borderTop: "1px solid #e3e8ef", padding: "10px 16px", color: "#677189", fontSize: 12, lineHeight: "18px" }}><span>{refundLoading ? "Loading refund requests…" : `Showing ${refundTotal ? (refundPage - 1) * refundsPerPage + 1 : 0}-${Math.min(refundPage * refundsPerPage, refundTotal)} of ${refundTotal}`}</span><div style={{ display: "flex", alignItems: "center", gap: 8 }}><button type="button" aria-label="Previous page" disabled={refundPage <= 1 || refundLoading} onClick={() => setRefundPage((current) => Math.max(1, current - 1))} style={{ height: 36, border: "1px solid #e3e8ef", borderRadius: 8, background: "#fff", padding: "0 12px", color: "#36405a", font: "700 13px/18px var(--font-tajawal),sans-serif" }}>Previous</button><span>Page {refundPage} of {refundPageCount}</span><button type="button" aria-label="Next page" disabled={refundPage >= refundPageCount || refundLoading} onClick={() => setRefundPage((current) => Math.min(refundPageCount, current + 1))} style={{ height: 36, border: "1px solid #e3e8ef", borderRadius: 8, background: "#fff", padding: "0 12px", color: "#36405a", font: "700 13px/18px var(--font-tajawal),sans-serif" }}>Next</button></div></footer>
      </section>
      {showRefundInfo && <aside style={{ display: "flex", alignItems: "flex-start", gap: 12, marginTop: 20, borderRadius: 12, background: "#dbeafe", padding: "14px 16px", color: "#2563eb" }}><span style={{ display: "grid", width: 18, height: 18, flex: "0 0 18px", placeItems: "center", border: "1.5px solid currentColor", borderRadius: "50%", fontSize: 12, fontWeight: 700, lineHeight: "16px" }}>i</span><div style={{ flex: 1, color: "#101828" }}><p style={{ margin: 0, fontSize: 14, fontWeight: 500, lineHeight: "22px" }}>How refunds are approved</p><p style={{ margin: "2px 0 0", color: "#36405a", fontSize: 14, lineHeight: "22px" }}>Finance requests, the Owner approves, then the payment gateway refunds. Full or partial until the event opens; after that, Owner only.</p></div><button type="button" aria-label="Dismiss refund guidance" onClick={() => setShowRefundInfo(false)} style={{ border: 0, borderRadius: 6, background: "transparent", color: "#677189", fontSize: 20, lineHeight: "20px" }}>×</button></aside>}
    </>}

    {selectedRefundId && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !refundDetailsLoading) setSelectedRefundId(""); }} style={{ position: "fixed", zIndex: 59, inset: 0, display: "grid", placeItems: "center", overflowY: "auto", background: "rgba(11,31,69,.38)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="refund-details-title" style={{ width: "min(100%, 760px)", maxHeight: "calc(100vh - 40px)", overflowY: "auto", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}>
      <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 18 }}><div><p style={{ margin: "0 0 4px", color: "#677189", fontSize: 12, lineHeight: "18px" }}>Tickets &amp; Orders / Refund requests</p><h2 id="refund-details-title" style={{ margin: 0, color: "#0b1f45", fontSize: 22, lineHeight: "30px" }}>Refund {orderText(refundDetails?.refundNumber ?? refundDetails?.requestNumber ?? refundDetails?.number, selectedRefundId)}</h2></div><button type="button" aria-label="Close refund details" disabled={refundDetailsLoading} onClick={() => setSelectedRefundId("")} style={{ width: 34, height: 34, border: 0, borderRadius: 8, background: "#f0f3f7", color: "#677189", fontSize: 22, cursor: "pointer" }}>×</button></header>
      {refundDetailsLoading ? <p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "22px" }}>Loading refund details…</p> : refundDetailsError ? <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 14, lineHeight: "22px" }}>{refundDetailsError}</p> : refundDetails && <><dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 14, margin: 0 }}>{Object.entries(refundDetails).filter(([, value]) => value !== undefined && value !== null && typeof value !== "object").map(([key, value]) => <div key={key}><dt style={{ color: "#677189", fontSize: 12, lineHeight: "18px" }}>{orderFieldLabel(key)}</dt><dd style={{ margin: "3px 0 0", color: "#36405a", fontSize: 14, lineHeight: "22px", overflowWrap: "anywhere" }}>{String(value)}</dd></div>)}</dl>{Object.entries(refundDetails).filter(([, value]) => value && typeof value === "object").map(([key, value]) => <section key={key} style={{ marginTop: 16, borderTop: "1px solid #e3e8ef", paddingTop: 14 }}><h3 style={{ margin: "0 0 8px", color: "#101828", fontSize: 16, lineHeight: "24px" }}>{orderFieldLabel(key)}</h3><pre style={{ margin: 0, overflowX: "auto", borderRadius: 8, background: "#f7f9fb", padding: 12, color: "#36405a", fontSize: 12, lineHeight: "18px", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{JSON.stringify(value, null, 2)}</pre></section>)}{refundRejectionOpen && <section style={{ display: "grid", gap: 8, marginTop: 16, borderTop: "1px solid #e3e8ef", paddingTop: 14 }}><label htmlFor="refund-rejection-note" style={{ color: "#36405a", fontSize: 13, fontWeight: 700 }}>Rejection note (optional)</label><textarea id="refund-rejection-note" maxLength={500} rows={3} value={refundRejectionNote} onChange={(event) => setRefundRejectionNote(event.target.value)} style={{ ...inputStyle, width: "100%", height: "auto", boxSizing: "border-box", resize: "vertical" }}/>{refundRejectionError && <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{refundRejectionError}</p>}<div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}><ActionButton variant="secondary" type="button" disabled={refundRejectionLoading} onClick={() => { setRefundRejectionOpen(false); setRefundRejectionError(""); }}>Cancel</ActionButton><ActionButton variant="primary" type="button" disabled={refundRejectionLoading || refundRejectionNote.length > 500} onClick={() => { void rejectRefund(); }}>{refundRejectionLoading ? "Rejecting…" : "Confirm rejection"}</ActionButton></div></section>}{refundApprovalError && <p role="alert" style={{ margin: "16px 0 0", color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{refundApprovalError}</p>}<div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>{String(refundDetails.status ?? refundDetails.refundStatus ?? "") === "awaiting_approval" && <>{!refundRejectionOpen && <><ActionButton variant="primary" type="button" disabled={refundApprovalLoading || refundRejectionLoading} onClick={() => { void approveRefund(); }}>{refundApprovalLoading ? "Approving…" : "Approve refund"}</ActionButton><ActionButton variant="secondary" type="button" disabled={refundApprovalLoading || refundRejectionLoading} onClick={() => { setRefundRejectionOpen(true); setRefundRejectionError(""); }}>Reject refund</ActionButton></>}</>}<ActionButton variant="secondary" type="button" disabled={refundApprovalLoading || refundRejectionLoading} onClick={() => setSelectedRefundId("")}>Close</ActionButton></div></>}
    </section></div>}

    {selectedPassId && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !passDetailsLoading) setSelectedPassId(""); }} style={{ position: "fixed", zIndex: 55, inset: 0, display: "grid", placeItems: "center", overflowY: "auto", background: "rgba(11,31,69,.35)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="pass-details-title" style={{ width: "min(100%, 620px)", maxHeight: "calc(100vh - 40px)", overflowY: "auto", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}>
      <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}><div><h2 id="pass-details-title" style={{ margin: 0, color: "#0b1f45", fontSize: 20, lineHeight: "28px" }}>Pass type details</h2><p style={{ margin: "4px 0 0", color: "#677189", fontSize: 14, lineHeight: "22px" }}>Price, availability, benefits, zones, and sale status.</p></div><button type="button" aria-label="Close pass details" disabled={passDetailsLoading} onClick={() => setSelectedPassId("")} style={{ border: 0, borderRadius: 6, background: "transparent", color: "#677189", fontSize: 22, cursor: "pointer" }}>×</button></header>
      {passDetailsLoading ? <p style={{ margin: "20px 0 0", color: "#677189", fontSize: 14, lineHeight: "22px" }}>Loading pass type…</p> : passDetailsError && !passEditing ? <p role="alert" style={{ margin: "20px 0 0", color: "#b42318", fontSize: 14, lineHeight: "22px" }}>{passDetailsError}</p> : passEditing ? <form onSubmit={savePassChanges} style={{ display: "grid", gap: 12, marginTop: 20 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Name (English)<input maxLength={120} value={passEditNameEn} onChange={(event) => setPassEditNameEn(event.target.value)} style={inputStyle}/></label><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Name (Arabic)<input maxLength={120} value={passEditNameAr} onChange={(event) => setPassEditNameAr(event.target.value)} style={inputStyle}/></label></div>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10 }}><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Price (minor units)<input required type="number" min={0} max={100000000} step={1} value={passEditPrice} onChange={(event) => setPassEditPrice(event.target.value)} style={inputStyle}/></label><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Currency<input required minLength={3} maxLength={3} value={passEditCurrency} onChange={(event) => setPassEditCurrency(event.target.value)} style={inputStyle}/></label></div>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Status<select value={passEditStatus} onChange={(event) => setPassEditStatus(event.target.value as Pass["status"])} style={{ ...inputStyle, background: "#fff" }}>{["draft", "on_sale", "paused", "sold_out", "archived"].map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}</select></label>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Days (comma separated)<input value={passEditDays} onChange={(event) => setPassEditDays(event.target.value)} placeholder="1, 2" style={inputStyle}/></label>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Benefits (JSON array)<textarea rows={4} value={passEditBenefits} onChange={(event) => setPassEditBenefits(event.target.value)} style={{ ...inputStyle, height: "auto", padding: 10, fontFamily: "monospace", resize: "vertical" }}/></label>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Revision note<input maxLength={300} value={passEditNote} onChange={(event) => setPassEditNote(event.target.value)} placeholder="Optional note for version history" style={inputStyle}/></label>
        <p style={{ margin: 0, color: "#677189", fontSize: 12, lineHeight: "18px" }}>Quota is managed separately and is not changed here.</p>
        {passDetailsError && <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{passDetailsError}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}><ActionButton variant="secondary" type="button" disabled={passSaving} onClick={() => { setPassEditing(false); setPassDetailsError(""); }}>Cancel</ActionButton><ActionButton variant="primary" type="submit" disabled={passSaving}>{passSaving ? "Saving…" : "Save changes"}</ActionButton></div>
      </form> : passDetails && <><dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 14, margin: "20px 0 0" }}>{Object.entries(passDetails).filter(([, value]) => value !== undefined).map(([key, value]) => <div key={key}><dt style={{ color: "#677189", fontSize: 12, lineHeight: "18px" }}>{orderFieldLabel(key)}</dt><dd style={{ margin: "3px 0 0", color: "#36405a", fontSize: 14, lineHeight: "22px", overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>{value === null ? "—" : typeof value === "object" ? JSON.stringify(value, null, 2) : String(value)}</dd></div>)}</dl><div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}><ActionButton variant="secondary" type="button" onClick={() => setSelectedPassId("")}>Close</ActionButton><ActionButton variant="primary" type="button" onClick={beginPassEdit}>Edit pass type</ActionButton></div></>}
      {!passDetailsLoading && passDetails && !passEditing && <form onSubmit={savePassQuota} style={{ display: "grid", gap: 10, marginTop: 18, borderTop: "1px solid #e3e8ef", paddingTop: 16 }}>
        <h3 style={{ margin: 0, color: "#101828", fontSize: 16, lineHeight: "24px" }}>Pass quota</h3>
        <p style={{ margin: 0, color: "#677189", fontSize: 12, lineHeight: "18px" }}>Quota cannot be lower than sold plus reserved seats. Leave blank for unlimited.</p>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Quota<input type="number" min={0} step={1} value={passQuotaDraft} onChange={(event) => setPassQuotaDraft(event.target.value)} placeholder="Unlimited" style={inputStyle}/></label>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Audit note<input maxLength={300} value={passQuotaNote} onChange={(event) => setPassQuotaNote(event.target.value)} placeholder="Optional reason for this change" style={inputStyle}/></label>
        {passQuotaError && <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{passQuotaError}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end" }}><ActionButton variant="primary" type="submit" disabled={passQuotaSaving}>{passQuotaSaving ? "Saving…" : "Update quota"}</ActionButton></div>
      </form>}
      {!passDetailsLoading && passDetails && !passEditing && <form onSubmit={savePassRules} style={{ display: "grid", gap: 10, marginTop: 18, borderTop: "1px solid #e3e8ef", paddingTop: 16 }}>
        <h3 style={{ margin: 0, color: "#101828", fontSize: 16, lineHeight: "24px" }}>Entitlement rules</h3>
        <p style={{ margin: 0, color: "#677189", fontSize: 12, lineHeight: "18px" }}>Replace all rules for this pass. Subjects must belong to this event. Use subjectId for UUID subjects or subjectKey for keyed subjects.</p>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Rules (JSON array)<textarea rows={7} value={passRulesJson} onChange={(event) => setPassRulesJson(event.target.value)} style={{ ...inputStyle, height: "auto", padding: 10, fontFamily: "monospace", resize: "vertical" }}/></label>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Revision note<input maxLength={300} value={passRulesNote} onChange={(event) => setPassRulesNote(event.target.value)} placeholder="Optional note for version history" style={inputStyle}/></label>
        {passRulesError && <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{passRulesError}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end" }}><ActionButton variant="primary" type="submit" disabled={passRulesSaving}>{passRulesSaving ? "Saving…" : "Replace entitlement rules"}</ActionButton></div>
      </form>}
      {!passDetailsLoading && passDetails && !passEditing && <section aria-label="Pass type change history" style={{ display: "grid", gap: 10, marginTop: 18, borderTop: "1px solid #e3e8ef", paddingTop: 16 }}>
        <h3 style={{ margin: 0, color: "#101828", fontSize: 16, lineHeight: "24px" }}>Change history</h3>
        {passHistoryLoading ? <p style={{ margin: 0, color: "#677189", fontSize: 13, lineHeight: "20px" }}>Loading change history…</p> : passHistoryError ? <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 13, lineHeight: "20px" }}>{passHistoryError}</p> : passHistory.length ? <div style={{ display: "grid", gap: 8 }}>{passHistory.map((entry, index) => <article key={String(entry.id ?? entry.version ?? index)} style={{ border: "1px solid #e3e8ef", borderRadius: 9, padding: 12 }}><dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: "8px 12px", margin: 0 }}>{Object.entries(entry).filter(([, value]) => value !== undefined && value !== null).map(([key, value]) => <div key={key}><dt style={{ color: "#677189", fontSize: 11, lineHeight: "16px" }}>{orderFieldLabel(key)}</dt><dd style={{ margin: "2px 0 0", color: "#36405a", fontSize: 13, lineHeight: "18px", overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>{typeof value === "object" ? JSON.stringify(value, null, 2) : String(value)}</dd></div>)}</dl></article>)}</div> : <p style={{ margin: 0, color: "#677189", fontSize: 13, lineHeight: "20px" }}>No change history is available.</p>}
      </section>}
    </section></div>}

    {selectedCouponId && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !couponUpdating) closeCouponDetails(); }} style={{ position: "fixed", zIndex: 56, inset: 0, display: "grid", placeItems: "center", overflowY: "auto", background: "rgba(11,31,69,.35)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="coupon-details-title" style={{ width: "min(100%, 560px)", maxHeight: "calc(100vh - 40px)", overflowY: "auto", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}><div><h2 id="coupon-details-title" style={{ margin: 0, color: "#0b1f45", fontSize: 20, lineHeight: "28px" }}>{couponEditing ? "Edit discount code" : "Discount code details"}</h2><p style={{ margin: "4px 0 0", color: "#677189", fontSize: 14, lineHeight: "22px" }}>{couponEditing ? "Update the code settings or disable it." : "Orders already created keep the discount they were given."}</p></div><button type="button" aria-label="Close details" disabled={couponUpdating} onClick={closeCouponDetails} style={{ border: 0, borderRadius: 6, background: "transparent", color: "#677189", fontSize: 22, cursor: couponUpdating ? "not-allowed" : "pointer" }}>×</button></div>
      {couponDetailsLoading ? <p style={{ margin: "20px 0 0", color: "#677189", fontSize: 14 }}>Loading discount code…</p> : couponDetailsError && !couponEditing ? <p role="alert" style={{ margin: "20px 0 0", color: "#b42318", fontSize: 14, lineHeight: "22px" }}>{couponDetailsError}</p> : couponEditing ? <form onSubmit={saveCouponChanges} style={{ display: "grid", gap: 12, marginTop: 18 }}>
        <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Code<input required minLength={2} maxLength={40} pattern="[A-Za-z0-9_-]{2,40}" value={couponEditCode} onChange={(event) => setCouponEditCode(event.target.value.toUpperCase())} style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 11px", font: "400 14px/22px var(--font-tajawal),sans-serif" }}/></label>
        <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Description<input maxLength={200} value={couponEditDescription} onChange={(event) => setCouponEditDescription(event.target.value)} style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 11px", font: "400 14px/22px var(--font-tajawal),sans-serif" }}/></label>
        <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Discount type<select value={couponEditDiscountType} onChange={(event) => setCouponEditDiscountType(event.target.value as "percent" | "amount")} style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", padding: "0 11px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" }}><option value="percent">Percent off</option><option value="amount">Fixed amount off</option></select></label>
        {couponEditDiscountType === "percent" ? <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Percent off<input required type="number" min={1} max={100} step={1} value={couponEditPercent} onChange={(event) => setCouponEditPercent(event.target.value)} style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 11px", font: "400 14px/22px var(--font-tajawal),sans-serif" }}/></label> : <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Amount off in minor units<input required type="number" min={1} max={100000000} step={1} value={couponEditAmount} onChange={(event) => setCouponEditAmount(event.target.value)} style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 11px", font: "400 14px/22px var(--font-tajawal),sans-serif" }}/></label>}
        <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Maximum redemptions<input type="number" min={1} step={1} value={couponEditMaxRedemptions} onChange={(event) => setCouponEditMaxRedemptions(event.target.value)} placeholder="Unlimited" style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 11px", font: "400 14px/22px var(--font-tajawal),sans-serif" }}/></label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}><label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Starts at<input type="datetime-local" value={couponEditStartsAt} onChange={(event) => setCouponEditStartsAt(event.target.value)} style={{ height: 40, boxSizing: "border-box", width: "100%", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 8px", font: "400 13px var(--font-tajawal),sans-serif" }}/></label><label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Ends at<input type="datetime-local" value={couponEditEndsAt} onChange={(event) => setCouponEditEndsAt(event.target.value)} style={{ height: 40, boxSizing: "border-box", width: "100%", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 8px", font: "400 13px var(--font-tajawal),sans-serif" }}/></label></div>
        <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Status<select value={couponEditStatus} onChange={(event) => setCouponEditStatus(event.target.value as "active" | "disabled")} style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", padding: "0 11px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" }}><option value="active">Active</option><option value="disabled">Disabled</option></select></label>
        {couponDetailsError && <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{couponDetailsError}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}><button type="button" disabled={couponUpdating} onClick={() => { setCouponEditing(false); setCouponDetailsError(""); }} style={{ height: 40, border: 0, background: "transparent", padding: "0 12px", color: "#9A460E", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: couponUpdating ? "not-allowed" : "pointer" }}>Cancel</button><ActionButton variant="primary" type="submit" disabled={couponUpdating}>{couponUpdating ? "Saving…" : "Save changes"}</ActionButton></div>
      </form> : couponDetails && <><dl style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 14, margin: "20px 0 0" }}>{[["Code", couponValue(couponDetails, "code")], ["Description", couponValue(couponDetails, "description")], ["Percent off", couponDetails.percentOff == null ? "—" : `${couponValue(couponDetails, "percentOff")}%`], ["Amount off", couponDetails.amountOffMinor == null ? "—" : `${couponValue(couponDetails, "amountOffMinor")} minor units`], ["Maximum redemptions", couponValue(couponDetails, "maxRedemptions", "Unlimited")], ["Redeemed", couponValue(couponDetails, "redeemedCount", "0")], ["Remaining", couponValue(couponDetails, "remaining", "Unlimited")], ["Status", couponValue(couponDetails, "status")], ["Starts", couponDate(couponDetails.startsAt)], ["Ends", couponDate(couponDetails.endsAt)]].map(([label, value]) => <div key={label}><dt style={{ color: "#677189", fontSize: 12, lineHeight: "18px" }}>{label}</dt><dd style={{ margin: "3px 0 0", color: "#36405a", fontSize: 14, lineHeight: "22px", overflowWrap: "anywhere" }}>{value}</dd></div>)}</dl><div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}><ActionButton variant="secondary" type="button" onClick={closeCouponDetails}>Close</ActionButton><ActionButton variant="primary" type="button" onClick={beginCouponEdit}>Edit code</ActionButton></div></>}
    </section></div>}
    {selectedOrderId && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !orderDetailsLoading && !orderRefundSaving) closeOrderDetails(); }} style={{ position: "fixed", zIndex: 58, inset: 0, display: "grid", placeItems: "center", overflowY: "auto", background: "rgba(11,31,69,.38)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="order-details-title" style={{ width: "min(100%, 820px)", maxHeight: "calc(100vh - 40px)", overflowY: "auto", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}>
      <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 18 }}><div><p style={{ margin: "0 0 4px", color: "#677189", fontSize: 12, lineHeight: "18px" }}>Tickets &amp; Orders / Orders / {orderText(orderDetails?.orderNumber ?? orderDetails?.number ?? selectedOrderId)}</p><h2 id="order-details-title" style={{ margin: 0, color: "#0b1f45", fontSize: 22, lineHeight: "30px" }}>Order {orderText(orderDetails?.orderNumber ?? orderDetails?.number ?? selectedOrderId)}</h2></div><button type="button" aria-label="Close order details" onClick={closeOrderDetails} style={{ width: 34, height: 34, border: 0, borderRadius: 8, background: "#f0f3f7", color: "#677189", fontSize: 22, cursor: "pointer" }}>×</button></header>
      {orderDetailsLoading ? <p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "22px" }}>Loading order details…</p> : orderDetailsError ? <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 14, lineHeight: "22px" }}>{orderDetailsError}</p> : orderDetails && <div style={{ display: "grid", gap: 14 }}>
        <section style={{ border: "1px solid #e3e8ef", borderRadius: 12, padding: 16 }}><header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}><h3 style={{ margin: 0, color: "#101828", fontSize: 16, lineHeight: "24px" }}>Order summary</h3><ActionButton variant="secondary" type="button" onClick={() => { setShowOrderRefundForm((current) => !current); setOrderRefundError(""); }}>{showOrderRefundForm ? "Cancel refund" : "Request refund"}</ActionButton></header><dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, margin: 0 }}>{Object.entries({ ...orderSummary, paymentStatus: orderSummary.paymentStatus ?? orderDetails.paymentStatus ?? orderDetails.status, invoiceNumber: orderInvoice, total: orderSummary.total ?? orderSummary.amount ?? orderDetails.amount, remainingRefundableAmountMinor: orderSummary.remainingRefundableAmountMinor ?? remainingRefundableAmount }).filter(([, value]) => value !== undefined && value !== null && typeof value !== "object").map(([key, value]) => <div key={key}><dt style={{ color: "#677189", fontSize: 12, lineHeight: "18px" }}>{orderFieldLabel(key)}</dt><dd style={{ margin: "3px 0 0", color: "#36405a", fontSize: 14, lineHeight: "22px", overflowWrap: "anywhere" }}>{orderText(value)}</dd></div>)}</dl></section>
        {showOrderRefundForm && <form onSubmit={submitOrderRefund} style={{ display: "grid", gap: 12, border: "1px solid #f2c6a8", borderRadius: 12, background: "#fffaf6", padding: 16 }}><h3 style={{ margin: 0, color: "#101828", fontSize: 16, lineHeight: "24px" }}>Request a refund</h3><p style={{ margin: 0, color: "#677189", fontSize: 12, lineHeight: "18px" }}>The event owner approves the request. Leave amount blank to request the remaining refundable amount ({orderText(remainingRefundableAmount, "calculated by the service")}).</p><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Amount in minor units<input type="number" min={1} max={typeof remainingRefundableAmount === "number" ? remainingRefundableAmount : undefined} step={1} value={orderRefundAmount} onChange={(event) => setOrderRefundAmount(event.target.value)} placeholder="Remaining refundable amount" style={{ ...inputStyle, width: "100%" }}/></label><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Reason *<textarea required minLength={3} maxLength={500} rows={3} value={orderRefundReason} onChange={(event) => setOrderRefundReason(event.target.value)} style={{ ...inputStyle, height: "auto", padding: 10, resize: "vertical" }}/></label>{orderRefundTicketChoices.length > 0 && <fieldset style={{ display: "grid", gap: 7, margin: 0, border: "1px solid #e3e8ef", borderRadius: 9, padding: 12 }}><legend style={{ padding: "0 5px", color: "#36405a", fontSize: 13, fontWeight: 700 }}>Tickets to invalidate (optional)</legend>{orderRefundTicketChoices.slice(0, 100).map((ticket) => <label key={ticket.id} style={{ display: "flex", alignItems: "center", gap: 8, color: "#36405a", fontSize: 13 }}><input type="checkbox" checked={orderRefundTicketIds.includes(ticket.id)} onChange={(event) => setOrderRefundTicketIds((current) => event.target.checked ? [...current, ticket.id].slice(0, 100) : current.filter((id) => id !== ticket.id))}/><span>{ticket.label}{ticket.status ? ` · ${ticket.status}` : ""}</span></label>)}<p style={{ margin: 0, color: "#677189", fontSize: 12, lineHeight: "18px" }}>Leave all tickets unchecked to omit ticketIds. This invalidates all tickets only when refunding the full remaining amount.</p></fieldset>}{orderRefundError && <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{orderRefundError}</p>}<div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}><ActionButton variant="secondary" type="button" disabled={orderRefundSaving} onClick={() => setShowOrderRefundForm(false)}>Cancel</ActionButton><ActionButton variant="primary" type="submit" disabled={orderRefundSaving}>{orderRefundSaving ? "Submitting…" : "Submit refund request"}</ActionButton></div></form>}
        {[["Items", orderDetailItems], ["Tickets", orderDetailTickets], ["Payment attempts", orderPaymentAttempts], ["Ticket status history", orderTicketHistory], ["Refunds", orderRefunds]].map(([title, rows]) => <section key={title as string} style={{ border: "1px solid #e3e8ef", borderRadius: 12, padding: 16 }}><h3 style={{ margin: "0 0 10px", color: "#101828", fontSize: 16, lineHeight: "24px" }}>{title as string} ({(rows as Array<Record<string, unknown>>).length})</h3>{(rows as Array<Record<string, unknown>>).length ? <div style={{ display: "grid", gap: 8 }}>{(rows as Array<Record<string, unknown>>).map((row, index) => <article key={String(row.id ?? row.code ?? index)} style={{ border: "1px solid #eef1f5", borderRadius: 9, padding: 12 }}><dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))", gap: "8px 12px", margin: 0 }}>{Object.entries(row).filter(([, value]) => value !== undefined && value !== null && typeof value !== "object").map(([key, value]) => <div key={key}><dt style={{ color: "#677189", fontSize: 11, lineHeight: "16px" }}>{orderFieldLabel(key)}</dt><dd style={{ margin: "2px 0 0", color: "#36405a", fontSize: 13, lineHeight: "18px", overflowWrap: "anywhere" }}>{orderText(value)}</dd></div>)}</dl></article>)}</div> : <p style={{ margin: 0, color: "#677189", fontSize: 13, lineHeight: "20px" }}>No {String(title).toLowerCase()} data.</p>}</section>)}
        {!!orderDetailTickets.length && <section style={{ border: "1px solid #e3e8ef", borderRadius: 12, padding: 16 }}><h3 style={{ margin: "0 0 10px", color: "#101828", fontSize: 16, lineHeight: "24px" }}>Manage tickets</h3><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{orderDetailTickets.map((ticket, index) => { const ticketId = orderText(ticket.id ?? ticket.ticketId, ""); return ticketId ? <div key={ticketId} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}><span style={{ color: "#36405a", fontSize: 13 }}>{orderText(ticket.code ?? ticket.ticketNumber, `Ticket ${index + 1}`)}</span><ActionButton variant="secondary" type="button" disabled={reissueLoading} onClick={() => { setReissueTicketId(ticketId); setTicketActionMode("reissue"); setReissueReasonCode("holder_correction"); setReissueNote(""); setReissueError(""); }}>Reissue</ActionButton><ActionButton variant="secondary" type="button" disabled={reissueLoading} onClick={() => { setReissueTicketId(ticketId); setTicketActionMode("revoke"); setReissueReasonCode("admin_revoke"); setReissueNote(""); setReissueError(""); }}>Revoke</ActionButton></div> : null; })}</div>{reissueTicketId && <div style={{ display: "grid", gap: 12, marginTop: 14, borderTop: "1px solid #e3e8ef", paddingTop: 14 }}><h4 style={{ margin: 0, color: "#101828", fontSize: 15, lineHeight: "22px" }}>{ticketActionMode === "reissue" ? "Reissue ticket" : "Revoke ticket"}</h4><p style={{ margin: 0, color: "#677189", fontSize: 12, lineHeight: "18px" }}>{ticketActionMode === "reissue" ? "The current ticket will be revoked and linked to a newly issued ticket." : "This ticket will be revoked. Its status history and audit record are immutable."}</p><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Reason code<select value={reissueReasonCode} onChange={(event) => setReissueReasonCode(event.target.value as typeof reissueReasonCode)} style={{ ...inputStyle, background: "#fff" }}>{["payment_settled", "checked_in", "refund_approved", "fraud", "duplicate_issue", "holder_correction", "admin_revoke", "reissued", "expired", "other", "buyer_cancelled"].map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}</select></label><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Note (optional)<textarea maxLength={500} rows={3} value={reissueNote} onChange={(event) => setReissueNote(event.target.value)} style={{ ...inputStyle, width: "100%", height: "auto", boxSizing: "border-box", resize: "vertical" }}/></label>{reissueError && <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{reissueError}</p>}<div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}><ActionButton variant="secondary" type="button" disabled={reissueLoading} onClick={() => { setReissueTicketId(""); setReissueError(""); }}>Cancel</ActionButton><ActionButton variant="primary" type="button" disabled={reissueLoading || reissueNote.length > 500} onClick={() => { void submitTicketAction(); }}>{reissueLoading ? (ticketActionMode === "reissue" ? "Reissuing…" : "Revoking…") : (ticketActionMode === "reissue" ? "Confirm reissue" : "Confirm revoke")}</ActionButton></div></div>}</section>}
        <div style={{ display: "flex", justifyContent: "flex-end" }}><ActionButton variant="secondary" type="button" onClick={closeOrderDetails}>Close</ActionButton></div>
      </div>}
    </section></div>}
    {showCouponModal && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !couponSaving) setShowCouponModal(false); }} style={{ position: "fixed", zIndex: 55, inset: 0, display: "grid", placeItems: "center", overflowY: "auto", background: "rgba(11,31,69,.35)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="new-coupon-title" style={{ width: "min(100%, 560px)", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}>
      <h2 id="new-coupon-title" style={{ margin: 0, color: "#0b1f45", fontSize: 20, lineHeight: "28px" }}>Create discount code</h2>
      <p style={{ margin: "6px 0 18px", color: "#677189", fontSize: 14, lineHeight: "22px" }}>Choose either a percentage discount or a fixed amount.</p>
      <form onSubmit={saveCoupon} style={{ display: "grid", gap: 12 }}>
        <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Code *<input required minLength={2} maxLength={40} pattern="[A-Za-z0-9_-]{2,40}" value={couponCode} onChange={(event) => setCouponCode(event.target.value.toUpperCase())} placeholder="e.g. EARLYBIRD" style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 11px", font: "400 14px/22px var(--font-tajawal),sans-serif", textTransform: "uppercase" }}/></label>
        <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Description<input maxLength={200} value={couponDescription} onChange={(event) => setCouponDescription(event.target.value)} style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 11px", font: "400 14px/22px var(--font-tajawal),sans-serif" }}/></label>
        <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Discount type<select value={couponDiscountType} onChange={(event) => setCouponDiscountType(event.target.value as "percent" | "amount")} style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", padding: "0 11px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" }}><option value="percent">Percent off</option><option value="amount">Fixed amount off (minor units)</option></select></label>
        {couponDiscountType === "percent" ? <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Percent off *<input required type="number" min={1} max={100} step={1} value={couponPercent} onChange={(event) => setCouponPercent(event.target.value)} style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 11px", font: "400 14px/22px var(--font-tajawal),sans-serif" }}/></label> : <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Amount off in minor units *<input required type="number" min={1} max={100000000} step={1} value={couponAmount} onChange={(event) => setCouponAmount(event.target.value)} style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 11px", font: "400 14px/22px var(--font-tajawal),sans-serif" }}/></label>}
        <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Maximum redemptions<input type="number" min={1} step={1} value={couponMaxRedemptions} onChange={(event) => setCouponMaxRedemptions(event.target.value)} placeholder="Unlimited" style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 11px", font: "400 14px/22px var(--font-tajawal),sans-serif" }}/></label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}><label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Starts at<input type="datetime-local" value={couponStartsAt} onChange={(event) => setCouponStartsAt(event.target.value)} style={{ height: 40, boxSizing: "border-box", width: "100%", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 8px", font: "400 13px var(--font-tajawal),sans-serif" }}/></label><label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Ends at<input type="datetime-local" value={couponEndsAt} onChange={(event) => setCouponEndsAt(event.target.value)} style={{ height: 40, boxSizing: "border-box", width: "100%", border: "1px solid #c2cad6", borderRadius: 9, padding: "0 8px", font: "400 13px var(--font-tajawal),sans-serif" }}/></label></div>
        <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Status<select value={couponCreateStatus} onChange={(event) => setCouponCreateStatus(event.target.value as "active" | "disabled")} style={{ height: 40, boxSizing: "border-box", border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", padding: "0 11px", color: "#36405a", font: "400 14px/22px var(--font-tajawal),sans-serif" }}><option value="active">Active</option><option value="disabled">Disabled</option></select></label>
        {couponFormError && <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{couponFormError}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}><button type="button" disabled={couponSaving} onClick={() => setShowCouponModal(false)} style={{ height: 40, border: 0, background: "transparent", padding: "0 12px", color: "#9A460E", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Cancel</button><ActionButton variant="primary" type="submit" disabled={couponSaving}>{couponSaving ? "Creating…" : "Create code"}</ActionButton></div>
      </form>
    </section></div>}
    {showModal && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !passSaving) setShowModal(false); }} style={{ position: "fixed", zIndex: 50, inset: 0, display: "grid", placeItems: "center", overflowY: "auto", background: "rgba(11,31,69,.35)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="new-pass-title" style={{ width: "min(100%, 680px)", maxHeight: "calc(100vh - 40px)", overflowY: "auto", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}>
      <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}><div><h2 id="new-pass-title" style={{ margin: 0, color: "#0b1f45", fontSize: 20, lineHeight: "28px" }}>Create pass type</h2><p style={{ margin: "5px 0 0", color: "#677189", fontSize: 14, lineHeight: "22px" }}>Configure the pass details, sale settings, and access options.</p></div><button type="button" aria-label="Close" disabled={passSaving} onClick={() => setShowModal(false)} style={{ border: 0, borderRadius: 6, background: "transparent", color: "#677189", fontSize: 22, cursor: "pointer" }}>×</button></header>
      <form onSubmit={savePass} style={{ display: "grid", gap: 13, marginTop: 18 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Key *<input required maxLength={40} pattern="[a-z][a-z0-9_]{0,39}" value={passDraft.key} onChange={(event) => setPassDraft((current) => ({ ...current, key: event.target.value }))} placeholder="business" style={inputStyle}/></label>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Status<select value={passDraft.status} onChange={(event) => setPassDraft((current) => ({ ...current, status: event.target.value as Pass["status"] }))} style={inputStyle}>{[["draft", "Draft"], ["on_sale", "On sale"], ["paused", "Paused"], ["sold_out", "Sold out"], ["archived", "Archived"]].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Name (English)<input maxLength={120} value={passDraft.nameEn} onChange={(event) => setPassDraft((current) => ({ ...current, nameEn: event.target.value }))} style={inputStyle}/></label>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Name (Arabic)<input maxLength={120} value={passDraft.nameAr} onChange={(event) => setPassDraft((current) => ({ ...current, nameAr: event.target.value }))} style={inputStyle}/></label>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Price (minor units)<input required type="number" min={0} max={100000000} step={1} value={passDraft.priceMinor} onChange={(event) => setPassDraft((current) => ({ ...current, priceMinor: event.target.value }))} style={inputStyle}/></label>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Currency<input required minLength={3} maxLength={3} value={passDraft.currency} onChange={(event) => setPassDraft((current) => ({ ...current, currency: event.target.value.toUpperCase() }))} style={inputStyle}/></label>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Quota<input type="number" min={0} step={1} value={passDraft.quota} onChange={(event) => setPassDraft((current) => ({ ...current, quota: event.target.value }))} placeholder="Unlimited" style={inputStyle}/></label>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Days (comma-separated)<input required value={passDraft.days} onChange={(event) => setPassDraft((current) => ({ ...current, days: event.target.value }))} placeholder="1, 2, 3" style={inputStyle}/></label>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Max per order<input required type="number" min={1} max={100} step={1} value={passDraft.maxPerOrder} onChange={(event) => setPassDraft((current) => ({ ...current, maxPerOrder: event.target.value }))} style={inputStyle}/></label>
          <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Entrance gate<input maxLength={20} value={passDraft.gate} onChange={(event) => setPassDraft((current) => ({ ...current, gate: event.target.value }))} placeholder="Optional, e.g. A" style={inputStyle}/></label>
        </div>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Description (English)<textarea maxLength={1000} rows={2} value={passDraft.descriptionEn} onChange={(event) => setPassDraft((current) => ({ ...current, descriptionEn: event.target.value }))} style={{ ...inputStyle, height: "auto", padding: 9, resize: "vertical" }}/></label>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Description (Arabic)<textarea maxLength={1000} rows={2} value={passDraft.descriptionAr} onChange={(event) => setPassDraft((current) => ({ ...current, descriptionAr: event.target.value }))} style={{ ...inputStyle, height: "auto", padding: 9, resize: "vertical" }}/></label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Benefits (English, one per line)<textarea rows={3} value={passDraft.benefitsEn} onChange={(event) => setPassDraft((current) => ({ ...current, benefitsEn: event.target.value }))} style={{ ...inputStyle, height: "auto", padding: 9, resize: "vertical" }}/></label><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Benefits (Arabic, same order)<textarea rows={3} value={passDraft.benefitsAr} onChange={(event) => setPassDraft((current) => ({ ...current, benefitsAr: event.target.value }))} style={{ ...inputStyle, height: "auto", padding: 9, resize: "vertical" }}/></label></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Upgrade message (English)<input maxLength={300} value={passDraft.upgradeEn} onChange={(event) => setPassDraft((current) => ({ ...current, upgradeEn: event.target.value }))} style={inputStyle}/></label><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Upgrade message (Arabic)<input maxLength={300} value={passDraft.upgradeAr} onChange={(event) => setPassDraft((current) => ({ ...current, upgradeAr: event.target.value }))} style={inputStyle}/></label></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10 }}><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Sale starts<input type="datetime-local" value={passDraft.saleStartsAt} onChange={(event) => setPassDraft((current) => ({ ...current, saleStartsAt: event.target.value }))} style={inputStyle}/></label><label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Sale ends<input type="datetime-local" value={passDraft.saleEndsAt} onChange={(event) => setPassDraft((current) => ({ ...current, saleEndsAt: event.target.value }))} style={inputStyle}/></label></div>
        <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Sort order<input type="number" min={0} max={10000} step={1} value={passDraft.sortOrder} onChange={(event) => setPassDraft((current) => ({ ...current, sortOrder: event.target.value }))} style={inputStyle}/></label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px" }}>{([["applicationRequired", "Application required"], ["allocated", "Allocated"], ["meetingEligible", "Meeting eligible"], ["allowReentry", "Allow re-entry"], ["popular", "Popular"]] as const).map(([key, label]) => <label key={key} style={{ display: "inline-flex", alignItems: "center", gap: 7, color: "#36405a", fontSize: 13, fontWeight: 500 }}><input type="checkbox" checked={passDraft[key]} onChange={(event) => setPassDraft((current) => ({ ...current, [key]: event.target.checked }))}/>{label}</label>)}</div>
        {error && <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{error}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 4 }}><ActionButton variant="secondary" type="button" disabled={passSaving} onClick={() => { setShowModal(false); setError(""); }}>Cancel</ActionButton><ActionButton variant="primary" type="submit" disabled={passSaving}>{passSaving ? "Creating…" : "Create pass type"}</ActionButton></div>
      </form>
    </section></div>}
    {notice && <button type="button" onClick={() => setNotice("")} style={{ position: "fixed", zIndex: 60, right: 24, bottom: 24, border: "1px solid #e3e8ef", borderRadius: 10, background: "#fff", padding: "12px 16px", color: "#36405a", font: "inherit", boxShadow: "0 4px 18px rgba(15,23,41,.12)", cursor: "pointer" }}>{notice} ×</button>}
  </main>;
}
