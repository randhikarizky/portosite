import { Box, Button, IconButton, Stack, TextField, Typography } from "@mui/material";
import { Add, ArrowDownward, ArrowUpward, DeleteOutline } from "@mui/icons-material";
import { FIELD_LIMITS, type Lang } from "../../domain/resume.types";
import type { FieldGuidanceKey } from "../../guidance/fieldGuidanceRegistry";
import { getMessages } from "../../localization/messages";
import FieldLabelWithGuidance from "./FieldLabelWithGuidance";

interface StringListEditorProps {
  lang: Lang;
  fieldKey: FieldGuidanceKey;
  values: string[];
  onChange: (next: string[]) => void;
  addLabel?: string;
  multiline?: boolean;
  maxLength?: number;
  allowReorder?: boolean;
  onRequestDeletePopulated?: (onConfirm: () => void) => void;
}

export default function StringListEditor({
  lang,
  fieldKey,
  values,
  onChange,
  addLabel,
  multiline = false,
  maxLength = FIELD_LIMITS.bullet,
  allowReorder = true,
  onRequestDeletePopulated,
}: StringListEditorProps) {
  const messages = getMessages(lang);
  const safeValues = Array.isArray(values) ? values : [];

  const handleUpdate = (index: number, nextValue: string) => {
    const copy = [...safeValues];
    copy[index] = nextValue;
    onChange(copy);
  };

  const handleAdd = () => {
    if (safeValues.length >= FIELD_LIMITS.listEntries) return;
    onChange([...safeValues, ""]);
  };

  const handleRemove = (index: number) => {
    const doRemove = () => {
      onChange(safeValues.filter((_, idx) => idx !== index));
    };
    if (safeValues[index]?.trim() && onRequestDeletePopulated) {
      onRequestDeletePopulated(doRemove);
    } else {
      doRemove();
    }
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= safeValues.length) return;
    const copy = [...safeValues];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  };

  return (
    <Box>
      <FieldLabelWithGuidance fieldKey={fieldKey} lang={lang} />
      <Stack spacing={1}>
        {safeValues.length === 0 ? (
          <Typography variant="caption" color="text.secondary">
            {messages.studio.noEntriesYet}
          </Typography>
        ) : (
          safeValues.map((val, idx) => (
            <Stack key={idx} direction="row" spacing={0.75} alignItems="flex-start">
              <TextField
                size="small"
                fullWidth
                multiline={multiline}
                minRows={multiline ? 2 : undefined}
                value={val}
                onChange={(e) => handleUpdate(idx, e.target.value)}
                inputProps={{
                  maxLength,
                  spellCheck: true,
                  "aria-label": `${fieldKey} ${idx + 1}`,
                }}
              />
              {allowReorder && safeValues.length > 1 && (
                <Stack direction="row" spacing={0.25}>
                  <IconButton
                    size="small"
                    disabled={idx === 0}
                    onClick={() => handleMove(idx, -1)}
                    aria-label={messages.studio.moveUp}
                    sx={{ minWidth: 36, minHeight: 36 }}
                  >
                    <ArrowUpward fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    disabled={idx === safeValues.length - 1}
                    onClick={() => handleMove(idx, 1)}
                    aria-label={messages.studio.moveDown}
                    sx={{ minWidth: 36, minHeight: 36 }}
                  >
                    <ArrowDownward fontSize="small" />
                  </IconButton>
                </Stack>
              )}
              <IconButton
                size="small"
                onClick={() => handleRemove(idx)}
                aria-label={messages.studio.removeEntry}
                sx={{ minWidth: 36, minHeight: 36, color: "#B71A11" }}
              >
                <DeleteOutline fontSize="small" />
              </IconButton>
            </Stack>
          ))
        )}

        <Box>
          <Button
            type="button"
            size="small"
            variant="outlined"
            startIcon={<Add fontSize="small" />}
            onClick={handleAdd}
            disabled={safeValues.length >= FIELD_LIMITS.listEntries}
            sx={{
              minHeight: 38,
              color: "#07617F",
              borderColor: "#07617F",
            }}
          >
            {addLabel ?? messages.studio.addItem}
          </Button>
        </Box>
      </Stack>
    </Box>
  );
}
