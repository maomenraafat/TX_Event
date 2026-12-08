"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ActionButton } from "../../components/action-button";
import { EventStatusBadge } from "../../components/event-status-badge";
import { createAdminEvent } from "../../services/events-service";

type FormValues = {
  nameEn: string;
  nameAr: string;
  eventType: string;
  organization: string;
  descriptionEn: string;
  descriptionAr: string;
  startDate: string;
  endDate: string;
  timeZone: string;
  hours: string;
  slug: string;
  city: string;
  country: string;
  venueSummary: string;
  registrationCapacity: string;
  interestIds: string;
  organizationId: string;
};

const initialValues: FormValues = {
  nameEn: "Future Founders Summit 2026",
  nameAr: "",
  eventType: "Conference",
  organization: "",
  descriptionEn: "",
  descriptionAr: "",
  startDate: "2026-03-12",
  endDate: "2026-03-14",
  timeZone: "Africa/Cairo",
  hours: "09:00 - 18:00",
  slug: "future-founders-summit-2026",
  city: "",
  country: "",
  venueSummary: "",
  registrationCapacity: "",
  interestIds: "",
  organizationId: "",
};

const panelStyle = { border: "1px solid #e3e8ef", borderRadius: 16, background: "#fff", padding: 22, boxShadow: "0 1px 3px rgba(15,23,41,.04)" } as const;
const fieldStyle = { boxSizing: "border-box" as const, width: "100%", height: 42, border: "1px solid #c2cad6", borderRadius: 10, background: "#fff", padding: "0 14px", color: "#101828", fontFamily: "inherit", fontSize: 15, lineHeight: "18px", outline: "none" };
const labelStyle = { display: "block", marginBottom: 8, color: "#36405a", fontSize: 13, fontWeight: 700, lineHeight: "18px" } as const;

function TinyIcon({ name }: { name: "info" | "error" | "clock" }) {
  const shared = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" {...shared}>
    {name === "info" && <><circle cx="8" cy="8" r="6.2"/><path d="M8 7.2v3.4M8 4.8h.01"/></>}
    {name === "error" && <><circle cx="8" cy="8" r="6.2"/><path d="m6 6 4 4m0-4-4 4"/></>}
    {name === "clock" && <><circle cx="8" cy="8" r="6.2"/><path d="M8 4.5v3.8l2.4 1.4"/></>}
  </svg>;
}

function CardHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return <header className="create-card-heading">
    <h2>{title}</h2>
    {subtitle && <p>{subtitle}</p>}
  </header>;
}

function EventField({ label, value, onChange, hint, error, required, disabled, dir, type = "text", textarea = false, rtlLayout = false, placeholder, onBlur, maxLength }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  dir?: "ltr" | "rtl";
  type?: string;
  textarea?: boolean;
  rtlLayout?: boolean;
  placeholder?: string;
  onBlur?: () => void;
  maxLength?: number;
}) {
  const shared = {
    "aria-invalid": Boolean(error),
    dir,
    disabled,
    onBlur,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(event.target.value),
    placeholder: placeholder ?? (textarea ? "One or two lines for listings" : undefined),
    maxLength,
    style: { ...fieldStyle, height: 44, borderColor: error ? "#ef2929" : disabled ? "#c2cad6" : "#c2cad6", background: disabled ? "#f0f3f7" : "#fff", color: disabled ? "#677189" : "#101828", resize: "none" as const, padding: "0 12px" },
  };
  return <label className="create-field" dir={dir === "rtl" && rtlLayout ? "rtl" : undefined}>
    <span style={labelStyle}>{label}{required ? " *" : ""}</span>
    {textarea ? <textarea value={value} {...shared}/> : <input type={type} value={value} {...shared}/>}
    {error ? <span className="create-field-error"><TinyIcon name="error"/>{error}</span> : hint ? <span className="create-field-hint">{hint}</span> : null}
  </label>;
}

function InfoRow({ children }: { children: ReactNode }) {
  return <li><TinyIcon name="info"/><span>{children}</span></li>;
}

