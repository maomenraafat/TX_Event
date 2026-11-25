export const brandColors = {
  lime500: "#7CBC0E",
  lime700: "#4A7A07",
  lime50: "#F3F9E6",
  navy900: "#0B1F45",
  navy800: "#0A3F8B",
  teal500: "#00B3C9",
  purple600: "#5D1777",
  neutral25: "#F7F9FB",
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
