import {
  DEFAULT_DOCUMENT_SETTINGS,
  FIELD_LIMITS,
  SETTINGS_BOUNDS,
  type CareerLevel,
  type DocumentFont,
  type Draft,
  type Lang,
  type PaperSize,
  type Period,
  type ResumeData,
  type Settings,
} from "./resume.types";

const DATE_PATTERN = /^(\d{4})(?:-(\d{2}))?$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const UNSAFE_PROTOCOL_PATTERN = /^(javascript|data|vbscript|file):/i;
const HAS_PROTOCOL_PATTERN = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

export const VALID_CAREER_LEVELS: readonly CareerLevel[] = [
  "fresh-graduate",
  "experienced-professional",
  "senior-specialist",
  "manager-executive",
];

export const VALID_LANGUAGES: readonly Lang[] = ["id", "en"];
export const VALID_PAPERS: readonly PaperSize[] = ["A4", "LETTER"];

export const VALID_DOCUMENT_FONTS: readonly DocumentFont[] = [
  "Arimo",
  "Carlito",
  "Roboto",
  "Open Sans",
  "Lato",
  "Source Sans 3",
  "Inter",
  "Tinos",
  "Caladea",
  "Gelasio",
  "EB Garamond",
  "Libre Baskerville",
  "Lora",
  "Source Serif 4",
];

export function isValidPeriodDate(value: string | null | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  const match = DATE_PATTERN.exec(trimmed);
  if (!match) return false;
  const year = Number(match[1]);
  if (year < 1900 || year > 2100) return false;
  if (match[2] !== undefined) {
    const month = Number(match[2]);
    if (month < 1 || month > 12) return false;
  }
  return true;
}

export function parseDateToComparable(
  value: string | null | undefined
): number | null {
  if (!value || !isValidPeriodDate(value)) return null;
  const trimmed = value.trim();
  const [yearStr, monthStr] = trimmed.split("-");
  const year = Number(yearStr);
  const month = monthStr ? Number(monthStr) : 12;
  return year * 100 + month;
}

export function isEndBeforeStart(
  startDate: string,
  endDate: string | null,
  isCurrent: boolean
): boolean {
  if (isCurrent || !endDate || !endDate.trim()) return false;
  const start = parseDateToComparable(startDate);
  const end = parseDateToComparable(endDate);
  if (start === null || end === null) return false;
  return end < start;
}

export function comparePeriodsDescending(a: Period, b: Period): number {
  if (a.isCurrent !== b.isCurrent) {
    return a.isCurrent ? -1 : 1;
  }
  const endA = a.isCurrent
    ? Number.MAX_SAFE_INTEGER
    : (parseDateToComparable(a.endDate) ?? -1);
  const endB = b.isCurrent
    ? Number.MAX_SAFE_INTEGER
    : (parseDateToComparable(b.endDate) ?? -1);
  if (endA !== endB) {
    return endB - endA;
  }
  const startA = parseDateToComparable(a.startDate) ?? -1;
  const startB = parseDateToComparable(b.startDate) ?? -1;
  if (startA !== startB) {
    return startB - startA;
  }
  return 0;
}

export interface SanitizedUrlResult {
  valid: boolean;
  normalized: string;
  reason?: string;
}

export function sanitizeUrl(raw: string): SanitizedUrlResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, normalized: "" };
  }
  if (trimmed.length > FIELD_LIMITS.url) {
    return { valid: false, normalized: "", reason: "URL exceeds maximum length" };
  }
  if (UNSAFE_PROTOCOL_PATTERN.test(trimmed)) {
    return { valid: false, normalized: "", reason: "Unsafe URL protocol" };
  }
  const candidate = HAS_PROTOCOL_PATTERN.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return { valid: false, normalized: "", reason: "Only http/https URLs are allowed" };
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return { valid: false, normalized: "", reason: "URL must include a valid domain" };
    }
    return { valid: true, normalized: parsed.toString() };
  } catch {
    return { valid: false, normalized: "", reason: "Invalid URL syntax" };
  }
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed) return false;
  return EMAIL_PATTERN.test(trimmed);
}

