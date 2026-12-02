export type CareerLevel =
  | "fresh-graduate"
  | "experienced-professional"
  | "senior-specialist"
  | "manager-executive";

export type Lang = "id" | "en";

export type PaperSize = "A4" | "LETTER";

export type DocumentFont =
  | "Arimo"
  | "Carlito"
  | "Roboto"
  | "Open Sans"
  | "Lato"
  | "Source Sans 3"
  | "Inter"
  | "Tinos"
  | "Caladea"
  | "Gelasio"
  | "EB Garamond"
  | "Libre Baskerville"
  | "Lora"
  | "Source Serif 4";

export interface Contact {
  fullName: string;
  professionalTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  portfolio: string;
}

export interface Period {
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
}

export interface ProjectReference {
  id: string;
  name: string;
  url: string;
}

export interface Experience extends Period {
  id: string;
  companyName: string;
  jobTitle: string;
  location: string;
  responsibilities: string[];
  achievements: string[];
  projects: ProjectReference[];
  toolsAndTechnologies: string[];
}

export interface Education extends Period {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  gpa: number | null;
  gpaScale: number | null;
  relevantCoursework: string[];
  academicAchievements: string[];
}

export interface Project extends Period {
  id: string;
  name: string;
  role: string;
  url: string;
  description: string;
  achievements: string[];
  toolsAndTechnologies: string[];
}

export interface Organization extends Period {
  id: string;
  organizationName: string;
  role: string;
  achievements: string[];
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate: string | null;
  credentialId: string;
  url: string;
}

export interface Settings {
  font: DocumentFont;
  paper: PaperSize;
  bodySize: number;
  nameSize: number;
  headingSize: number;
  marginMm: number;
  lineHeight: number;
}

export type ResumeSectionId =
  | "personalInformation"
  | "summary"
  | "education"
  | "internshipExperience"
  | "workExperience"
  | "selectedProjects"
  | "skills"
  | "organizationalExperience"
  | "certifications"
  | "coreCompetencies"
  | "leadershipCompetencies"
  | "selectedAchievements"
  | "strategicAchievements";

export interface ResumeData {
  careerLevel: CareerLevel;
  language: Lang;
  personalInformation: Contact;
  summary: string;
  workExperience: Experience[];
  internshipExperience: Experience[];
  education: Education[];
  selectedProjects: Project[];
  organizationalExperience: Organization[];
  skills: SkillGroup[];
  coreCompetencies: string[];
  leadershipCompetencies: string[];
  selectedAchievements: Achievement[];
  strategicAchievements: Achievement[];
  certifications: Certification[];
  hiddenSections: string[];
  documentSettings: Settings;
  targetJobDescription: string;
}

export interface Draft {
  schemaVersion: 1;
  resumeId: string;
  createdAt: number;
  updatedAt: number;
  expiresAt: number;
  resumeData: ResumeData;
}

export const FIELD_LIMITS = {
  textField: 4000,
  bullet: 1000,
  shortField: 250,
  url: 2048,
  jobDescription: 30000,
  listEntries: 100,
} as const;

export const SETTINGS_BOUNDS = {
  bodySize: { min: 10, max: 12, default: 11 },
  nameSize: { min: 18, max: 24, default: 22 },
  headingSize: { min: 12, max: 14, default: 12 },
  marginMm: { min: 15, max: 25, default: 19 },
  lineHeight: { min: 1.0, max: 1.2, default: 1.15 },
} as const;

export const DEFAULT_DOCUMENT_SETTINGS: Settings = {
  font: "Arimo",
  paper: "A4",
  bodySize: SETTINGS_BOUNDS.bodySize.default,
  nameSize: SETTINGS_BOUNDS.nameSize.default,
  headingSize: SETTINGS_BOUNDS.headingSize.default,
  marginMm: SETTINGS_BOUNDS.marginMm.default,
  lineHeight: SETTINGS_BOUNDS.lineHeight.default,
};

export function createStableId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  const random = () =>
    Math.floor((1 + Math.random()) * 0x10000)
      .toString(16)
      .slice(1);
  return `${random()}${random()}-${random()}-4${random().slice(1)}-a${random().slice(1)}-${random()}${random()}${random()}`;
}

export function createEmptyContact(): Contact {
  return {
    fullName: "",
    professionalTitle: "",
    email: "",
    phone: "",
    location: "",
    linkedin: "",
    website: "",
    portfolio: "",
  };
}

export function createEmptyResumeData(
  careerLevel: CareerLevel,
  language: Lang = "id"
): ResumeData {
  return {
    careerLevel,
    language,
    personalInformation: createEmptyContact(),
    summary: "",
    workExperience: [],
    internshipExperience: [],
    education: [],
    selectedProjects: [],
    organizationalExperience: [],
    skills: [],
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

export function createEmptyExperience(): Experience {
  return {
    id: createStableId(),
    companyName: "",
    jobTitle: "",
    location: "",
    startDate: "",
    endDate: null,
    isCurrent: false,
    responsibilities: [],
    achievements: [],
    projects: [],
    toolsAndTechnologies: [],
  };
}

export function createEmptyProjectReference(): ProjectReference {
  return {
    id: createStableId(),
    name: "",
    url: "",
  };
}

export function createEmptyEducation(): Education {
  return {
    id: createStableId(),
    institution: "",
    degree: "",
    fieldOfStudy: "",
    location: "",
    startDate: "",
    endDate: null,
    isCurrent: false,
    gpa: null,
    gpaScale: null,
    relevantCoursework: [],
    academicAchievements: [],
  };
}

export function createEmptyProject(): Project {
  return {
    id: createStableId(),
    name: "",
    role: "",
    url: "",
    startDate: "",
    endDate: null,
    isCurrent: false,
    description: "",
    achievements: [],
    toolsAndTechnologies: [],
  };
}

export function createEmptyOrganization(): Organization {
  return {
    id: createStableId(),
    organizationName: "",
    role: "",
    startDate: "",
    endDate: null,
    isCurrent: false,
    achievements: [],
  };
}

export function createEmptySkillGroup(): SkillGroup {
  return {
    id: createStableId(),
    category: "",
    items: [],
  };
}

export function createEmptyAchievement(): Achievement {
  return {
    id: createStableId(),
    title: "",
    description: "",
  };
}

export function createEmptyCertification(): Certification {
  return {
    id: createStableId(),
    name: "",
    issuer: "",
    issueDate: "",
    expiryDate: null,
    credentialId: "",
    url: "",
  };
}
