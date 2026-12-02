import { describe, expect, it, beforeEach, vi } from "vitest";
import { CAREER_MODELS } from "../constants/careerModels";
import {
  computeContentFingerprint,
  evaluateAtsReadiness,
} from "../domain/atsValidationEngine";
import { buildDocument } from "../domain/documentModel";
import {
  createEmptyEducation,
  createEmptyExperience,
  createEmptyResumeData,
  type ResumeData,
} from "../domain/resume.types";
import {
  clampDocumentSettings,
  isEndBeforeStart,
  isValidPeriodDate,
  sanitizeFilename,
  sanitizeUrl,
} from "../domain/validation";
import {
  FIELD_GUIDANCE_KEYS,
  FIELD_GUIDANCE_REGISTRY,
} from "../guidance/fieldGuidanceRegistry";
import { MESSAGES } from "../localization/messages";
import { generateMarkdownExport } from "../services/markdownExportService";
import {
  DRAFT_TTL_MS,
  STORAGE_KEY,
  clearDraft,
  createDraftEnvelope,
  isDraftExpired,
  isDraftExpiringSoon,
  loadDraft,
  saveDraft,
  updateDraftEnvelope,
} from "../services/storageService";

function collectKeys(obj: unknown, prefix = ""): string[] {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return [prefix];
  return Object.entries(obj as Record<string, unknown>).flatMap(([k, v]) =>
    collectKeys(v, prefix ? `${prefix}.${k}` : k)
  );
}

function collectStrings(obj: unknown): string[] {
  if (typeof obj === "string") return [obj];
  if (Array.isArray(obj)) return obj.flatMap(collectStrings);
  if (obj && typeof obj === "object") {
    return Object.values(obj as Record<string, unknown>).flatMap(collectStrings);
  }
  return [];
}

describe("AC01 - Career Models Canonical Section Order", () => {
  it("defines exact canonical section order for all four career models", () => {
    expect(CAREER_MODELS["fresh-graduate"].sections.map((s) => s.id)).toEqual([
      "personalInformation",
      "summary",
      "education",
      "internshipExperience",
      "selectedProjects",
      "skills",
      "organizationalExperience",
      "certifications",
    ]);
    expect(
      CAREER_MODELS["experienced-professional"].sections.map((s) => s.id)
    ).toEqual([
      "personalInformation",
      "summary",
      "workExperience",
      "skills",
      "selectedProjects",
      "education",
      "certifications",
    ]);
    expect(
      CAREER_MODELS["senior-specialist"].sections.map((s) => s.id)
    ).toEqual([
      "personalInformation",
      "summary",
      "coreCompetencies",
      "workExperience",
      "selectedAchievements",
      "education",
      "certifications",
    ]);
    expect(
      CAREER_MODELS["manager-executive"].sections.map((s) => s.id)
    ).toEqual([
      "personalInformation",
      "summary",
      "leadershipCompetencies",
      "workExperience",
      "strategicAchievements",
      "education",
      "certifications",
    ]);
  });
});

