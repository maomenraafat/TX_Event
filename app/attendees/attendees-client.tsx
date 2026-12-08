"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ActionButton } from "../components/action-button";
import { useGlobalPageSearch } from "../components/toolbar-search";
import { archiveAdminEventForm, createAdminEventForm, deleteAdminEventForm, getAdminEventAttendees, getAdminEventForm, getAdminEventForms, publishAdminEventForm, updateAdminEventForm, type AdminAttendee, type AdminRegistrationForm } from "../services/events-service";

type Attendee = { initials: string; name: string; email: string; phone: string; userId: string; pass: string; passTypeId: string; status: string; checkin: string; consents: string; registered: string; ticketId: string };
type RegistrationForm = { id: string; name: string; passes: string; fields: string; consents: string; submissions: string; status: string; edited: string };
type FormFieldDraft = { key: string; type: string; section: string; labelEn: string; labelAr: string; required: boolean; options: string; initialOptions?: string; original?: Record<string, unknown> };
type FormConsentDraft = { purpose: string; textEn: string; textAr: string; required: boolean; original?: Record<string, unknown> };

const inputStyle = { boxSizing: "border-box" as const, height: 40, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 12px", color: "#36405a", fontFamily: "inherit", fontSize: 14, lineHeight: "22px" };

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg>;
}

