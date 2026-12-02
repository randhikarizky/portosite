import { CAREER_MODELS, type SectionHeadingKey } from "../constants/careerModels";
import { getMessages } from "../localization/messages";
import type {
  Achievement,
  Certification,
  Education,
  Experience,
  Lang,
  Organization,
  Period,
  Project,
  ResumeData,
  ResumeSectionId,
  Settings,
  SkillGroup,
} from "./resume.types";
import {
  clampDocumentSettings,
  comparePeriodsDescending,
  isValidGpa,
  isValidPeriodDate,
  sanitizeUrl,
} from "./validation";

export interface DocumentLink {
  label: string;
  url: string;
}

export interface DocumentHeader {
  fullName: string;
  professionalTitle: string;
  contactItems: Array<{ text: string; url?: string }>;
}

export interface DocumentEntryBlock {
  kind: "entry";
  heading: string;
  subheading?: string;
  metaRight?: string;
  metaSecondary?: string;
  description?: string;
  bullets: string[];
  inlineDetails: Array<{ label: string; value: string; links?: DocumentLink[] }>;
  link?: DocumentLink;
}

export interface DocumentParagraphBlock {
  kind: "paragraph";
  text: string;
}

export interface DocumentBulletListBlock {
  kind: "bullet-list";
  items: string[];
}

export interface DocumentKeyValueListBlock {
  kind: "key-value-list";
  items: Array<{ label: string; value: string }>;
}

export type DocumentSectionBlock =
  | DocumentParagraphBlock
  | DocumentEntryBlock
  | DocumentBulletListBlock
  | DocumentKeyValueListBlock;

export interface DocumentSection {
  id: ResumeSectionId;
  headingKey: SectionHeadingKey;
  heading: string;
  blocks: DocumentSectionBlock[];
}

export interface CanonicalDocument {
  language: Lang;
  careerLevel: ResumeData["careerLevel"];
  settings: Settings;
  header: DocumentHeader;
  sections: DocumentSection[];
  isEmpty: boolean;
}

export function formatSingleDate(
  dateStr: string | null | undefined,
  lang: Lang
): string {
  if (!dateStr) return "";
  const trimmed = dateStr.trim();
  if (!isValidPeriodDate(trimmed)) return trimmed;
  const parts = trimmed.split("-");
  if (parts.length === 1) return parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const months = getMessages(lang).months;
  const monthName = months[monthIdx] ?? parts[1];
  return `${monthName} ${parts[0]}`;
}

export function formatPeriod(period: Period, lang: Lang): string {
  const start = formatSingleDate(period.startDate, lang);
  const present = getMessages(lang).studio.present;
  const end = period.isCurrent
    ? present
    : formatSingleDate(period.endDate, lang);
  if (start && end) return `${start} - ${end}`;
  if (start) return start;
  if (end) return end;
  return "";
}

function cleanStrings(list: readonly string[] | undefined): string[] {
  if (!Array.isArray(list)) return [];
  return list.map((s) => s.trim()).filter(Boolean);
}

function stableSortByPeriod<T extends Period>(items: readonly T[]): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const cmp = comparePeriodsDescending(a.item, b.item);
      return cmp !== 0 ? cmp : a.index - b.index;
    })
    .map((x) => x.item);
}

function buildExperienceBlocks(
  items: readonly Experience[],
  lang: Lang
): DocumentEntryBlock[] {
  const messages = getMessages(lang);
  const sorted = stableSortByPeriod(items);
  const blocks: DocumentEntryBlock[] = [];

  for (const exp of sorted) {
    const jobTitle = exp.jobTitle.trim();
    const companyName = exp.companyName.trim();
    const location = exp.location.trim();
    const responsibilities = cleanStrings(exp.responsibilities);
    const achievements = cleanStrings(exp.achievements);
    const tools = cleanStrings(exp.toolsAndTechnologies);
    const projectRefs = (exp.projects ?? [])
      .map((p) => ({
        name: p.name.trim(),
        url: sanitizeUrl(p.url),
      }))
      .filter((p) => p.name.length > 0);
    const periodText = formatPeriod(exp, lang);

    if (
      !jobTitle &&
      !companyName &&
      responsibilities.length === 0 &&
      achievements.length === 0
    ) {
      continue;
    }

    const heading =
      jobTitle && companyName
        ? `${jobTitle} - ${companyName}`
        : jobTitle || companyName;

    const inlineDetails: DocumentEntryBlock["inlineDetails"] = [];
    if (projectRefs.length > 0) {
      inlineDetails.push({
        label: messages.studio.projectsLabel,
        value: projectRefs.map((p) => p.name).join(", "),
        links: projectRefs
          .filter((p) => p.url.valid && p.url.normalized)
          .map((p) => ({ label: p.name, url: p.url.normalized })),
      });
    }
    if (tools.length > 0) {
      inlineDetails.push({
        label: messages.studio.toolsLabel,
        value: tools.join(", "),
      });
    }

    blocks.push({
      kind: "entry",
      heading,
      metaRight: periodText || undefined,
      metaSecondary: location || undefined,
      bullets: [...responsibilities, ...achievements],
      inlineDetails,
    });
  }

  return blocks;
}

