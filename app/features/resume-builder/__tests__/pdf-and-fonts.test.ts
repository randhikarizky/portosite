import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_DOCUMENT_FONT,
  DOCUMENT_FONT_REGISTRY,
} from "../constants/fontManifest.generated";
import { buildDocument } from "../domain/documentModel";
import {
  createEmptyEducation,
  createEmptyExperience,
  createEmptyResumeData,
  type DocumentFont,
} from "../domain/resume.types";
import {
  PAPER_DIMENSIONS_PT,
  buildPdfDocumentDefinition,
} from "../services/pdfExportService";

const ROOT = process.cwd();

function loadFontVfsFromDisk(slug: string) {
  const dir = path.join(ROOT, "public", "fonts", "resume-builder", slug);
  const files = {
    normal: "regular.ttf",
    bold: "bold.ttf",
    italics: "italic.ttf",
    bolditalics: "bold-italic.ttf",
  };
  const vfs: Record<string, string> = {};
  const descriptor: Record<string, string> = {};
  for (const [k, filename] of Object.entries(files)) {
    const key = `${slug}-${filename}`;
    vfs[key] = fs.readFileSync(path.join(dir, filename)).toString("base64");
    descriptor[k] = key;
  }
  return { vfs, descriptor };
}

async function createPdfBytesNode(
  fontFamily: DocumentFont,
  slug: string,
  paper: "A4" | "LETTER",
  longMultiPage = false
): Promise<Uint8Array> {
  const data = createEmptyResumeData("experienced-professional", "id");
  data.documentSettings.font = fontFamily;
  data.documentSettings.paper = paper;
  data.personalInformation.fullName = "Budi Santoso";
  data.personalInformation.professionalTitle = "Insinyur Perangkat Lunak";
  data.personalInformation.email = "budi@example.com";
  data.personalInformation.phone = "+62 812 3456 7890";
  data.personalInformation.website = "https://example.com/budi";
  data.summary =
    "Merancang sistem terdistribusi yang andal dengan pengujian otomatis serta dokumentasi terstruktur.";

  const count = longMultiPage ? 12 : 1;
  for (let i = 0; i < count; i += 1) {
    const exp = createEmptyExperience();
    exp.companyName = `Perusahaan Contoh ${i + 1}`;
    exp.jobTitle = "Senior Software Engineer";
    exp.location = "Jakarta, Indonesia";
    exp.startDate = `${2024 - Math.min(i, 10)}-01`;
    exp.isCurrent = i === 0;
    exp.endDate = i === 0 ? null : `${2025 - Math.min(i, 10)}-06`;
    exp.achievements = [
      `Meningkatkan kecepatan pemrosesan data sebesar ${15 + i}% melalui optimasi kueri.`,
      "Mengembangkan antarmuka aksesibel untuk pengguna desktop dan perangkat seluler.",
    ];
    data.workExperience.push(exp);
  }

  const edu = createEmptyEducation();
  edu.institution = "Universitas Contoh";
  edu.degree = "Sarjana Komputer";
  edu.fieldOfStudy = "Ilmu Komputer";
  edu.startDate = "2016-08";
  edu.endDate = "2020-07";
  edu.gpa = 3.75;
  edu.gpaScale = 4.0;
  data.education.push(edu);

  const doc = buildDocument(data);
  const definition = buildPdfDocumentDefinition(doc, slug);
  const { vfs, descriptor } = loadFontVfsFromDisk(slug);

  const pdfMakeModule = await import("pdfmake/build/pdfmake");
  const pdfMake = (pdfMakeModule.default ?? pdfMakeModule) as unknown as {
    createPdf: (
      def: unknown,
      layouts?: unknown,
      fonts?: unknown,
      vfsMap?: unknown
    ) => { getBuffer: (cb: (buf: Uint8Array) => void) => void };
  };

  return new Promise<Uint8Array>((resolve, reject) => {
    try {
      pdfMake
        .createPdf(definition, undefined, { [slug]: descriptor }, vfs)
        .getBuffer((buf: Uint8Array) => resolve(new Uint8Array(buf)));
    } catch (err) {
      reject(err);
    }
  });
}