function TicketBadge({ status }: { status: string }) {
  const styles: Record<string, { bg: string; color: string; dot: string }> = {
    active: { bg: "#DCFCE7", color: "#166534", dot: "#166534" },
    checked_in: { bg: "#dbeafe", color: "#2563eb", dot: "#2563eb" },
    pending: { bg: "#fff2c2", color: "#b45309", dot: "#b45309" },
    refunded: { bg: "#f0f3f7", color: "#475569", dot: "#475569" },
    revoked: { bg: "#fee2e2", color: "#b91c1c", dot: "#b91c1c" },
    expired: { bg: "#f0f3f7", color: "#475569", dot: "#475569" },
  };
  const normalized = status.toLowerCase().replaceAll(" ", "_");
  const style = styles[normalized] ?? styles.pending;
  const label = normalized.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  return <span style={{ display: "inline-flex", minWidth: normalized === "checked_in" ? 96 : 72, height: 24, boxSizing: "border-box", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 999, background: style.bg, padding: "0 9px", color: style.color, fontSize: 13, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><i style={{ width: 6, height: 6, borderRadius: "50%", background: style.dot }}/>{label}</span>;
}

function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function objectList(value: unknown): Array<Record<string, unknown>> {
  return Array.isArray(value) ? value.flatMap((item) => { const itemRecord = record(item); return itemRecord ? [itemRecord] : []; }) : [];
}

function text(value: unknown, fallback = "â€”"): string {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map((item) => text(item, "")).filter(Boolean).join(", ") || fallback;
  const nested = record(value);
  return nested ? text(nested.name ?? nested.label ?? nested.title ?? nested.displayName ?? nested.fullName ?? nested.en ?? nested.ar, fallback) : fallback;
}

function registrationFormRow(form: AdminRegistrationForm, index: number): RegistrationForm {
  const rawPasses = form.usedByPasses ?? form.passes ?? form.passTypes ?? form.usedBy;
  const passes = Array.isArray(rawPasses) ? rawPasses.map((pass) => text(pass, "")).filter(Boolean).join(", ") : text(rawPasses);
  const rawFields = form.fieldCount ?? form.fieldsCount ?? form.fields;
  const fields = typeof rawFields === "number" ? String(rawFields) : Array.isArray(rawFields) ? String(rawFields.length) : text(rawFields, "0");
  const rawConsents = form.consentCount ?? form.consentsCount ?? form.consents;
  const consents = typeof rawConsents === "number" ? String(rawConsents) : Array.isArray(rawConsents) ? String(rawConsents.length) : text(rawConsents, "0");
  const rawSubmissions = form.submissionCount ?? form.submissionsCount ?? form.submissions;
  const submissions = typeof rawSubmissions === "number" ? rawSubmissions.toLocaleString("en-US") : Array.isArray(rawSubmissions) ? rawSubmissions.length.toLocaleString("en-US") : text(rawSubmissions, "0");
  const editor = form.lastEditor ?? form.lastEditedBy ?? form.editedBy ?? form.updatedBy;
  const edited = text(editor, text(form.lastEditedAt ?? form.updatedAt ?? form.editedAt));
  return {
    id: text(form.id ?? form.formId, `form-${index}`),
    name: text(form.name ?? form.title ?? form.label, "Untitled form"),
    passes,
    fields,
    consents,
    submissions,
    status: text(form.status, "draft").toLowerCase(),
    edited,
  };
}

const newFieldDraft = (): FormFieldDraft => ({ key: "", type: "short_text", section: "about_you", labelEn: "", labelAr: "", required: false, options: "" });
const newConsentDraft = (): FormConsentDraft => ({ purpose: "marketing", textEn: "", textAr: "", required: false });

function attendeeRow(source: AdminAttendee, index: number): Attendee {
  const user = record(source.user) ?? record(source.attendee) ?? source;
  const ticket = record(source.ticket) ?? source;
  const pass = record(ticket.passType) ?? record(ticket.pass) ?? record(source.passType) ?? record(source.pass);
  const rawConsents = source.consents ?? source.consentsGranted ?? user.consents;
  const consents = Array.isArray(rawConsents)
    ? rawConsents.map((entry) => text(record(entry)?.consent ?? record(entry)?.type ?? entry, "")).filter(Boolean).join(" Â· ") || "â€”"
    : text(rawConsents);
  const name = text(user.fullName ?? user.name ?? source.fullName ?? source.name, "Attendee");
  const rawStatus = text(ticket.status ?? source.ticketStatus ?? source.status, "pending").toLowerCase().replaceAll(" ", "_");
  const checkedInAt = ticket.checkedInAt ?? source.checkedInAt ?? source.lastCheckInAt;
  const registeredAt = source.registeredAt ?? source.createdAt ?? source.registrationDate ?? ticket.createdAt;
  return {
    initials: name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "TX",
    name,
    email: text(user.email ?? source.email),
    phone: text(user.phoneNumber ?? user.phone ?? source.phoneNumber ?? source.phone),
    userId: text(source.userId ?? user.id, ""),
    pass: text(pass?.name ?? pass?.title ?? ticket.passTypeName ?? source.passTypeName ?? source.passName),
    passTypeId: text(pass?.id ?? ticket.passTypeId ?? source.passTypeId, ""),
    status: rawStatus,
    checkin: checkedInAt ? `Yes Â· ${new Date(String(checkedInAt)).toLocaleString()}` : "No",
    consents,
    registered: registeredAt ? new Date(String(registeredAt)).toLocaleDateString() : "â€”",
    ticketId: text(ticket.id ?? ticket.ticketId ?? source.ticketId ?? source.id, `attendee-${index}`),
  };
}

export default function AttendeesClient() {
  const router = useRouter();
  const [tab, setTab] = useState<"attendees" | "forms">("attendees");
  const [search, setSearch] = useState("");
  useGlobalPageSearch(setSearch);
  const [pass, setPass] = useState("All");
  const [ticketStatus, setTicketStatus] = useState("All");
  const [consent, setConsent] = useState("Any");
  const [page, setPage] = useState(1);
  const [menuFor, setMenuFor] = useState("");
  const [notice, setNotice] = useState("");
  const [formStatus, setFormStatus] = useState("All");
  const [formData, setFormData] = useState<AdminRegistrationForm[] | null>(null);
  const [formsLoading, setFormsLoading] = useState(false);
  const [formsError, setFormsError] = useState("");
  const [formsRefresh, setFormsRefresh] = useState(0);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingFormId, setEditingFormId] = useState("");
  const [formSaving, setFormSaving] = useState(false);
  const [formCreateError, setFormCreateError] = useState("");
  const [formMenuFor, setFormMenuFor] = useState("");
  const [deletingFormId, setDeletingFormId] = useState("");
  const [selectedFormId, setSelectedFormId] = useState("");
  const [formDetails, setFormDetails] = useState<AdminRegistrationForm | null>(null);
  const [formDetailsLoading, setFormDetailsLoading] = useState(false);
  const [formDetailsError, setFormDetailsError] = useState("");
  const [formName, setFormName] = useState("");
  const [formPassTypeIds, setFormPassTypeIds] = useState("");
  const [formPassTypeIdsKnown, setFormPassTypeIdsKnown] = useState(true);
  const [formFields, setFormFields] = useState<FormFieldDraft[]>([]);
  const [formConsents, setFormConsents] = useState<FormConsentDraft[]>([]);
  const [formFieldsKnown, setFormFieldsKnown] = useState(true);
  const [formConsentsKnown, setFormConsentsKnown] = useState(true);
  const [loading, setLoading] = useState(true);
  const [eventId, setEventId] = useState("");
  const [attendeeData, setAttendeeData] = useState<{ attendees: AdminAttendee[]; total: number; totalPages: number } | null>(null);
  const [loadError, setLoadError] = useState("");
  const pageSize = 25;
  useEffect(() => {
    setEventId(window.sessionStorage.getItem("tx-events-active-event-id") ?? "");
  }, []);
  useEffect(() => { setPage(1); }, [search]);
  useEffect(() => {
    if (!eventId) {
      setLoading(false);
      setLoadError("Choose an event before viewing its attendees.");
      return;
    }
    let active = true;
    setLoading(true);
    getAdminEventAttendees(eventId, {
      page, pageSize, q: search.trim(), passTypeId: pass === "All" ? undefined : pass,
      ticketStatus: ticketStatus === "All" ? undefined : ticketStatus,
      consent: consent === "Any" ? undefined : consent,
    }).then((result) => {
      if (!active) return;
      if (result.status === "loaded") {
        setAttendeeData(result.result);
        setLoadError("");
      } else {
        const messages: Record<string, string> = {
          not_signed_in: "Sign in to view attendees.", session_expired: "Your session expired. Sign in again.",
          no_event_role: "You do not have access to this event.", forbidden: "Your role does not allow you to view attendees.",
          not_configured: "The API is not configured. Set API_BASE_URL and try again.", validation_error: "The attendee filters are invalid.",
          service_unavailable: "We couldnâ€™t reach the attendee service. Please try again.", error: "We couldnâ€™t load attendees. Please try again.",
        };
        setAttendeeData(null);
        setLoadError(messages[result.status]);
      }
      setLoading(false);
    }).catch(() => {
      if (!active) return;
      setAttendeeData(null);
      setLoadError("We couldnâ€™t load attendees. Please try again.");
      setLoading(false);
    });
    return () => { active = false; };
  }, [consent, eventId, page, pass, search, ticketStatus]);
  useEffect(() => {
    if (tab !== "forms") return;
    if (!eventId) {
      setFormData(null);
      setFormsLoading(false);
      setFormsError("Choose an event before viewing its registration forms.");
      return;
    }
    let active = true;
    setFormsLoading(true);
    getAdminEventForms(eventId, {
      status: formStatus === "All" ? undefined : formStatus as "draft" | "published" | "archived",
      q: search.trim(),
    }).then((result) => {
      if (!active) return;
      if (result.status === "loaded") {
        setFormData(result.forms);
        setFormsError("");
      } else {
        const messages: Record<string, string> = {
          not_signed_in: "Sign in to view registration forms.",
          session_expired: "Your session expired. Sign in again.",
          no_event_role: "You do not have access to this event.",
          forbidden: "Your role does not allow you to view registration forms.",
          validation_error: "The form filters are invalid.",
          not_configured: "The API is not configured. Set API_BASE_URL and try again.",
          service_unavailable: "We couldn’t reach the registration form service. Please try again.",
          error: "We couldn’t load registration forms. Please try again.",
        };
        setFormData(null);
        setFormsError(messages[result.status]);
      }
      setFormsLoading(false);
    }).catch(() => {
      if (!active) return;
      setFormData(null);
      setFormsError("We couldn’t load registration forms. Please try again.");
      setFormsLoading(false);
    });
    return () => { active = false; };
  }, [eventId, formStatus, formsRefresh, search, tab]);
  const visibleForms = (formData ?? []).map(registrationFormRow).filter((form) => {
    const query = search.trim().toLowerCase();
    return (!query || `${form.name} ${form.passes} ${form.edited}`.toLowerCase().includes(query)) && (formStatus === "All" || form.status === formStatus);
  });

  const visible = useMemo(() => (attendeeData?.attendees ?? []).map(attendeeRow), [attendeeData]);

  const viewRegistrationForm = async (form: RegistrationForm) => {
    if (!eventId) return;
    setSelectedFormId(form.id);
    setFormDetails(null);
    setFormDetailsError("");
    setFormDetailsLoading(true);
    const result = await getAdminEventForm(eventId, form.id);
    setFormDetailsLoading(false);
    if (result.status === "loaded") {
      setFormDetails(result.form);
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in to view this registration form.",
      session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or form.",
      forbidden: "Your role does not allow you to view registration forms.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the registration form service. Please try again.",
      error: "We couldn’t load this registration form. Please try again.",
    };
    setFormDetailsError(messages[result.status]);
  };

  const closeFormDetails = () => {
    setSelectedFormId("");
    setFormDetails(null);
    setFormDetailsError("");
  };

  const beginEditRegistrationForm = () => {
    if (!formDetails || !selectedFormId) return;
    const sourceFields = objectList(formDetails.fields).map((field): FormFieldDraft => {
      const labels = record(field.label) ?? {};
      const options = objectList(field.options).map((option) => text(record(option.label)?.en ?? option.value, "")).filter(Boolean).join("\n");
      return {
        key: text(field.key, ""),
        type: text(field.type, "short_text"),
        section: text(field.section, "about_you"),
        labelEn: text(labels.en, ""),
        labelAr: text(labels.ar, ""),
        required: field.required === true,
        options,
        initialOptions: options,
        original: field,
      };
    });
    const sourceConsents = objectList(formDetails.consents).map((consentItem): FormConsentDraft => {
      const consentText = record(consentItem.text) ?? {};
      return {
        purpose: text(consentItem.purpose, "marketing"),
        textEn: text(consentText.en, ""),
        textAr: text(consentText.ar, ""),
        required: consentItem.required === true,
        original: consentItem,
      };
    });
    const hasPassIds = Array.isArray(formDetails.passTypeIds);
    const sourcePasses = formDetails.passes ?? formDetails.passTypes ?? formDetails.usedByPasses;
    const sourcePassList = Array.isArray(sourcePasses) ? sourcePasses : [];
    const passIds = hasPassIds
      ? (formDetails.passTypeIds as unknown[]).map((pass) => typeof pass === "string" ? pass : text(record(pass)?.id ?? record(pass)?.passTypeId, "")).filter(Boolean)
      : sourcePassList.map((pass) => {
        const passRecord = record(pass);
        if (passRecord) return text(passRecord.id ?? passRecord.passTypeId, "");
        return typeof pass === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(pass) ? pass : "";
      }).filter(Boolean);
    const passIdsKnown = hasPassIds || (sourcePassList.length > 0 && passIds.length === sourcePassList.length);

    setEditingFormId(selectedFormId);
    setFormPassTypeIdsKnown(passIdsKnown);
    setFormFieldsKnown(Array.isArray(formDetails.fields));
    setFormConsentsKnown(Array.isArray(formDetails.consents));
    setFormName(text(formDetails.name ?? formDetails.title, ""));
    setFormPassTypeIds(passIds.join(", "));
    setFormFields(sourceFields);
    setFormConsents(sourceConsents);
    setFormCreateError("");
    closeFormDetails();
    setShowCreateForm(true);
  };

  const removeRegistrationForm = async (form: RegistrationForm) => {
    if (!eventId || !window.confirm(`Delete registration form “${form.name}”?`)) return;
    setFormMenuFor("");
    setDeletingFormId(form.id);
    const result = await deleteAdminEventForm(eventId, form.id);
    setDeletingFormId("");
    if (result.status === "deleted") {
      setNotice(`${form.name} deleted.`);
      setFormsRefresh((current) => current + 1);
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in before deleting registration forms.",
      session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or form.",
      forbidden: "Your role does not allow deleting registration forms.",
      has_submissions: "This form already has submissions and cannot be deleted.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the registration form service. Please try again.",
      error: "We couldn’t delete this registration form. Please try again.",
    };
    setNotice(messages[result.status]);
  };

  const archiveRegistrationForm = async (form: RegistrationForm) => {
    if (!eventId || !window.confirm(`Archive registration form “${form.name}”?`)) return;
    setFormMenuFor("");
    setDeletingFormId(form.id);
    const result = await archiveAdminEventForm(eventId, form.id);
    setDeletingFormId("");
    if (result.status === "archived") {
      setNotice(`${form.name} archived.`);
      setFormsRefresh((current) => current + 1);
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in before archiving registration forms.",
      session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or form.",
      forbidden: "Your role does not allow archiving registration forms.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the registration form service. Please try again.",
      error: "We couldn’t archive this registration form. Please try again.",
    };
    setNotice(messages[result.status]);
  };

  const publishRegistrationForm = async (form: RegistrationForm) => {
    if (!eventId) return;
    setFormMenuFor("");
    setDeletingFormId(form.id);
    const result = await publishAdminEventForm(eventId, form.id);
    setDeletingFormId("");
    if (result.status === "published") {
      setNotice(`${form.name} published. A new version snapshot was saved.`);
      setFormsRefresh((current) => current + 1);
      return;
    }
    const messages: Record<string, string> = {
      not_signed_in: "Sign in before publishing registration forms.",
      session_expired: "Your session expired. Sign in again.",
      no_event_role: "You do not have access to this event or form.",
      forbidden: "Your role does not allow publishing registration forms.",
      validation_error: "This form could not be published. Check the form details and try again.",
      not_configured: "The API is not configured. Set API_BASE_URL and try again.",
      service_unavailable: "We couldn’t reach the registration form service. Please try again.",
      error: "We couldn’t publish this registration form. Please try again.",
    };
    setNotice(messages[result.status]);
  };

  const saveRegistrationForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!eventId) { setFormCreateError("Choose an event before creating a form."); return; }
    if (formPassTypeIds.split(",").map((id) => id.trim()).filter(Boolean).length > 50) {
      setFormCreateError("Choose no more than 50 pass types.");
      return;
    }
    if (formFields.length > 100 || formConsents.length > 10) {
      setFormCreateError("A form can contain up to 100 fields and 10 consent items.");
      return;
    }
    const invalidField = formFields.find((field) => !/^[a-z][a-z0-9_]{0,59}$/.test(field.key.trim()) || !field.section.trim() || field.section.trim().length > 60 || field.labelEn.length > 200 || field.labelAr.length > 200);
    if (invalidField) {
      setFormCreateError("Check each field key, section, and translated label.");
      return;
    }
    if (formFields.some((field) => ["single_choice", "multi_choice"].includes(field.type) && field.options.split("\n").map((option) => option.trim()).filter(Boolean).length > 100)) {
      setFormCreateError("Each choice field can contain up to 100 options.");
      return;
    }
    if (formConsents.some((consentItem) => consentItem.textEn.length > 500 || consentItem.textAr.length > 500)) {
      setFormCreateError("Consent text can contain up to 500 characters per language.");
      return;
    }

    const fields = formFields.map((field, index) => ({
      ...(field.original ?? {}),
      section: field.section.trim() || "about_you",
      key: field.key.trim(),
      type: field.type,
      label: { en: field.labelEn.trim() || null, ar: field.labelAr.trim() || null },
      helpText: field.original?.helpText ?? {},
      required: field.required,
      rules: field.original?.rules ?? {},
      options: field.original && field.initialOptions === field.options
        ? field.original.options ?? []
        : ["single_choice", "multi_choice"].includes(field.type)
          ? field.options.split("\n").map((option) => option.trim()).filter(Boolean).map((option, optionIndex) => ({ value: `option-${optionIndex + 1}`, label: { en: option, ar: option } }))
          : [],
      dataPurpose: field.original?.dataPurpose ?? null,
      sortOrder: index,
    }));
    const consents = formConsents.map((consentItem, index) => ({
      ...(consentItem.original ?? {}),
      purpose: consentItem.purpose,
      text: { en: consentItem.textEn.trim() || null, ar: consentItem.textAr.trim() || null },
      purposeText: consentItem.original?.purposeText ?? {},
      required: consentItem.required,
      sortOrder: index,
    }));

    setFormSaving(true);
    setFormCreateError("");
    const formInput = {
      name: formName.trim(),
      ...(!editingFormId || formPassTypeIdsKnown ? { passTypeIds: formPassTypeIds.split(",").map((id) => id.trim()).filter(Boolean) } : {}),
      ...(!editingFormId || formFieldsKnown ? { fields } : {}),
      ...(!editingFormId || formConsentsKnown ? { consents } : {}),
    };
    const result = editingFormId
      ? await updateAdminEventForm(eventId, editingFormId, formInput)
      : await createAdminEventForm(eventId, formInput);
    setFormSaving(false);
    if (result.status !== "created" && result.status !== "updated") {
      const messages: Record<string, string> = {
        not_signed_in: "Sign in before creating registration forms.",
        session_expired: "Your session expired. Sign in again.",
        no_event_role: "You do not have access to this event.",
        forbidden: "Your role does not allow creating registration forms.",
        validation_error: "Check the form name, fields, consent entries, and pass type IDs.",
        not_configured: "The API is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t reach the registration form service. Please try again.",
        error: "We couldn’t create the registration form. Please try again.",
      };
      setFormCreateError(messages[result.status]);
      return;
    }
    setShowCreateForm(false);
    setNotice(editingFormId
      ? `${formName.trim()} updated. Attendees will keep seeing the last published version until you publish these changes.`
      : `${formName.trim()} created.`);
    setEditingFormId("");
    setFormName(""); setFormPassTypeIds(""); setFormPassTypeIdsKnown(true); setFormFields([]); setFormConsents([]); setFormFieldsKnown(true); setFormConsentsKnown(true);
    setFormsRefresh((current) => current + 1);
  };

  const exportCsv = () => {
    const rows = [["Name", "Email", "Phone", "Pass", "Ticket status", "Checked in", "Consents", "Registered", "Ticket ID"], ...visible.map((person) => [person.name, person.email, person.phone, person.pass, person.status, person.checkin, person.consents, person.registered, person.ticketId])];
    const csv = rows.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "attendees.csv"; anchor.click(); URL.revokeObjectURL(url);
  };

  if (loading && !attendeeData) return <main className="attendees-loading">
    <header className="attendees-loading__header">
      <div className="attendees-loading__heading">
        <p>Audience &amp; commerce <span>/</span> Registration &amp; Attendees</p>
        <h1>Registration &amp; Attendees</h1>
        <span className="attendees-loading__status">Loading attendees...</span>
      </div>
      <button type="button" onClick={exportCsv}>Export...</button>
    </header>
    <section className="attendees-loading__panel" aria-label="Loading attendee records" aria-busy="true">
      <div className="attendees-loading__skeleton" role="status" aria-label="Loading attendees">
        <span className="attendees-loading__avatar" />
        <span className="attendees-loading__line attendees-loading__line--short" />
        <span className="attendees-loading__line attendees-loading__line--long" />
        <span className="attendees-loading__button" />
      </div>
    </section>
  </main>;

  return <main style={{ color: "#101828", fontFamily: "var(--font-tajawal), sans-serif" }}>
    <header style={{ display: "flex", minHeight: 86, alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
      <div style={{ display: "grid", minWidth: 0, gap: 8 }}>
        <p style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, color: "#677189", fontSize: 13, fontWeight: 500, lineHeight: "16px" }}>Audience &amp; commerce <span>/</span> Registration &amp; Attendees</p>
        <h1 style={{ margin: 0, color: "#0b1f45", fontSize: 26, fontWeight: 700, lineHeight: "31px" }}>Registration &amp; Attendees</h1>
        <p style={{ margin: 0, color: "#677189", fontSize: 14, lineHeight: "22px" }}>{tab === "forms" ? "One or more forms per event define required fields, validation, consents and data purpose (RG-004)." : "People registered for the selected event. Phone numbers are displayed as returned by the API for your role."}</p>
      </div>
      {tab === "forms" ? <ActionButton variant="primary" icon={<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 3v10M3 8h10"/></svg>} onClick={() => { setEditingFormId(""); setFormName(""); setFormPassTypeIds(""); setFormPassTypeIdsKnown(true); setFormFields([]); setFormConsents([]); setFormFieldsKnown(true); setFormConsentsKnown(true); setFormCreateError(""); setShowCreateForm(true); }}>Create form</ActionButton> : <ActionButton variant="secondary" onClick={exportCsv}>Export...</ActionButton>}
    </header>

      <nav aria-label="Registration sections" style={{ display: "flex", height: 36, gap: 20, borderBottom: "1px solid #e3e8ef", marginBottom: 20 }}>
      <button type="button" onClick={() => setTab("attendees")} style={{ display: "inline-flex", height: 36, alignItems: "center", gap: 8, border: 0, borderBottom: tab === "attendees" ? "2px solid #DB6714" : "2px solid transparent", background: "transparent", padding: "0 4px 8px", color: tab === "attendees" ? "#0b1f45" : "#677189", fontFamily: "inherit", fontSize: 14, fontWeight: 500, cursor: "pointer" }}>Attendees <small style={{ borderRadius: 999, background: "#FDF0E7", padding: "2px 7px", color: "#9A460E", fontSize: 11 }}>{(attendeeData?.total ?? 0).toLocaleString("en-US")}</small></button>
      <button type="button" onClick={() => setTab("forms")} style={{ height: 36, border: 0, borderBottom: tab === "forms" ? "2px solid #DB6714" : "2px solid transparent", background: "transparent", padding: "0 4px 8px", color: tab === "forms" ? "#0b1f45" : "#677189", fontFamily: "inherit", fontSize: 14, fontWeight: 500, cursor: "pointer" }}>Registration forms</button>
    </nav>

    {tab === "attendees" ? <section aria-label="Attendee list" style={{ overflow: "visible", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <div style={{ boxSizing: "border-box", display: "flex", minHeight: 66, flexWrap: "wrap", alignItems: "center", gap: 8, borderBottom: "1px solid #e3e8ef", padding: "14px 16px" }}>
        <label style={{ boxSizing: "border-box", display: "flex", width: 262, maxWidth: "100%", height: 36, flex: "0 1 262px", alignItems: "center", gap: 8, borderRadius: 9, background: "#f0f3f7", padding: "0 12px", color: "#677189" }}><SearchIcon/><input className="attendee-search-input" aria-label="Search by name, email or ticket ID" placeholder="Search by name, email or ticket ID..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", fontFamily: "inherit", fontSize: 12.5, fontWeight: 400, lineHeight: "18px" }}/></label>
        <select aria-label="Filter by pass" value={pass} onChange={(event) => { setPass(event.target.value); setPage(1); }} style={{ ...inputStyle, width: 120, height: 40, flex: "0 0 120px", borderRadius: 10, padding: "0 10px 0 12px", fontSize: 13, lineHeight: "18px" }}><option value="All">Pass: All</option>{[...new Map(visible.filter((person) => person.passTypeId).map((person) => [person.passTypeId, person.pass])).entries()].map(([id, label]) => <option key={id} value={id}>Pass: {label}</option>)}</select>
        <select aria-label="Filter by ticket status" value={ticketStatus} onChange={(event) => { setTicketStatus(event.target.value); setPage(1); }} style={{ ...inputStyle, width: 140, height: 40, flex: "0 0 140px", borderRadius: 10, padding: "0 10px 0 12px", fontSize: 13, lineHeight: "18px" }}><option value="All">Ticket status: All</option>{["pending", "active", "checked_in", "refunded", "revoked", "expired"].map((item) => <option key={item} value={item}>Ticket status: {item.replaceAll("_", " ")}</option>)}</select>
        <select aria-label="Filter by consent" value={consent} onChange={(event) => { setConsent(event.target.value); setPage(1); }} style={{ ...inputStyle, width: 130, height: 40, flex: "0 0 130px", borderRadius: 10, padding: "0 10px 0 12px", fontSize: 13, lineHeight: "18px" }}><option value="Any">Consent: Any</option>{["marketing", "networking", "ai_matchmaking", "lead_sharing", "attendee_list"].map((item) => <option key={item} value={item}>Consent: {item.replaceAll("_", " ")}</option>)}</select>
        <button type="button" onClick={exportCsv} style={{ display: "inline-flex", width: 64, height: 36, flex: "0 0 64px", alignItems: "center", justifyContent: "center", marginLeft: "auto", border: "1px solid #c2cad6", borderRadius: 9, background: "#fff", color: "#36405a", fontFamily: "inherit", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Export</button>
      </div>

      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 900, borderCollapse: "collapse", textAlign: "left" }}>
        <thead><tr style={{ height: 44, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, letterSpacing: ".06em" }}>{["ATTENDEE", "EMAIL", "PHONE", "PASS", "TICKET", "CHECKED IN", "CONSENTS", "REGISTERED", ""].map((title) => <th key={title} style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{title}</th>)}</tr></thead>
        <tbody>{visible.map((person) => <tr key={person.ticketId} style={{ height: 66, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 14, lineHeight: "22px" }}>
          <td style={{ padding: "0 16px", whiteSpace: "nowrap" }}><span style={{ display: "inline-grid", width: 36, height: 36, placeItems: "center", marginRight: 10, borderRadius: "50%", background: "#f0f3f7", color: "#0a3f8b", fontSize: 11, fontWeight: 700, verticalAlign: "middle" }}>{person.initials}</span><button type="button" disabled={!person.userId} onClick={() => router.push(`/attendees/${encodeURIComponent(person.userId)}`)} style={{ border: 0, background: "transparent", padding: 0, color: "#101828", font: "500 14px/22px var(--font-tajawal), sans-serif", cursor: person.userId ? "pointer" : "default" }}>{person.name}</button></td>
          <td style={{ padding: "0 16px", color: "#36405a", whiteSpace: "nowrap" }}>{person.email}</td><td style={{ padding: "0 16px", color: "#36405a", whiteSpace: "nowrap" }}>{person.phone}</td><td style={{ padding: "0 16px", color: "#101828", whiteSpace: "nowrap" }}>{person.pass}</td><td style={{ padding: "0 16px" }}><TicketBadge status={person.status}/></td><td style={{ padding: "0 16px", color: "#101828", whiteSpace: "nowrap" }}>{person.checkin}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{person.consents}</td><td style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{person.registered}</td>
          <td style={{ position: "relative", padding: "0 12px", textAlign: "center" }}><button type="button" aria-label={`Actions for ${person.name}`} onClick={() => setMenuFor(menuFor === person.ticketId ? "" : person.ticketId)} style={{ border: 0, background: "transparent", color: "#677189", fontSize: 19, cursor: "pointer" }}>Â·Â·Â·</button>{menuFor === person.ticketId && <div style={{ position: "absolute", zIndex: 5, top: 48, right: 8, display: "grid", minWidth: 140, border: "1px solid #e3e8ef", borderRadius: 8, background: "#fff", padding: 5, boxShadow: "0 4px 14px rgba(15,23,41,.12)" }}><button type="button" disabled={!person.userId} onClick={() => { router.push(`/attendees/${encodeURIComponent(person.userId)}`); setMenuFor(""); }} style={{ border: 0, background: "transparent", padding: 8, color: "#36405a", font: "inherit", textAlign: "left", cursor: person.userId ? "pointer" : "default" }}>View attendee</button><button type="button" onClick={() => { navigator.clipboard?.writeText(person.ticketId); setNotice(`Ticket ID ${person.ticketId} copied.`); setMenuFor(""); }} style={{ border: 0, background: "transparent", padding: 8, color: "#36405a", font: "inherit", textAlign: "left", cursor: "pointer" }}>Copy ticket ID</button></div>}</td>
        </tr>)}{visible.length === 0 && <tr><td colSpan={9} style={{ padding: 30, color: "#677189", textAlign: "center" }}>{loadError || "No attendees match these filters."}</td></tr>}</tbody>
      </table></div>
      <footer style={{ display: "flex", minHeight: 68, alignItems: "center", justifyContent: "space-between", gap: 12, borderTop: "1px solid #e3e8ef", padding: "12px 18px", color: "#677189", fontSize: 12 }}><span>Showing {attendeeData?.total ? (page - 1) * pageSize + 1 : 0}-{Math.min(page * pageSize, attendeeData?.total ?? 0)} of {(attendeeData?.total ?? 0).toLocaleString("en-US")}</span><div style={{ display: "flex", gap: 6 }}><button type="button" aria-label="Previous page" disabled={page <= 1 || loading} onClick={() => setPage((value) => Math.max(1, value - 1))} style={{ display: "grid", width: 36, height: 36, placeItems: "center", border: "1px solid #e3e8ef", borderRadius: 8, background: "#fff", color: "#36405a", cursor: page <= 1 ? "not-allowed" : "pointer" }}>‹</button><span style={{ display: "grid", minWidth: 48, placeItems: "center" }}>{page} / {attendeeData?.totalPages ?? 1}</span><button type="button" aria-label="Next page" disabled={page >= (attendeeData?.totalPages ?? 1) || loading} onClick={() => setPage((value) => value + 1)} style={{ display: "grid", width: 36, height: 36, placeItems: "center", border: "1px solid #e3e8ef", borderRadius: 8, background: "#fff", color: "#36405a", cursor: page >= (attendeeData?.totalPages ?? 1) ? "not-allowed" : "pointer" }}>›</button></div></footer>
    </section> : <section aria-label="Registration forms" style={{ overflow: "visible", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", boxShadow: "0 1px 3px rgba(15,23,41,.06)" }}>
      <div style={{ boxSizing: "border-box", display: "flex", minHeight: 74, flexWrap: "wrap", alignItems: "center", gap: 10, borderBottom: "1px solid #e3e8ef", padding: "14px 16px" }}>
        <label style={{ boxSizing: "border-box", display: "flex", width: 308, maxWidth: "100%", height: 40, flex: "0 1 308px", alignItems: "center", gap: 8, border: "1px solid #e3e8ef", borderRadius: 10, background: "#f7f9fb", padding: "0 12px", color: "#677189" }}><SearchIcon/><input aria-label="Search forms" placeholder="Search forms..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ width: "100%", minWidth: 0, border: 0, outline: 0, background: "transparent", color: "#36405a", fontFamily: "inherit", fontSize: 14, lineHeight: "22px" }}/></label>
        <select aria-label="Filter forms by status" value={formStatus} onChange={(event) => setFormStatus(event.target.value)} style={{ ...inputStyle, width: 125, height: 40, flex: "0 0 125px", borderRadius: 10, padding: "0 10px 0 12px", fontSize: 14, lineHeight: "22px" }}><option value="All">Status: All</option><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select>
      </div>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", minWidth: 820, borderCollapse: "collapse", tableLayout: "fixed", textAlign: "left" }}>
        <colgroup><col style={{ width: "20%" }}/><col style={{ width: "24%" }}/><col style={{ width: "8%" }}/><col style={{ width: "9%" }}/><col style={{ width: "11%" }}/><col style={{ width: "12%" }}/><col style={{ width: "12%" }}/><col style={{ width: 44 }}/></colgroup>
        <thead><tr style={{ height: 42, background: "#f7f9fb", color: "#677189", fontSize: 11, fontWeight: 700, letterSpacing: ".06em" }}>{["FORM", "USED BY PASSES", "FIELDS", "CONSENTS", "SUBMISSIONS", "STATUS", "EDITED", ""].map((title) => <th key={title} style={{ padding: "0 16px", whiteSpace: "nowrap" }}>{title}</th>)}</tr></thead>
        <tbody>{visibleForms.map((form) => <tr key={form.id} style={{ height: 62, borderTop: "1px solid #e3e8ef", color: "#101828", fontSize: 14, lineHeight: "22px" }}>
          <td style={{ padding: "0 16px", fontWeight: 500, whiteSpace: "nowrap" }}><button type="button" onClick={() => { void viewRegistrationForm(form); }} style={{ border: 0, background: "transparent", padding: 0, color: "#0a3f8b", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left", textDecoration: "underline", cursor: "pointer" }}>{form.name}</button></td><td style={{ padding: "0 16px", color: "#36405a", whiteSpace: "nowrap" }}>{form.passes}</td><td style={{ padding: "0 16px" }}>{form.fields}</td><td style={{ padding: "0 16px" }}>{form.consents}</td><td style={{ padding: "0 16px" }}>{form.submissions}</td>
          <td style={{ padding: "0 16px" }}><span style={{ display: "inline-flex", height: 28, alignItems: "center", justifyContent: "center", gap: 7, borderRadius: 999, background: form.status === "published" ? "#dbeafe" : "#f0f3f7", padding: "0 11px", color: form.status === "published" ? "#2563eb" : "#475467", fontSize: 13, fontWeight: 700, lineHeight: "18px", whiteSpace: "nowrap" }}><i style={{ width: 7, height: 7, borderRadius: "50%", background: "currentColor" }}/>{form.status.charAt(0).toUpperCase() + form.status.slice(1)}</span></td>
          <td style={{ padding: "0 16px", color: "#36405a", whiteSpace: "nowrap" }}>{form.edited}</td><td style={{ position: "relative", padding: "0 12px", textAlign: "center" }}><button type="button" aria-label={`Actions for ${form.name}`} aria-expanded={formMenuFor === form.id} disabled={deletingFormId === form.id} onClick={() => setFormMenuFor(formMenuFor === form.id ? "" : form.id)} style={{ border: 0, background: "transparent", color: "#677189", font: "700 18px/22px var(--font-tajawal),sans-serif", cursor: deletingFormId === form.id ? "wait" : "pointer" }}>{deletingFormId === form.id ? "…" : "Â·Â·Â·"}</button>{formMenuFor === form.id && <div style={{ position: "absolute", zIndex: 8, top: 42, right: 8, display: "grid", minWidth: 140, border: "1px solid #e3e8ef", borderRadius: 9, background: "#fff", padding: 5, boxShadow: "0 4px 14px rgba(15,23,41,.12)" }}>{form.status !== "archived" && <><button type="button" onClick={() => { void publishRegistrationForm(form); }} style={{ border: 0, borderRadius: 6, background: "#fff", padding: "8px 10px", color: "#36405a", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left", cursor: "pointer" }}>{form.status === "published" ? "Publish new version" : "Publish form"}</button><button type="button" onClick={() => { void archiveRegistrationForm(form); }} style={{ border: 0, borderRadius: 6, background: "#fff", padding: "8px 10px", color: "#36405a", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left", cursor: "pointer" }}>Archive form</button></>}<button type="button" onClick={() => { void removeRegistrationForm(form); }} style={{ border: 0, borderRadius: 6, background: "#fff", padding: "8px 10px", color: "#b42318", font: "500 14px/22px var(--font-tajawal),sans-serif", textAlign: "left", cursor: "pointer" }}>Delete form</button></div>}</td>
        </tr>)}{visibleForms.length === 0 && <tr><td colSpan={8} style={{ padding: 30, color: formsError ? "#b42318" : "#677189", textAlign: "center" }}>{formsLoading ? "Loading registration forms…" : formsError || "No forms match these filters."}</td></tr>}</tbody>
      </table></div>
      <footer style={{ display: "flex", minHeight: 64, alignItems: "center", justifyContent: "space-between", gap: 12, borderTop: "1px solid #e3e8ef", padding: "10px 16px", color: "#677189", fontSize: 12, lineHeight: "18px" }}><span>Showing {visibleForms.length} registration form{visibleForms.length === 1 ? "" : "s"}</span></footer>
    </section>}
    {selectedFormId && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeFormDetails(); }} style={{ position: "fixed", zIndex: 48, inset: 0, display: "grid", placeItems: "center", overflowY: "auto", background: "rgba(11,31,69,.35)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="form-details-title" style={{ width: "min(100%, 700px)", maxHeight: "calc(100vh - 40px)", overflowY: "auto", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}>
      <header style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}><div><h2 id="form-details-title" style={{ margin: 0, color: "#0b1f45", fontSize: 22, lineHeight: "30px" }}>{formDetails ? text(formDetails.name ?? formDetails.title, "Registration form") : "Registration form"}</h2><p style={{ margin: "4px 0 0", color: "#677189", fontSize: 14, lineHeight: "22px" }}>Form fields, pass assignments, and consent settings.</p></div><button type="button" aria-label="Close form details" onClick={closeFormDetails} style={{ border: 0, borderRadius: 6, background: "transparent", color: "#677189", fontSize: 22, cursor: "pointer" }}>×</button></header>
      {formDetailsLoading ? <p style={{ margin: "20px 0", color: "#677189", fontSize: 14 }}>Loading registration form…</p> : formDetailsError ? <p role="alert" style={{ margin: "20px 0", color: "#b42318", fontSize: 14, lineHeight: "22px" }}>{formDetailsError}</p> : formDetails && <div style={{ display: "grid", gap: 16, marginTop: 18 }}>
        <dl style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 12, margin: 0, borderRadius: 10, background: "#f7f9fb", padding: 14 }}><div><dt style={{ color: "#677189", fontSize: 12 }}>Status</dt><dd style={{ margin: "3px 0 0", color: "#36405a", fontSize: 14, fontWeight: 700 }}>{text(formDetails.status, "draft")}</dd></div><div><dt style={{ color: "#677189", fontSize: 12 }}>Submissions</dt><dd style={{ margin: "3px 0 0", color: "#36405a", fontSize: 14, fontWeight: 700 }}>{text(formDetails.submissionCount ?? formDetails.submissions, "0")}</dd></div><div><dt style={{ color: "#677189", fontSize: 12 }}>Last editor</dt><dd style={{ margin: "3px 0 0", color: "#36405a", fontSize: 14, fontWeight: 700 }}>{text(formDetails.lastEditor ?? formDetails.lastEditedBy ?? formDetails.editedBy ?? formDetails.updatedBy, "—")}</dd></div></dl>
        <section><h3 style={{ margin: "0 0 8px", color: "#101828", fontSize: 16, lineHeight: "24px" }}>Used by passes</h3><p style={{ margin: 0, color: "#36405a", fontSize: 14, lineHeight: "22px" }}>{text(formDetails.usedByPasses ?? formDetails.passes ?? formDetails.passTypes ?? formDetails.passTypeIds, "All passes")}</p></section>
        <section><h3 style={{ margin: "0 0 8px", color: "#101828", fontSize: 16, lineHeight: "24px" }}>Fields ({objectList(formDetails.fields).length})</h3>{objectList(formDetails.fields).length ? <div style={{ display: "grid", gap: 8 }}>{objectList(formDetails.fields).map((field, index) => <article key={String(field.id ?? field.key ?? index)} style={{ border: "1px solid #e3e8ef", borderRadius: 10, padding: 12 }}><div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}><strong style={{ color: "#36405a", fontSize: 14 }}>{text(field.label ?? field.key, `Field ${index + 1}`)}</strong><span style={{ borderRadius: 999, background: "#f0f3f7", padding: "3px 9px", color: "#475467", fontSize: 12 }}>{text(field.type)}{field.required === true ? " · Required" : ""}</span></div><p style={{ margin: "5px 0 0", color: "#677189", fontSize: 12 }}>Key: {text(field.key)} · Section: {text(field.section, "about_you")}</p>{text(field.helpText, "") && <p style={{ margin: "5px 0 0", color: "#36405a", fontSize: 13 }}>{text(field.helpText, "")}</p>}{objectList(field.options).length > 0 && <p style={{ margin: "5px 0 0", color: "#36405a", fontSize: 13 }}>Options: {objectList(field.options).map((option) => text(option.label ?? option.value)).join(", ")}</p>}</article>)}</div> : <p style={{ margin: 0, color: "#677189", fontSize: 13 }}>No fields.</p>}</section>
        <section><h3 style={{ margin: "0 0 8px", color: "#101828", fontSize: 16, lineHeight: "24px" }}>Consents ({objectList(formDetails.consents).length})</h3>{objectList(formDetails.consents).length ? <div style={{ display: "grid", gap: 8 }}>{objectList(formDetails.consents).map((consentItem, index) => <article key={String(consentItem.id ?? consentItem.purpose ?? index)} style={{ border: "1px solid #e3e8ef", borderRadius: 10, padding: 12 }}><div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}><strong style={{ color: "#36405a", fontSize: 14 }}>{text(consentItem.purpose)}</strong><span style={{ color: "#677189", fontSize: 12 }}>{consentItem.required === true ? "Required" : "Optional"}</span></div><p style={{ margin: "5px 0 0", color: "#36405a", fontSize: 13, lineHeight: "20px" }}>EN: {text(record(consentItem.text)?.en, "—")}</p><p style={{ margin: "2px 0 0", color: "#36405a", fontSize: 13, lineHeight: "20px" }}>AR: {text(record(consentItem.text)?.ar, "—")}</p></article>)}</div> : <p style={{ margin: 0, color: "#677189", fontSize: 13 }}>No consent items.</p>}</section>
      </div>}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}><ActionButton variant="secondary" type="button" onClick={closeFormDetails}>Close</ActionButton>{formDetails && <ActionButton variant="primary" type="button" onClick={beginEditRegistrationForm}>Edit form</ActionButton>}</div>
    </section></div>}
    {showCreateForm && <div role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !formSaving) { setShowCreateForm(false); setEditingFormId(""); } }} style={{ position: "fixed", zIndex: 50, inset: 0, display: "grid", placeItems: "center", overflowY: "auto", background: "rgba(11,31,69,.35)", padding: 20 }}><section role="dialog" aria-modal="true" aria-labelledby="create-form-title" style={{ width: "min(100%, 760px)", maxHeight: "calc(100vh - 40px)", overflowY: "auto", boxSizing: "border-box", border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 24, boxShadow: "0 8px 28px rgba(15,23,41,.16)" }}>
      <h2 id="create-form-title" style={{ margin: 0, color: "#0b1f45", fontSize: 22, lineHeight: "30px" }}>{editingFormId ? "Edit registration form" : "Create registration form"}</h2>
      <p style={{ margin: "5px 0 18px", color: "#677189", fontSize: 14, lineHeight: "22px" }}>{editingFormId ? "These changes update the draft. Attendees keep seeing the last published snapshot until you publish." : "Configure the form fields, pass types, and attendee consents."}</p>
      <form onSubmit={saveRegistrationForm} style={{ display: "grid", gap: 16 }}>
        <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Form name *<input required minLength={1} maxLength={160} value={formName} onChange={(event) => setFormName(event.target.value)} style={{ ...inputStyle, width: "100%" }}/></label>
        <label style={{ display: "grid", gap: 6, color: "#36405a", fontSize: 13, fontWeight: 700 }}>Pass type IDs <input value={formPassTypeIds} onChange={(event) => setFormPassTypeIds(event.target.value)} placeholder="Comma-separated UUIDs" style={{ ...inputStyle, width: "100%" }}/><span style={{ color: "#677189", fontSize: 12, fontWeight: 400 }}>{editingFormId && !formPassTypeIdsKnown ? "Pass assignments were not included in the form response; leaving this unchanged preserves them." : "Leave blank to apply this form without assigning specific passes."}</span></label>
        <section style={{ display: "grid", gap: 10, border: "1px solid #e3e8ef", borderRadius: 12, padding: 14 }}><header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}><h3 style={{ margin: 0, color: "#101828", fontSize: 16, lineHeight: "24px" }}>Fields ({formFields.length}/100)</h3><button type="button" disabled={formFields.length >= 100} onClick={() => setFormFields((current) => [...current, newFieldDraft()])} style={{ height: 34, border: "1px solid #c2cad6", borderRadius: 8, background: "#fff", padding: "0 10px", color: "#36405a", font: "700 13px/18px var(--font-tajawal),sans-serif", cursor: "pointer" }}>Add field</button></header>
          {formFields.map((field, index) => <div key={index} style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10, borderTop: "1px solid #eef1f5", paddingTop: 12 }}>
            <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 12, fontWeight: 700 }}>Key<input required maxLength={60} pattern="[a-z][a-z0-9_]{0,59}" value={field.key} onChange={(event) => setFormFields((current) => current.map((item, i) => i === index ? { ...item, key: event.target.value } : item))} placeholder="first_name" style={inputStyle}/></label>
            <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 12, fontWeight: 700 }}>Type<select value={field.type} onChange={(event) => setFormFields((current) => current.map((item, i) => i === index ? { ...item, type: event.target.value } : item))} style={inputStyle}>{["short_text", "long_text", "email", "phone", "single_choice", "multi_choice", "interests", "number", "date", "country", "url"].map((type) => <option key={type} value={type}>{type.replaceAll("_", " ")}</option>)}</select></label>
            <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 12, fontWeight: 700 }}>Section<input required minLength={1} maxLength={60} value={field.section} onChange={(event) => setFormFields((current) => current.map((item, i) => i === index ? { ...item, section: event.target.value } : item))} style={inputStyle}/></label>
            <label style={{ display: "flex", alignItems: "center", gap: 8, color: "#36405a", fontSize: 13, fontWeight: 700 }}><input type="checkbox" checked={field.required} onChange={(event) => setFormFields((current) => current.map((item, i) => i === index ? { ...item, required: event.target.checked } : item))}/>Required</label>
            <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 12, fontWeight: 700 }}>Label (English)<input maxLength={200} value={field.labelEn} onChange={(event) => setFormFields((current) => current.map((item, i) => i === index ? { ...item, labelEn: event.target.value } : item))} style={inputStyle}/></label>
            <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 12, fontWeight: 700 }}>Label (Arabic)<input maxLength={200} value={field.labelAr} onChange={(event) => setFormFields((current) => current.map((item, i) => i === index ? { ...item, labelAr: event.target.value } : item))} style={inputStyle}/></label>
            {["single_choice", "multi_choice"].includes(field.type) && <label style={{ gridColumn: "1 / -1", display: "grid", gap: 5, color: "#36405a", fontSize: 12, fontWeight: 700 }}>Options (one per line)<textarea maxLength={10000} rows={3} value={field.options} onChange={(event) => setFormFields((current) => current.map((item, i) => i === index ? { ...item, options: event.target.value } : item))} style={{ ...inputStyle, height: "auto", padding: 10, resize: "vertical" }}/></label>}
            <button type="button" onClick={() => setFormFields((current) => current.filter((_, i) => i !== index))} style={{ justifySelf: "start", border: 0, background: "transparent", padding: "4px 0", color: "#b42318", font: "700 12px/18px var(--font-tajawal),sans-serif", cursor: "pointer" }}>Remove field</button>
          </div>)}
        </section>
        <section style={{ display: "grid", gap: 10, border: "1px solid #e3e8ef", borderRadius: 12, padding: 14 }}><header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}><h3 style={{ margin: 0, color: "#101828", fontSize: 16, lineHeight: "24px" }}>Consents ({formConsents.length}/10)</h3><button type="button" disabled={formConsents.length >= 10} onClick={() => setFormConsents((current) => [...current, newConsentDraft()])} style={{ height: 34, border: "1px solid #c2cad6", borderRadius: 8, background: "#fff", padding: "0 10px", color: "#36405a", font: "700 13px/18px var(--font-tajawal),sans-serif", cursor: "pointer" }}>Add consent</button></header>
          {formConsents.map((consentItem, index) => <div key={index} style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 10, borderTop: "1px solid #eef1f5", paddingTop: 12 }}>
            <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 12, fontWeight: 700 }}>Purpose<select value={consentItem.purpose} onChange={(event) => setFormConsents((current) => current.map((item, i) => i === index ? { ...item, purpose: event.target.value } : item))} style={inputStyle}>{["marketing", "networking", "ai_matchmaking", "lead_sharing", "attendee_list"].map((purpose) => <option key={purpose} value={purpose}>{purpose.replaceAll("_", " ")}</option>)}</select></label>
            <label style={{ display: "flex", alignItems: "center", gap: 8, color: "#36405a", fontSize: 13, fontWeight: 700 }}><input type="checkbox" checked={consentItem.required} onChange={(event) => setFormConsents((current) => current.map((item, i) => i === index ? { ...item, required: event.target.checked } : item))}/>Required</label>
            <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 12, fontWeight: 700 }}>Consent text (English)<textarea maxLength={500} rows={2} value={consentItem.textEn} onChange={(event) => setFormConsents((current) => current.map((item, i) => i === index ? { ...item, textEn: event.target.value } : item))} style={{ ...inputStyle, height: "auto", padding: 10, resize: "vertical" }}/></label>
            <label style={{ display: "grid", gap: 5, color: "#36405a", fontSize: 12, fontWeight: 700 }}>Consent text (Arabic)<textarea maxLength={500} rows={2} value={consentItem.textAr} onChange={(event) => setFormConsents((current) => current.map((item, i) => i === index ? { ...item, textAr: event.target.value } : item))} style={{ ...inputStyle, height: "auto", padding: 10, resize: "vertical" }}/></label>
            <button type="button" onClick={() => setFormConsents((current) => current.filter((_, i) => i !== index))} style={{ justifySelf: "start", border: 0, background: "transparent", padding: "4px 0", color: "#b42318", font: "700 12px/18px var(--font-tajawal),sans-serif", cursor: "pointer" }}>Remove consent</button>
          </div>)}
        </section>
        {formCreateError && <p role="alert" style={{ margin: 0, color: "#b42318", fontSize: 13, lineHeight: "18px" }}>{formCreateError}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}><button type="button" disabled={formSaving} onClick={() => { setShowCreateForm(false); setEditingFormId(""); }} style={{ height: 40, border: 0, background: "transparent", padding: "0 12px", color: "#9A460E", fontFamily: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>Cancel</button><ActionButton variant="primary" type="submit" disabled={formSaving}>{formSaving ? (editingFormId ? "Saving…" : "Creating…") : (editingFormId ? "Save draft changes" : "Create form")}</ActionButton></div>
      </form>
    </section></div>}
    {notice && <button type="button" onClick={() => setNotice("")} style={{ position: "fixed", zIndex: 30, right: 24, bottom: 24, border: "1px solid #e3e8ef", borderRadius: 10, background: "#fff", padding: "12px 16px", color: "#36405a", font: "inherit", boxShadow: "0 4px 18px rgba(15,23,41,.12)", cursor: "pointer" }}>{notice} Ã—</button>}
  </main>;
}