function buildEducationBlocks(
  items: readonly Education[],
  lang: Lang
): DocumentEntryBlock[] {
  const messages = getMessages(lang);
  const sorted = stableSortByPeriod(items);
  const blocks: DocumentEntryBlock[] = [];

  for (const edu of sorted) {
    const institution = edu.institution.trim();
    const degree = edu.degree.trim();
    const fieldOfStudy = edu.fieldOfStudy.trim();
    const location = edu.location.trim();
    const coursework = cleanStrings(edu.relevantCoursework);
    const achievements = cleanStrings(edu.academicAchievements);
    const periodText = formatPeriod(edu, lang);

    if (!institution && !degree && !fieldOfStudy) {
      continue;
    }

    const degreeLine = [degree, fieldOfStudy].filter(Boolean).join(", ");
    const inlineDetails: DocumentEntryBlock["inlineDetails"] = [];

    if (isValidGpa(edu.gpa, edu.gpaScale)) {
      inlineDetails.push({
        label: messages.studio.gpaLabel,
        value: `${edu.gpa} / ${edu.gpaScale}`,
      });
    }
    if (coursework.length > 0) {
      inlineDetails.push({
        label: messages.studio.courseworkLabel,
        value: coursework.join(", "),
      });
    }

    blocks.push({
      kind: "entry",
      heading: institution || degreeLine,
      subheading: institution ? degreeLine || undefined : undefined,
      metaRight: periodText || undefined,
      metaSecondary: location || undefined,
      bullets: achievements,
      inlineDetails,
    });
  }

  return blocks;
}

function buildProjectBlocks(
  items: readonly Project[],
  lang: Lang
): DocumentEntryBlock[] {
  const messages = getMessages(lang);
  const sorted = stableSortByPeriod(items);
  const blocks: DocumentEntryBlock[] = [];

  for (const proj of sorted) {
    const name = proj.name.trim();
    const role = proj.role.trim();
    const description = proj.description.trim();
    const achievements = cleanStrings(proj.achievements);
    const tools = cleanStrings(proj.toolsAndTechnologies);
    const periodText = formatPeriod(proj, lang);
    const sanitized = sanitizeUrl(proj.url);

    if (!name && !description && achievements.length === 0) {
      continue;
    }

    const heading = name && role ? `${name} - ${role}` : name || role;
    const inlineDetails: DocumentEntryBlock["inlineDetails"] = [];
    if (tools.length > 0) {
      inlineDetails.push({
        label: messages.studio.toolsLabel,
        value: tools.join(", "),
      });
    }

    blocks.push({
      kind: "entry",
      heading,
      metaRight: periodText || undefined,
      description: description || undefined,
      bullets: achievements,
      inlineDetails,
      link:
        sanitized.valid && sanitized.normalized
          ? { label: sanitized.normalized, url: sanitized.normalized }
          : undefined,
    });
  }

  return blocks;
}

function buildOrganizationBlocks(
  items: readonly Organization[],
  lang: Lang
): DocumentEntryBlock[] {
  const sorted = stableSortByPeriod(items);
  const blocks: DocumentEntryBlock[] = [];

  for (const org of sorted) {
    const orgName = org.organizationName.trim();
    const role = org.role.trim();
    const achievements = cleanStrings(org.achievements);
    const periodText = formatPeriod(org, lang);

    if (!orgName && !role && achievements.length === 0) {
      continue;
    }

    const heading = role && orgName ? `${role} - ${orgName}` : role || orgName;
    blocks.push({
      kind: "entry",
      heading,
      metaRight: periodText || undefined,
      bullets: achievements,
      inlineDetails: [],
    });
  }

  return blocks;
}

function buildSkillBlocks(groups: readonly SkillGroup[]): DocumentSectionBlock[] {
  const rows = groups
    .map((g) => ({
      label: g.category.trim(),
      items: cleanStrings(g.items),
    }))
    .filter((g) => g.label && g.items.length > 0)
    .map((g) => ({
      label: g.label,
      value: g.items.join(", "),
    }));

  if (rows.length === 0) return [];
  return [{ kind: "key-value-list", items: rows }];
}

function buildAchievementBlocks(
  items: readonly Achievement[]
): DocumentEntryBlock[] {
  const blocks: DocumentEntryBlock[] = [];
  for (const item of items) {
    const title = item.title.trim();
    const description = item.description.trim();
    if (!title && !description) continue;
    blocks.push({
      kind: "entry",
      heading: title || description,
      description: title && description ? description : undefined,
      bullets: [],
      inlineDetails: [],
    });
  }
  return blocks;
}

