import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import { useForm, useWatch } from "react-hook-form";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  ArrowBack,
  CheckCircleOutline,
  DeleteOutline,
  Download,
  FactCheckOutlined,
  Print,
} from "@mui/icons-material";
import { DEFAULT_DOCUMENT_FONT } from "../../constants/fontManifest.generated";
import {
  computeContentFingerprint,
  evaluateAtsReadiness,
  type ReadinessReport,
} from "../../domain/atsValidationEngine";
import { buildDocument } from "../../domain/documentModel";
import {
  createEmptyResumeData,
  type CareerLevel,
  type DocumentFont,
  type Draft,
  type Lang,
  type ResumeData,
} from "../../domain/resume.types";
import { getMessages } from "../../localization/messages";
import { isFontAvailable } from "../../services/fontLoaderService";
import {
  generateMarkdownExport,
  triggerBlobDownload,
} from "../../services/markdownExportService";
import {
  generatePdfBytesClient,
  type GeneratedPdfResult,
} from "../../services/pdfExportService";
import {
  STORAGE_KEY,
  clearDraft,
  isDraftExpired,
  isDraftExpiringSoon,
  loadDraft,
  saveDraft,
  updateDraftEnvelope,
} from "../../services/storageService";
import BuilderShell from "./BuilderShell";
import EditorSections from "./EditorSections";
import PdfLivePreview from "./PdfLivePreview";
import ReadinessReportDialog from "./ReadinessReportDialog";