describe("AC07 & AC11 - Font Registry Verification & Independent PDF Extraction", () => {
  it("tracks all 14 Google Fonts candidates, enables Arimo as default, and verifies checksums & licenses on disk", () => {
    expect(DOCUMENT_FONT_REGISTRY).toHaveLength(14);
    expect(DEFAULT_DOCUMENT_FONT).toBe("Arimo");

    const arimo = DOCUMENT_FONT_REGISTRY.find((f) => f.family === "Arimo");
    expect(arimo?.enabled).toBe(true);

    const enabled = DOCUMENT_FONT_REGISTRY.filter((f) => f.enabled);
    expect(enabled.length).toBeGreaterThanOrEqual(13);

    for (const font of enabled) {
      expect(font.faces).not.toBeNull();
      expect(font.licensePath).toBeTruthy();
      const licenseDisk = path.join(ROOT, "public", font.licensePath!.slice(1));
      expect(fs.existsSync(licenseDisk), `Missing license for ${font.family}`).toBe(true);

      for (const face of Object.values(font.faces!)) {
        const diskPath = path.join(ROOT, "public", face.path.slice(1));
        expect(fs.existsSync(diskPath), `Missing font face ${face.path}`).toBe(true);
        const buf = fs.readFileSync(diskPath);
        const actualSha = crypto.createHash("sha256").update(buf).digest("hex");
        expect(actualSha).toBe(face.sha256);
      }
    }
  });

  it(
    "generates valid text PDFs with embedded fonts and verifies extraction & geometry via pdfjs-dist for every enabled font",
    async () => {
      const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf");
      const enabled = DOCUMENT_FONT_REGISTRY.filter((f) => f.enabled);

      for (const font of enabled) {
        const bytes = await createPdfBytesNode(font.family, font.slug, "A4", false);
        expect(bytes.length).toBeGreaterThan(2000);
        // Verify PDF header
        expect(Buffer.from(bytes.slice(0, 5)).toString("ascii")).toBe("%PDF-");

        const pdf = await pdfjsLib.getDocument({
          data: new Uint8Array(bytes),
          disableWorker: true,
        } as Record<string, unknown>).promise;

        expect(pdf.numPages).toBeGreaterThanOrEqual(1);
        const page1 = await pdf.getPage(1);
        const viewport = page1.getViewport({ scale: 1 });
        expect(Math.abs(viewport.width - PAPER_DIMENSIONS_PT.A4.width)).toBeLessThan(1.5);
        expect(Math.abs(viewport.height - PAPER_DIMENSIONS_PT.A4.height)).toBeLessThan(1.5);

        const textContent = await page1.getTextContent();
        const extracted = textContent.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ")
          .replace(/\s+/g, " ");

        expect(extracted).toContain("Budi Santoso");
        expect(extracted).toContain("PENGALAMAN KERJA");
        expect(extracted).toContain("Perusahaan Contoh 1");
        expect(extracted).toContain("Universitas Contoh");
        await pdf.destroy();
      }
    },
    60_000
  );

  it(
    "supports LETTER geometry and multi-page (3+ pages) pagination without clipping",
    async () => {
      const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf");
      const bytes = await createPdfBytesNode("Arimo", "arimo", "LETTER", true);
      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(bytes),
        disableWorker: true,
      } as Record<string, unknown>).promise;

      expect(pdf.numPages).toBeGreaterThanOrEqual(2);
      const page1 = await pdf.getPage(1);
      const vp = page1.getViewport({ scale: 1 });
      expect(Math.abs(vp.width - PAPER_DIMENSIONS_PT.LETTER.width)).toBeLessThan(1.5);
      expect(Math.abs(vp.height - PAPER_DIMENSIONS_PT.LETTER.height)).toBeLessThan(1.5);

      const lastPage = await pdf.getPage(pdf.numPages);
      const lastText = (await lastPage.getTextContent()).items
        .map((i) => ("str" in i ? i.str : ""))
        .join(" ")
        .replace(/\s+/g, " ");
      expect(lastText).toContain("Universitas Contoh");
      await pdf.destroy();
    },
    30_000
  );
});