export function isPlausiblePhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function clampDocumentSettings(
  settings: Partial<Settings> | undefined,
  fallbackFont: DocumentFont = DEFAULT_DOCUMENT_SETTINGS.font
): Settings {
  const raw = settings ?? {};
  const paper: PaperSize =
    raw.paper && VALID_PAPERS.includes(raw.paper)
      ? raw.paper
      : DEFAULT_DOCUMENT_SETTINGS.paper;

  const font = (raw.font ?? fallbackFont) as DocumentFont;

  return {
    font,
    paper,
    bodySize: Math.round(
      clampNumber(
        Number(raw.bodySize ?? SETTINGS_BOUNDS.bodySize.default),
        SETTINGS_BOUNDS.bodySize.min,
        SETTINGS_BOUNDS.bodySize.max
      ) * 10
    ) / 10,
    nameSize: Math.round(
      clampNumber(
        Number(raw.nameSize ?? SETTINGS_BOUNDS.nameSize.default),
        SETTINGS_BOUNDS.nameSize.min,
        SETTINGS_BOUNDS.nameSize.max
      ) * 10
    ) / 10,
    headingSize: Math.round(
      clampNumber(
        Number(raw.headingSize ?? SETTINGS_BOUNDS.headingSize.default),
        SETTINGS_BOUNDS.headingSize.min,
        SETTINGS_BOUNDS.headingSize.max
      ) * 10
    ) / 10,
    marginMm: Math.round(
      clampNumber(
        Number(raw.marginMm ?? SETTINGS_BOUNDS.marginMm.default),
        SETTINGS_BOUNDS.marginMm.min,
        SETTINGS_BOUNDS.marginMm.max
      )
    ),
    lineHeight: Math.round(
      clampNumber(
        Number(raw.lineHeight ?? SETTINGS_BOUNDS.lineHeight.default),
        SETTINGS_BOUNDS.lineHeight.min,
        SETTINGS_BOUNDS.lineHeight.max
      ) * 100
    ) / 100,
  };
}

export function sanitizeFilename(
  fullName: string,
  lang: Lang,
  ext: "md" | "pdf"
): string {
  const cleaned = fullName
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\x00-\x1f\x7f<>:"/\\|?*]+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  const suffix = `-resume-${lang}`;
  if (!cleaned) {
    return `resume-${lang}.${ext}`;
  }
  const maxNamePart = Math.max(1, 100 - suffix.length);
  const baseName = `${cleaned.slice(0, maxNamePart).replace(/-+$/g, "")}${suffix}`;
  return `${baseName}.${ext}`;
}

export function isValidGpa(
  gpa: number | null,
  gpaScale: number | null
): boolean {
  if (gpa === null || gpaScale === null) return false;
  if (!Number.isFinite(gpa) || !Number.isFinite(gpaScale)) return false;
  if (gpaScale <= 0) return false;
  return gpa >= 0 && gpa <= gpaScale;
}

export function isKnownDocumentFont(font: unknown): font is DocumentFont {
  return (
    typeof font === "string" &&
    (VALID_DOCUMENT_FONTS as readonly string[]).includes(font)
  );
}

export function validateDraftEnvelope(
  raw: unknown
): { ok: true; draft: Draft } | { ok: false; reason: "corrupt" | "unsupported-version" } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, reason: "corrupt" };
  }
  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== 1) {
    if (typeof obj.schemaVersion === "number") {
      return { ok: false, reason: "unsupported-version" };
    }
    return { ok: false, reason: "corrupt" };
  }
  if (
    typeof obj.resumeId !== "string" ||
    typeof obj.createdAt !== "number" ||
    typeof obj.updatedAt !== "number" ||
    typeof obj.expiresAt !== "number" ||
    !obj.resumeData ||
    typeof obj.resumeData !== "object"
  ) {
    return { ok: false, reason: "corrupt" };
  }
  const data = obj.resumeData as Partial<ResumeData>;
  if (
    !data.careerLevel ||
    !VALID_CAREER_LEVELS.includes(data.careerLevel) ||
    !data.language ||
    !VALID_LANGUAGES.includes(data.language) ||
    !data.personalInformation ||
    typeof data.personalInformation !== "object"
  ) {
    return { ok: false, reason: "corrupt" };
  }
  return { ok: true, draft: raw as Draft };
}
