import { useId, useRef, useState } from "react";
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Popover,
  Stack,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Close, InfoOutlined } from "@mui/icons-material";
import type { Lang } from "../../domain/resume.types";
import {
  getFieldGuidance,
  type FieldGuidanceKey,
} from "../../guidance/fieldGuidanceRegistry";
import { getMessages } from "../../localization/messages";

interface FieldLabelWithGuidanceProps {
  fieldKey: FieldGuidanceKey;
  lang: Lang;
  htmlFor?: string;
  customLabel?: string;
  required?: boolean;
}

export default function FieldLabelWithGuidance({
  fieldKey,
  lang,
  htmlFor,
  customLabel,
  required = false,
}: FieldLabelWithGuidanceProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverId = useId();

  const entry = getFieldGuidance(lang, fieldKey);
  const messages = getMessages(lang);
  const displayLabel = customLabel ?? entry.label;
  const open = Boolean(anchorEl);

  const handleOpen = () => {
    setAnchorEl(triggerRef.current);
  };

  const handleClose = () => {
    setAnchorEl(null);
    window.setTimeout(() => {
      triggerRef.current?.focus();
    }, 0);
  };

  const guidanceBody = (
    <Stack spacing={1.5} sx={{ p: isMobile ? 0 : 2, maxWidth: isMobile ? "100%" : 360 }}>
      {!isMobile && (
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
          <Typography variant="subtitle2" color="text.primary">
            {displayLabel}
          </Typography>
          <IconButton
            size="small"
            onClick={handleClose}
            aria-label={messages.guidance.closeLabel}
            sx={{ minWidth: 32, minHeight: 32 }}
          >
            <Close fontSize="small" />
          </IconButton>
        </Stack>
      )}
      <Box>
        <Typography variant="caption" fontWeight={700} color="text.secondary" display="block">
          {messages.guidance.descriptionLabel}
        </Typography>
        <Typography variant="body2" color="text.primary">
          {entry.description}
        </Typography>
      </Box>
      <Box>
        <Typography variant="caption" fontWeight={700} color="text.secondary" display="block">
          {messages.guidance.tipLabel}
        </Typography>
        <Typography variant="body2" color="text.primary">
          {entry.tip}
        </Typography>
      </Box>
      <Box
        sx={{
          p: 1.25,
          borderRadius: 1,
          bgcolor: alpha("#62BA16", 0.08),
          border: "1px solid",
          borderColor: alpha("#36850B", 0.25),
        }}
      >
        <Typography variant="caption" fontWeight={700} sx={{ color: "#195904" }} display="block">
          {messages.guidance.goodExampleLabel}
        </Typography>
        <Typography variant="body2" fontWeight={600} color="text.primary">
          {entry.goodExample}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {entry.goodReason}
        </Typography>
      </Box>
      <Box
        sx={{
          p: 1.25,
          borderRadius: 1,
          bgcolor: alpha("#FF4F23", 0.08),
          border: "1px solid",
          borderColor: alpha("#B71A11", 0.25),
        }}
      >
        <Typography variant="caption" fontWeight={700} sx={{ color: "#7A0611" }} display="block">
          {messages.guidance.badExampleLabel}
        </Typography>
        <Typography variant="body2" fontWeight={600} color="text.primary">
          {entry.badExample}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {entry.badReason}
        </Typography>
      </Box>
    </Stack>
  );

  return (
    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mb: 0.5 }}>
      <Typography
        component="label"
        htmlFor={htmlFor}
        variant="body2"
        fontWeight={600}
        color="text.primary"
        sx={{ cursor: htmlFor ? "pointer" : "default" }}
      >
        {displayLabel}
        {required ? " *" : ""}
      </Typography>
      <IconButton
        ref={triggerRef}
        type="button"
        size="small"
        onClick={open ? handleClose : handleOpen}
        aria-label={`${messages.guidance.triggerAriaPrefix} ${displayLabel}`}
        aria-expanded={open}
        aria-controls={open ? popoverId : undefined}
        sx={{
          color: "#07617F",
          p: 0.5,
          minWidth: 28,
          minHeight: 28,
          "&:focus-visible": {
            outline: "2px solid #07617F",
            outlineOffset: 2,
          },
        }}
      >
        <InfoOutlined sx={{ fontSize: 18 }} />
      </IconButton>

      {isMobile ? (
        <Dialog
          id={popoverId}
          open={open}
          onClose={handleClose}
          fullWidth
          maxWidth="xs"
          aria-labelledby={`${popoverId}-title`}
        >
          <DialogTitle
            id={`${popoverId}-title`}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              pb: 1,
            }}
          >
            <Typography variant="subtitle1" component="span" fontWeight={700}>
              {displayLabel}
            </Typography>
            <IconButton
              onClick={handleClose}
              aria-label={messages.guidance.closeLabel}
              sx={{ minWidth: 44, minHeight: 44 }}
            >
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>{guidanceBody}</DialogContent>
        </Dialog>
      ) : (
        <Popover
          id={popoverId}
          open={open}
          anchorEl={anchorEl}
          onClose={handleClose}
          anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
          transformOrigin={{ vertical: "top", horizontal: "left" }}
          PaperProps={{
            sx: {
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              maxHeight: "70vh",
              overflowY: "auto",
            },
          }}
        >
          {guidanceBody}
        </Popover>
      )}
    </Stack>
  );
}
