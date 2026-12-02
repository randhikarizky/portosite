import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  Stack,
  Typography,
  alpha,
} from "@mui/material";
import {
  CheckCircleOutline,
  Close,
  ErrorOutline,
  HelpOutline,
  OpenInNew,
  Refresh,
  WarningAmberOutlined,
} from "@mui/icons-material";
import type {
  CheckStatus,
  ReadinessReport,
} from "../../domain/atsValidationEngine";
import type { Lang } from "../../domain/resume.types";
import { getMessages } from "../../localization/messages";

interface ReadinessReportDialogProps {
  open: boolean;
  lang: Lang;
  report: ReadinessReport | null;
  isStale: boolean;
  onClose: () => void;
  onRerun: () => void;
  onToggleConfirm: (ruleId: string) => void;
  onJumpToField: (fieldPath: string) => void;
}

function StatusChip({
  status,
  lang,
}: {
  status: CheckStatus;
  lang: Lang;
}) {
  const messages = getMessages(lang);
  if (status === "passed") {
    return (
      <Chip
        size="small"
        icon={<CheckCircleOutline sx={{ fontSize: 16 }} />}
        label={messages.readiness.counts.passed}
        sx={{
          bgcolor: alpha("#62BA16", 0.14),
          color: "#195904",
          fontWeight: 600,
        }}
      />
    );
  }
  if (status === "failed") {
    return (
      <Chip
        size="small"
        icon={<ErrorOutline sx={{ fontSize: 16 }} />}
        label={messages.readiness.counts.failed}
        sx={{
          bgcolor: alpha("#FF4F23", 0.14),
          color: "#7A0611",
          fontWeight: 600,
        }}
      />
    );
  }
  if (status === "needs-review") {
    return (
      <Chip
        size="small"
        icon={<WarningAmberOutlined sx={{ fontSize: 16 }} />}
        label={messages.readiness.counts.needsReview}
        sx={{
          bgcolor: alpha("#FFE100", 0.3),
          color: "#212E4D",
          fontWeight: 600,
        }}
      />
    );
  }
  return (
    <Chip
      size="small"
      icon={<HelpOutline sx={{ fontSize: 16 }} />}
      label={messages.readiness.counts.notChecked}
      sx={{
        bgcolor: alpha("#697586", 0.14),
        color: "#212E4D",
        fontWeight: 600,
      }}
    />
  );
}

export default function ReadinessReportDialog({
  open,
  lang,
  report,
  isStale,
  onClose,
  onRerun,
  onToggleConfirm,
  onJumpToField,
}: ReadinessReportDialogProps) {
  const messages = getMessages(lang);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      aria-labelledby="readiness-report-title"
    >
      <DialogTitle
        id="readiness-report-title"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Typography variant="h6" component="span" fontWeight={700}>
          {messages.readiness.dialogTitle}
        </Typography>
        <IconButton
          onClick={onClose}
          aria-label={messages.readiness.close}
          sx={{ minWidth: 44, minHeight: 44 }}
        >
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={2}>
          <Alert severity="info">{messages.readiness.disclaimer}</Alert>

          {isStale && (
            <Alert
              severity="warning"
              action={
                <Button
                  color="inherit"
                  size="small"
                  startIcon={<Refresh fontSize="small" />}
                  onClick={onRerun}
                >
                  {messages.readiness.runAgain}
                </Button>
              }
            >
              {messages.readiness.staleNotice}
            </Alert>
          )}

          {report && (
            <>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                <Chip
                  label={`${messages.readiness.counts.passed}: ${report.counts.passed}`}
                  sx={{ bgcolor: alpha("#62BA16", 0.14), color: "#195904", fontWeight: 700 }}
                />
                <Chip
                  label={`${messages.readiness.counts.needsReview}: ${report.counts["needs-review"]}`}
                  sx={{ bgcolor: alpha("#FFE100", 0.3), color: "#212E4D", fontWeight: 700 }}
                />
                <Chip
                  label={`${messages.readiness.counts.failed}: ${report.counts.failed}`}
                  sx={{ bgcolor: alpha("#FF4F23", 0.14), color: "#7A0611", fontWeight: 700 }}
                />
                <Chip
                  label={`${messages.readiness.counts.notChecked}: ${report.counts["not-checked"]}`}
                  sx={{ bgcolor: alpha("#697586", 0.14), color: "#212E4D", fontWeight: 700 }}
                />
              </Stack>

              <Divider />

              <Stack spacing={1.5}>
                {report.checks.map((check) => (
                  <Box
                    key={check.id}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      border: "1px solid",
                      borderColor: "divider",
                      bgcolor: "#DDE9F2",
                    }}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      alignItems={{ xs: "flex-start", sm: "center" }}
                      justifyContent="space-between"
                      spacing={1}
                      sx={{ mb: 1 }}
                    >
                      <Typography variant="subtitle2" color="text.primary">
                        {check.id}: {check.title}
                      </Typography>
                      <StatusChip status={check.status} lang={lang} />
                    </Stack>

                    <Typography variant="body2" color="text.primary" sx={{ mb: 0.75 }}>
                      {check.message}
                    </Typography>

                    <Typography variant="caption" color="text.secondary" display="block">
                      <strong>{messages.readiness.evidenceLabel}:</strong> {check.evidence}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.25 }}>
                      <strong>{messages.readiness.remediationLabel}:</strong> {check.remediation}
                    </Typography>

                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      alignItems={{ xs: "flex-start", sm: "center" }}
                      justifyContent="space-between"
                      spacing={1}
                      sx={{ mt: 1.25 }}
                    >
                      {check.fieldPaths.length > 0 && (
                        <Button
                          size="small"
                          variant="text"
                          endIcon={<OpenInNew sx={{ fontSize: 15 }} />}
                          onClick={() => {
                            onJumpToField(check.fieldPaths[0]);
                            onClose();
                          }}
                          sx={{ color: "#07617F", minHeight: 36 }}
                        >
                          {messages.readiness.jumpToField}
                        </Button>
                      )}

                      {check.requiresManualConfirmation && (
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={check.confirmed}
                              onChange={() => onToggleConfirm(check.id)}
                              sx={{ color: "#07617F", "&.Mui-checked": { color: "#07617F" } }}
                            />
                          }
                          label={
                            <Typography variant="caption" fontWeight={600} color="text.primary">
                              {check.confirmed
                                ? messages.readiness.confirmedLabel
                                : messages.readiness.confirmManual}
                            </Typography>
                          }
                        />
                      )}
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={onRerun}
          sx={{ minHeight: 44, color: "#07617F", borderColor: "#07617F" }}
        >
          {messages.readiness.runAgain}
        </Button>
        <Button
          variant="contained"
          onClick={onClose}
          sx={{
            minHeight: 44,
            bgcolor: "#07617F",
            color: "#FFFFFF",
            "&:hover": { bgcolor: "#023354" },
          }}
        >
          {messages.readiness.close}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
