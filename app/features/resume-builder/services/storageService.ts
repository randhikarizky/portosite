import {
  createStableId,
  type Draft,
  type ResumeData,
} from "../domain/resume.types";
import { validateDraftEnvelope } from "../domain/validation";

export const STORAGE_KEY = "portosite.resume-builder.v1";
export const DRAFT_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const EXPIRY_WARNING_THRESHOLD_MS = 24 * 60 * 60 * 1000;

export type LoadDraftResult =
  | { status: "empty" }
  | { status: "loaded"; draft: Draft }
  | { status: "expired" }
  | { status: "corrupt" }
  | { status: "unsupported-version" }
  | { status: "storage-error"; message: string };

export type SaveDraftResult =
  | { ok: true; draft: Draft }
  | { ok: false; reason: "quota" | "security" | "unknown"; message: string };

function getStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function isDraftExpired(draft: Draft, now: number = Date.now()): boolean {
  return now >= draft.expiresAt;
}

export function isDraftExpiringSoon(
  draft: Draft,
  now: number = Date.now()
): boolean {
  const remaining = draft.expiresAt - now;
  return remaining > 0 && remaining <= EXPIRY_WARNING_THRESHOLD_MS;
}

export function createDraftEnvelope(
  resumeData: ResumeData,
  now: number = Date.now()
): Draft {
  return {
    schemaVersion: 1,
    resumeId: createStableId(),
    createdAt: now,
    updatedAt: now,
    expiresAt: now + DRAFT_TTL_MS,
    resumeData,
  };
}

export function updateDraftEnvelope(
  existing: Draft,
  resumeData: ResumeData,
  now: number = Date.now()
): Draft {
  // Keep createdAt and expiresAt fixed so edits never extend the 30-day TTL.
  return {
    schemaVersion: 1,
    resumeId: existing.resumeId,
    createdAt: existing.createdAt,
    updatedAt: now,
    expiresAt: existing.expiresAt,
    resumeData,
  };
}

export function loadDraft(now: number = Date.now()): LoadDraftResult {
  const storage = getStorage();
  if (!storage) {
    return { status: "storage-error", message: "localStorage unavailable" };
  }

  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch (err) {
    return {
      status: "storage-error",
      message: err instanceof Error ? err.message : "Failed to read storage",
    };
  }

  if (raw === null) {
    return { status: "empty" };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { status: "corrupt" };
  }

  const validation = validateDraftEnvelope(parsed);
  if (!validation.ok) {
    return { status: validation.reason };
  }

  if (isDraftExpired(validation.draft, now)) {
    clearDraft();
    return { status: "expired" };
  }

  return { status: "loaded", draft: validation.draft };
}

export function saveDraft(draft: Draft): SaveDraftResult {
  const storage = getStorage();
  if (!storage) {
    return {
      ok: false,
      reason: "security",
      message: "localStorage unavailable",
    };
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(draft));
    return { ok: true, draft };
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    if (name === "QuotaExceededError" || name === "NS_ERROR_DOM_QUOTA_REACHED") {
      return {
        ok: false,
        reason: "quota",
        message: "Browser storage quota exceeded",
      };
    }
    if (name === "SecurityError") {
      return {
        ok: false,
        reason: "security",
        message: "Browser storage blocked by security settings",
      };
    }
    return {
      ok: false,
      reason: "unknown",
      message: err instanceof Error ? err.message : "Failed to save draft",
    };
  }
}

export function clearDraft(): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