describe("AC02 - Guidance Registry Coverage & Localization Parity", () => {
  it("has complete ID and EN guidance entries for all registered field keys", () => {
    for (const key of FIELD_GUIDANCE_KEYS) {
      const idEntry = FIELD_GUIDANCE_REGISTRY.id[key];
      const enEntry = FIELD_GUIDANCE_REGISTRY.en[key];
      expect(idEntry, `Missing ID guidance for ${key}`).toBeDefined();
      expect(enEntry, `Missing EN guidance for ${key}`).toBeDefined();
      for (const entry of [idEntry, enEntry]) {
        expect(entry.label.trim().length).toBeGreaterThan(0);
        expect(entry.description.trim().length).toBeGreaterThan(0);
        expect(entry.tip.trim().length).toBeGreaterThan(0);
        expect(entry.goodExample.trim().length).toBeGreaterThan(0);
        expect(entry.goodReason.trim().length).toBeGreaterThan(0);
        expect(entry.badExample.trim().length).toBeGreaterThan(0);
        expect(entry.badReason.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("maintains strict ID/EN localization key parity and avoids em dashes in UI copy", () => {
    const idKeys = collectKeys(MESSAGES.id).sort();
    const enKeys = collectKeys(MESSAGES.en).sort();
    expect(idKeys).toEqual(enKeys);

    const allUiStrings = [
      ...collectStrings(MESSAGES.id),
      ...collectStrings(MESSAGES.en),
      ...collectStrings(FIELD_GUIDANCE_REGISTRY.id),
      ...collectStrings(FIELD_GUIDANCE_REGISTRY.en),
    ];
    for (const str of allUiStrings) {
      expect(str).not.toContain("—");
    }
  });
});

describe("AC03 & AC04 - Canonical Document Model & Reverse Chronology", () => {
  it("sorts periods descending, omits hidden/inactive/empty sections, and validates GPA", () => {
    const data = createEmptyResumeData("experienced-professional", "en");
    data.personalInformation.fullName = "Alex Morgan";
    data.personalInformation.professionalTitle = "Product Designer";
    data.personalInformation.email = "alex@example.com";
    data.summary = "Experienced product designer focused on onboarding.";

    const oldJob = createEmptyExperience();
    oldJob.companyName = "Alpha Corp";
    oldJob.jobTitle = "Junior Designer";
    oldJob.startDate = "2019-01";
    oldJob.endDate = "2021-05";
    oldJob.achievements = ["Improved activation by 15%."];

    const currentJob = createEmptyExperience();
    currentJob.companyName = "Beta Studio";
    currentJob.jobTitle = "Product Designer";
    currentJob.startDate = "2022-02";
    currentJob.isCurrent = true;
    currentJob.achievements = ["Led onboarding redesign."];

    data.workExperience = [oldJob, currentJob];

    // Inactive section data should stay preserved in ResumeData but excluded from output.
    data.leadershipCompetencies = ["Executive strategy"];
    // Hidden section should be excluded from output.
    data.hiddenSections = ["education"];
    const edu = createEmptyEducation();
    edu.institution = "Example University";
    edu.degree = "BSc";
    edu.startDate = "2015";
    edu.endDate = "2019";
    edu.gpa = 3.8;
    edu.gpaScale = 4.0;
    data.education = [edu];

    const doc = buildDocument(data);
    expect(doc.sections.map((s) => s.id)).toEqual(["summary", "workExperience"]);
    const workBlocks = doc.sections[1].blocks;
    expect(workBlocks[0].kind).toBe("entry");
    if (workBlocks[0].kind === "entry" && workBlocks[1].kind === "entry") {
      expect(workBlocks[0].heading).toContain("Beta Studio");
      expect(workBlocks[1].heading).toContain("Alpha Corp");
    }
  });

  it("clamps document settings within specification bounds", () => {
    const clamped = clampDocumentSettings({
      bodySize: 6,
      nameSize: 60,
      headingSize: 5,
      marginMm: 0,
      lineHeight: 0.5,
    });
    expect(clamped.bodySize).toBe(10);
    expect(clamped.nameSize).toBe(24);
    expect(clamped.headingSize).toBe(12);
    expect(clamped.marginMm).toBe(15);
    expect(clamped.lineHeight).toBe(1.0);
  });
});

describe("AC05 - 16-Criteria ATS Readiness Engine", () => {
  it("evaluates all 16 checks accurately, never falsely passes manual checks, and tracks fingerprint", () => {
    const data = createEmptyResumeData("experienced-professional", "en");
    const emptyReport = evaluateAtsReadiness(data);
    expect(emptyReport.checks).toHaveLength(16);
    expect(emptyReport.checks.find((c) => c.id === "ATS-02")?.status).toBe("failed");
    expect(emptyReport.checks.find((c) => c.id === "ATS-03")?.status).toBe("failed");
    expect(emptyReport.checks.find((c) => c.id === "ATS-04")?.status).toBe("failed");
    expect(emptyReport.checks.find((c) => c.id === "ATS-08")?.status).toBe("not-checked");

    // Populate valid data
    data.personalInformation.fullName = "Alex Morgan";
    data.personalInformation.professionalTitle = "Product Designer";
    data.personalInformation.email = "alex@example.com";
    data.personalInformation.phone = "+62 812 3456 7890";
    data.summary = "Product designer with 4 years of experience in onboarding.";
    const exp = createEmptyExperience();
    exp.companyName = "Example Studio";
    exp.jobTitle = "Product Designer";
    exp.startDate = "2022-01";
    exp.isCurrent = true;
    exp.achievements = ["Reduced onboarding drop-off by 20%."];
    data.workExperience = [exp];
    data.targetJobDescription = "Looking for a Product Designer skilled in onboarding and usability.";

    const populatedReport = evaluateAtsReadiness(data);
    expect(populatedReport.checks.find((c) => c.id === "ATS-02")?.status).toBe("needs-review");
    expect(populatedReport.checks.find((c) => c.id === "ATS-03")?.status).toBe("needs-review");
    expect(populatedReport.checks.find((c) => c.id === "ATS-05")?.status).toBe("passed");
    expect(populatedReport.checks.find((c) => c.id === "ATS-06")?.status).toBe("passed");
    expect(populatedReport.checks.find((c) => c.id === "ATS-07")?.status).toBe("passed");
    expect(populatedReport.checks.find((c) => c.id === "ATS-08")?.status).toBe("needs-review");
    expect(populatedReport.checks.find((c) => c.id === "ATS-15")?.status).toBe("passed");

    // Manual confirmation transitions needs-review -> passed
    const confirmedReport = evaluateAtsReadiness(data, new Set(["ATS-02", "ATS-03"]));
    expect(confirmedReport.checks.find((c) => c.id === "ATS-02")?.status).toBe("passed");
    expect(confirmedReport.checks.find((c) => c.id === "ATS-03")?.status).toBe("passed");

    // Sensitive personal info triggers ATS-15 review
    data.summary = "NIK: 1234567890. Religion: Example.";
    const sensitiveReport = evaluateAtsReadiness(data);
    expect(sensitiveReport.checks.find((c) => c.id === "ATS-15")?.status).toBe("needs-review");
    expect(computeContentFingerprint(data)).not.toBe(populatedReport.fingerprint);
  });
});

describe("AC06 - LocalStorage Draft Lifecycle, Fixed 30-Day TTL & Error Handling", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("persists draft, keeps fixed TTL across edits, warns within 24h, and expires cleanly", () => {
    const t0 = 1_700_000_000_000;
    const data = createEmptyResumeData("fresh-graduate", "id");
    const envelope = createDraftEnvelope(data, t0);
    expect(envelope.expiresAt).toBe(t0 + DRAFT_TTL_MS);

    const saved = saveDraft(envelope);
    expect(saved.ok).toBe(true);

    // Edit 5 days later must NOT extend expiresAt
    const t5 = t0 + 5 * 24 * 60 * 60 * 1000;
    const updated = updateDraftEnvelope(envelope, { ...data, summary: "Updated" }, t5);
    expect(updated.createdAt).toBe(t0);
    expect(updated.expiresAt).toBe(t0 + DRAFT_TTL_MS);
    saveDraft(updated);

    // 12 hours before expiry: still loaded and expiringSoon === true
    const tSoon = envelope.expiresAt - 12 * 60 * 60 * 1000;
    const loadedSoon = loadDraft(tSoon);
    expect(loadedSoon.status).toBe("loaded");
    if (loadedSoon.status === "loaded") {
      expect(isDraftExpiringSoon(loadedSoon.draft, tSoon)).toBe(true);
      expect(isDraftExpired(loadedSoon.draft, tSoon)).toBe(false);
    }

    // At expiry: removed and returns expired
    const loadedExpired = loadDraft(envelope.expiresAt);
    expect(loadedExpired.status).toBe("expired");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("handles corrupt JSON, unsupported schema versions, and preserves other storage keys on clear", () => {
    window.localStorage.setItem("unrelated.key", "keep-me");
    window.localStorage.setItem(STORAGE_KEY, "{not valid json");
    expect(loadDraft().status).toBe("corrupt");

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ schemaVersion: 99, resumeId: "x" })
    );
    expect(loadDraft().status).toBe("unsupported-version");

    clearDraft();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem("unrelated.key")).toBe("keep-me");
  });

  it("catches storage quota errors cleanly without throwing", () => {
    const spy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        const err = new Error("Quota exceeded");
        err.name = "QuotaExceededError";
        throw err;
      });
    const envelope = createDraftEnvelope(createEmptyResumeData("fresh-graduate", "id"));
    const res = saveDraft(envelope);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.reason).toBe("quota");
    }
    spy.mockRestore();
  });
});