export default function ResumeBuilderStudio() {
  const router = useRouter();
  const theme = useTheme();
  const isCompactViewport = useMediaQuery(theme.breakpoints.down("md"));

  const [draftEnvelope, setDraftEnvelope] = useState<Draft | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">("saved");
  const [storageError, setStorageError] = useState<string | null>(null);
  const [multiTabConflict, setMultiTabConflict] = useState(false);
  const [expiringSoon, setExpiringSoon] = useState(false);
  const [unknownFontPrompt, setUnknownFontPrompt] = useState(false);

  const [expandedSection, setExpandedSection] = useState("personalInformation");
  const [mobileTab, setMobileTab] = useState<"editor" | "preview">("editor");
  const [modelSwitchedWarning, setModelSwitchedWarning] = useState(false);

  const [pdfResult, setPdfResult] = useState<GeneratedPdfResult | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [isCurrentPdfValid, setIsCurrentPdfValid] = useState(true);
  const pdfJobRef = useRef(0);

  const [reportOpen, setReportOpen] = useState(false);
  const [report, setReport] = useState<ReadinessReport | null>(null);
  const [confirmedRules, setConfirmedRules] = useState<Set<string>>(new Set());
  const [lastExportFailed, setLastExportFailed] = useState(false);

  const [exportAnchor, setExportAnchor] = useState<HTMLElement | null>(null);
  const [pendingExportFormat, setPendingExportFormat] = useState<"md" | "pdf" | null>(null);
  const [exportErrorDialog, setExportErrorDialog] = useState<string | null>(null);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [pendingDeleteAction, setPendingDeleteAction] = useState<(() => void) | null>(null);

  const form = useForm<ResumeData>({
    defaultValues: createEmptyResumeData("fresh-graduate", "id"),
  });

  const watchedData = useWatch({ control: form.control }) as ResumeData;
  const lang: Lang = watchedData?.language ?? "id";
  const careerLevel: CareerLevel = watchedData?.careerLevel ?? "fresh-graduate";
  const messages = getMessages(lang);

  const canonicalDoc = useMemo(() => buildDocument(watchedData), [watchedData]);
  const currentFingerprint = useMemo(
    () => computeContentFingerprint(watchedData),
    [watchedData]
  );

  const draftRef = useRef<Draft | null>(null);
  draftRef.current = draftEnvelope;
  const conflictRef = useRef(false);
  conflictRef.current = multiTabConflict;
  const lastSavedFingerprintRef = useRef<string>("");

  const handleExpiryRedirect = useCallback(() => {
    clearDraft();
    setDraftEnvelope(null);
    router.replace("/resume-builder?expired=1");
  }, [router]);

  // Initial client hydration & draft restore.
  useEffect(() => {
    const res = loadDraft();
    if (res.status === "loaded") {
      setDraftEnvelope(res.draft);
      setExpiringSoon(isDraftExpiringSoon(res.draft));
      lastSavedFingerprintRef.current = computeContentFingerprint(
        res.draft.resumeData
      );
      form.reset(res.draft.resumeData);
      if (!isFontAvailable(res.draft.resumeData.documentSettings.font)) {
        setUnknownFontPrompt(true);
      }
      setHydrated(true);
    } else if (res.status === "expired") {
      router.replace("/resume-builder?expired=1");
    } else {
      router.replace("/resume-builder");
    }
  }, [form, router]);

  // Persist helper with fixed TTL.
  const flushSave = useCallback(
    (dataToSave: ResumeData) => {
      const current = draftRef.current;
      if (!current || conflictRef.current) return;
      if (isDraftExpired(current)) {
        handleExpiryRedirect();
        return;
      }
      const nextFingerprint = computeContentFingerprint(dataToSave);
      if (nextFingerprint === lastSavedFingerprintRef.current) {
        setSaveStatus("saved");
        return;
      }
      const nextDraft = updateDraftEnvelope(current, dataToSave);
      const saved = saveDraft(nextDraft);
      if (saved.ok) {
        draftRef.current = saved.draft;
        lastSavedFingerprintRef.current = nextFingerprint;
        setSaveStatus("saved");
        setStorageError(null);
      } else {
        setSaveStatus("error");
        setStorageError(saved.message);
      }
    },
    [handleExpiryRedirect]
  );

  // Debounced autosave (500ms) triggered only when content fingerprint actually changes.
  useEffect(() => {
    if (!hydrated || !draftRef.current || multiTabConflict) return;
    if (currentFingerprint === lastSavedFingerprintRef.current) return;
    setSaveStatus("saving");
    const timer = window.setTimeout(() => {
      flushSave(form.getValues());
    }, 500);
    return () => window.clearTimeout(timer);
  }, [currentFingerprint, hydrated, multiTabConflict, flushSave, form]);

  // Flush on blur, visibilitychange, pagehide; periodic expiry check every minute.
  useEffect(() => {
    if (!hydrated) return;

    const checkExpiry = () => {
      const current = draftRef.current;
      if (!current) return;
      if (isDraftExpired(current)) {
        handleExpiryRedirect();
      } else {
        setExpiringSoon(isDraftExpiringSoon(current));
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        flushSave(form.getValues());
      } else {
        checkExpiry();
      }
    };

    const handlePageHide = () => {
      flushSave(form.getValues());
    };

    const handleStorageEvent = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setMultiTabConflict(true);
      }
    };

    window.addEventListener("focus", checkExpiry);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("storage", handleStorageEvent);
    document.addEventListener("visibilitychange", handleVisibility);
    const interval = window.setInterval(checkExpiry, 60_000);

    return () => {
      window.removeEventListener("focus", checkExpiry);
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("storage", handleStorageEvent);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.clearInterval(interval);
    };
  }, [hydrated, flushSave, form, handleExpiryRedirect]);

  // Reset manual confirmations when content fingerprint changes.
  const prevFingerprintRef = useRef<string>("");
  useEffect(() => {
    if (prevFingerprintRef.current && prevFingerprintRef.current !== currentFingerprint) {
      setConfirmedRules(new Set());
    }
    prevFingerprintRef.current = currentFingerprint;
  }, [currentFingerprint]);

  // Debounced live PDF generation (~300ms) with stale job cancellation.
  const triggerPdfGeneration = useCallback(async (dataSnapshot: ResumeData) => {
    const doc = buildDocument(dataSnapshot);
    if (doc.isEmpty) {
      setPdfResult(null);
      setPdfError(null);
      setPdfLoading(false);
      setIsCurrentPdfValid(true);
      return;
    }

    if (!isFontAvailable(doc.settings.font)) {
      setPdfError(getMessages(dataSnapshot.language).fontSelector.loadError);
      setIsCurrentPdfValid(false);
      return;
    }

    const jobId = ++pdfJobRef.current;
    setPdfLoading(true);
    setPdfError(null);

    try {
      const result = await generatePdfBytesClient(dataSnapshot);
      if (jobId !== pdfJobRef.current) return;
      setPdfResult(result);
      setIsCurrentPdfValid(true);
      setPdfLoading(false);
    } catch (err) {
      if (jobId !== pdfJobRef.current) return;
      setPdfError(
        err instanceof Error
          ? err.message
          : getMessages(dataSnapshot.language).fontSelector.loadError
      );
      setIsCurrentPdfValid(false);
      setPdfLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = window.setTimeout(() => {
      triggerPdfGeneration(form.getValues());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [currentFingerprint, hydrated, triggerPdfGeneration, form]);

  const handleRunReadinessCheck = () => {
    const nextReport = evaluateAtsReadiness(watchedData, confirmedRules, {
      lastExportFailed,
    });
    setReport(nextReport);
    setReportOpen(true);
  };

  const handleToggleRuleConfirm = (ruleId: string) => {
    setConfirmedRules((prev) => {
      const next = new Set(prev);
      if (next.has(ruleId)) next.delete(ruleId);
      else next.add(ruleId);
      setReport(
        evaluateAtsReadiness(watchedData, next, { lastExportFailed })
      );
      return next;
    });
  };

  const handleJumpToField = (fieldPath: string) => {
    const rootSection = fieldPath.split(".")[0];
    setExpandedSection(rootSection);
    if (isCompactViewport) {
      setMobileTab("editor");
    }
    window.setTimeout(() => {
      const el = document.getElementById(`section-${rootSection}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const executeExport = async (format: "md" | "pdf") => {
    try {
      if (format === "md") {
        const { content, filename } = generateMarkdownExport(watchedData);
        const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
        triggerBlobDownload(blob, filename);
        setLastExportFailed(false);
        return;
      }

      if (!isCurrentPdfValid) {
        setExportErrorDialog(messages.studio.stalePdfBlocked);
        setLastExportFailed(true);
        return;
      }

      const result =
        pdfResult && pdfResult.font === watchedData.documentSettings.font
          ? pdfResult
          : await generatePdfBytesClient(watchedData);

      const blob = new Blob([new Uint8Array(result.bytes)], {
        type: "application/pdf",
      });
      triggerBlobDownload(blob, result.filename);
      setLastExportFailed(false);
    } catch (err) {
      setLastExportFailed(true);
      setExportErrorDialog(
        err instanceof Error ? err.message : messages.studio.exportFailedBody
      );
    }
  };

  const requestExport = (format: "md" | "pdf") => {
    setExportAnchor(null);
    const latestReport = evaluateAtsReadiness(watchedData, confirmedRules, {
      lastExportFailed,
    });
    setReport(latestReport);
    if (latestReport.counts.failed > 0) {
      setPendingExportFormat(format);
    } else {
      executeExport(format);
    }
  };

  const handleConfirmUnknownFontFallback = () => {
    form.setValue("documentSettings.font", DEFAULT_DOCUMENT_FONT, {
      shouldDirty: true,
    });
    setUnknownFontPrompt(false);
  };

  const handleReloadFromMultiTab = () => {
    const res = loadDraft();
    if (res.status === "loaded") {
      setDraftEnvelope(res.draft);
      form.reset(res.draft.resumeData);
      setMultiTabConflict(false);
    } else {
      router.replace("/resume-builder");
    }
  };

  const handleKeepCurrentTab = () => {
    setMultiTabConflict(false);
    flushSave(form.getValues());
  };

  const handleConfirmClearDraft = () => {
    clearDraft();
    setClearDialogOpen(false);
    router.replace("/resume-builder");
  };

  if (!hydrated || !draftEnvelope) {
    return null;
  }

  const expiryDateStr = new Date(draftEnvelope.expiresAt).toLocaleDateString(
    lang === "id" ? "id-ID" : "en-US",
    { day: "numeric", month: "short", year: "numeric" }
  );

  const isReportStale = Boolean(
    report && report.fingerprint !== currentFingerprint
  );

  return (
    <BuilderShell title={messages.meta.studioTitle}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100dvh",
          width: "100%",
          overflow: "hidden",
        }}
      >
        {/* Quiet sticky header */}
        <Box
          component="header"
          sx={{
            px: { xs: 1.5, md: 2.5 },
            py: 1,
            bgcolor: "#EEF4F8",
            borderBottom: "1px solid",
            borderColor: "divider",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
            flexShrink: 0,
            zIndex: 10,
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
            <Button
              size="small"
              variant="text"
              startIcon={<ArrowBack fontSize="small" />}
              onClick={() => {
                flushSave(form.getValues());
                router.push("/resume-builder");
              }}
              sx={{ color: "#07617F", minHeight: 40 }}
            >
              {messages.studio.backToEntry}
            </Button>

            <Stack direction="row" alignItems="center" spacing={0.5}>
              <CheckCircleOutline
                sx={{
                  fontSize: 16,
                  color: saveStatus === "error" ? "#B71A11" : "#36850B",
                }}
              />
              <Typography variant="caption" color="text.secondary">
                {saveStatus === "saving"
                  ? messages.studio.saving
                  : saveStatus === "error"
                    ? messages.studio.unsavedWarning
                    : messages.studio.savedLocally}
              </Typography>
            </Stack>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: { xs: "none", sm: "inline" } }}
            >
              {messages.studio.expiryLabel}: {expiryDateStr}
            </Typography>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={1}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<FactCheckOutlined fontSize="small" />}
              onClick={handleRunReadinessCheck}
              sx={{ minHeight: 40, color: "#07617F", borderColor: "#07617F" }}
            >
              {messages.studio.checkCv}
            </Button>

            <Button
              size="small"
              variant="contained"
              startIcon={<Download fontSize="small" />}
              onClick={(e) => setExportAnchor(e.currentTarget)}
              sx={{
                minHeight: 40,
                bgcolor: "#07617F",
                color: "#FFFFFF",
                "&:hover": { bgcolor: "#023354" },
              }}
            >
              {messages.studio.exportButton}
            </Button>

            <IconButton
              size="small"
              aria-label={messages.studio.clearDraft}
              onClick={() => setClearDialogOpen(true)}
              sx={{ minWidth: 40, minHeight: 40, color: "#B71A11" }}
            >
              <DeleteOutline fontSize="small" />
            </IconButton>

            <Menu
              anchorEl={exportAnchor}
              open={Boolean(exportAnchor)}
              onClose={() => setExportAnchor(null)}
            >
              <MenuItem onClick={() => requestExport("pdf")} sx={{ minHeight: 44 }}>
                {messages.studio.exportPdf}
              </MenuItem>
              <MenuItem onClick={() => requestExport("md")} sx={{ minHeight: 44 }}>
                {messages.studio.exportMarkdown}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setExportAnchor(null);
                  window.print();
                }}
                sx={{ minHeight: 44 }}
              >
                <Print fontSize="small" sx={{ mr: 1 }} />
                {messages.studio.printFallback}
              </MenuItem>
            </Menu>
          </Stack>
        </Box>

        {/* System alerts */}
        {(expiringSoon || storageError || multiTabConflict) && (
          <Stack spacing={0.5} sx={{ px: 2, py: 1, bgcolor: "#EEF4F8", borderBottom: "1px solid", borderColor: "divider" }}>
            {expiringSoon && (
              <Alert severity="warning">{messages.studio.expiryWarning24h}</Alert>
            )}
            {storageError && (
              <Alert severity="error">
                {messages.studio.storageErrorBody} ({storageError})
              </Alert>
            )}
            {multiTabConflict && (
              <Alert
                severity="warning"
                action={
                  <Stack direction="row" spacing={1}>
                    <Button size="small" color="inherit" onClick={handleReloadFromMultiTab}>
                      {messages.studio.reloadFromStorage}
                    </Button>
                    <Button size="small" color="inherit" onClick={handleKeepCurrentTab}>
                      {messages.studio.keepCurrentDraft}
                    </Button>
                  </Stack>
                }
              >
                {messages.studio.multiTabBody}
              </Alert>
            )}
          </Stack>
        )}

        {/* Mobile / tablet (<900px) Editor / Preview tabs */}
        {isCompactViewport && (
          <Tabs
            value={mobileTab}
            onChange={(_, val) => setMobileTab(val)}
            variant="fullWidth"
            sx={{
              bgcolor: "#EEF4F8",
              borderBottom: "1px solid",
              borderColor: "divider",
              flexShrink: 0,
              "& .MuiTab-root": { minHeight: 48, fontWeight: 700 },
              "& .Mui-selected": { color: "#07617F" },
              "& .MuiTabs-indicator": { bgcolor: "#07617F" },
            }}
          >
            <Tab value="editor" label={messages.studio.editorTab} />
            <Tab value="preview" label={messages.studio.previewTab} />
          </Tabs>
        )}

        {/* Main workspace split */}
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "row",
            overflow: "hidden",
          }}
        >
          {/* Editor pane */}
          <Box
            component="section"
            aria-label={messages.studio.editorTab}
            onBlur={() => flushSave(form.getValues())}
            sx={{
              display: isCompactViewport && mobileTab !== "editor" ? "none" : "block",
              width: { xs: "100%", md: "45%", lg: "42%" },
              minWidth: { lg: 360 },
              height: "100%",
              overflowY: "auto",
              borderRight: { md: "1px solid" },
              borderColor: { md: "divider" },
              bgcolor: "#EEF4F8",
            }}
          >
            <EditorSections
              control={form.control}
              watch={form.watch}
              setValue={form.setValue}
              lang={lang}
              careerLevel={careerLevel}
              expandedSection={expandedSection}
              onExpandSection={setExpandedSection}
              modelSwitchedWarning={modelSwitchedWarning}
              onCareerLevelChange={(next) => {
                form.setValue("careerLevel", next, { shouldDirty: true });
                setModelSwitchedWarning(true);
              }}
              onLanguageChange={(next) => {
                form.setValue("language", next, { shouldDirty: true });
              }}
              fontLoading={pdfLoading}
              fontError={pdfError}
              onFontChange={(font: DocumentFont) => {
                form.setValue("documentSettings.font", font, { shouldDirty: true });
              }}
              onRequestDeletePopulated={(cb) => setPendingDeleteAction(() => cb)}
            />
          </Box>

          {/* Live PDF preview pane */}
          <Box
            component="section"
            aria-label={messages.studio.previewTab}
            sx={{
              display: isCompactViewport && mobileTab !== "preview" ? "none" : "flex",
              flexDirection: "column",
              flex: 1,
              minWidth: 0,
              height: "100%",
              overflow: "hidden",
            }}
          >
            <PdfLivePreview
              lang={lang}
              canonicalDoc={canonicalDoc}
              pdfBytes={pdfResult?.bytes ?? null}
              loading={pdfLoading}
              error={pdfError}
              onRetry={() => triggerPdfGeneration(form.getValues())}
            />
          </Box>
        </Box>
      </Box>

      {/* Readiness report dialog */}
      <ReadinessReportDialog
        open={reportOpen}
        lang={lang}
        report={report}
        isStale={isReportStale}
        onClose={() => setReportOpen(false)}
        onRerun={handleRunReadinessCheck}
        onToggleConfirm={handleToggleRuleConfirm}
        onJumpToField={handleJumpToField}
      />

      {/* Incomplete checks export confirmation */}
      <Dialog
        open={Boolean(pendingExportFormat)}
        onClose={() => setPendingExportFormat(null)}
        aria-labelledby="export-incomplete-title"
      >
        <DialogTitle id="export-incomplete-title">
          {messages.studio.exportIncompleteTitle}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {messages.studio.exportIncompleteBody}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => {
              setPendingExportFormat(null);
              setReportOpen(true);
            }}
            sx={{ minHeight: 44, color: "#07617F" }}
          >
            {messages.studio.reviewIssuesFirst}
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              const fmt = pendingExportFormat;
              setPendingExportFormat(null);
              if (fmt) executeExport(fmt);
            }}
            sx={{
              minHeight: 44,
              bgcolor: "#07617F",
              color: "#FFFFFF",
              "&:hover": { bgcolor: "#023354" },
            }}
          >
            {messages.studio.exportAnyway}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Export failure dialog */}
      <Dialog
        open={Boolean(exportErrorDialog)}
        onClose={() => setExportErrorDialog(null)}
        aria-labelledby="export-error-title"
      >
        <DialogTitle id="export-error-title">
          {messages.studio.exportFailedTitle}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {exportErrorDialog}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setExportErrorDialog(null)}
            sx={{ minHeight: 44, color: "#212E4D" }}
          >
            {messages.entry.cancel}
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              setExportErrorDialog(null);
              triggerPdfGeneration(form.getValues());
            }}
            sx={{
              minHeight: 44,
              bgcolor: "#07617F",
              color: "#FFFFFF",
              "&:hover": { bgcolor: "#023354" },
            }}
          >
            {messages.studio.retryExport}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Unknown saved font fallback dialog */}
      <Dialog
        open={unknownFontPrompt}
        onClose={() => setUnknownFontPrompt(false)}
        aria-labelledby="unknown-font-title"
      >
        <DialogTitle id="unknown-font-title">
          {messages.studio.unknownFontTitle}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {messages.studio.unknownFontBody}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setUnknownFontPrompt(false)}
            sx={{ minHeight: 44, color: "#212E4D" }}
          >
            {messages.entry.cancel}
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmUnknownFontFallback}
            sx={{
              minHeight: 44,
              bgcolor: "#07617F",
              color: "#FFFFFF",
              "&:hover": { bgcolor: "#023354" },
            }}
          >
            {messages.studio.confirmFallbackArimo}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete populated entry confirmation */}
      <Dialog
        open={Boolean(pendingDeleteAction)}
        onClose={() => setPendingDeleteAction(null)}
        aria-labelledby="confirm-delete-title"
      >
        <DialogTitle id="confirm-delete-title">
          {messages.studio.confirmDeleteTitle}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {messages.studio.confirmDeleteBody}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setPendingDeleteAction(null)}
            sx={{ minHeight: 44, color: "#212E4D" }}
          >
            {messages.entry.cancel}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              const fn = pendingDeleteAction;
              setPendingDeleteAction(null);
              fn?.();
            }}
            sx={{ minHeight: 44 }}
          >
            {messages.studio.confirmDeleteAction}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Clear draft confirmation */}
      <Dialog
        open={clearDialogOpen}
        onClose={() => setClearDialogOpen(false)}
        aria-labelledby="clear-draft-title"
      >
        <DialogTitle id="clear-draft-title">
          {messages.studio.clearDraftTitle}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            {messages.studio.clearDraftBody}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setClearDialogOpen(false)}
            sx={{ minHeight: 44, color: "#212E4D" }}
          >
            {messages.entry.cancel}
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleConfirmClearDraft}
            sx={{ minHeight: 44 }}
          >
            {messages.studio.clearDraftConfirm}
          </Button>
        </DialogActions>
      </Dialog>
    </BuilderShell>
  );
}