function buildCertificationBlocks(
  items: readonly Certification[],
  lang: Lang
): DocumentEntryBlock[] {
  const messages = getMessages(lang);
  const sorted = items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const cmp = comparePeriodsDescending(
        { startDate: a.item.issueDate, endDate: a.item.issueDate, isCurrent: false },
        { startDate: b.item.issueDate, endDate: b.item.issueDate, isCurrent: false }
      );
      return cmp !== 0 ? cmp : a.index - b.index;
    })
    .map((x) => x.item);

  const blocks: DocumentEntryBlock[] = [];
  for (const cert of sorted) {
    const name = cert.name.trim();
    const issuer = cert.issuer.trim();
    const issueDate = formatSingleDate(cert.issueDate, lang);
    const expiryDate = formatSingleDate(cert.expiryDate, lang);
    const credentialId = cert.credentialId.trim();
    const sanitized = sanitizeUrl(cert.url);

    if (!name && !issuer) continue;

    const dateLabel =
      issueDate && expiryDate ? `${issueDate} - ${expiryDate}` : issueDate;
    const inlineDetails: DocumentEntryBlock["inlineDetails"] = [];
    if (credentialId) {
      inlineDetails.push({
        label: messages.studio.credentialIdLabel,
        value: credentialId,
      });
    }

    blocks.push({
      kind: "entry",
      heading: name && issuer ? `${name} - ${issuer}` : name || issuer,
      metaRight: dateLabel || undefined,
      bullets: [],
      inlineDetails,
      link:
        sanitized.valid && sanitized.normalized
          ? { label: sanitized.normalized, url: sanitized.normalized }
          : undefined,
    });
  }
  return blocks;
}

export function buildDocument(data: ResumeData): CanonicalDocument {
  const lang = data.language;
  const messages = getMessages(lang);
  const model = CAREER_MODELS[data.careerLevel];
  const hiddenSet = new Set(data.hiddenSections ?? []);
  const settings = clampDocumentSettings(data.documentSettings);

  const contact = data.personalInformation;
  const contactItems: DocumentHeader["contactItems"] = [];
  if (contact.email.trim()) {
    contactItems.push({
      text: contact.email.trim(),
      url: `mailto:${contact.email.trim()}`,
    });
  }
  if (contact.phone.trim()) {
    contactItems.push({ text: contact.phone.trim() });
  }
  if (contact.location.trim()) {
    contactItems.push({ text: contact.location.trim() });
  }
  for (const rawLink of [contact.linkedin, contact.website, contact.portfolio]) {
    const trimmed = rawLink.trim();
    if (!trimmed) continue;
    const sanitized = sanitizeUrl(trimmed);
    if (sanitized.valid && sanitized.normalized) {
      contactItems.push({ text: trimmed, url: sanitized.normalized });
    } else {
      contactItems.push({ text: trimmed });
    }
  }

  const header: DocumentHeader = {
    fullName: contact.fullName.trim(),
    professionalTitle: contact.professionalTitle.trim(),
    contactItems,
  };

  const sections: DocumentSection[] = [];

  for (const secDef of model.sections) {
    if (secDef.id === "personalInformation") continue;
    if (secDef.hideable && hiddenSet.has(secDef.id)) continue;

    let blocks: DocumentSectionBlock[] = [];
    switch (secDef.id) {
      case "summary": {
        const text = data.summary.trim();
        if (text) blocks = [{ kind: "paragraph", text }];
        break;
      }
      case "workExperience":
        blocks = buildExperienceBlocks(data.workExperience, lang);
        break;
      case "internshipExperience":
        blocks = buildExperienceBlocks(data.internshipExperience, lang);
        break;
      case "education":
        blocks = buildEducationBlocks(data.education, lang);
        break;
      case "selectedProjects":
        blocks = buildProjectBlocks(data.selectedProjects, lang);
        break;
      case "organizationalExperience":
        blocks = buildOrganizationBlocks(data.organizationalExperience, lang);
        break;
      case "skills":
        blocks = buildSkillBlocks(data.skills);
        break;
      case "coreCompetencies": {
        const items = cleanStrings(data.coreCompetencies);
        if (items.length > 0) blocks = [{ kind: "bullet-list", items }];
        break;
      }
      case "leadershipCompetencies": {
        const items = cleanStrings(data.leadershipCompetencies);
        if (items.length > 0) blocks = [{ kind: "bullet-list", items }];
        break;
      }
      case "selectedAchievements":
        blocks = buildAchievementBlocks(data.selectedAchievements);
        break;
      case "strategicAchievements":
        blocks = buildAchievementBlocks(data.strategicAchievements);
        break;
      case "certifications":
        blocks = buildCertificationBlocks(data.certifications, lang);
        break;
    }

    if (blocks.length > 0) {
      sections.push({
        id: secDef.id,
        headingKey: secDef.headingKey,
        heading: messages.headings[secDef.headingKey],
        blocks,
      });
    }
  }

  const isEmpty =
    !header.fullName &&
    !header.professionalTitle &&
    header.contactItems.length === 0 &&
    sections.length === 0;

  return {
    language: lang,
    careerLevel: data.careerLevel,
    settings,
    header,
    sections,
    isEmpty,
  };
}
