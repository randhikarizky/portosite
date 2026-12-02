import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { Box, Fab, Tooltip } from "@mui/material";
import { ArrowBackOutlined, Download, Print } from "@mui/icons-material";
import useResponsive from "@/app/global/hooks/useResponsive";
import { buildDocument } from "@/app/features/resume-builder/domain/documentModel";
import BuilderShell from "@/app/features/resume-builder/presentation/components/BuilderShell";
import PdfLivePreview from "@/app/features/resume-builder/presentation/components/PdfLivePreview";
import { triggerBlobDownload } from "@/app/features/resume-builder/services/markdownExportService";
import {
  generatePdfBytesClient,
  type GeneratedPdfResult,
} from "@/app/features/resume-builder/services/pdfExportService";
import { buildPersonalResumeData } from "../../domain/personalResumeAdapter";

const ResumeComponent = () => {
  const router = useRouter();
  const isDesktop = useResponsive({ query: "up", start: "md" });
  const resumeData = useMemo(() => buildPersonalResumeData(), []);
  const canonicalDoc = useMemo(() => buildDocument(resumeData), [resumeData]);

  const [pdfResult, setPdfResult] = useState<GeneratedPdfResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const generatePdf = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await generatePdfBytesClient(resumeData);
      setPdfResult(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate PDF preview"
      );
    } finally {
      setLoading(false);
    }
  }, [resumeData]);

  useEffect(() => {
    generatePdf();
  }, [generatePdf]);

  const handleDownloadPdf = async () => {
    try {
      const result = pdfResult ?? (await generatePdfBytesClient(resumeData));
      const blob = new Blob([new Uint8Array(result.bytes)], {
        type: "application/pdf",
      });
      triggerBlobDownload(blob, result.filename);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to download PDF"
      );
    }
  };

  return (
    <BuilderShell title="Resume">
      <Box
        sx={{
          height: "100dvh",
          width: "100%",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <PdfLivePreview
          lang="en"
          canonicalDoc={canonicalDoc}
          pdfBytes={pdfResult?.bytes ?? null}
          loading={loading}
          error={error}
          onRetry={generatePdf}
          hideToolbar
        />

        <Box
          onClick={() => router.push("/")}
          className="scroll-top"
          sx={{
            position: "fixed",
            bottom: 160,
            right: 32,
            zIndex: 999,
            opacity: isDesktop ? 1 : 0.75,
          }}
        >
          <Tooltip title="Back to home">
            <Fab
              color="default"
              aria-label="Back to home"
              sx={{ height: "50px", width: "50px" }}
            >
              <ArrowBackOutlined fontSize="small" />
            </Fab>
          </Tooltip>
        </Box>

        <Box
          onClick={handleDownloadPdf}
          className="scroll-top"
          sx={{
            position: "fixed",
            bottom: 96,
            right: 32,
            zIndex: 999,
            opacity: isDesktop ? 1 : 0.75,
          }}
        >
          <Tooltip title="Download resume as PDF">
            <Fab
              aria-label="Download resume as PDF"
              disabled={loading && !pdfResult}
              sx={{
                height: "50px",
                width: "50px",
                bgcolor: "#07617F",
                color: "#FFFFFF",
                "&:hover": { bgcolor: "#023354" },
              }}
            >
              <Download fontSize="small" />
            </Fab>
          </Tooltip>
        </Box>

        <Box
          onClick={() => window.print()}
          className="scroll-top"
          sx={{
            position: "fixed",
            bottom: 32,
            right: 32,
            zIndex: 999,
            opacity: isDesktop ? 1 : 0.75,
          }}
        >
          <Tooltip title="Directly print my resume or save it as PDF">
            <Fab
              color="success"
              aria-label="Print resume"
              sx={{ height: "50px", width: "50px" }}
            >
              <Print fontSize="small" />
            </Fab>
          </Tooltip>
        </Box>
      </Box>
    </BuilderShell>
  );
};

export default ResumeComponent;
