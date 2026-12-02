import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  alpha,
} from "@mui/material";
import {
  DescriptionOutlined,
  FitScreen,
  Refresh,
  ZoomIn,
  ZoomOut,
} from "@mui/icons-material";
import type { CanonicalDocument } from "../../domain/documentModel";
import type { Lang } from "../../domain/resume.types";
import { getMessages } from "../../localization/messages";
import { loadLocalPdfJs } from "../../services/localScriptLoader";
import { renderMarkdownFromDocument } from "../../services/markdownExportService";

interface PdfLivePreviewProps {
  lang: Lang;
  canonicalDoc: CanonicalDocument;
  pdfBytes: Uint8Array | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  hideToolbar?: boolean;
}

type PreviewMode = "pdf" | "canonical" | "markdown";

export default function PdfLivePreview({
  lang,
  canonicalDoc,
  pdfBytes,
  loading,
  error,
  onRetry,
  hideToolbar = false,
}: PdfLivePreviewProps) {
  const messages = getMessages(lang);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [fitMode, setFitMode] = useState(true);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("pdf");
  const [renderError, setRenderError] = useState<string | null>(null);
  const [containerWidth, setContainerWidth] = useState(640);

  const markdownPreview = useMemo(
    () => renderMarkdownFromDocument(canonicalDoc),
    [canonicalDoc]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 120) {
        setContainerWidth(Math.floor(w));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function renderPdfPages() {
      const host = canvasHostRef.current;
      if (!host) return;
      if (!pdfBytes || pdfBytes.length === 0) {
        host.innerHTML = "";
        setPageCount(0);
        return;
      }

      try {
        setRenderError(null);
        const pdfjsLib = await loadLocalPdfJs();

        // Pass a copy because PDF.js transfers the underlying ArrayBuffer to its worker.
        const loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(pdfBytes),
          useSystemFonts: false,
          disableFontFace: false,
        });
        const pdf = await loadingTask.promise;
        if (cancelled) {
          await pdf.destroy();
          return;
        }

        setPageCount(pdf.numPages);
        const fragment = document.createDocumentFragment();
        const availableWidth = Math.max(260, containerWidth - 32);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
          const page = await pdf.getPage(pageNum);
          if (cancelled) {
            await pdf.destroy();
            return;
          }
          const baseViewport = page.getViewport({ scale: 1 });
          const targetScale = fitMode
            ? Math.min(1.5, availableWidth / baseViewport.width)
            : zoom;
          const viewport = page.getViewport({ scale: targetScale });

          const wrapper = document.createElement("div");
          wrapper.style.background = "#FFFFFF";
          wrapper.style.boxShadow = "0 4px 16px rgba(33, 46, 77, 0.12)";
          wrapper.style.borderRadius = "4px";
          wrapper.style.overflow = "hidden";
          wrapper.style.margin = "0 auto 16px auto";
          wrapper.style.width = `${Math.floor(viewport.width)}px`;

          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;
          canvas.style.display = "block";
          canvas.setAttribute(
            "aria-label",
            `${messages.studio.pageCountLabel} ${pageNum} / ${pdf.numPages}`
          );

          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.scale(dpr, dpr);
            await page.render({ canvasContext: ctx, viewport }).promise;
          }

          wrapper.appendChild(canvas);
          fragment.appendChild(wrapper);
        }

        if (!cancelled && canvasHostRef.current) {
          canvasHostRef.current.innerHTML = "";
          canvasHostRef.current.appendChild(fragment);
        }
        await pdf.destroy();
      } catch (err) {
        if (!cancelled) {
          setRenderError(
            err instanceof Error ? err.message : messages.studio.previewErrorBody
          );
        }
      }
    }

    renderPdfPages();
    return () => {
      cancelled = true;
    };
  }, [
    pdfBytes,
    containerWidth,
    fitMode,
    zoom,
    messages.studio.pageCountLabel,
    messages.studio.previewErrorBody,
  ]);

  const activeError = error ?? renderError;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        bgcolor: alpha("#DDE9F2", 0.45),
      }}
    >
      {!hideToolbar && (
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
        sx={{
          px: 2,
          py: 1,
          bgcolor: "#EEF4F8",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.25} flexWrap="wrap">
          <Stack direction="row" alignItems="center" spacing={0.75}>
            <Typography variant="body2" fontWeight={700} color="text.primary">
              {messages.studio.previewModeLabel}:
            </Typography>
            <ToggleButtonGroup
              value={previewMode}
              exclusive
              size="small"
              aria-label={messages.studio.previewModeLabel}
              onChange={(_, next: PreviewMode | null) => {
                if (next) setPreviewMode(next);
              }}
            >
              <ToggleButton
                value="pdf"
                sx={{
                  minHeight: 36,
                  px: 1.5,
                  fontWeight: 700,
                  textTransform: "none",
                  color: "#212E4D",
                  "&.Mui-selected": {
                    bgcolor: "#07617F",
                    color: "#FFFFFF",
                    "&:hover": { bgcolor: "#023354" },
                  },
                }}
              >
                {messages.studio.previewModePdf}
              </ToggleButton>
              <ToggleButton
                value="canonical"
                sx={{
                  minHeight: 36,
                  px: 1.5,
                  fontWeight: 700,
                  textTransform: "none",
                  color: "#212E4D",
                  "&.Mui-selected": {
                    bgcolor: "#07617F",
                    color: "#FFFFFF",
                    "&:hover": { bgcolor: "#023354" },
                  },
                }}
              >
                {messages.studio.previewModeCanonical}
              </ToggleButton>
              <ToggleButton
                value="markdown"
                sx={{
                  minHeight: 36,
                  px: 1.5,
                  fontWeight: 700,
                  textTransform: "none",
                  color: "#212E4D",
                  "&.Mui-selected": {
                    bgcolor: "#07617F",
                    color: "#FFFFFF",
                    "&:hover": { bgcolor: "#023354" },
                  },
                }}
              >
                {messages.studio.previewModeMarkdown}
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>

          {previewMode === "pdf" && (
            <Typography variant="body2" fontWeight={600} color="text.secondary">
              {messages.studio.pageCountLabel}: {pageCount}
            </Typography>
          )}

          {loading && previewMode === "pdf" && (
            <Stack direction="row" alignItems="center" spacing={0.75}>
              <CircularProgress size={14} sx={{ color: "#07617F" }} />
              <Typography variant="caption" color="text.secondary">
                {messages.studio.previewUpdating}
              </Typography>
            </Stack>
          )}
        </Stack>

        {previewMode === "pdf" && (
          <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap">
            <Button
              size="small"
              variant="outlined"
              startIcon={<ZoomOut fontSize="small" />}
              onClick={() => {
                setFitMode(false);
                setZoom((z) => Math.max(0.6, Math.round((z - 0.15) * 100) / 100));
              }}
              sx={{ minHeight: 36, color: "#212E4D", borderColor: "divider" }}
            >
              {messages.studio.zoomOut}
            </Button>
            <Button
              size="small"
              variant={fitMode ? "contained" : "outlined"}
              startIcon={<FitScreen fontSize="small" />}
              onClick={() => setFitMode(true)}
              sx={{
                minHeight: 36,
                bgcolor: fitMode ? "#07617F" : "transparent",
                color: fitMode ? "#FFFFFF" : "#212E4D",
                borderColor: fitMode ? "#07617F" : "divider",
                "&:hover": {
                  bgcolor: fitMode ? "#023354" : alpha("#DDE9F2", 0.5),
                },
              }}
            >
              {messages.studio.zoomFit}
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<ZoomIn fontSize="small" />}
              onClick={() => {
                setFitMode(false);
                setZoom((z) => Math.min(1.8, Math.round((z + 0.15) * 100) / 100));
              }}
              sx={{ minHeight: 36, color: "#212E4D", borderColor: "divider" }}
            >
              {messages.studio.zoomIn}
            </Button>
          </Stack>
        )}
      </Stack>
      )}

      <Box
        ref={containerRef}
        sx={{
          flex: 1,
          overflowY: "auto",
          overflowX: "auto",
          p: 2,
        }}
      >
        {previewMode === "pdf" && activeError && (
          <Alert
            severity="error"
            sx={{ mb: 2 }}
            action={
              <Button
                color="inherit"
                size="small"
                startIcon={<Refresh fontSize="small" />}
                onClick={onRetry}
              >
                {messages.studio.retryPreview}
              </Button>
            }
          >
            <Typography variant="subtitle2">{messages.studio.previewErrorTitle}</Typography>
            <Typography variant="body2">{activeError}</Typography>
          </Alert>
        )}

        {canonicalDoc.isEmpty ? (
          <Paper
            variant="outlined"
            sx={{
              maxWidth: 480,
              mx: "auto",
              mt: 6,
              p: 4,
              textAlign: "center",
              borderRadius: 2,
            }}
          >
            <DescriptionOutlined sx={{ fontSize: 40, color: "#07617F", mb: 1.5 }} />
            <Typography variant="h6" color="text.primary" gutterBottom>
              {messages.studio.emptyPreviewTitle}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {messages.studio.emptyPreviewBody}
            </Typography>
          </Paper>
        ) : (
          <>
            <Box
              ref={canvasHostRef}
              sx={{
                width: "100%",
                display: previewMode === "pdf" ? "block" : "none",
              }}
            />
            {previewMode === "canonical" && (
              <Paper
                className="resume-canonical-paper"
                variant="outlined"
                sx={{
                  maxWidth: 720,
                  mx: "auto",
                  p: 3,
                  borderRadius: 1,
                  bgcolor: "#FFFFFF",
                  color: "#000000",
                }}
              >
                {canonicalDoc.header.fullName && (
                  <Typography variant="h5" fontWeight={700} color="#000000">
                    {canonicalDoc.header.fullName}
                  </Typography>
                )}
                {canonicalDoc.header.professionalTitle && (
                  <Typography variant="subtitle1" color="#111111" gutterBottom>
                    {canonicalDoc.header.professionalTitle}
                  </Typography>
                )}
                {canonicalDoc.header.contactItems.length > 0 && (
                  <Typography variant="body2" color="#000000" sx={{ mb: 2 }}>
                    {canonicalDoc.header.contactItems.map((c) => c.text).join(" | ")}
                  </Typography>
                )}
                {canonicalDoc.sections.map((section) => (
                  <Box key={section.id} sx={{ mt: 2 }}>
                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      color="#000000"
                      sx={{ borderBottom: "1px solid #222222", pb: 0.5, mb: 1 }}
                    >
                      {section.heading.toUpperCase()}
                    </Typography>
                    {section.blocks.map((block, bIdx) => {
                      if (block.kind === "paragraph") {
                        return (
                          <Typography key={bIdx} variant="body2" color="#000000" sx={{ mb: 1 }}>
                            {block.text}
                          </Typography>
                        );
                      }
                      if (block.kind === "bullet-list") {
                        return (
                          <Box component="ul" key={bIdx} sx={{ pl: 2.5, my: 0.5 }}>
                            {block.items.map((item, iIdx) => (
                              <li key={iIdx}>
                                <Typography variant="body2" color="#000000">
                                  {item}
                                </Typography>
                              </li>
                            ))}
                          </Box>
                        );
                      }
                      if (block.kind === "key-value-list") {
                        return (
                          <Stack key={bIdx} spacing={0.5}>
                            {block.items.map((item, iIdx) => (
                              <Typography key={iIdx} variant="body2" color="#000000">
                                <strong>{item.label}:</strong> {item.value}
                              </Typography>
                            ))}
                          </Stack>
                        );
                      }
                      return (
                        <Box key={bIdx} sx={{ mb: 1.5 }}>
                          <Stack direction="row" justifyContent="space-between" spacing={1}>
                            <Typography variant="body2" fontWeight={700} color="#000000">
                              {block.heading}
                            </Typography>
                            {block.metaRight && (
                              <Typography variant="body2" color="#222222">
                                {block.metaRight}
                              </Typography>
                            )}
                          </Stack>
                          {(block.subheading || block.metaSecondary) && (
                            <Typography variant="body2" fontStyle="italic" color="#222222">
                              {[block.subheading, block.metaSecondary].filter(Boolean).join(" | ")}
                            </Typography>
                          )}
                          {block.description && (
                            <Typography variant="body2" color="#000000" sx={{ mt: 0.5 }}>
                              {block.description}
                            </Typography>
                          )}
                          {block.bullets.length > 0 && (
                            <Box component="ul" sx={{ pl: 2.5, my: 0.5 }}>
                              {block.bullets.map((b, iIdx) => (
                                <li key={iIdx}>
                                  <Typography variant="body2" color="#000000">
                                    {b}
                                  </Typography>
                                </li>
                              ))}
                            </Box>
                          )}
                          {block.inlineDetails.map((d, dIdx) => (
                            <Typography key={dIdx} variant="body2" color="#000000">
                              <strong>{d.label}:</strong> {d.value}
                            </Typography>
                          ))}
                        </Box>
                      );
                    })}
                  </Box>
                ))}
              </Paper>
            )}
            {previewMode === "markdown" && (
              <Paper
                className="resume-canonical-paper"
                variant="outlined"
                sx={{
                  maxWidth: 720,
                  mx: "auto",
                  p: 3,
                  borderRadius: 1,
                  bgcolor: "#FFFFFF",
                  color: "#000000",
                }}
              >
                <Box
                  component="pre"
                  sx={{
                    m: 0,
                    fontFamily:
                      'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
                    fontSize: "0.875rem",
                    lineHeight: 1.6,
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    color: "#000000",
                  }}
                >
                  {markdownPreview}
                </Box>
              </Paper>
            )}
          </>
        )}
      </Box>
    </Box>
  );
}
