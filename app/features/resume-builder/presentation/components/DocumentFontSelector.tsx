import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  ButtonBase,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Popover,
  Stack,
  TextField,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Check, Close, KeyboardArrowDown, Search } from "@mui/icons-material";
import {
  DEFAULT_DOCUMENT_FONT,
  type FontCategory,
  type FontManifestEntry,
} from "../../constants/fontManifest.generated";
import type { DocumentFont, Lang } from "../../domain/resume.types";
import { getMessages } from "../../localization/messages";
import {
  getEnabledFonts,
  getFontEntry,
  getSpecimenCssFamily,
  isSpecimenLoaded,
  loadSpecimenFontFace,
} from "../../services/fontLoaderService";
import FieldLabelWithGuidance from "./FieldLabelWithGuidance";

interface DocumentFontSelectorProps {
  value: DocumentFont;
  lang: Lang;
  onChange: (font: DocumentFont) => void;
  loading?: boolean;
  error?: string | null;
}

type CategoryFilter = "all" | FontCategory;

interface FontRowProps {
  entry: FontManifestEntry;
  selected: boolean;
  lang: Lang;
  onSelect: (family: DocumentFont) => void;
}

function FontRow({ entry, selected, lang, onSelect }: FontRowProps) {
  const rowRef = useRef<HTMLButtonElement | null>(null);
  const [loaded, setLoaded] = useState<boolean>(() => isSpecimenLoaded(entry.family));
  const [failed, setFailed] = useState<boolean>(false);
  const messages = getMessages(lang);

  useEffect(() => {
    if (loaded || failed) return;
    const node = rowRef.current;
    if (!node) return;

    let cancelled = false;
    const triggerLoad = () => {
      loadSpecimenFontFace(entry.family)
        .then(() => {
          if (!cancelled) setLoaded(true);
        })
        .catch(() => {
          if (!cancelled) setFailed(true);
        });
    };

    if (typeof IntersectionObserver === "undefined") {
      triggerLoad();
      return () => {
        cancelled = true;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect();
          triggerLoad();
        }
      },
      { rootMargin: "80px" }
    );
    observer.observe(node);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [entry.family, loaded, failed]);

  const description = lang === "id" ? entry.descriptionId : entry.descriptionEn;

  return (
    <ButtonBase
      ref={rowRef}
      type="button"
      role="option"
      aria-selected={selected}
      aria-label={`${messages.fontSelector.selectFontAriaPrefix} ${entry.family}`}
      onClick={() => onSelect(entry.family)}
      sx={{
        width: "100%",
        textAlign: "left",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1.5,
        px: 1.5,
        py: 1.25,
        minHeight: 56,
        borderRadius: 1.5,
        border: "1px solid",
        borderColor: selected ? "#0FA3B1" : "transparent",
        bgcolor: selected ? alpha("#CDFBF0", 0.45) : "transparent",
        transition: "background-color 100ms ease-in-out, border-color 100ms ease-in-out",
        "&:hover": {
          bgcolor: selected ? alpha("#CDFBF0", 0.55) : alpha("#DDE9F2", 0.45),
        },
        "&:focus-visible": {
          outline: "2px solid #07617F",
          outlineOffset: -2,
        },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0, flex: 1 }}>
        <Box
          sx={{
            width: 44,
            height: 40,
            borderRadius: 1,
            bgcolor: "#DDE9F2",
            border: "1px solid",
            borderColor: "divider",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {loaded ? (
            <Box
              component="span"
              sx={{
                fontFamily: getSpecimenCssFamily(entry.slug),
                fontSize: "1.25rem",
                lineHeight: 1,
                color: "#212E4D",
              }}
            >
              Aa
            </Box>
          ) : (
            <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.65rem" }}>
              {failed ? "..." : "Aa"}
            </Typography>
          )}
        </Box>

        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap">
            <Typography variant="body2" fontWeight={700} color="text.primary" noWrap>
              {entry.family}
            </Typography>
            {entry.family === DEFAULT_DOCUMENT_FONT && (
              <Chip
                size="small"
                label={messages.fontSelector.defaultBadge}
                sx={{
                  height: 20,
                  fontSize: "0.7rem",
                  bgcolor: "#CDFBF0",
                  color: "#023354",
                  fontWeight: 600,
                }}
              />
            )}
            {entry.reference && (
              <Typography variant="caption" color="text.secondary" noWrap>
                ({messages.fontSelector.referencePrefix} {entry.reference})
              </Typography>
            )}
          </Stack>
          <Typography variant="caption" color="text.secondary" display="block" noWrap>
            {loaded ? description : `${description} (${messages.fontSelector.loadingSpecimen})`}
          </Typography>
        </Box>
      </Stack>

      {selected && <Check sx={{ color: "#07617F", fontSize: 20, flexShrink: 0 }} />}
    </ButtonBase>
  );
}

export default function DocumentFontSelector({
  value,
  lang,
  onChange,
  loading = false,
  error = null,
}: DocumentFontSelectorProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [triggerLoaded, setTriggerLoaded] = useState(() => isSpecimenLoaded(value));
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listId = useId();
  const messages = getMessages(lang);

  const enabledFonts = useMemo(() => getEnabledFonts(), []);
  const activeEntry = getFontEntry(value);

  useEffect(() => {
    let cancelled = false;
    setTriggerLoaded(isSpecimenLoaded(value));
    if (!isSpecimenLoaded(value) && activeEntry?.enabled) {
      loadSpecimenFontFace(value)
        .then(() => {
          if (!cancelled) setTriggerLoaded(true);
        })
        .catch(() => {
          // Keep explicit fallback state on specimen load failure.
        });
    }
    return () => {
      cancelled = true;
    };
  }, [value, activeEntry]);

  const filteredFonts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return enabledFonts.filter((font) => {
      if (category !== "all" && font.category !== category) return false;
      if (!query) return true;
      const inName = font.family.toLowerCase().includes(query);
      const inRef = font.reference?.toLowerCase().includes(query) ?? false;
      const inDesc =
        font.descriptionId.toLowerCase().includes(query) ||
        font.descriptionEn.toLowerCase().includes(query);
      return inName || inRef || inDesc;
    });
  }, [enabledFonts, category, search]);

  const open = Boolean(anchorEl);

  const handleClose = () => {
    setAnchorEl(null);
    setSearch("");
    window.setTimeout(() => {
      triggerRef.current?.focus();
    }, 0);
  };

  const handleSelect = (family: DocumentFont) => {
    onChange(family);
    handleClose();
  };

  const selectorContent = (
    <Stack spacing={1.5} sx={{ p: isMobile ? 0 : 2, width: isMobile ? "100%" : 390 }}>
      <TextField
        size="small"
        fullWidth
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={messages.fontSelector.searchPlaceholder}
        inputProps={{
          "aria-label": messages.fontSelector.searchAriaLabel,
        }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search fontSize="small" sx={{ color: "text.secondary" }} />
            </InputAdornment>
          ),
        }}
      />

      <Stack direction="row" spacing={1} role="group" aria-label={messages.fontSelector.label}>
        {(
          [
            { id: "all", label: messages.fontSelector.filterAll },
            { id: "sans-serif", label: messages.fontSelector.filterSans },
            { id: "serif", label: messages.fontSelector.filterSerif },
          ] as const
        ).map((tab) => {
          const active = category === tab.id;
          return (
            <Chip
              key={tab.id}
              label={tab.label}
              onClick={() => setCategory(tab.id)}
              variant={active ? "filled" : "outlined"}
              sx={{
                minHeight: 34,
                bgcolor: active ? "#07617F" : "transparent",
                color: active ? "#FFFFFF" : "text.primary",
                borderColor: active ? "#07617F" : "divider",
                "&:hover": {
                  bgcolor: active ? "#023354" : alpha("#DDE9F2", 0.5),
                },
              }}
            />
          );
        })}
      </Stack>

      <Box
        role="listbox"
        aria-label={messages.fontSelector.label}
        sx={{
          maxHeight: isMobile ? "55vh" : 320,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 0.5,
          pr: 0.5,
        }}
      >
        {filteredFonts.length === 0 ? (
          <Box sx={{ py: 3, px: 2, textAlign: "center" }}>
            <Typography variant="body2" color="text.secondary">
              {messages.fontSelector.emptyResults}
            </Typography>
          </Box>
        ) : (
          filteredFonts.map((font) => (
            <FontRow
              key={font.family}
              entry={font}
              selected={font.family === value}
              lang={lang}
              onSelect={handleSelect}
            />
          ))
        )}
      </Box>
    </Stack>
  );

  return (
    <Box>
      <FieldLabelWithGuidance fieldKey="font" lang={lang} htmlFor={listId} />

      <ButtonBase
        id={listId}
        ref={triggerRef}
        type="button"
        onClick={() => setAnchorEl(triggerRef.current)}
        aria-haspopup="listbox"
        aria-expanded={open}
        sx={{
          width: "100%",
          minHeight: 52,
          px: 1.5,
          py: 1,
          borderRadius: 1,
          border: "1px solid",
          borderColor: open ? "#07617F" : "divider",
          bgcolor: "#EEF4F8",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          textAlign: "left",
          "&:hover": {
            borderColor: "#0FA3B1",
          },
          "&:focus-visible": {
            outline: "2px solid #07617F",
            outlineOffset: 2,
          },
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5} sx={{ minWidth: 0 }}>
          <Box
            sx={{
              width: 38,
              height: 34,
              borderRadius: 1,
              bgcolor: alpha("#DDE9F2", 0.4),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Box
              component="span"
              sx={{
                fontFamily:
                  triggerLoaded && activeEntry
                    ? getSpecimenCssFamily(activeEntry.slug)
                    : "inherit",
                fontSize: "1.1rem",
                lineHeight: 1,
                color: "#212E4D",
              }}
            >
              Aa
            </Box>
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={700} color="text.primary" noWrap>
              {value}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap display="block">
              {loading
                ? messages.fontSelector.loadingFont
                : activeEntry?.reference
                  ? `${messages.fontSelector.referencePrefix} ${activeEntry.reference}`
                  : activeEntry
                    ? lang === "id"
                      ? activeEntry.descriptionId
                      : activeEntry.descriptionEn
                    : ""}
            </Typography>
          </Box>
        </Stack>
        <KeyboardArrowDown sx={{ color: "text.secondary", flexShrink: 0 }} />
      </ButtonBase>

      {error && (
        <Alert severity="error" sx={{ mt: 1 }}>
          {error}
        </Alert>
      )}

      {isMobile ? (
        <Dialog
          open={open}
          onClose={handleClose}
          fullWidth
          maxWidth="xs"
          aria-labelledby={`${listId}-dialog-title`}
        >
          <DialogTitle
            id={`${listId}-dialog-title`}
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              pb: 1,
            }}
          >
            <Typography variant="subtitle1" component="span" fontWeight={700}>
              {messages.fontSelector.label}
            </Typography>
            <IconButton
              onClick={handleClose}
              aria-label={messages.fontSelector.closeSelector}
              sx={{ minWidth: 44, minHeight: 44 }}
            >
              <Close />
            </IconButton>
          </DialogTitle>
          <DialogContent dividers>{selectorContent}</DialogContent>
        </Dialog>
      ) : (
        <Popover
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
              mt: 0.5,
            },
          }}
        >
          {selectorContent}
        </Popover>
      )}
    </Box>
  );
}
