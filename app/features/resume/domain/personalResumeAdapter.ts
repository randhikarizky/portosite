import {
  DEFAULT_DOCUMENT_SETTINGS,
  type ResumeData,
} from "@/app/features/resume-builder/domain/resume.types";
import {
  About,
  ContactPerson,
  Education,
  FullName,
  HardSkills,
  SoftSkills,
  Title,
  WorkExperience,
} from "../presentation/interface/resume.interface";

const MONTH_MAP: Record<string, string> = {
  jan: "01",
  january: "01",
  feb: "02",
  february: "02",
  mar: "03",
  march: "03",
  apr: "04",
  april: "04",
  may: "05",
  jun: "06",
  june: "06",
  jul: "07",
  july: "07",
  aug: "08",
  august: "08",
  sep: "09",
  sept: "09",
  september: "09",
  oct: "10",
  october: "10",
  nov: "11",
  november: "11",
  dec: "12",
  december: "12",
};

function normalizeResumeDate(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^\d{4}(-\d{2})?$/.test(trimmed)) return trimmed;
  const parts = trimmed.split(/\s+/);
  if (parts.length === 2) {
    const month = MONTH_MAP[parts[0].toLowerCase()];
    const year = parts[1];
    if (month && /^\d{4}$/.test(year)) {
      return `${year}-${month}`;
    }
  }
  return trimmed;
}

export function buildPersonalResumeData(): ResumeData {
  return {
    careerLevel: "experienced-professional",
    language: "en",
    personalInformation: {
      fullName: FullName,
      professionalTitle: Title,
      email: ContactPerson.email,
      phone: ContactPerson.phone,
      location: ContactPerson.location,
      linkedin: ContactPerson.linkedin,
      website: ContactPerson.website,
      portfolio: "",
    },
    summary: About.join(" "),
    workExperience: WorkExperience.map((work, idx) => ({
      id: `personal-work-${idx}`,
      companyName: work.place,
      jobTitle: work.position,
      location: work.location,
      startDate: normalizeResumeDate(work.start),
      endDate: work.end ? normalizeResumeDate(work.end) : null,
      isCurrent: !work.end,
      responsibilities: work.jobDesk,
      achievements: [],
      projects: work.projects.map((p, pIdx) => ({
        id: `personal-work-${idx}-proj-${pIdx}`,
        name: p.replace(/^https?:\/\//, "").replace(/\/$/, ""),
        url: p,
      })),
      toolsAndTechnologies: work.stacks
        .flatMap((s) => s.split(","))
        .map((s) => s.trim())
        .filter(Boolean),
    })),
    internshipExperience: [],
    education: Education.map((edu, idx) => ({
      id: `personal-edu-${idx}`,
      institution: edu.name,
      degree: edu.degree,
      fieldOfStudy: edu.field,
      location: "",
      startDate: normalizeResumeDate(edu.start),
      endDate: edu.end ? normalizeResumeDate(edu.end) : null,
      isCurrent: !edu.end,
      gpa: null,
      gpaScale: null,
      relevantCoursework: [],
      academicAchievements: [],
    })),
    selectedProjects: [],
    organizationalExperience: [],
    skills: [
      {
        id: "personal-skills-hard",
        category: "Hard Skills",
        items: HardSkills,
      },
      {
        id: "personal-skills-soft",
        category: "Soft Skills",
        items: SoftSkills,
      },
    ],
    coreCompetencies: [],
    leadershipCompetencies: [],
    selectedAchievements: [],
    strategicAchievements: [],
    certifications: [],
    hiddenSections: [],
    documentSettings: { ...DEFAULT_DOCUMENT_SETTINGS },
    targetJobDescription: "",
  };
}