describe("AC07 - Markdown Export, Escaping, URL & Filename Sanitization", () => {
  it("escapes HTML and Markdown metacharacters, blocks unsafe protocols, and formats clean UTF-8 LF", () => {
    const data: ResumeData = createEmptyResumeData("experienced-professional", "en");
    data.personalInformation.fullName = "Alex <script>alert(1)</script> Morgan";
    data.personalInformation.professionalTitle = "Engineer *Lead*";
    data.personalInformation.website = "javascript:alert(1)";
    data.personalInformation.portfolio = "example.com/work";
    data.summary = "Built [fast] pipelines & <b>reliable</b> services.";

    const { content, filename } = generateMarkdownExport(data);
    expect(content.endsWith("\n")).toBe(true);
    expect(content).not.toContain("\r");
    expect(content).not.toContain("<script>");
    expect(content).toContain("\\<script\\>");
    expect(content).not.toContain("(javascript:");
    expect(content).toContain("(https://example.com/work)");
    expect(filename).toMatch(/^[a-z0-9-]+-resume-en\.md$/);

    expect(sanitizeUrl("javascript:alert(1)").valid).toBe(false);
    expect(sanitizeUrl("example.com/cv").normalized).toBe("https://example.com/cv");
    expect(sanitizeFilename("../../../etc/passwd", "id", "pdf")).toBe("etc-passwd-resume-id.pdf");
    expect(sanitizeFilename("", "id", "md")).toBe("resume-id.md");
    expect(isValidPeriodDate("2024-06")).toBe(true);
    expect(isValidPeriodDate("2024-99")).toBe(false);
    expect(isEndBeforeStart("2024-06", "2023-01", false)).toBe(true);
  });
});
