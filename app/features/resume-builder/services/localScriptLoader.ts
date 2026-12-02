const loadedScripts = new Map<string, Promise<void>>();

function loadSameOriginScript(src: string): Promise<void> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return Promise.reject(new Error("Script loader is browser-only"));
  }
  if (!src.startsWith("/")) {
    return Promise.reject(new Error(`Refusing non-local script: ${src}`));
  }
  const existing = loadedScripts.get(src);
  if (existing) return existing;

  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loadedScripts.delete(src);
      reject(new Error(`Failed to load local asset ${src}`));
    };
    document.head.appendChild(script);
  });

  loadedScripts.set(src, promise);
  return promise;
}

export interface BrowserPdfMake {
  createPdf: (
    docDefinition: unknown,
    tableLayouts?: unknown,
    fonts?: Record<string, Record<string, string>>,
    vfs?: Record<string, string>
  ) => {
    getBuffer: (cb: (buffer: Uint8Array) => void) => void;
  };
}

export interface BrowserPdfJsLib {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (src: Record<string, unknown>) => {
    promise: Promise<{
      numPages: number;
      getPage: (pageNumber: number) => Promise<{
        getViewport: (opts: { scale: number }) => { width: number; height: number };
        render: (opts: {
          canvasContext: CanvasRenderingContext2D;
          viewport: { width: number; height: number };
        }) => { promise: Promise<void> };
      }>;
      destroy: () => Promise<void>;
    }>;
  };
}

export async function loadLocalPdfMake(): Promise<BrowserPdfMake> {
  const win = window as unknown as { pdfMake?: BrowserPdfMake };
  if (win.pdfMake && typeof win.pdfMake.createPdf === "function") {
    return win.pdfMake;
  }
  await loadSameOriginScript("/pdfmake/pdfmake.min.js");
  if (!win.pdfMake || typeof win.pdfMake.createPdf !== "function") {
    throw new Error("Local pdfmake bundle failed to initialize");
  }
  return win.pdfMake;
}

export async function loadLocalPdfJs(): Promise<BrowserPdfJsLib> {
  const win = window as unknown as { pdfjsLib?: BrowserPdfJsLib };
  if (win.pdfjsLib && typeof win.pdfjsLib.getDocument === "function") {
    return win.pdfjsLib;
  }
  await loadSameOriginScript("/pdfjs/pdf.min.js");
  if (!win.pdfjsLib || typeof win.pdfjsLib.getDocument !== "function") {
    throw new Error("Local PDF.js bundle failed to initialize");
  }
  win.pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.js";
  return win.pdfjsLib;
}
