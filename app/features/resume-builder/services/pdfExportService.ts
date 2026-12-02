import type { Content, TDocumentDefinitions } from "pdfmake/interfaces";
import { buildDocument, type CanonicalDocument } from "../domain/documentModel";
import type { DocumentFont, PaperSize, ResumeData } from "../domain/resume.types";
import { sanitizeFilename } from "../domain/validation";
import {
  loadPdfFontFamily,
  type LoadedFontFamilyVfs,
} from "./fontLoaderService";
import { loadLocalPdfMake } from "./localScriptLoader";

const MM_TO_PT = 72 / 25.4;

export const PAPER_DIMENSIONS_PT: Record<
  PaperSize,
  { width: number; height: number }
> = {
  A4: {
    width: Math.round(210 * MM_TO_PT * 100) / 100,
    height: Math.round(297 * MM_TO_PT * 100) / 100,
  },
  LETTER: {
    width: Math.round(215.9 * MM_TO_PT * 100) / 100,
    height: Math.round(279.4 * MM_TO_PT * 100) / 100,
  },
};

export function mmToPt(mm: number): number {
  return Math.round(mm * MM_TO_PT * 100) / 100;
}

export function buildPdfDocumentDefinition(
  doc: CanonicalDocument,
  fontKey: string
): TDocumentDefinitions {
  const { settings } = doc;
  const pageSize = PAPER_DIMENSIONS_PT[settings.paper];
  const marginPt = mmToPt(settings.marginMm);
  const content: Content[] = [];

  if (doc.header.fullName) {
    content.push({
      text: doc.header.fullName,
      fontSize: settings.nameSize,
      bold: true,
      color: "#000000",
      margin: [0, 0, 0, 2],
    });
  }

  if (doc.header.professionalTitle) {
    content.push({
      text: doc.header.professionalTitle,
      fontSize: Math.min(settings.headingSize + 1, settings.nameSize - 2),
      color: "#111111",
      margin: [0, 0, 0, 4],
    });
  }

  if (doc.header.contactItems.length > 0) {
    const contactInlines: Array<string | Record<string, unknown>> = [];
    doc.header.contactItems.forEach((item, index) => {
      if (index > 0) {
        contactInlines.push("  |  ");
      }
      if (item.url) {
        contactInlines.push({
          text: item.text,
          link: item.url,
          color: "#000000",
          decoration: "underline",
        });
      } else {
        contactInlines.push(item.text);
      }
    });
    content.push({
      text: contactInlines as Content,
      fontSize: Math.max(9.5, settings.bodySize - 0.5),
      color: "#000000",
      margin: [0, 0, 0, 8],
    });
  }

  for (const section of doc.sections) {
    const sectionHeaderStack: Content = {
      stack: [
        {
          text: section.heading.toUpperCase(),
          fontSize: settings.headingSize,
          bold: true,
          color: "#000000",
          margin: [0, 8, 0, 2],
        },
        {
          canvas: [
            {
              type: "line",
              x1: 0,
              y1: 0,
              x2: pageSize.width - marginPt * 2,
              y2: 0,
              lineWidth: 0.75,
              lineColor: "#222222",
            },
          ],
          margin: [0, 0, 0, 5],
        },
      ],
      unbreakable: true,
    };

    const renderedBlocks: Content[] = [];
    for (const block of section.blocks) {
      if (block.kind === "paragraph") {
        renderedBlocks.push({
          text: block.text,
          margin: [0, 0, 0, 6],
        });
      } else if (block.kind === "bullet-list") {
        renderedBlocks.push({
          ul: block.items.map((item) => ({
            text: item,
            margin: [0, 0, 0, 2],
          })),
          margin: [0, 0, 0, 6],
        });
      } else if (block.kind === "key-value-list") {
        for (const item of block.items) {
          renderedBlocks.push({
            text: [
              { text: `${item.label}: `, bold: true },
              { text: item.value },
            ],
            margin: [0, 0, 0, 3],
          });
        }
      } else if (block.kind === "entry") {
        const entryHeaderLines: Content[] = [];

        if (block.metaRight) {
          entryHeaderLines.push({
            columns: [
              {
                text: block.heading,
                bold: true,
                width: "*",
              },
              {
                text: block.metaRight,
                alignment: "right",
                width: "auto",
                color: "#222222",
              },
            ],
            columnGap: 8,
          });
        } else {
          entryHeaderLines.push({
            text: block.heading,
            bold: true,
          });
        }

        if (block.subheading || block.metaSecondary) {
          const subParts = [block.subheading, block.metaSecondary].filter(
            Boolean
          ) as string[];
          entryHeaderLines.push({
            text: subParts.join(" | "),
            italics: true,
            color: "#222222",
            margin: [0, 1, 0, 0],
          });
        }

        if (block.link) {
          entryHeaderLines.push({
            text: block.link.label,
            link: block.link.url,
            decoration: "underline",
            fontSize: Math.max(9.5, settings.bodySize - 0.5),
            margin: [0, 1, 0, 0],
          });
        }

        const entryBody: Content[] = [
          {
            stack: entryHeaderLines,
            unbreakable: true,
            margin: [0, 0, 0, block.description || block.bullets.length > 0 ? 2 : 5],
          },
        ];

        if (block.description) {
          entryBody.push({
            text: block.description,
            margin: [0, 0, 0, 3],
          });
        }

        if (block.bullets.length > 0) {
          entryBody.push({
            ul: block.bullets.map((b) => ({
              text: b,
              margin: [0, 0, 0, 2],
            })),
            margin: [0, 0, 0, 3],
          });
        }

        for (const detail of block.inlineDetails) {
          if (detail.links && detail.links.length > 0) {
            const parts: Array<string | Record<string, unknown>> = [
              { text: `${detail.label}: `, bold: true },
            ];
            detail.links.forEach((lnk, idx) => {
              if (idx > 0) parts.push(", ");
              parts.push({
                text: lnk.label,
                link: lnk.url,
                decoration: "underline",
              });
            });
            entryBody.push({
              text: parts as Content,
              margin: [0, 0, 0, 2],
            });
          } else {
            entryBody.push({
              text: [
                { text: `${detail.label}: `, bold: true },
                { text: detail.value },
              ],
              margin: [0, 0, 0, 2],
            });
          }
        }

        renderedBlocks.push({
          stack: entryBody,
          margin: [0, 0, 0, 5],
        });
      }
    }

    if (renderedBlocks.length > 0) {
      // Keep section heading with the first block so headings are never orphaned at page bottom.
      content.push({
        stack: [sectionHeaderStack, renderedBlocks[0]],
        unbreakable: false,
      });
      for (let i = 1; i < renderedBlocks.length; i += 1) {
        content.push(renderedBlocks[i]);
      }
    }
  }

  return {
    pageSize,
    pageMargins: [marginPt, marginPt, marginPt, marginPt],
    defaultStyle: {
      font: fontKey,
      fontSize: settings.bodySize,
      lineHeight: settings.lineHeight,
      color: "#000000",
    },
    content,
  };
}

