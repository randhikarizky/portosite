import {
  DEFAULT_DOCUMENT_FONT,
  DOCUMENT_FONT_REGISTRY,
  type FontManifestEntry,
} from "../constants/fontManifest.generated";
import type { DocumentFont } from "../domain/resume.types";

export interface LoadedFontFamilyVfs {
  family: DocumentFont;
  slug: string;
  vfs: Record<string, string>;
  fontDescriptor: {
    normal: string;
    bold: string;
    italics: string;
    bolditalics: string;
  };
}

const vfsCache = new Map<DocumentFont, LoadedFontFamilyVfs>();
const inFlightVfs = new Map<DocumentFont, Promise<LoadedFontFamilyVfs>>();
const loadedSpecimens = new Set<DocumentFont>();
const inFlightSpecimens = new Map<DocumentFont, Promise<void>>();

export function getEnabledFonts(): readonly FontManifestEntry[] {
  return DOCUMENT_FONT_REGISTRY.filter((f) => f.enabled && f.faces !== null);
}

export function getFontEntry(family: string): FontManifestEntry | undefined {
  return DOCUMENT_FONT_REGISTRY.find((f) => f.family === family);
}

export function isFontAvailable(family: string): family is DocumentFont {
  const entry = getFontEntry(family);
  return Boolean(entry && entry.enabled && entry.faces);
}

export function resolveAvailableFont(family: string): {
  font: DocumentFont;
  isFallback: boolean;
} {
  if (isFontAvailable(family)) {
    return { font: family, isFallback: false };
  }
  return { font: DEFAULT_DOCUMENT_FONT, isFallback: true };
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...Array.from(slice));
  }
  return btoa(binary);
}

async function fetchLocalAssetBytes(assetPath: string): Promise<ArrayBuffer> {
  if (!assetPath.startsWith("/")) {
    throw new Error(`Refusing non-local font asset path: ${assetPath}`);
  }
  const response = await fetch(assetPath, { credentials: "same-origin" });
  if (!response.ok) {
    throw new Error(`Failed to fetch font asset ${assetPath} (HTTP ${response.status})`);
  }
  return response.arrayBuffer();
}

export async function loadPdfFontFamily(
  family: DocumentFont
): Promise<LoadedFontFamilyVfs> {
  const cached = vfsCache.get(family);
  if (cached) return cached;

  const existingPromise = inFlightVfs.get(family);
  if (existingPromise) return existingPromise;

  const entry = getFontEntry(family);
  if (!entry || !entry.enabled || !entry.faces) {
    throw new Error(`Font family "${family}" is not enabled in the local manifest.`);
  }

  const faces = entry.faces;
  const loadPromise = (async (): Promise<LoadedFontFamilyVfs> => {
    const [normalBuf, boldBuf, italicsBuf, boldItalicsBuf] = await Promise.all([
      fetchLocalAssetBytes(faces.normal.path),
      fetchLocalAssetBytes(faces.bold.path),
      fetchLocalAssetBytes(faces.italics.path),
      fetchLocalAssetBytes(faces.bolditalics.path),
    ]);

    const normalKey = `${entry.slug}-regular.ttf`;
    const boldKey = `${entry.slug}-bold.ttf`;
    const italicsKey = `${entry.slug}-italic.ttf`;
    const boldItalicsKey = `${entry.slug}-bold-italic.ttf`;

    const result: LoadedFontFamilyVfs = {
      family,
      slug: entry.slug,
      vfs: {
        [normalKey]: arrayBufferToBase64(normalBuf),
        [boldKey]: arrayBufferToBase64(boldBuf),
        [italicsKey]: arrayBufferToBase64(italicsBuf),
        [boldItalicsKey]: arrayBufferToBase64(boldItalicsBuf),
      },
      fontDescriptor: {
        normal: normalKey,
        bold: boldKey,
        italics: italicsKey,
        bolditalics: boldItalicsKey,
      },
    };

    vfsCache.set(family, result);
    return result;
  })();

  inFlightVfs.set(family, loadPromise);
  try {
    return await loadPromise;
  } finally {
    inFlightVfs.delete(family);
  }
}

export function isSpecimenLoaded(family: DocumentFont): boolean {
  return loadedSpecimens.has(family);
}

export async function loadSpecimenFontFace(
  family: DocumentFont
): Promise<void> {
  if (typeof window === "undefined" || typeof FontFace === "undefined") {
    return;
  }
  if (loadedSpecimens.has(family)) return;

  const existing = inFlightSpecimens.get(family);
  if (existing) return existing;

  const entry = getFontEntry(family);
  if (!entry || !entry.enabled || !entry.faces) {
    throw new Error(`Font family "${family}" is not enabled.`);
  }

  const specimenName = `ResumeSpecimen-${entry.slug}`;
  const promise = (async () => {
    const buf = await fetchLocalAssetBytes(entry.faces!.normal.path);
    const face = new FontFace(specimenName, buf, {
      weight: "400",
      style: "normal",
    });
    const loaded = await face.load();
    document.fonts.add(loaded);
    loadedSpecimens.add(family);
  })();

  inFlightSpecimens.set(family, promise);
  try {
    await promise;
  } finally {
    inFlightSpecimens.delete(family);
  }
}

export function getSpecimenCssFamily(slug: string): string {
  return `"ResumeSpecimen-${slug}"`;
}
