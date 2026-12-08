"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAdminEventDetails, updateAdminEvent, type AdminEvent, type AdminEventDetails } from "../../../services/events-service";
import "./event-edit.css";

type Values = {
  nameEn: string; nameAr: string; slug: string; type: string;
  shortEn: string; shortAr: string; descriptionEn: string; descriptionAr: string;
  goalsEn: string; goalsAr: string; startsAt: string; endsAt: string; timezone: string;
  defaultLanguage: string; fallbackLanguage: string; currency: string;
  city: string; country: string; venueSummary: string; capacity: string;
  coverImageUrl: string; logoUrl: string; appIconUrl: string;
  brand: string; legalNotices: string; settings: string; reEntryPolicy: string; interestIds: string;
};

const emptyValues: Values = {
  nameEn: "", nameAr: "", slug: "", type: "conference", shortEn: "", shortAr: "", descriptionEn: "", descriptionAr: "",
  goalsEn: "", goalsAr: "", startsAt: "", endsAt: "", timezone: "UTC", defaultLanguage: "en", fallbackLanguage: "en", currency: "EGP",
  city: "", country: "", venueSummary: "", capacity: "", coverImageUrl: "", logoUrl: "", appIconUrl: "",
  brand: "{}", legalNotices: "{}", settings: "{}", reEntryPolicy: "single", interestIds: "",
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function asText(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function localized(value: unknown, language: "en" | "ar"): string {
  const object = asRecord(value);
  return asText(object?.[language]);
}

function jsonText(value: unknown): string {
  return value && typeof value === "object" && !Array.isArray(value) ? JSON.stringify(value, null, 2) : "{}";
}

function isValidUrl(value: string): boolean {
  try { return Boolean(new URL(value)); } catch { return false; }
}

function toDateTimeInput(value: unknown, timezone: string): string {
  if (typeof value !== "string") return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: timezone || "UTC", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
  const fields = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${fields.year}-${fields.month}-${fields.day}T${fields.hour}:${fields.minute}`;
}

function fromDateTimeInput(value: string, timezone: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) throw new Error("Enter valid start and end dates.");
  const [, y, mo, d, h, mi] = match;
  const target = Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi));
  let instant = target;
  const formatter = new Intl.DateTimeFormat("en-GB", { timeZone: timezone || "UTC", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  for (let index = 0; index < 2; index += 1) {
    const parts = Object.fromEntries(formatter.formatToParts(new Date(instant)).map((part) => [part.type, part.value]));
    const representedAsUtc = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second));
    instant += target - representedAsUtc;
  }
  return new Date(instant).toISOString();
}

function readValues(event: AdminEvent, details: AdminEventDetails): Values {
  const timezone = asText(event.timezone ?? event.timeZone) || "UTC";
  const name = event.name;
  const short = event.shortDescription;
  const description = event.description;
  const goals = asRecord(event.goals);
  return {
    nameEn: localized(name, "en"), nameAr: localized(name, "ar"), slug: asText(event.slug), type: asText(event.type) || "conference",
    shortEn: localized(short, "en"), shortAr: localized(short, "ar"), descriptionEn: localized(description, "en"), descriptionAr: localized(description, "ar"),
    goalsEn: Array.isArray(goals?.en) ? goals.en.map(asText).join("\n") : "", goalsAr: Array.isArray(goals?.ar) ? goals.ar.map(asText).join("\n") : "",
    startsAt: toDateTimeInput(event.startsAt ?? event.startDate, timezone), endsAt: toDateTimeInput(event.endsAt ?? event.endDate, timezone), timezone,
    defaultLanguage: asText(event.defaultLanguage) || "en", fallbackLanguage: asText(event.fallbackLanguage) || "en", currency: asText(event.currency) || "EGP",
    city: asText(event.city), country: asText(event.country), venueSummary: asText(event.venueSummary),
    capacity: event.registrationCapacity == null ? "" : asText(event.registrationCapacity),
    coverImageUrl: asText(event.coverImageUrl), logoUrl: asText(event.logoUrl), appIconUrl: asText(event.appIconUrl),
    brand: jsonText(event.brand), legalNotices: jsonText(event.legalNotices), settings: jsonText(event.settings),
    reEntryPolicy: asText(event.reEntryPolicy) || "single", interestIds: details.interestIds.join(", "),
  };
}

function Field({ label, value, onChange, disabled, type = "text", maxLength, hint }: {
  label: string; value: string; onChange: (value: string) => void; disabled?: boolean; type?: string; maxLength?: number; hint?: string;
}) {
  return <label className="event-edit-field"><span>{label}</span><input type={type} value={value} maxLength={maxLength} disabled={disabled} onChange={(event) => onChange(event.target.value)}/>{hint && <small>{hint}</small>}</label>;
}

function TextField({ label, value, onChange, disabled, maxLength, hint }: {
  label: string; value: string; onChange: (value: string) => void; disabled?: boolean; maxLength?: number; hint?: string;
}) {
  return <label className="event-edit-field"><span>{label}</span><textarea value={value} maxLength={maxLength} disabled={disabled} onChange={(event) => onChange(event.target.value)}/>{hint && <small>{hint}</small>}</label>;
}

function messageFor(status: string): string {
  const messages: Record<string, string> = {
    not_signed_in: "Sign in to edit this event.",
    session_expired: "Your session expired. Sign in again, then retry.",
    no_event_role: "This event was not found or you do not have a role on it.",
    forbidden: "Your event role does not include events.write.",
    event_locked: "The event is live. Its identity fields are locked; other changes were not saved.",
    archived_read_only: "Archived events are read-only.",
    unknown_interest: "One or more interest IDs are unknown or inactive. Nothing was saved; check the IDs and try again.",
    validation_error: "The event service rejected some fields. Check the values and try again.",
    not_configured: "Event editing is not configured. Set API_BASE_URL and try again.",
    service_unavailable: "We could not connect to the event service. Please try again shortly.",
    error: "The event could not be saved. Please try again.",
  };
  return messages[status] ?? messages.error;
}

export default function EventEditClient({ eventId }: { eventId: string }) {
  const [details, setDetails] = useState<AdminEventDetails | null>(null);
  const [values, setValues] = useState<Values>(emptyValues);
  const [initialValues, setInitialValues] = useState<Values | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setDetails(null);
    setInitialValues(null);
    getAdminEventDetails(eventId).then((result) => {
      if (!active) return;
      if (result.status === "loaded") {
        setDetails(result.details);
        const loadedValues = readValues(result.details.event, result.details);
        setValues(loadedValues);
        setInitialValues(loadedValues);
      } else setError(messageFor(result.status));
      setLoading(false);
    }).catch(() => {
      if (active) { setError("Could not load event data."); setLoading(false); }
    });
    return () => { active = false; };
  }, [eventId]);

  const event = details?.event;
  const status = asText(event?.status).toLowerCase();
  const identityLocked = ["published", "open", "closed"].includes(status);
  const archived = status === "archived";
  const canWrite = Boolean(details?.permissions.some((item) => {
    const permission = asRecord(item);
    return asText(permission?.permission ?? permission?.code ?? item) === "events.write";
  }));
  const set = (key: keyof Values) => (value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setMessage("");
  };

  async function save() {
    if (!details || !initialValues || saving || !canWrite || archived) return;
    setError("");
    setMessage("");
    const changed = (key: keyof Values) => values[key] !== initialValues[key];
    let brand: Record<string, unknown> = {};
    let legalNotices: Record<string, unknown> = {};
    let settings: Record<string, unknown> = {};
    try {
      if (changed("brand")) brand = JSON.parse(values.brand || "{}") as Record<string, unknown>;
      if (changed("legalNotices")) legalNotices = JSON.parse(values.legalNotices || "{}") as Record<string, unknown>;
      if (changed("settings")) settings = JSON.parse(values.settings || "{}") as Record<string, unknown>;
      if ([brand, legalNotices, settings].some((item) => !item || Array.isArray(item) || typeof item !== "object")) throw new Error("Brand, legal notices, and settings must be JSON objects.");
    } catch (parseError) {
      setError(parseError instanceof Error ? parseError.message : "Check the JSON fields.");
      return;
    }

    const interestIds = [...new Set(values.interestIds.split(",").map((id) => id.trim()).filter(Boolean))];
    if (interestIds.length > 5) { setError("An event can have at most five interest IDs."); return; }
    const goalsEn = values.goalsEn.split("\n").map((goal) => goal.trim()).filter(Boolean);
    const goalsAr = values.goalsAr.split("\n").map((goal) => goal.trim()).filter(Boolean);
    if ((values.goalsEn !== initialValues.goalsEn && goalsEn.length > 20) || (values.goalsAr !== initialValues.goalsAr && goalsAr.length > 20)) { setError("Each language can have at most 20 event goals."); return; }
    if (values.country !== initialValues.country && values.country.trim() && !/^[a-z]{2}$/i.test(values.country.trim())) { setError("Country must be a two-letter code, such as EG."); return; }
    if (values.country !== initialValues.country && !values.country.trim() && initialValues.country.trim()) { setError("Country must remain a two-letter code. The API does not allow an empty country value."); return; }
    if (values.capacity !== initialValues.capacity && values.capacity.trim() && (!Number.isInteger(Number(values.capacity)) || Number(values.capacity) < 1 || Number(values.capacity) > 10_000_000)) { setError("Capacity must be a whole number from 1 to 10,000,000."); return; }
    if (!identityLocked && changed("slug") && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.slug.trim())) { setError("Slug must use lowercase letters, numbers, and single hyphens."); return; }
    if (!identityLocked && changed("currency") && values.currency.trim().length !== 3) { setError("Currency must contain exactly three letters."); return; }
    if (!identityLocked && values.startsAt && values.endsAt && values.endsAt <= values.startsAt && (changed("startsAt") || changed("endsAt"))) { setError("End date and time must be after the start."); return; }
    if ((changed("coverImageUrl") && values.coverImageUrl && !isValidUrl(values.coverImageUrl)) || (changed("logoUrl") && values.logoUrl && !isValidUrl(values.logoUrl)) || (changed("appIconUrl") && values.appIconUrl && !isValidUrl(values.appIconUrl))) { setError("Brand asset URLs must be valid URLs."); return; }

    const body: Record<string, unknown> = {};
    if (changed("shortEn") || changed("shortAr")) body.shortDescription = { en: values.shortEn || null, ar: values.shortAr || null };
    if (changed("descriptionEn") || changed("descriptionAr")) body.description = { en: values.descriptionEn || null, ar: values.descriptionAr || null };
    if (changed("goalsEn") || changed("goalsAr")) body.goals = { en: goalsEn, ar: goalsAr };
    if (changed("city")) body.city = values.city;
    if (changed("country") && values.country.trim()) body.country = values.country.trim().toUpperCase();
    if (changed("venueSummary")) body.venueSummary = values.venueSummary;
    if (changed("capacity")) body.registrationCapacity = values.capacity ? Number(values.capacity) : null;
    if (changed("coverImageUrl")) body.coverImageUrl = values.coverImageUrl || null;
    if (changed("logoUrl")) body.logoUrl = values.logoUrl || null;
    if (changed("appIconUrl")) body.appIconUrl = values.appIconUrl || null;
    if (changed("brand")) body.brand = brand;
    if (changed("legalNotices")) body.legalNotices = legalNotices;
    if (changed("settings")) body.settings = settings;
    if (changed("reEntryPolicy")) body.reEntryPolicy = values.reEntryPolicy;
    const oldInterestIds = [...new Set(initialValues.interestIds.split(",").map((id) => id.trim()).filter(Boolean))];
    if (JSON.stringify(interestIds) !== JSON.stringify(oldInterestIds)) body.interestIds = interestIds;
    try {
      if (!identityLocked) {
        if (values.nameEn !== initialValues.nameEn || values.nameAr !== initialValues.nameAr) body.name = { en: values.nameEn.trim() || null, ar: values.nameAr.trim() || null };
        if (changed("slug")) body.slug = values.slug.trim();
        if (changed("type")) body.type = values.type;
        if (changed("startsAt") && values.startsAt) body.startsAt = fromDateTimeInput(values.startsAt, values.timezone);
        if (changed("endsAt") && values.endsAt) body.endsAt = fromDateTimeInput(values.endsAt, values.timezone);
        if (changed("timezone")) body.timezone = values.timezone.trim();
        if (changed("defaultLanguage")) body.defaultLanguage = values.defaultLanguage;
        if (changed("fallbackLanguage")) body.fallbackLanguage = values.fallbackLanguage;
        if (changed("currency")) body.currency = values.currency.trim().toUpperCase();
      }
    } catch (dateError) {
      setError(dateError instanceof Error ? dateError.message : "Enter valid event dates and time zone.");
      return;
    }
    if (!Object.keys(body).length) { setMessage("There are no changes to save."); return; }

    setSaving(true);
    const result = await updateAdminEvent(eventId, body).catch(() => ({ status: "service_unavailable" as const }));
    setSaving(false);
    if (result.status !== "updated") { setError(messageFor(result.status)); return; }
    setMessage("Event saved. A new version snapshot was recorded.");
    setDetails((current) => current ? { ...current, event: { ...current.event, ...result.event }, interests: result.interests, interestIds: result.interestIds } : current);
    const savedValues = { ...values, interestIds: result.interestIds.join(", ") };
    setValues(savedValues);
    setInitialValues(savedValues);
  }

  if (loading) return <div className="event-edit-feedback" role="status">Loading event for editing…</div>;
  if (!details || !event) return <div className="event-edit-feedback" role="alert">{error || "Event could not be loaded."}{error.includes("Sign in") && <> <Link href="/login">Go to sign in</Link></>}</div>;
  const disabledIdentity = archived || identityLocked;
  const disabledAll = archived || !canWrite || saving;

  return <main className="event-edit-page">
    <header className="event-edit-header">
      <p><Link href={`/events/${encodeURIComponent(eventId)}`}>Event details</Link><span>/</span>Edit</p>
      <h1>Edit event</h1>
      <div className="event-edit-status"><span className={`event-edit-badge is-${status || "draft"}`}>{status || "draft"}</span><span>{identityLocked ? "Live changes are immediate and notify attendees." : archived ? "Archived events are read-only." : "Saving creates a version snapshot."}</span></div>
    </header>

    {!canWrite && <p className="event-edit-alert" role="alert">Your event role does not include events.write.</p>}
    {identityLocked && <p className="event-edit-info" role="status">Identity fields are locked for this event. Interest tag changes are still allowed and do not notify attendees.</p>}
    {archived && <p className="event-edit-alert" role="status">This archived event is read-only.</p>}

    <div className="event-edit-grid">
      <section className="event-edit-card">
        <header><h2>Event identity</h2><p>{identityLocked ? "Locked after publishing/opening" : "Name, slug, type, and schedule"}</p></header>
        <div className="event-edit-fields">
          <Field label="Name (English)" value={values.nameEn} onChange={set("nameEn")} disabled={disabledIdentity || disabledAll} maxLength={200}/>
          <Field label="Name (Arabic)" value={values.nameAr} onChange={set("nameAr")} disabled={disabledIdentity || disabledAll} maxLength={200}/>
          <Field label="Slug" value={values.slug} onChange={set("slug")} disabled={disabledIdentity || disabledAll} maxLength={120}/>
          <label className="event-edit-field"><span>Event type</span><select value={values.type} disabled={disabledIdentity || disabledAll} onChange={(event) => set("type")(event.target.value)}>{["conference", "summit", "exhibition", "startup_event", "investor_meetings", "workshop", "networking"].map((type) => <option key={type}>{type}</option>)}</select></label>
          <Field label="Starts at" type="datetime-local" value={values.startsAt} onChange={set("startsAt")} disabled={disabledIdentity || disabledAll}/>
          <Field label="Ends at" type="datetime-local" value={values.endsAt} onChange={set("endsAt")} disabled={disabledIdentity || disabledAll}/>
          <Field label="Time zone" value={values.timezone} onChange={set("timezone")} disabled={disabledIdentity || disabledAll} maxLength={60}/>
        </div>
      </section>

      <section className="event-edit-card">
        <header><h2>Language &amp; currency</h2><p>Defaults used by attendees</p></header>
        <div className="event-edit-fields">
          <label className="event-edit-field"><span>Default language</span><select value={values.defaultLanguage} disabled={disabledIdentity || disabledAll} onChange={(event) => set("defaultLanguage")(event.target.value)}><option value="en">English</option><option value="ar">Arabic</option></select></label>
          <label className="event-edit-field"><span>Fallback language</span><select value={values.fallbackLanguage} disabled={disabledIdentity || disabledAll} onChange={(event) => set("fallbackLanguage")(event.target.value)}><option value="en">English</option><option value="ar">Arabic</option></select></label>
          <Field label="Currency" value={values.currency} onChange={set("currency")} disabled={disabledIdentity || disabledAll} maxLength={3}/>
          <label className="event-edit-field"><span>Re-entry policy</span><select value={values.reEntryPolicy} disabled={disabledAll} onChange={(event) => set("reEntryPolicy")(event.target.value)}><option value="single">Single entry</option><option value="multiple">Multiple entry</option></select></label>
        </div>
      </section>

      <section className="event-edit-card">
        <header><h2>Descriptions &amp; goals</h2><p>Up to 300 characters for short descriptions; 5,000 for full descriptions</p></header>
        <div className="event-edit-fields">
          <TextField label="Short description (English)" value={values.shortEn} onChange={set("shortEn")} disabled={disabledAll} maxLength={300}/>
          <TextField label="Short description (Arabic)" value={values.shortAr} onChange={set("shortAr")} disabled={disabledAll} maxLength={300}/>
          <TextField label="Description (English)" value={values.descriptionEn} onChange={set("descriptionEn")} disabled={disabledAll} maxLength={5000}/>
          <TextField label="Description (Arabic)" value={values.descriptionAr} onChange={set("descriptionAr")} disabled={disabledAll} maxLength={5000}/>
          <TextField label="Goals (English; one per line, max 20)" value={values.goalsEn} onChange={set("goalsEn")} disabled={disabledAll}/>
          <TextField label="Goals (Arabic; one per line, max 20)" value={values.goalsAr} onChange={set("goalsAr")} disabled={disabledAll}/>
        </div>
      </section>

      <section className="event-edit-card">
        <header><h2>Location &amp; registration</h2><p>Venue summary and attendee limits</p></header>
        <div className="event-edit-fields">
          <Field label="City" value={values.city} onChange={set("city")} disabled={disabledAll} maxLength={100}/>
          <Field label="Country code" value={values.country} onChange={set("country")} disabled={disabledAll} maxLength={2}/>
          <Field label="Venue summary" value={values.venueSummary} onChange={set("venueSummary")} disabled={disabledAll} maxLength={200}/>
          <Field label="Registration capacity" type="number" value={values.capacity} onChange={set("capacity")} disabled={disabledAll}/>
        </div>
      </section>

      <section className="event-edit-card">
        <header><h2>Brand assets &amp; legal notices</h2><p>URLs and free-form objects sent to the event API</p></header>
        <div className="event-edit-fields">
          <Field label="Cover image URL" value={values.coverImageUrl} onChange={set("coverImageUrl")} disabled={disabledAll} maxLength={500}/>
          <Field label="Logo URL" value={values.logoUrl} onChange={set("logoUrl")} disabled={disabledAll} maxLength={500}/>
          <Field label="App icon URL" value={values.appIconUrl} onChange={set("appIconUrl")} disabled={disabledAll} maxLength={500}/>
          <TextField label="Brand JSON object" value={values.brand} onChange={set("brand")} disabled={disabledAll}/>
          <TextField label="Legal notices JSON object" value={values.legalNotices} onChange={set("legalNotices")} disabled={disabledAll}/>
          <TextField label="Settings JSON object" value={values.settings} onChange={set("settings")} disabled={disabledAll}/>
        </div>
      </section>

      <section className="event-edit-card">
        <header><h2>Interests</h2><p>Comma-separated active interest IDs, maximum five. An empty value clears all tags.</p></header>
        <Field label="Interest IDs" value={values.interestIds} onChange={set("interestIds")} disabled={disabledAll} hint={details.interests.map((interest) => asText(asRecord(interest)?.key)).filter(Boolean).join(", ") || "Use active interest IDs"}/>
      </section>
    </div>

    {error && <p className="event-edit-alert" role="alert">{error}</p>}
    {message && <p className="event-edit-success" role="status">{message}</p>}
    <footer className="event-edit-footer"><span>{identityLocked ? "Interest tag changes do not notify attendees; other live changes notify them immediately." : "Every successful save stores a version snapshot."}</span><div><Link href={`/events/${encodeURIComponent(eventId)}`}>Cancel</Link><button type="button" onClick={save} disabled={disabledAll}>{saving ? "Saving…" : "Save changes"}</button></div></footer>
  </main>;
}
