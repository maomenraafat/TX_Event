"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ActionButton } from "../../components/action-button";
import { EventStatusBadge } from "../../components/event-status-badge";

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
};

const initialValues: FormValues = {
  nameEn: "Future Founders Summit 2026",
  nameAr: "",
  eventType: "Conference",
  organization: "Transformix Events",
  descriptionEn: "",
  descriptionAr: "",
  startDate: "2026-03-12",
  endDate: "2026-03-10",
  timeZone: "Africa/Cairo (GMT+2)",
  hours: "09:00 - 18:00",
  slug: "future-founders-summit-2026",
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

function EventField({ label, value, onChange, hint, error, required, disabled, dir, type = "text", textarea = false, rtlLayout = false, placeholder, onBlur }: {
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
}) {
  const shared = {
    "aria-invalid": Boolean(error),
    dir,
    disabled,
    onBlur,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(event.target.value),
    placeholder: placeholder ?? (textarea ? "One or two lines for listings" : undefined),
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

export default function CreateEventForm() {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [showValidation, setShowValidation] = useState(true);
  const [message, setMessage] = useState("");
  const [step, setStep] = useState(1);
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
    nameEn: values.nameEn.trim() ? "" : "Enter the English event name",
    nameAr: values.nameAr.trim() ? "" : "Enter the Arabic name or set English as fallback language",
    endDate: !values.endDate ? "Enter an end date" : values.startDate && values.endDate < values.startDate ? `End date must be on or after the start date (${formatDate(values.startDate)})` : "",
  }), [values]);
  const errors = showValidation ? validation : { nameEn: "", nameAr: "", endDate: "" };
  const issueLabels = [errors.endDate && "End date", errors.nameAr && "Event name (Arabic)"].filter(Boolean);
  const update = (key: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setMessage("");
  };
  const continueToNextStep = () => {
    setShowValidation(true);
    if (validation.nameEn || validation.nameAr || validation.endDate) {
      document.querySelector(".create-event-alert")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setStep(2);
    setMessage("Basics saved. The next step is venues, zones and tracks.");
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
          <CardHeading title="Event identity" subtitle="Bilingual content — set a fallback if one language is missing (EV-004)"/>
          <div className="create-fields-grid">
            <EventField label="Event name (English)" required value={values.nameEn} onChange={(value) => update("nameEn", value)} error={errors.nameEn} hint="Shown in the app and on the web"/>
            <EventField label="Event name (Arabic)" required value={values.nameAr} onChange={(value) => update("nameAr", value)} error={errors.nameAr} dir="rtl"/>
            <EventField label="Event type" required value={values.eventType} onChange={(value) => update("eventType", value)} hint="Conference, summit, exhibition, workshop, competition, investor meetings"/>
            <EventField label="Organization" value={values.organization} onChange={(value) => update("organization", value)} hint="Set by your account" disabled/>
            <EventField label="Short description (English)" value={values.descriptionEn} onChange={(value) => update("descriptionEn", value)} textarea hint={`Max 160 characters · ${values.descriptionEn.length} / 160`}/>
            <EventField label="الوصف المختصر (عربي)" value={values.descriptionAr} onChange={(value) => update("descriptionAr", value)} dir="rtl" rtlLayout textarea placeholder="وصف قصير للقوائم" hint="بحد أقصى ١٦٠ حرفًا"/>
          </div>
        </section>

        <section className="create-event-panel" style={panelStyle}>
          <CardHeading title="Dates & time zone" subtitle="Stored in UTC, shown in event time zone"/>
          <div className="create-fields-grid">
            <EventField label="Start date" required type="date" value={values.startDate} onChange={(value) => update("startDate", value)} hint="Event time zone"/>
            <EventField label="End date" required type="date" value={values.endDate} onChange={(value) => update("endDate", value)} error={errors.endDate}/>
            <EventField label="Time zone" required value={values.timeZone} onChange={(value) => update("timeZone", value)} hint="Stored in UTC"/>
            <EventField label="Daily hours" value={values.hours} onChange={(value) => update("hours", value)} hint="Shown on the agenda"/>
            <div className="create-slug-field"><EventField label="Event URL slug" value={values.slug} onChange={(value) => update("slug", value)}/><p className="create-field-hint">events.transformix.com/{values.slug || "event-slug"}</p></div>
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
        <button type="button" className="create-cancel" onClick={() => router.push("/events")}>Cancel</button>
        <ActionButton variant="secondary" fontSize={13} lineHeight="18px" onClick={() => { window.sessionStorage.setItem("tx-events-create-draft", JSON.stringify(values)); setMessage("Draft saved"); }}>Save draft</ActionButton>
        <ActionButton variant="primary" fontSize={13} lineHeight="18px" onClick={continueToNextStep}>{step === 1 ? "Next: Venues, zones & tracks" : "Continue"}</ActionButton>
      </div>
    </footer>
  </main>;
}
