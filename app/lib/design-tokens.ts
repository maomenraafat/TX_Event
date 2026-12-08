export const brandColors = {
  primary500: "#DB6714",
  primary700: "#9A460E",
  primaryButton: "#B95511",
  primary50: "#FDF0E7",
  navy900: "#0E1C3D",
  navy800: "#0A3F8B",
  teal500: "#00B3C9",
  purple600: "#5D1777",
  neutral25: "#F7F9FB",
} as const;

export const typographyTokens = {
  fontFamily: "Tajawal",
  h1: { name: "TX/H1", weight: 700, style: "Bold", size: "26px", lineHeight: "34px", letterSpacing: "0%" },
  body: { name: "TX/Body", weight: 400, style: "Regular", size: "14px", lineHeight: "22px", letterSpacing: "0%" },
  bodyStrong: { name: "TX/Body Strong", weight: 500, style: "Medium", size: "14px", lineHeight: "22px", letterSpacing: "0%" },
  h3: { name: "TX/H3", weight: 700, style: "Bold", size: "16px", lineHeight: "24px", letterSpacing: "0%" },
  caption: { name: "TX/Caption", weight: 400, style: "Regular", size: "12px", lineHeight: "18px", letterSpacing: "0%" },
  label: { name: "TX/Label", weight: 700, style: "Bold", size: "13px", lineHeight: "18px", letterSpacing: "0%" },
  overline: { name: "TX/Overline", weight: 700, style: "Bold", size: "11px", lineHeight: "16px", letterSpacing: "6%" },
} as const;

export const semanticColors = {
  navy900: "#0E1C3D",
  navy800: "#182F63",
  neutral500: "#677189",
  neutral600: "#475467",
  neutral700: "#36405A",
  neutral900: "#101828",
} as const;

export const eventStatuses = {
  draft: {
    label: { en: "Draft", ar: "مسودة" },
    description: {
      en: "Not visible to attendees — still being prepared",
      ar: "غير ظاهرة للحضور — قيد الإعداد",
    },
    className: "event-status-badge--draft",
  },
  published: {
    label: { en: "Published", ar: "منشورة" },
    description: {
      en: "Event page visible; registration and sales are not open yet",
      ar: "صفحة الفعالية ظاهرة؛ التسجيل والبيع لم يبدآ بعد",
    },
    className: "event-status-badge--published",
  },
  open: {
    label: { en: "Open", ar: "مفتوحة" },
    description: {
      en: "Live: registration, sales and entry are active",
      ar: "نشطة: التسجيل والبيع والدخول متاحون",
    },
    className: "event-status-badge--open",
  },
  closed: {
    label: { en: "Closed", ar: "مغلقة" },
    description: {
      en: "Ended: no new registrations, sales or entry",
      ar: "انتهت: لا تسجيل أو بيع أو دخول جديد",
    },
    className: "event-status-badge--closed",
  },
  archived: {
    label: { en: "Archived", ar: "مؤرشفة" },
    description: {
      en: "Read-only and hidden from attendees",
      ar: "للقراءة فقط ومخفية عن الحضور",
    },
    className: "event-status-badge--archived",
  },
} as const;

export type EventStatus = keyof typeof eventStatuses;
export type AppLanguage = "en" | "ar";
