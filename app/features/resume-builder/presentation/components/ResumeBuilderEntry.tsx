import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import {
  Alert,
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Paper,
  Radio,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  alpha,
} from "@mui/material";
import { ArrowBack, DeleteOutline, DescriptionOutlined } from "@mui/icons-material";
import { CAREER_LEVEL_ORDER } from "../../constants/careerModels";
import {
  createEmptyResumeData,
  type CareerLevel,
  type Draft,
  type Lang,
} from "../../domain/resume.types";
import { getMessages } from "../../localization/messages";
import {
  clearDraft,
  createDraftEnvelope,
  loadDraft,
  saveDraft,
} from "../../services/storageService";
import BuilderShell from "./BuilderShell";

export default function ResumeBuilderEntry() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("id");
  const [selectedModel, setSelectedModel] = useState<CareerLevel | null>(null);
  const [existingDraft, setExistingDraft] = useState<Draft | null>(null);
  const [corruptState, setCorruptState] = useState<"none" | "corrupt" | "unsupported-version">("none");
  const [expiredNotice, setExpiredNotice] = useState(false);
  const [storageWarning, setStorageWarning] = useState<string | null>(null);
  const [replaceDialogOpen, setReplaceDialogOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const messages = getMessages(lang);

  useEffect(() => {
    setHydrated(true);
    if (router.query.expired === "1") {
      setExpiredNotice(true);
    }
    const result = loadDraft();
    if (result.status === "loaded") {
      setExistingDraft(result.draft);
      setLang(result.draft.resumeData.language);
    } else if (result.status === "expired") {
      setExpiredNotice(true);
    } else if (result.status === "corrupt" || result.status === "unsupported-version") {
      setCorruptState(result.status);
    } else if (result.status === "storage-error") {
      setStorageWarning(result.message);
    }
  }, [router.query.expired]);

  const startWithSelectedModel = () => {
    if (!selectedModel) return;
    if (existingDraft) {
      setReplaceDialogOpen(true);
      return;
    }
    createAndNavigate(selectedModel);
  };

  const createAndNavigate = (model: CareerLevel) => {
    const freshData = createEmptyResumeData(model, lang);
    const envelope = createDraftEnvelope(freshData);
    const saved = saveDraft(envelope);
    if (!saved.ok) {
      setStorageWarning(saved.message);
    }
    router.push("/resume-builder/studio");
  };

  const handleConfirmReplace = () => {
    setReplaceDialogOpen(false);
    if (!selectedModel) return;
    clearDraft();
    createAndNavigate(selectedModel);
  };

  const handleResetCorrupt = () => {
    clearDraft();
    setCorruptState("none");
    setExistingDraft(null);
  };

  return (
    <BuilderShell title={messages.meta.entryTitle}>
      <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        <Stack spacing={4}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems={{ xs: "flex-start", sm: "center" }}
            justifyContent="space-between"
            spacing={2}
          >
            <Button
              variant="text"
              startIcon={<ArrowBack />}
              onClick={() => router.push("/")}
              sx={{ color: "#07617F", minHeight: 44, px: 1 }}
            >
              {messages.entry.backToHome}
            </Button>

            <ToggleButtonGroup
              value={lang}
              exclusive
              onChange={(_, next: Lang | null) => {
                if (next) setLang(next);
              }}
              aria-label={messages.language.selectorLabel}
              size="small"
            >
              <ToggleButton
                value="id"
                aria-label={messages.language.idAriaLabel}
                sx={{
                  minHeight: 44,
                  px: 2,
                  fontWeight: 700,
                  "&.Mui-selected": {
                    bgcolor: "#07617F",
                    color: "#FFFFFF",
                    "&:hover": { bgcolor: "#023354" },
                  },
                }}
              >
                🇮🇩 {messages.language.idLabel}
              </ToggleButton>
              <ToggleButton
                value="en"
                aria-label={messages.language.enAriaLabel}
                sx={{
                  minHeight: 44,
                  px: 2,
                  fontWeight: 700,
                  "&.Mui-selected": {
                    bgcolor: "#07617F",
                    color: "#FFFFFF",
                    "&:hover": { bgcolor: "#023354" },
                  },
                }}
              >
                🇬🇧 {messages.language.enLabel}
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>

          <Box sx={{ maxWidth: 720 }}>
            <Typography
              variant="h2"
              component="h1"
              sx={{ color: "#07617F", mb: 1.5 }}
            >
              {messages.entry.title}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {messages.entry.subtitle}
            </Typography>
          </Box>

          {expiredNotice && (
            <Alert severity="info">{messages.entry.expiredNotice}</Alert>
          )}

          {storageWarning && (
            <Alert severity="warning">
              {messages.studio.storageErrorBody} ({storageWarning})
            </Alert>
          )}

          {hydrated && corruptState !== "none" && (
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  size="small"
                  startIcon={<DeleteOutline />}
                  onClick={handleResetCorrupt}
                  sx={{ minHeight: 40 }}
                >
                  {messages.entry.resetDraftAction}
                </Button>
              }
            >
              <Typography variant="subtitle2">{messages.entry.corruptDraftTitle}</Typography>
              <Typography variant="body2">{messages.entry.corruptDraftBody}</Typography>
            </Alert>
          )}

          {hydrated && existingDraft && (
            <Paper
              variant="outlined"
              sx={{
                p: 2.5,
                borderRadius: 2,
                borderColor: "#0FA3B1",
                bgcolor: alpha("#CDFBF0", 0.35),
              }}
            >
              <Stack
                direction={{ xs: "column", md: "row" }}
                alignItems={{ xs: "flex-start", md: "center" }}
                justifyContent="space-between"
                spacing={2}
              >
                <Stack direction="row" spacing={1.5} alignItems="flex-start">
                  <DescriptionOutlined sx={{ color: "#07617F", mt: 0.25 }} />
                  <Box>
                    <Typography variant="subtitle1" fontWeight={700} color="text.primary">
                      {messages.entry.existingDraftTitle}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {messages.entry.existingDraftBody}
                    </Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={1.5} flexShrink={0}>
                  <Button
                    variant="contained"
                    onClick={() => router.push("/resume-builder/studio")}
                    sx={{
                      minHeight: 44,
                      bgcolor: "#07617F",
                      color: "#FFFFFF",
                      "&:hover": { bgcolor: "#023354" },
                    }}
                  >
                    {messages.entry.continueDraft}
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          )}

          <Box component="fieldset" sx={{ border: 0, p: 0, m: 0 }}>
            <Typography
              component="legend"
              variant="h5"
              color="text.primary"
              sx={{ mb: 2 }}
            >
              {messages.entry.selectModelLabel}
            </Typography>

            <Grid container spacing={2.5} role="radiogroup" aria-label={messages.entry.selectModelLabel}>
              {CAREER_LEVEL_ORDER.map((level) => {
                const copy = messages.careerModels[level];
                const selected = selectedModel === level;
                return (
                  <Grid item xs={12} sm={6} key={level}>
                    <Paper
                      component="label"
                      variant="outlined"
                      sx={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 1.5,
                        p: 2.5,
                        height: "100%",
                        cursor: "pointer",
                        borderRadius: 2,
                        borderWidth: selected ? 2 : 1,
                        borderColor: selected ? "#0FA3B1" : "divider",
                        bgcolor: selected ? alpha("#CDFBF0", 0.45) : "#EEF4F8",
                        transition:
                          "border-color 100ms ease-in-out, box-shadow 100ms ease-in-out, background-color 100ms ease-in-out",
                        "&:hover": {
                          borderColor: "#0FA3B1",
                          boxShadow: "0 8px 16px 0 rgba(15, 163, 177, 0.12)",
                        },
                        "&:focus-within": {
                          outline: "2px solid #07617F",
                          outlineOffset: 2,
                        },
                      }}
                    >
                      <Radio
                        checked={selected}
                        onChange={() => setSelectedModel(level)}
                        value={level}
                        name="career-model"
                        sx={{
                          p: 0.5,
                          mt: 0.25,
                          color: "#4C5B73",
                          "&.Mui-checked": { color: "#07617F" },
                        }}
                      />
                      <Box>
                        <Typography variant="h6" color="text.primary" gutterBottom>
                          {copy.name}
                        </Typography>
                        <Typography variant="subtitle2" color="#07617F" gutterBottom>
                          {copy.headline}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {copy.focus}
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          </Box>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={2} alignItems="center">
            <Button
              variant="contained"
              size="large"
              disabled={!selectedModel}
              onClick={startWithSelectedModel}
              sx={{
                minHeight: 48,
                minWidth: 180,
                bgcolor: "#07617F",
                color: "#FFFFFF",
                "&:hover": { bgcolor: "#023354" },
                "&.Mui-disabled": {
                  bgcolor: alpha("#697586", 0.24),
                  color: "#4C5B73",
                },
              }}
            >
              {existingDraft ? messages.entry.startNewDraft : messages.entry.startButton}
            </Button>
          </Stack>

          <Paper
            variant="outlined"
            sx={{
              p: 2.5,
              borderRadius: 2,
              bgcolor: "#EEF4F8",
              borderColor: "divider",
            }}
          >
            <Typography variant="subtitle2" color="text.primary" gutterBottom>
              {messages.entry.storageNoticeTitle}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {messages.entry.storageNotice}
            </Typography>
          </Paper>
        </Stack>

        <Dialog
          open={replaceDialogOpen}
          onClose={() => setReplaceDialogOpen(false)}
          aria-labelledby="replace-draft-title"
        >
          <DialogTitle id="replace-draft-title">
            {messages.entry.replaceConfirmTitle}
          </DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary">
              {messages.entry.replaceConfirmBody}
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={() => setReplaceDialogOpen(false)}
              sx={{ minHeight: 44, color: "#212E4D" }}
            >
              {messages.entry.cancel}
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={handleConfirmReplace}
              sx={{ minHeight: 44 }}
            >
              {messages.entry.replaceConfirmAction}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </BuilderShell>
  );
}
