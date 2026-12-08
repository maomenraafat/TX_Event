"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChangePasswordForm } from "./change-password-form";

const initialSettings = {
  organizationName: "Transformix Events",
  organizationNameAr: "ترانسفورمكس للفعاليات",
  supportEmail: "support@txevents.example",
  country: "Egypt",
  languages: "English, Arabic",
  timeZone: "Africa/Cairo (GMT+2)",
  currency: "EGP",
  legalNotices: "Terms & privacy (EN/AR) links",
  retention: "12 months after the event",
};

const fieldInfo: Record<string, string> = {
  organizationName: "Shown on tickets and emails",
  organizationNameAr: "يظهر في التطبيق العربي",
  supportEmail: "Attendees reply here",
  country: "Used for tax and formats",
  languages: "Arabic first in the app",
  timeZone: "Events can override",
  currency: "Locked after first sale (Open decision)",
  legalNotices: "Shown at checkout",
  retention: "Then names and emails are removed; report totals stay",
};

function SettingsField({ label, name, value, helper, onChange, rtl = false }: { label: string; name: keyof typeof initialSettings; value: string; helper: string; onChange: (name: keyof typeof initialSettings, value: string) => void; rtl?: boolean }) {
  return <label className={`settings-field${name === "retention" ? " settings-field-wide" : ""}`}>
    <span>{label}</span>
    <input name={name} value={value} dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} onChange={(event) => onChange(name, event.target.value)}/>
    <small>{helper}</small>
  </label>;
}

export default function SettingsClient() {
  const [settings, setSettings] = useState(initialSettings);
  const [savedSettings, setSavedSettings] = useState(initialSettings);
  const [activeSection, setActiveSection] = useState<"organization" | "defaults">("organization");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoChanged, setLogoChanged] = useState(false);
  const [notice, setNotice] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const hasChanges = JSON.stringify(settings) !== JSON.stringify(savedSettings) || logoChanged;
  const update = (name: keyof typeof initialSettings, value: string) => setSettings((current) => ({ ...current, [name]: value }));
  const scrollToSection = (section: "organization" | "defaults") => {
    setActiveSection(section);
    document.getElementById(section === "organization" ? "organization-settings" : "event-defaults")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const saveSettings = () => { setSavedSettings(settings); setLogoChanged(false); setNotice("Settings saved."); };
  const discardChanges = () => { setSettings(savedSettings); setLogoPreview(null); setLogoChanged(false); setNotice("Changes discarded."); };

  return <main className="settings-page">
    <header className="settings-header">
      <p className="settings-breadcrumb">Insights &amp; admin <span>/</span> Settings</p>
      <h1>Settings</h1>
      <p>Organization profile and defaults for new events. Each event can override them (PL-004).</p>
    </header>

    <nav className="settings-tabs" aria-label="Settings sections">
      <button type="button" aria-current={activeSection === "organization" ? "page" : undefined} onClick={() => scrollToSection("organization")}>Organization</button>
      <button type="button" aria-current={activeSection === "defaults" ? "page" : undefined} onClick={() => scrollToSection("defaults")}>Event defaults</button>
    </nav>

    <div className="settings-layout">
      <div className="settings-main-column">
        <section className="settings-card" id="organization-settings">
          <header className="settings-card-heading"><h2>Organization</h2><p>Tenant (PL-001) · provisioned by Platform admin</p></header>
          <div className="settings-fields-grid">
            <SettingsField label="Organization name *" name="organizationName" value={settings.organizationName} helper={fieldInfo.organizationName} onChange={update}/>
            <SettingsField label="اسم المؤسسة (عربي)" name="organizationNameAr" value={settings.organizationNameAr} helper={fieldInfo.organizationNameAr} onChange={update} rtl/>
            <SettingsField label="Support email *" name="supportEmail" value={settings.supportEmail} helper={fieldInfo.supportEmail} onChange={update}/>
            <SettingsField label="Country / region" name="country" value={settings.country} helper={fieldInfo.country} onChange={update}/>
          </div>
        </section>

        <section className="settings-card settings-defaults" id="event-defaults">
          <header className="settings-card-heading"><h2>Defaults for new events</h2><p>PL-004</p></header>
          <div className="settings-fields-grid">
            <SettingsField label="Default languages" name="languages" value={settings.languages} helper={fieldInfo.languages} onChange={update}/>
            <SettingsField label="Default time zone" name="timeZone" value={settings.timeZone} helper={fieldInfo.timeZone} onChange={update}/>
            <SettingsField label="Default currency" name="currency" value={settings.currency} helper={fieldInfo.currency} onChange={update}/>
            <SettingsField label="Default legal notices" name="legalNotices" value={settings.legalNotices} helper={fieldInfo.legalNotices} onChange={update}/>
            <SettingsField label="Keep attendee data for" name="retention" value={settings.retention} helper={fieldInfo.retention} onChange={update}/>
          </div>
        </section>
        <ChangePasswordForm />
      </div>

      <aside className="settings-card settings-brand-card">
        <header className="settings-card-heading"><h2>Brand assets</h2><p>Logo and colors</p></header>
        <div className="settings-brand-previews">
          <div className="settings-logo-preview"><Image src={logoPreview || "/images/logo.png"} alt="Organization logo on light background" width={86} height={64} unoptimized={Boolean(logoPreview)}/></div>
          <div className="settings-logo-preview settings-logo-dark"><Image src={logoPreview || "/images/logo.png"} alt="Organization logo on dark background" width={86} height={64} unoptimized={Boolean(logoPreview)}/></div>
        </div>
        <div className="settings-swatches" aria-label="Brand colors"><i/><i/><i/><i/><i/></div>
        <input ref={fileInput} className="settings-file-input" type="file" accept="image/png,image/jpeg,image/svg+xml" aria-label="Choose a replacement logo" onChange={(event) => { const file = event.target.files?.[0]; if (file) { setLogoPreview(URL.createObjectURL(file)); setLogoChanged(true); } }}/>
        <button type="button" className="settings-replace-logo" onClick={() => fileInput.current?.click()}>Replace logo</button>
      </aside>
    </div>

    <footer className="settings-savebar">
      <span className={hasChanges ? "settings-dirty" : "settings-clean"}><i aria-hidden="true">{hasChanges ? "•" : "✓"}</i>{hasChanges ? "Unsaved changes" : "No unsaved changes"}</span>
      <div><button type="button" className="settings-discard" disabled={!hasChanges} onClick={discardChanges}>Discard</button><button type="button" className="settings-save" disabled={!hasChanges} onClick={saveSettings}>Save settings</button></div>
    </footer>
    {notice && <button type="button" className="settings-notice" role="status" onClick={() => setNotice("")}>{notice} · Dismiss</button>}
  </main>;
}