function formatDate(value: string) {
  if (!value) return "";
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function eventTimeToIso(date: string, time: string, timezone: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) throw new Error("Enter daily hours using HH:MM.");
  const [year, month, day] = date.split("-").map(Number);
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (!year || !month || !day || hour > 23 || minute > 59) throw new Error("Enter valid event dates and times.");

  let instant = Date.UTC(year, month - 1, day, hour, minute);
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  for (let iteration = 0; iteration < 2; iteration += 1) {
    const parts = Object.fromEntries(formatter.formatToParts(new Date(instant)).map((part) => [part.type, part.value]));
    const representedAsUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second));
    instant += Date.UTC(year, month - 1, day, hour, minute) - representedAsUtc;
  }
  return new Date(instant).toISOString();
}

export default function CreateEventForm() {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [showValidation, setShowValidation] = useState(true);
  const [message, setMessage] = useState("");
  const [step, setStep] = useState(1);
  const [isCreating, setIsCreating] = useState(false);
  useEffect(() => {
    const savedDraft = window.sessionStorage.getItem("tx-events-create-draft");
    if (!savedDraft) return;
    try {
      setValues({ ...initialValues, ...JSON.parse(savedDraft) as Partial<FormValues> });
      setShowValidation(false);
      setMessage("Draft restored");
    } catch {
      window.sessionStorage.removeItem("tx-events-create-draft");
    }
  }, []);
  const validation = useMemo(() => ({
    nameEn: values.nameEn.trim() || values.nameAr.trim() ? "" : "Enter an event name in English or Arabic",
    nameAr: "",
    endDate: !values.endDate ? "Enter an end date" : values.startDate && values.endDate < values.startDate ? `End date must be on or after the start date (${formatDate(values.startDate)})` : "",
  }), [values]);
  const errors = showValidation ? validation : { nameEn: "", nameAr: "", endDate: "" };
  const issueLabels = [errors.endDate && "End date", errors.nameEn && "Event name"].filter(Boolean);
  const update = (key: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setMessage("");
  };
  const continueToNextStep = async () => {
    setShowValidation(true);
    if (validation.nameEn || validation.endDate) {
      document.querySelector(".create-event-alert")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (step < 4) {
      setStep((current) => current + 1);
      setMessage(step === 1 ? "Basics saved. Continue setting up your event." : "Changes saved for this step.");
      return;
    }

    const timezone = values.timeZone.trim().replace(/\s*\([^)]*\)\s*$/, "") || "UTC";
    const [startTime = "09:00", endTime = "18:00"] = values.hours.split(/\s*[-–]\s*/);
    const interestIds = [...new Set(values.interestIds.split(",").map((id) => id.trim()).filter(Boolean))];
    const eventType = values.eventType.trim().toLowerCase().replace(/[\s-]+/g, "_");
    const allowedTypes = ["conference", "summit", "exhibition", "startup_event", "investor_meetings", "workshop", "networking"];
    if (interestIds.length > 5) { setMessage("Choose no more than five active interest IDs."); return; }
    if (values.country.trim() && !/^[a-z]{2}$/i.test(values.country.trim())) { setMessage("Country must be a two-letter code, such as EG."); return; }
    if (values.organizationId.trim() && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(values.organizationId.trim())) { setMessage("Organization ID must be a valid UUID."); return; }
    if (eventType && !allowedTypes.includes(eventType)) { setMessage("Choose a supported event type: conference, summit, exhibition, startup event, investor meetings, workshop, or networking."); return; }
    if (values.slug.trim() && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug.trim())) { setMessage("Slug must use lowercase letters, numbers, and single hyphens."); return; }
    if (values.registrationCapacity.trim() && (!Number.isInteger(Number(values.registrationCapacity)) || Number(values.registrationCapacity) < 1 || Number(values.registrationCapacity) > 10_000_000)) { setMessage("Registration capacity must be a whole number from 1 to 10,000,000."); return; }

    setIsCreating(true);
    setMessage("Creating draft event…");
    try {
      const payload: Record<string, unknown> = {
        name: { en: values.nameEn.trim() || null, ar: values.nameAr.trim() || null },
        slug: values.slug.trim(),
        shortDescription: { en: values.descriptionEn.trim() || null, ar: values.descriptionAr.trim() || null },
        description: { en: null, ar: null },
        goals: { en: [], ar: [] },
        startsAt: eventTimeToIso(values.startDate, startTime, timezone),
        endsAt: eventTimeToIso(values.endDate, endTime, timezone),
        timezone,
        reEntryPolicy: "single",
        interestIds,
      };
      if (allowedTypes.includes(eventType)) payload.type = eventType;
      if (values.city.trim()) payload.city = values.city.trim();
      if (values.country.trim()) payload.country = values.country.trim().toUpperCase();
      if (values.venueSummary.trim()) payload.venueSummary = values.venueSummary.trim();
      if (values.registrationCapacity.trim()) payload.registrationCapacity = Number(values.registrationCapacity);
      if (values.organizationId.trim()) payload.organizationId = values.organizationId.trim();

      const result = await createAdminEvent(payload);
      if (result.status === "created") {
        window.sessionStorage.removeItem("tx-events-create-draft");
        setMessage("Draft event created. Opening the events list…");
        router.push("/events");
        return;
      }
      const messages = {
        not_signed_in: "Sign in to create an event.",
        session_expired: "Your session has expired. Sign in again, then retry.",
        forbidden: "Only an organization owner can create events. Platform admins must provide an organization ID.",
        unknown_interest: "One or more interest IDs are unknown or inactive. Nothing was created; check the IDs and try again.",
        validation_error: "The event details were rejected. Check the required fields, event type, dates, and capacity.",
        not_configured: "Event management is not configured. Set API_BASE_URL and try again.",
        service_unavailable: "We couldn’t connect to the events service. Please try again shortly.",
        error: "The events service couldn’t create this event. Please try again.",
      };
      setMessage(messages[result.status]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Check the event dates, times, and time zone.");
    } finally {
      setIsCreating(false);
    }
  };

  return <main className="create-event-page">
    <div className="create-event-intro">
      <p className="create-breadcrumb"><a href="/events">Events</a><span>/</span>Create event</p>
      <h1>Create event</h1>
      <p className="create-intro-copy">New events are saved as Draft. Nothing is visible to attendees until the event is published.</p>
    </div>

    <section className="create-stepper" aria-label="Event creation steps">
      {[
        ["Basics", "Step 1"],
        ["Venues, zones & tracks", "Step 2"],
        ["Localization, currency & legal", "Step 3"],
        ["Review & create", "Step 4"],
      ].map(([name, label], index) => <div className="create-step" key={name} aria-current={step === index + 1 ? "step" : undefined}>
        <span className={`create-step-number ${step > index + 1 ? "is-done" : step === index + 1 ? "is-active" : ""}`}>{step > index + 1 ? "✓" : index + 1}</span>
        <span className="create-step-copy"><small>{label}</small><b>{name}</b></span>
        {index < 3 && <i aria-hidden="true" className={step > index + 1 ? "is-done" : ""}/>}
      </div>)}
    </section>

    {issueLabels.length > 0 && <div className="create-event-alert" role="alert">
      <TinyIcon name="error"/>
      <div><strong>{issueLabels.length} {issueLabels.length === 1 ? "field needs" : "fields need"} attention</strong><p>{issueLabels.join(" · ")} — fix them to continue. Your input is kept.</p></div>
      <button type="button" aria-label="Dismiss validation summary" onClick={() => setShowValidation(false)}>×</button>
    </div>}

    <div className="create-event-layout">
      <div className="create-event-main-column">
        <section className="create-event-panel" style={{ ...panelStyle, boxSizing: "border-box", minHeight: 410, padding: "20px 22px" }}>
          <CardHeading title="Event identity" subtitle="Add an event name in either language; organization defaults supply localization and legal settings."/>
          <div className="create-fields-grid">
            <EventField label="Event name (English)" value={values.nameEn} onChange={(value) => update("nameEn", value)} error={errors.nameEn} hint="Shown in the app and on the web" maxLength={200}/>
            <EventField label="Event name (Arabic)" value={values.nameAr} onChange={(value) => update("nameAr", value)} error={errors.nameAr} dir="rtl" maxLength={200}/>
            <EventField label="Event type" value={values.eventType} onChange={(value) => update("eventType", value)} hint="Conference, summit, exhibition, startup event, investor meetings, workshop, networking"/>
            <EventField label="Organization" value={values.organization} onChange={(value) => update("organization", value)} hint="Resolved from your signed-in account" placeholder="Assigned from your account" disabled/>
            <EventField label="Short description (English)" value={values.descriptionEn} onChange={(value) => update("descriptionEn", value)} textarea maxLength={300} hint={`Max 300 characters · ${values.descriptionEn.length} / 300`}/>
            <EventField label="الوصف المختصر (عربي)" value={values.descriptionAr} onChange={(value) => update("descriptionAr", value)} dir="rtl" rtlLayout textarea maxLength={300} placeholder="وصف قصير للقوائم" hint="بحد أقصى ٣٠٠ حرف"/>
          </div>
        </section>

        <section className="create-event-panel" style={panelStyle}>
          <CardHeading title="Dates & time zone" subtitle="Stored in UTC, shown in event time zone"/>
          <div className="create-fields-grid">
            <EventField label="Start date" required type="date" value={values.startDate} onChange={(value) => update("startDate", value)} hint="Event time zone"/>
            <EventField label="End date" required type="date" value={values.endDate} onChange={(value) => update("endDate", value)} error={errors.endDate}/>
            <EventField label="Time zone" required value={values.timeZone} onChange={(value) => update("timeZone", value)} hint="Stored in UTC" maxLength={60}/>
            <EventField label="Daily hours" value={values.hours} onChange={(value) => update("hours", value)} hint="Shown on the agenda"/>
            <div className="create-slug-field"><EventField label="Event URL slug" value={values.slug} onChange={(value) => update("slug", value)} maxLength={120}/><p className="create-field-hint">events.transformix.com/{values.slug || "event-slug"}</p></div>
          </div>
        </section>

        <section className="create-event-panel" style={panelStyle}>
          <CardHeading title="Location & discovery" subtitle="Optional event details. Interests must be active interest IDs."/>
          <div className="create-fields-grid">
            <EventField label="City" value={values.city} onChange={(value) => update("city", value)} maxLength={100}/>
            <EventField label="Country code" value={values.country} onChange={(value) => update("country", value)} hint="Two letters, e.g. EG" maxLength={2}/>
            <EventField label="Venue summary" value={values.venueSummary} onChange={(value) => update("venueSummary", value)} maxLength={200}/>
            <EventField label="Registration capacity" type="number" value={values.registrationCapacity} onChange={(value) => update("registrationCapacity", value)} hint="Optional; 1–10,000,000"/>
            <EventField label="Interest IDs" value={values.interestIds} onChange={(value) => update("interestIds", value)} hint="Optional; comma-separated, up to 5 active IDs"/>
            <EventField label="Organization ID" value={values.organizationId} onChange={(value) => update("organizationId", value)} hint="Platform admins only; owners should leave blank" maxLength={36}/>
          </div>
        </section>
      </div>

      <aside className="create-event-side-column">
        <section className="create-event-panel" style={{ ...panelStyle, boxSizing: "border-box", height: 108, padding: "20px 22px" }}>
          <CardHeading title="Status"/>
          <div className="create-status-line"><EventStatusBadge status="draft"/><span>Saved as Draft on create</span></div>
        </section>
        <section className="create-event-panel create-before-publish" style={{ ...panelStyle, boxSizing: "border-box", height: 304, padding: "20px 22px" }}>
          <CardHeading title="Before you publish" subtitle="What the system checks"/>
          <ul>
            <InfoRow>Dates must be valid and in the event time zone.</InfoRow>
            <InfoRow>Every pass type needs complete rights (venue, day, zone, session).</InfoRow>
            <InfoRow>Content can be previewed as each pass before publishing.</InfoRow>
            <InfoRow>You can save a draft at any step.</InfoRow>
          </ul>
        </section>
      </aside>
    </div>

    <footer className="create-event-footer">
      <span className="create-save-state"><TinyIcon name="clock"/>{message || "Draft not saved yet"}</span>
      <div className="create-footer-actions">
        <button type="button" className="create-cancel" disabled={isCreating} onClick={() => router.push("/events")}>Cancel</button>
        <ActionButton variant="secondary" fontSize={13} lineHeight="18px" disabled={isCreating} onClick={() => { window.sessionStorage.setItem("tx-events-create-draft", JSON.stringify(values)); setMessage("Draft saved"); }}>Save draft</ActionButton>
        <ActionButton variant="primary" fontSize={13} lineHeight="18px" disabled={isCreating} onClick={continueToNextStep}>{isCreating ? "Creating…" : step === 1 ? "Next: Venues, zones & tracks" : step < 4 ? "Continue" : "Create draft event"}</ActionButton>
      </div>
    </footer>
  </main>;
}
