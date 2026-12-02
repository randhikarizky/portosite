import type { CareerLevel, ResumeSectionId } from "../domain/resume.types";

export type SectionHeadingKey =
  | "contactInformation"
  | "professionalSummary"
  | "executiveSummary"
  | "education"
  | "internshipExperience"
  | "workExperience"
  | "professionalExperience"
  | "selectedProjects"
  | "skills"
  | "organizationalExperience"
  | "certifications"
  | "coreCompetencies"
  | "leadershipCompetencies"
  | "selectedAchievements"
  | "strategicAchievements";

export interface SectionDefinition {
  id: ResumeSectionId;
  headingKey: SectionHeadingKey;
  recommended: boolean;
  hideable: boolean;
  chronological: boolean;
}

export interface CareerModelConfig {
  id: CareerLevel;
  summaryGuidanceKey:
    | "summary.fresh-graduate"
    | "summary.experienced-professional"
    | "summary.senior-specialist"
    | "summary.manager-executive";
  sections: readonly SectionDefinition[];
}

export const CAREER_LEVEL_ORDER: readonly CareerLevel[] = [
  "fresh-graduate",
  "experienced-professional",
  "senior-specialist",
  "manager-executive",
] as const;

export const CAREER_MODELS: Record<CareerLevel, CareerModelConfig> = {
  "fresh-graduate": {
    id: "fresh-graduate",
    summaryGuidanceKey: "summary.fresh-graduate",
    sections: [
      {
        id: "personalInformation",
        headingKey: "contactInformation",
        recommended: true,
        hideable: false,
        chronological: false,
      },
      {
        id: "summary",
        headingKey: "professionalSummary",
        recommended: true,
        hideable: false,
        chronological: false,
      },
      {
        id: "education",
        headingKey: "education",
        recommended: true,
        hideable: true,
        chronological: true,
      },
      {
        id: "internshipExperience",
        headingKey: "internshipExperience",
        recommended: false,
        hideable: true,
        chronological: true,
      },
      {
        id: "selectedProjects",
        headingKey: "selectedProjects",
        recommended: false,
        hideable: true,
        chronological: true,
      },
      {
        id: "skills",
        headingKey: "skills",
        recommended: true,
        hideable: true,
        chronological: false,
      },
      {
        id: "organizationalExperience",
        headingKey: "organizationalExperience",
        recommended: false,
        hideable: true,
        chronological: true,
      },
      {
        id: "certifications",
        headingKey: "certifications",
        recommended: false,
        hideable: true,
        chronological: true,
      },
    ],
  },
  "experienced-professional": {
    id: "experienced-professional",
    summaryGuidanceKey: "summary.experienced-professional",
    sections: [
      {
        id: "personalInformation",
        headingKey: "contactInformation",
        recommended: true,
        hideable: false,
        chronological: false,
      },
      {
        id: "summary",
        headingKey: "professionalSummary",
        recommended: true,
        hideable: false,
        chronological: false,
      },
      {
        id: "workExperience",
        headingKey: "workExperience",
        recommended: true,
        hideable: true,
        chronological: true,
      },
      {
        id: "skills",
        headingKey: "skills",
        recommended: true,
        hideable: true,
        chronological: false,
      },
      {
        id: "selectedProjects",
        headingKey: "selectedProjects",
        recommended: false,
        hideable: true,
        chronological: true,
      },
      {
        id: "education",
        headingKey: "education",
        recommended: false,
        hideable: true,
        chronological: true,
      },
      {
        id: "certifications",
        headingKey: "certifications",
        recommended: false,
        hideable: true,
        chronological: true,
      },
    ],
  },
  "senior-specialist": {
    id: "senior-specialist",
    summaryGuidanceKey: "summary.senior-specialist",
    sections: [
      {
        id: "personalInformation",
        headingKey: "contactInformation",
        recommended: true,
        hideable: false,
        chronological: false,
      },
      {
        id: "summary",
        headingKey: "professionalSummary",
        recommended: true,
        hideable: false,
        chronological: false,
      },
      {
        id: "coreCompetencies",
        headingKey: "coreCompetencies",
        recommended: true,
        hideable: true,
        chronological: false,
      },
      {
        id: "workExperience",
        headingKey: "workExperience",
        recommended: true,
        hideable: true,
        chronological: true,
      },
      {
        id: "selectedAchievements",
        headingKey: "selectedAchievements",
        recommended: false,
        hideable: true,
        chronological: false,
      },
      {
        id: "education",
        headingKey: "education",
        recommended: false,
        hideable: true,
        chronological: true,
      },
      {
        id: "certifications",
        headingKey: "certifications",
        recommended: false,
        hideable: true,
        chronological: true,
      },
    ],
  },
  "manager-executive": {
    id: "manager-executive",
    summaryGuidanceKey: "summary.manager-executive",
    sections: [
      {
        id: "personalInformation",
        headingKey: "contactInformation",
        recommended: true,
        hideable: false,
        chronological: false,
      },
      {
        id: "summary",
        headingKey: "executiveSummary",
        recommended: true,
        hideable: false,
        chronological: false,
      },
      {
        id: "leadershipCompetencies",
        headingKey: "leadershipCompetencies",
        recommended: true,
        hideable: true,
        chronological: false,
      },
      {
        id: "workExperience",
        headingKey: "professionalExperience",
        recommended: true,
        hideable: true,
        chronological: true,
      },
      {
        id: "strategicAchievements",
        headingKey: "strategicAchievements",
        recommended: false,
        hideable: true,
        chronological: false,
      },
      {
        id: "education",
        headingKey: "education",
        recommended: false,
        hideable: true,
        chronological: true,
      },
      {
        id: "certifications",
        headingKey: "certifications",
        recommended: false,
        hideable: true,
        chronological: true,
      },
    ],
  },
};

export function getActiveSectionsForModel(
  careerLevel: CareerLevel
): readonly SectionDefinition[] {
  return CAREER_MODELS[careerLevel].sections;
}

export function isSectionActiveInModel(
  careerLevel: CareerLevel,
  sectionId: ResumeSectionId
): boolean {
  return CAREER_MODELS[careerLevel].sections.some((s) => s.id === sectionId);
}
