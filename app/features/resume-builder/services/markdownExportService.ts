import { buildDocument, type CanonicalDocument } from "../domain/documentModel";
import type { ResumeData } from "../domain/resume.types";
import { sanitizeFilename } from "../domain/validation";

export function escapeMarkdownText(input: string): string {
  return input
    .replace(/\r\n?/g, "\n")
    .replace(/\\/g, "\\\\")
    .replace(/([`*_{}[\]()#+\-!|<>])/g, "\\$1");
}

function escapeMarkdownLinkLabel(input: string): string {
  return escapeMarkdownText(input).replace(/\n+/g, " ");
}

function escapeMarkdownUrl(url: string): string {
  return url.replace(/[()<>\\\s]/g, (ch) => encodeURIComponent(ch));
}

export function renderMarkdownFromDocument(doc: CanonicalDocument): string {
  const lines: string[] = [];

  if (doc.header.fullName) {
    lines.push(`# ${escapeMarkdownText(doc.header.fullName)}`);
  }
  if (doc.header.professionalTitle) {
    lines.push(escapeMarkdownText(doc.header.professionalTitle));
  }
  if (doc.header.contactItems.length > 0) {
    if (lines.length > 0) lines.push("");
    const contactLine = doc.header.contactItems
      .map((item) => {
        if (item.url && item.url.startsWith("http")) {
          return `[${escapeMarkdownLinkLabel(item.text)}](${escapeMarkdownUrl(item.url)})`;
        }
        return escapeMarkdownText(item.text);
      })
      .join(" | ");
    lines.push(contactLine);
  }

  for (const section of doc.sections) {
    if (lines.length > 0) lines.push("");
    lines.push(`## ${escapeMarkdownText(section.heading)}`);

    for (const block of section.blocks) {
      if (block.kind === "paragraph") {
        lines.push(escapeMarkdownText(block.text));
      } else if (block.kind === "bullet-list") {
        for (const item of block.items) {
          lines.push(`- ${escapeMarkdownText(item)}`);
        }
      } else if (block.kind === "key-value-list") {
        for (const item of block.items) {
          lines.push(
            `- **${escapeMarkdownText(item.label)}:** ${escapeMarkdownText(item.value)}`
          );
        }
      } else if (block.kind === "entry") {
        lines.push(`### ${escapeMarkdownText(block.heading)}`);
        if (block.subheading) {
          lines.push(escapeMarkdownText(block.subheading));
        }
        const metaParts = [block.metaRight, block.metaSecondary].filter(
          Boolean
        ) as string[];
        if (metaParts.length > 0) {
          lines.push(metaParts.map(escapeMarkdownText).join(" | "));
        }
        if (block.link) {
          lines.push(
            `[${escapeMarkdownLinkLabel(block.link.label)}](${escapeMarkdownUrl(block.link.url)})`
          );
        }
        if (block.description) {
          lines.push(escapeMarkdownText(block.description));
        }
        for (const bullet of block.bullets) {
          lines.push(`- ${escapeMarkdownText(bullet)}`);
        }
        for (const detail of block.inlineDetails) {
          if (detail.links && detail.links.length > 0) {
            const linked = detail.links
              .map(
                (l) =>
                  `[${escapeMarkdownLinkLabel(l.label)}](${escapeMarkdownUrl(l.url)})`
              )
              .join(", ");
            lines.push(
              `- **${escapeMarkdownText(detail.label)}:** ${linked}`
            );
          } else {
            lines.push(
              `- **${escapeMarkdownText(detail.label)}:** ${escapeMarkdownText(detail.value)}`
            );
          }
        }
      }
    }
  }

  const normalized = lines.join("\n").replace(/\r\n?/g, "\n").trimEnd();
  return normalized ? `${normalized}\n` : "";
}

export function generateMarkdownExport(data: ResumeData): {
  content: string;
  filename: string;
} {
  const doc = buildDocument(data);
  const content = renderMarkdownFromDocument(doc);
  const filename = sanitizeFilename(
    data.personalInformation.fullName,
    data.language,
    "md"
  );
  return { content, filename };
}

export function triggerBlobDownload(
  blob: Blob,
  filename: string
): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.rel = "noopener";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