export interface GeneratedPdfResult {
  bytes: Uint8Array;
  font: DocumentFont;
  filename: string;
}

export async function generatePdfBytesClient(
  data: ResumeData,
  preloadedFont?: LoadedFontFamilyVfs
): Promise<GeneratedPdfResult> {
  const doc = buildDocument(data);
  const fontFamily = doc.settings.font;
  const loadedFont = preloadedFont ?? (await loadPdfFontFamily(fontFamily));

  const pdfMake = await loadLocalPdfMake();

  const fontKey = loadedFont.slug;
  const definition = buildPdfDocumentDefinition(doc, fontKey);
  const fontsMap = {
    [fontKey]: loadedFont.fontDescriptor,
  };

  const bytes = await new Promise<Uint8Array>((resolve, reject) => {
    try {
      const pdfDocGenerator = pdfMake.createPdf(
        definition,
        undefined,
        fontsMap,
        loadedFont.vfs
      );
      pdfDocGenerator.getBuffer((buffer: Uint8Array) => {
        resolve(new Uint8Array(buffer));
      });
    } catch (err) {
      reject(err);
    }
  });

  const filename = sanitizeFilename(
    data.personalInformation.fullName,
    data.language,
    "pdf"
  );

  return {
    bytes,
    font: fontFamily,
    filename,
  };
}
