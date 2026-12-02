import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
  alpha,
} from "@mui/material";
import {
  Add,
  ArrowDownward,
  ArrowUpward,
  DeleteOutline,
  ExpandMore,
  VisibilityOffOutlined,
  VisibilityOutlined,
} from "@mui/icons-material";
import {
  Controller,
  useFieldArray,
  type Control,
  type UseFormSetValue,
  type UseFormWatch,
} from "react-hook-form";
import {
  CAREER_LEVEL_ORDER,
  CAREER_MODELS,
  type SectionDefinition,
} from "../../constants/careerModels";
import {
  FIELD_LIMITS,
  SETTINGS_BOUNDS,
  createEmptyAchievement,
  createEmptyCertification,
  createEmptyEducation,
  createEmptyExperience,
  createEmptyOrganization,
  createEmptyProject,
  createEmptyProjectReference,
  createEmptySkillGroup,
  type CareerLevel,
  type DocumentFont,
  type Lang,
  type PaperSize,
  type ResumeData,
  type ResumeSectionId,
} from "../../domain/resume.types";
import { getMessages } from "../../localization/messages";
import DocumentFontSelector from "./DocumentFontSelector";
import FieldLabelWithGuidance from "./FieldLabelWithGuidance";
import StringListEditor from "./StringListEditor";

interface EditorSectionsProps {
  control: Control<ResumeData>;
  watch: UseFormWatch<ResumeData>;
  setValue: UseFormSetValue<ResumeData>;
  lang: Lang;
  careerLevel: CareerLevel;
  expandedSection: string;
  onExpandSection: (sectionId: string) => void;
  modelSwitchedWarning: boolean;
  onCareerLevelChange: (next: CareerLevel) => void;
  onLanguageChange: (next: Lang) => void;
  fontLoading: boolean;
  fontError: string | null;
  onFontChange: (font: DocumentFont) => void;
  onRequestDeletePopulated: (onConfirm: () => void) => void;
}

function isObjectPopulated(obj: Record<string, unknown>): boolean {
  for (const [k, v] of Object.entries(obj)) {
    if (k === "id" || k === "isCurrent") continue;
    if (typeof v === "string" && v.trim().length > 0) return true;
    if (typeof v === "number") return true;
    if (Array.isArray(v) && v.some((x) => (typeof x === "string" ? x.trim().length > 0 : isObjectPopulated(x as Record<string, unknown>)))) {
      return true;
    }
  }
  return false;
}

export default function EditorSections({
  control,
  watch,
  setValue,
  lang,
  careerLevel,
  expandedSection,
  onExpandSection,
  modelSwitchedWarning,
  onCareerLevelChange,
  onLanguageChange,
  fontLoading,
  fontError,
  onFontChange,
  onRequestDeletePopulated,
}: EditorSectionsProps) {
  const messages = getMessages(lang);
  const modelConfig = CAREER_MODELS[careerLevel];
  const hiddenSections = watch("hiddenSections") ?? [];
  const docSettings = watch("documentSettings");

  const workArray = useFieldArray({ control, name: "workExperience", keyName: "_rhfId" });
  const internshipArray = useFieldArray({ control, name: "internshipExperience", keyName: "_rhfId" });
  const educationArray = useFieldArray({ control, name: "education", keyName: "_rhfId" });
  const projectsArray = useFieldArray({ control, name: "selectedProjects", keyName: "_rhfId" });
  const orgsArray = useFieldArray({ control, name: "organizationalExperience", keyName: "_rhfId" });
  const skillsArray = useFieldArray({ control, name: "skills", keyName: "_rhfId" });
  const selectedAchArray = useFieldArray({ control, name: "selectedAchievements", keyName: "_rhfId" });
  const strategicAchArray = useFieldArray({ control, name: "strategicAchievements", keyName: "_rhfId" });
  const certsArray = useFieldArray({ control, name: "certifications", keyName: "_rhfId" });

  const toggleHideSection = (sectionId: ResumeSectionId) => {
    const exists = hiddenSections.includes(sectionId);
    const next = exists
      ? hiddenSections.filter((id) => id !== sectionId)
      : [...hiddenSections, sectionId];
    setValue("hiddenSections", next, { shouldDirty: true });
  };

  const confirmAndRemove = (
    item: Record<string, unknown>,
    removeFn: () => void
  ) => {
    if (isObjectPopulated(item)) {
      onRequestDeletePopulated(removeFn);
    } else {
      removeFn();
    }
  };

  const renderExperienceList = (
    fieldName: "workExperience" | "internshipExperience",
    arrayApi: typeof workArray | typeof internshipArray
  ) => {
    const items = watch(fieldName) ?? [];
    return (
      <Stack spacing={2}>
        <Typography variant="caption" color="text.secondary">
          {messages.studio.chronologicalHint}
        </Typography>

        {arrayApi.fields.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            {messages.studio.noEntriesYet}
          </Typography>
        )}

        {arrayApi.fields.map((field, idx) => {
          const isCurrent = Boolean(items[idx]?.isCurrent);
          const projRefs = items[idx]?.projects ?? [];

          return (
            <Paper
              key={field.id}
              variant="outlined"
              sx={{ p: 2, borderRadius: 1.5, bgcolor: alpha("#DDE9F2", 0.45) }}
            >
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                <Typography variant="subtitle2" color="text.primary">
                  #{idx + 1} {items[idx]?.jobTitle || items[idx]?.companyName || ""}
                </Typography>
                <IconButton
                  size="small"
                  aria-label={messages.studio.removeEntry}
                  onClick={() =>
                    confirmAndRemove(
                      (items[idx] ?? {}) as unknown as Record<string, unknown>,
                      () => arrayApi.remove(idx)
                    )
                  }
                  sx={{ color: "#B71A11", minWidth: 36, minHeight: 36 }}
                >
                  <DeleteOutline fontSize="small" />
                </IconButton>
              </Stack>

              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <FieldLabelWithGuidance fieldKey="companyName" lang={lang} required />
                  <Controller
                    control={control}
                    name={`${fieldName}.${idx}.companyName`}
                    render={({ field: f }) => (
                      <TextField
                        {...f}
                        size="small"
                        fullWidth
                        inputProps={{ maxLength: FIELD_LIMITS.shortField, spellCheck: true }}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FieldLabelWithGuidance fieldKey="jobTitle" lang={lang} required />
                  <Controller
                    control={control}
                    name={`${fieldName}.${idx}.jobTitle`}
                    render={({ field: f }) => (
                      <TextField
                        {...f}
                        size="small"
                        fullWidth
                        inputProps={{ maxLength: FIELD_LIMITS.shortField, spellCheck: true }}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FieldLabelWithGuidance fieldKey="location" lang={lang} />
                  <Controller
                    control={control}
                    name={`${fieldName}.${idx}.location`}
                    render={({ field: f }) => (
                      <TextField
                        {...f}
                        size="small"
                        fullWidth
                        inputProps={{ maxLength: FIELD_LIMITS.shortField }}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <FieldLabelWithGuidance fieldKey="startDate" lang={lang} required />
                  <Controller
                    control={control}
                    name={`${fieldName}.${idx}.startDate`}
                    render={({ field: f }) => (
                      <TextField
                        {...f}
                        size="small"
                        fullWidth
                        placeholder="YYYY-MM"
                        inputProps={{ maxLength: 10 }}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={6} sm={3}>
                  <FieldLabelWithGuidance fieldKey="endDate" lang={lang} />
                  <Controller
                    control={control}
                    name={`${fieldName}.${idx}.endDate`}
                    render={({ field: f }) => (
                      <TextField
                        {...f}
                        value={f.value ?? ""}
                        onChange={(e) => f.onChange(e.target.value || null)}
                        disabled={isCurrent}
                        size="small"
                        fullWidth
                        placeholder="YYYY-MM"
                        inputProps={{ maxLength: 10 }}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12}>
                  <Stack direction="row" alignItems="center" spacing={0.5}>
                    <Controller
                      control={control}
                      name={`${fieldName}.${idx}.isCurrent`}
                      render={({ field: f }) => (
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={Boolean(f.value)}
                              onChange={(e) => {
                                f.onChange(e.target.checked);
                                if (e.target.checked) {
                                  setValue(`${fieldName}.${idx}.endDate`, null, { shouldDirty: true });
                                }
                              }}
                              sx={{ color: "#07617F", "&.Mui-checked": { color: "#07617F" } }}
                            />
                          }
                          label={<FieldLabelWithGuidance fieldKey="isCurrent" lang={lang} />}
                        />
                      )}
                    />
                  </Stack>
                </Grid>

                <Grid item xs={12}>
                  <StringListEditor
                    lang={lang}
                    fieldKey="responsibilities"
                    values={items[idx]?.responsibilities ?? []}
                    onChange={(next) =>
                      setValue(`${fieldName}.${idx}.responsibilities`, next, { shouldDirty: true })
                    }
                    addLabel={messages.studio.addBullet}
                    multiline
                    onRequestDeletePopulated={onRequestDeletePopulated}
                  />
                </Grid>

                <Grid item xs={12}>
                  <StringListEditor
                    lang={lang}
                    fieldKey="achievements"
                    values={items[idx]?.achievements ?? []}
                    onChange={(next) =>
                      setValue(`${fieldName}.${idx}.achievements`, next, { shouldDirty: true })
                    }
                    addLabel={messages.studio.addBullet}
                    multiline
                    onRequestDeletePopulated={onRequestDeletePopulated}
                  />
                </Grid>

                <Grid item xs={12}>
                  <StringListEditor
                    lang={lang}
                    fieldKey="toolsAndTechnologies"
                    values={items[idx]?.toolsAndTechnologies ?? []}
                    onChange={(next) =>
                      setValue(`${fieldName}.${idx}.toolsAndTechnologies`, next, { shouldDirty: true })
                    }
                    maxLength={FIELD_LIMITS.shortField}
                    onRequestDeletePopulated={onRequestDeletePopulated}
                  />
                </Grid>

                <Grid item xs={12}>
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" sx={{ mb: 1 }}>
                    {messages.studio.projectsLabel}
                  </Typography>
                  <Stack spacing={1}>
                    {projRefs.map((refItem, refIdx) => (
                      <Grid container spacing={1} key={refItem.id} alignItems="flex-end">
                        <Grid item xs={12} sm={5}>
                          <FieldLabelWithGuidance fieldKey="name" lang={lang} />
                          <TextField
                            size="small"
                            fullWidth
                            value={refItem.name}
                            onChange={(e) => {
                              const next = [...projRefs];
                              next[refIdx] = { ...next[refIdx], name: e.target.value };
                              setValue(`${fieldName}.${idx}.projects`, next, { shouldDirty: true });
                            }}
                          />
                        </Grid>
                        <Grid item xs={10} sm={6}>
                          <FieldLabelWithGuidance fieldKey="url" lang={lang} />
                          <TextField
                            size="small"
                            fullWidth
                            value={refItem.url}
                            onChange={(e) => {
                              const next = [...projRefs];
                              next[refIdx] = { ...next[refIdx], url: e.target.value };
                              setValue(`${fieldName}.${idx}.projects`, next, { shouldDirty: true });
                            }}
                          />
                        </Grid>
                        <Grid item xs={2} sm={1}>
                          <IconButton
                            size="small"
                            aria-label={messages.studio.removeEntry}
                            onClick={() => {
                              const next = projRefs.filter((_, i) => i !== refIdx);
                              setValue(`${fieldName}.${idx}.projects`, next, { shouldDirty: true });
                            }}
                            sx={{ color: "#B71A11", minWidth: 36, minHeight: 36 }}
                          >
                            <DeleteOutline fontSize="small" />
                          </IconButton>
                        </Grid>
                      </Grid>
                    ))}
                    <Box>
                      <Button
                        type="button"
                        size="small"
                        variant="outlined"
                        startIcon={<Add fontSize="small" />}
                        onClick={() => {
                          setValue(
                            `${fieldName}.${idx}.projects`,
                            [...projRefs, createEmptyProjectReference()],
                            { shouldDirty: true }
                          );
                        }}
                        sx={{ minHeight: 36, color: "#07617F", borderColor: "#07617F" }}
                      >
                        {messages.studio.addProjectRef}
                      </Button>
                    </Box>
                  </Stack>
                </Grid>
              </Grid>
            </Paper>
          );
        })}

        <Box>
          <Button
            type="button"
            variant="outlined"
            startIcon={<Add />}
            onClick={() => arrayApi.append(createEmptyExperience())}
            disabled={arrayApi.fields.length >= FIELD_LIMITS.listEntries}
            sx={{ minHeight: 44, color: "#07617F", borderColor: "#07617F" }}
          >
            {messages.studio.addEntry}
          </Button>
        </Box>
      </Stack>
    );
  };

  const renderSectionBody = (sec: SectionDefinition) => {
    switch (sec.id) {
      case "personalInformation":
        return (
          <Grid container spacing={1.5}>
            {(
              [
                { name: "fullName", required: true },
                { name: "professionalTitle", required: true },
                { name: "email", required: true },
                { name: "phone", required: true },
                { name: "location", required: false },
                { name: "linkedin", required: false },
                { name: "website", required: false },
                { name: "portfolio", required: false },
              ] as const
            ).map((f) => (
              <Grid item xs={12} sm={6} key={f.name}>
                <FieldLabelWithGuidance
                  fieldKey={f.name}
                  lang={lang}
                  htmlFor={`field-contact-${f.name}`}
                  required={f.required}
                />
                <Controller
                  control={control}
                  name={`personalInformation.${f.name}`}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      id={`field-contact-${f.name}`}
                      size="small"
                      fullWidth
                      inputProps={{
                        maxLength:
                          f.name === "linkedin" ||
                          f.name === "website" ||
                          f.name === "portfolio"
                            ? FIELD_LIMITS.url
                            : FIELD_LIMITS.shortField,
                        spellCheck: f.name === "professionalTitle" || f.name === "location",
                      }}
                    />
                  )}
                />
              </Grid>
            ))}
          </Grid>
        );

      case "summary":
        return (
          <Box>
            <FieldLabelWithGuidance
              fieldKey={modelConfig.summaryGuidanceKey}
              lang={lang}
              htmlFor="field-summary"
              required
            />
            <Controller
              control={control}
              name="summary"
              render={({ field }) => (
                <TextField
                  {...field}
                  id="field-summary"
                  multiline
                  minRows={4}
                  fullWidth
                  inputProps={{
                    maxLength: FIELD_LIMITS.textField,
                    spellCheck: true,
                  }}
                />
              )}
            />
          </Box>
        );

      case "workExperience":
        return renderExperienceList("workExperience", workArray);

      case "internshipExperience":
        return renderExperienceList("internshipExperience", internshipArray);

      case "education": {
        const items = watch("education") ?? [];
        return (
          <Stack spacing={2}>
            <Typography variant="caption" color="text.secondary">
              {messages.studio.chronologicalHint}
            </Typography>
            {educationArray.fields.map((field, idx) => {
              const isCurrent = Boolean(items[idx]?.isCurrent);
              return (
                <Paper
                  key={field.id}
                  variant="outlined"
                  sx={{ p: 2, borderRadius: 1.5, bgcolor: alpha("#DDE9F2", 0.45) }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="subtitle2">
                      #{idx + 1} {items[idx]?.institution || ""}
                    </Typography>
                    <IconButton
                      size="small"
                      aria-label={messages.studio.removeEntry}
                      onClick={() =>
                        confirmAndRemove(
                          (items[idx] ?? {}) as unknown as Record<string, unknown>,
                          () => educationArray.remove(idx)
                        )
                      }
                      sx={{ color: "#B71A11", minWidth: 36, minHeight: 36 }}
                    >
                      <DeleteOutline fontSize="small" />
                    </IconButton>
                  </Stack>
                  <Grid container spacing={1.5}>
                    <Grid item xs={12} sm={6}>
                      <FieldLabelWithGuidance fieldKey="institution" lang={lang} required />
                      <Controller
                        control={control}
                        name={`education.${idx}.institution`}
                        render={({ field: f }) => (
                          <TextField {...f} size="small" fullWidth inputProps={{ maxLength: FIELD_LIMITS.shortField }} />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FieldLabelWithGuidance fieldKey="degree" lang={lang} required />
                      <Controller
                        control={control}
                        name={`education.${idx}.degree`}
                        render={({ field: f }) => (
                          <TextField {...f} size="small" fullWidth inputProps={{ maxLength: FIELD_LIMITS.shortField }} />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FieldLabelWithGuidance fieldKey="fieldOfStudy" lang={lang} />
                      <Controller
                        control={control}
                        name={`education.${idx}.fieldOfStudy`}
                        render={({ field: f }) => (
                          <TextField {...f} size="small" fullWidth inputProps={{ maxLength: FIELD_LIMITS.shortField }} />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FieldLabelWithGuidance fieldKey="location" lang={lang} />
                      <Controller
                        control={control}
                        name={`education.${idx}.location`}
                        render={({ field: f }) => (
                          <TextField {...f} size="small" fullWidth inputProps={{ maxLength: FIELD_LIMITS.shortField }} />
                        )}
                      />
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <FieldLabelWithGuidance fieldKey="startDate" lang={lang} required />
                      <Controller
                        control={control}
                        name={`education.${idx}.startDate`}
                        render={({ field: f }) => (
                          <TextField {...f} size="small" fullWidth placeholder="YYYY-MM" />
                        )}
                      />
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <FieldLabelWithGuidance fieldKey="endDate" lang={lang} />
                      <Controller
                        control={control}
                        name={`education.${idx}.endDate`}
                        render={({ field: f }) => (
                          <TextField
                            {...f}
                            value={f.value ?? ""}
                            onChange={(e) => f.onChange(e.target.value || null)}
                            disabled={isCurrent}
                            size="small"
                            fullWidth
                            placeholder="YYYY-MM"
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <FieldLabelWithGuidance fieldKey="gpa" lang={lang} />
                      <Controller
                        control={control}
                        name={`education.${idx}.gpa`}
                        render={({ field: f }) => (
                          <TextField
                            type="number"
                            size="small"
                            fullWidth
                            value={f.value ?? ""}
                            onChange={(e) =>
                              f.onChange(e.target.value === "" ? null : Number(e.target.value))
                            }
                            inputProps={{ step: "0.01", min: 0 }}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={6} sm={3}>
                      <FieldLabelWithGuidance fieldKey="gpaScale" lang={lang} />
                      <Controller
                        control={control}
                        name={`education.${idx}.gpaScale`}
                        render={({ field: f }) => (
                          <TextField
                            type="number"
                            size="small"
                            fullWidth
                            value={f.value ?? ""}
                            onChange={(e) =>
                              f.onChange(e.target.value === "" ? null : Number(e.target.value))
                            }
                            inputProps={{ step: "0.1", min: 0 }}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Controller
                        control={control}
                        name={`education.${idx}.isCurrent`}
                        render={({ field: f }) => (
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={Boolean(f.value)}
                                onChange={(e) => {
                                  f.onChange(e.target.checked);
                                  if (e.target.checked) {
                                    setValue(`education.${idx}.endDate`, null, { shouldDirty: true });
                                  }
                                }}
                                sx={{ color: "#07617F", "&.Mui-checked": { color: "#07617F" } }}
                              />
                            }
                            label={<FieldLabelWithGuidance fieldKey="isCurrent" lang={lang} />}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <StringListEditor
                        lang={lang}
                        fieldKey="relevantCoursework"
                        values={items[idx]?.relevantCoursework ?? []}
                        onChange={(next) =>
                          setValue(`education.${idx}.relevantCoursework`, next, { shouldDirty: true })
                        }
                        onRequestDeletePopulated={onRequestDeletePopulated}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <StringListEditor
                        lang={lang}
                        fieldKey="academicAchievements"
                        values={items[idx]?.academicAchievements ?? []}
                        onChange={(next) =>
                          setValue(`education.${idx}.academicAchievements`, next, { shouldDirty: true })
                        }
                        multiline
                        onRequestDeletePopulated={onRequestDeletePopulated}
                      />
                    </Grid>
                  </Grid>
                </Paper>
              );
            })}
            <Box>
              <Button
                type="button"
                variant="outlined"
                startIcon={<Add />}
                onClick={() => educationArray.append(createEmptyEducation())}
                sx={{ minHeight: 44, color: "#07617F", borderColor: "#07617F" }}
              >
                {messages.studio.addEntry}
              </Button>
            </Box>
          </Stack>
        );
      }

      case "selectedProjects": {
        const items = watch("selectedProjects") ?? [];
        return (
          <Stack spacing={2}>
            {projectsArray.fields.map((field, idx) => {
              const isCurrent = Boolean(items[idx]?.isCurrent);
              return (
                <Paper
                  key={field.id}
                  variant="outlined"
                  sx={{ p: 2, borderRadius: 1.5, bgcolor: alpha("#DDE9F2", 0.45) }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="subtitle2">
                      #{idx + 1} {items[idx]?.name || ""}
                    </Typography>
                    <IconButton
                      size="small"
                      aria-label={messages.studio.removeEntry}
                      onClick={() =>
                        confirmAndRemove(
                          (items[idx] ?? {}) as unknown as Record<string, unknown>,
                          () => projectsArray.remove(idx)
                        )
                      }
                      sx={{ color: "#B71A11", minWidth: 36, minHeight: 36 }}
                    >
                      <DeleteOutline fontSize="small" />
                    </IconButton>
                  </Stack>
                  <Grid container spacing={1.5}>
                    <Grid item xs={12} sm={6}>
                      <FieldLabelWithGuidance fieldKey="name" lang={lang} required />
                      <Controller
                        control={control}
                        name={`selectedProjects.${idx}.name`}
                        render={({ field: f }) => <TextField {...f} size="small" fullWidth />}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FieldLabelWithGuidance fieldKey="role" lang={lang} />
                      <Controller
                        control={control}
                        name={`selectedProjects.${idx}.role`}
                        render={({ field: f }) => <TextField {...f} size="small" fullWidth />}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FieldLabelWithGuidance fieldKey="url" lang={lang} />
                      <Controller
                        control={control}
                        name={`selectedProjects.${idx}.url`}
                        render={({ field: f }) => <TextField {...f} size="small" fullWidth />}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <FieldLabelWithGuidance fieldKey="startDate" lang={lang} />
                      <Controller
                        control={control}
                        name={`selectedProjects.${idx}.startDate`}
                        render={({ field: f }) => (
                          <TextField {...f} size="small" fullWidth placeholder="YYYY-MM" />
                        )}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <FieldLabelWithGuidance fieldKey="endDate" lang={lang} />
                      <Controller
                        control={control}
                        name={`selectedProjects.${idx}.endDate`}
                        render={({ field: f }) => (
                          <TextField
                            {...f}
                            value={f.value ?? ""}
                            onChange={(e) => f.onChange(e.target.value || null)}
                            disabled={isCurrent}
                            size="small"
                            fullWidth
                            placeholder="YYYY-MM"
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Controller
                        control={control}
                        name={`selectedProjects.${idx}.isCurrent`}
                        render={({ field: f }) => (
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={Boolean(f.value)}
                                onChange={(e) => {
                                  f.onChange(e.target.checked);
                                  if (e.target.checked) {
                                    setValue(`selectedProjects.${idx}.endDate`, null, { shouldDirty: true });
                                  }
                                }}
                                sx={{ color: "#07617F", "&.Mui-checked": { color: "#07617F" } }}
                              />
                            }
                            label={<FieldLabelWithGuidance fieldKey="isCurrent" lang={lang} />}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <FieldLabelWithGuidance fieldKey="description" lang={lang} required />
                      <Controller
                        control={control}
                        name={`selectedProjects.${idx}.description`}
                        render={({ field: f }) => (
                          <TextField {...f} size="small" fullWidth multiline minRows={2} />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <StringListEditor
                        lang={lang}
                        fieldKey="achievements"
                        values={items[idx]?.achievements ?? []}
                        onChange={(next) =>
                          setValue(`selectedProjects.${idx}.achievements`, next, { shouldDirty: true })
                        }
                        addLabel={messages.studio.addBullet}
                        multiline
                        onRequestDeletePopulated={onRequestDeletePopulated}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <StringListEditor
                        lang={lang}
                        fieldKey="toolsAndTechnologies"
                        values={items[idx]?.toolsAndTechnologies ?? []}
                        onChange={(next) =>
                          setValue(`selectedProjects.${idx}.toolsAndTechnologies`, next, { shouldDirty: true })
                        }
                        onRequestDeletePopulated={onRequestDeletePopulated}
                      />
                    </Grid>
                  </Grid>
                </Paper>
              );
            })}
            <Box>
              <Button
                type="button"
                variant="outlined"
                startIcon={<Add />}
                onClick={() => projectsArray.append(createEmptyProject())}
                sx={{ minHeight: 44, color: "#07617F", borderColor: "#07617F" }}
              >
                {messages.studio.addEntry}
              </Button>
            </Box>
          </Stack>
        );
      }

      case "organizationalExperience": {
        const items = watch("organizationalExperience") ?? [];
        return (
          <Stack spacing={2}>
            <Typography variant="caption" color="text.secondary">
              {messages.studio.chronologicalHint}
            </Typography>
            {orgsArray.fields.map((field, idx) => {
              const isCurrent = Boolean(items[idx]?.isCurrent);
              return (
                <Paper
                  key={field.id}
                  variant="outlined"
                  sx={{ p: 2, borderRadius: 1.5, bgcolor: alpha("#DDE9F2", 0.45) }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                    <Typography variant="subtitle2">
                      #{idx + 1} {items[idx]?.organizationName || ""}
                    </Typography>
                    <IconButton
                      size="small"
                      aria-label={messages.studio.removeEntry}
                      onClick={() =>
                        confirmAndRemove(
                          (items[idx] ?? {}) as unknown as Record<string, unknown>,
                          () => orgsArray.remove(idx)
                        )
                      }
                      sx={{ color: "#B71A11", minWidth: 36, minHeight: 36 }}
                    >
                      <DeleteOutline fontSize="small" />
                    </IconButton>
                  </Stack>
                  <Grid container spacing={1.5}>
                    <Grid item xs={12} sm={6}>
                      <FieldLabelWithGuidance fieldKey="organizationName" lang={lang} required />
                      <Controller
                        control={control}
                        name={`organizationalExperience.${idx}.organizationName`}
                        render={({ field: f }) => <TextField {...f} size="small" fullWidth />}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FieldLabelWithGuidance fieldKey="role" lang={lang} required />
                      <Controller
                        control={control}
                        name={`organizationalExperience.${idx}.role`}
                        render={({ field: f }) => <TextField {...f} size="small" fullWidth />}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <FieldLabelWithGuidance fieldKey="startDate" lang={lang} required />
                      <Controller
                        control={control}
                        name={`organizationalExperience.${idx}.startDate`}
                        render={({ field: f }) => (
                          <TextField {...f} size="small" fullWidth placeholder="YYYY-MM" />
                        )}
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <FieldLabelWithGuidance fieldKey="endDate" lang={lang} />
                      <Controller
                        control={control}
                        name={`organizationalExperience.${idx}.endDate`}
                        render={({ field: f }) => (
                          <TextField
                            {...f}
                            value={f.value ?? ""}
                            onChange={(e) => f.onChange(e.target.value || null)}
                            disabled={isCurrent}
                            size="small"
                            fullWidth
                            placeholder="YYYY-MM"
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Controller
                        control={control}
                        name={`organizationalExperience.${idx}.isCurrent`}
                        render={({ field: f }) => (
                          <FormControlLabel
                            control={
                              <Checkbox
                                checked={Boolean(f.value)}
                                onChange={(e) => {
                                  f.onChange(e.target.checked);
                                  if (e.target.checked) {
                                    setValue(`organizationalExperience.${idx}.endDate`, null, { shouldDirty: true });
                                  }
                                }}
                                sx={{ color: "#07617F", "&.Mui-checked": { color: "#07617F" } }}
                              />
                            }
                            label={<FieldLabelWithGuidance fieldKey="isCurrent" lang={lang} />}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <StringListEditor
                        lang={lang}
                        fieldKey="achievements"
                        values={items[idx]?.achievements ?? []}
                        onChange={(next) =>
                          setValue(`organizationalExperience.${idx}.achievements`, next, { shouldDirty: true })
                        }
                        addLabel={messages.studio.addBullet}
                        multiline
                        onRequestDeletePopulated={onRequestDeletePopulated}
                      />
                    </Grid>
                  </Grid>
                </Paper>
              );
            })}
            <Box>
              <Button
                type="button"
                variant="outlined"
                startIcon={<Add />}
                onClick={() => orgsArray.append(createEmptyOrganization())}
                sx={{ minHeight: 44, color: "#07617F", borderColor: "#07617F" }}
              >
                {messages.studio.addEntry}
              </Button>
            </Box>
          </Stack>
        );
      }

      case "skills": {
        const items = watch("skills") ?? [];
        return (
          <Stack spacing={2}>
            {skillsArray.fields.map((field, idx) => (
              <Paper
                key={field.id}
                variant="outlined"
                sx={{ p: 2, borderRadius: 1.5, bgcolor: alpha("#DDE9F2", 0.45) }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="subtitle2">
                    #{idx + 1} {items[idx]?.category || ""}
                  </Typography>
                  <Stack direction="row" spacing={0.5}>
                    <IconButton
                      size="small"
                      disabled={idx === 0}
                      onClick={() => skillsArray.move(idx, idx - 1)}
                      aria-label={messages.studio.moveUp}
                      sx={{ minWidth: 36, minHeight: 36 }}
                    >
                      <ArrowUpward fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      disabled={idx === skillsArray.fields.length - 1}
                      onClick={() => skillsArray.move(idx, idx + 1)}
                      aria-label={messages.studio.moveDown}
                      sx={{ minWidth: 36, minHeight: 36 }}
                    >
                      <ArrowDownward fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      aria-label={messages.studio.removeEntry}
                      onClick={() =>
                        confirmAndRemove(
                          (items[idx] ?? {}) as unknown as Record<string, unknown>,
                          () => skillsArray.remove(idx)
                        )
                      }
                      sx={{ color: "#B71A11", minWidth: 36, minHeight: 36 }}
                    >
                      <DeleteOutline fontSize="small" />
                    </IconButton>
                  </Stack>
                </Stack>
                <Stack spacing={1.5}>
                  <Box>
                    <FieldLabelWithGuidance fieldKey="category" lang={lang} required />
                    <Controller
                      control={control}
                      name={`skills.${idx}.category`}
                      render={({ field: f }) => <TextField {...f} size="small" fullWidth />}
                    />
                  </Box>
                  <StringListEditor
                    lang={lang}
                    fieldKey="items"
                    values={items[idx]?.items ?? []}
                    onChange={(next) =>
                      setValue(`skills.${idx}.items`, next, { shouldDirty: true })
                    }
                    onRequestDeletePopulated={onRequestDeletePopulated}
                  />
                </Stack>
              </Paper>
            ))}
            <Box>
              <Button
                type="button"
                variant="outlined"
                startIcon={<Add />}
                onClick={() => skillsArray.append(createEmptySkillGroup())}
                sx={{ minHeight: 44, color: "#07617F", borderColor: "#07617F" }}
              >
                {messages.studio.addEntry}
              </Button>
            </Box>
          </Stack>
        );
      }

      case "coreCompetencies":
        return (
          <StringListEditor
            lang={lang}
            fieldKey="coreCompetencies"
            values={watch("coreCompetencies") ?? []}
            onChange={(next) => setValue("coreCompetencies", next, { shouldDirty: true })}
            onRequestDeletePopulated={onRequestDeletePopulated}
          />
        );

      case "leadershipCompetencies":
        return (
          <StringListEditor
            lang={lang}
            fieldKey="leadershipCompetencies"
            values={watch("leadershipCompetencies") ?? []}
            onChange={(next) => setValue("leadershipCompetencies", next, { shouldDirty: true })}
            onRequestDeletePopulated={onRequestDeletePopulated}
          />
        );

      case "selectedAchievements":
      case "strategicAchievements": {
        const fieldName = sec.id;
        const api =
          sec.id === "selectedAchievements" ? selectedAchArray : strategicAchArray;
        const items = watch(fieldName) ?? [];
        return (
          <Stack spacing={2}>
            {api.fields.map((field, idx) => (
              <Paper
                key={field.id}
                variant="outlined"
                sx={{ p: 2, borderRadius: 1.5, bgcolor: alpha("#DDE9F2", 0.45) }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                  <Typography variant="subtitle2">
                    #{idx + 1} {items[idx]?.title || ""}
                  </Typography>
                  <Stack direction="row" spacing={0.5}>
                    <IconButton
                      size="small"
                      disabled={idx === 0}
                      onClick={() => api.move(idx, idx - 1)}
                      aria-label={messages.studio.moveUp}
                      sx={{ minWidth: 36, minHeight: 36 }}
                    >
                      <ArrowUpward fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      disabled={idx === api.fields.length - 1}
                      onClick={() => api.move(idx, idx + 1)}
                      aria-label={messages.studio.moveDown}
                      sx={{ minWidth: 36, minHeight: 36 }}
                    >
                      <ArrowDownward fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      aria-label={messages.studio.removeEntry}
                      onClick={() =>
                        confirmAndRemove(
                          (items[idx] ?? {}) as unknown as Record<string, unknown>,
                          () => api.remove(idx)
                        )
                      }
                      sx={{ color: "#B71A11", minWidth: 36, minHeight: 36 }}
                    >
                      <DeleteOutline fontSize="small" />
                    </IconButton>
                  </Stack>
                </Stack>
                <Stack spacing={1.5}>
                  <Box>
                    <FieldLabelWithGuidance fieldKey="title" lang={lang} required />
                    <Controller
                      control={control}
                      name={`${fieldName}.${idx}.title`}
                      render={({ field: f }) => <TextField {...f} size="small" fullWidth />}
                    />
                  </Box>
                  <Box>
                    <FieldLabelWithGuidance fieldKey="description" lang={lang} required />
                    <Controller
                      control={control}
                      name={`${fieldName}.${idx}.description`}
                      render={({ field: f }) => (
                        <TextField {...f} size="small" fullWidth multiline minRows={2} />
                      )}
                    />
                  </Box>
                </Stack>
              </Paper>
            ))}
            <Box>
              <Button
                type="button"
                variant="outlined"
                startIcon={<Add />}
                onClick={() => api.append(createEmptyAchievement())}
                sx={{ minHeight: 44, color: "#07617F", borderColor: "#07617F" }}
              >
                {messages.studio.addEntry}
              </Button>
            </Box>
          </Stack>
        );
      }

      case "certifications": {
        const items = watch("certifications") ?? [];
        return (
          <Stack spacing={2}>
            {certsArray.fields.map((field, idx) => (
              <Paper
                key={field.id}
                variant="outlined"
                sx={{ p: 2, borderRadius: 1.5, bgcolor: alpha("#DDE9F2", 0.45) }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                  <Typography variant="subtitle2">
                    #{idx + 1} {items[idx]?.name || ""}
                  </Typography>
                  <IconButton
                    size="small"
                    aria-label={messages.studio.removeEntry}
                    onClick={() =>
                      confirmAndRemove(
                        (items[idx] ?? {}) as unknown as Record<string, unknown>,
                        () => certsArray.remove(idx)
                      )
                    }
                    sx={{ color: "#B71A11", minWidth: 36, minHeight: 36 }}
                  >
                    <DeleteOutline fontSize="small" />
                  </IconButton>
                </Stack>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}>
                    <FieldLabelWithGuidance fieldKey="name" lang={lang} required />
                    <Controller
                      control={control}
                      name={`certifications.${idx}.name`}
                      render={({ field: f }) => <TextField {...f} size="small" fullWidth />}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FieldLabelWithGuidance fieldKey="issuer" lang={lang} required />
                    <Controller
                      control={control}
                      name={`certifications.${idx}.issuer`}
                      render={({ field: f }) => <TextField {...f} size="small" fullWidth />}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <FieldLabelWithGuidance fieldKey="issueDate" lang={lang} required />
                    <Controller
                      control={control}
                      name={`certifications.${idx}.issueDate`}
                      render={({ field: f }) => (
                        <TextField {...f} size="small" fullWidth placeholder="YYYY-MM" />
                      )}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <FieldLabelWithGuidance fieldKey="expiryDate" lang={lang} />
                    <Controller
                      control={control}
                      name={`certifications.${idx}.expiryDate`}
                      render={({ field: f }) => (
                        <TextField
                          {...f}
                          value={f.value ?? ""}
                          onChange={(e) => f.onChange(e.target.value || null)}
                          size="small"
                          fullWidth
                          placeholder="YYYY-MM"
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FieldLabelWithGuidance fieldKey="credentialId" lang={lang} />
                    <Controller
                      control={control}
                      name={`certifications.${idx}.credentialId`}
                      render={({ field: f }) => <TextField {...f} size="small" fullWidth />}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FieldLabelWithGuidance fieldKey="url" lang={lang} />
                    <Controller
                      control={control}
                      name={`certifications.${idx}.url`}
                      render={({ field: f }) => <TextField {...f} size="small" fullWidth />}
                    />
                  </Grid>
                </Grid>
              </Paper>
            ))}
            <Box>
              <Button
                type="button"
                variant="outlined"
                startIcon={<Add />}
                onClick={() => certsArray.append(createEmptyCertification())}
                sx={{ minHeight: 44, color: "#07617F", borderColor: "#07617F" }}
              >
                {messages.studio.addEntry}
              </Button>
            </Box>
          </Stack>
        );
      }
    }
  };

  return (
    <Stack spacing={1.5} sx={{ p: 2 }}>
      {modelSwitchedWarning && (
        <Alert severity="info">{messages.studio.modelSwitchWarning}</Alert>
      )}

      {modelConfig.sections.map((sec) => {
        const isHidden = hiddenSections.includes(sec.id);
        const expanded = expandedSection === sec.id;
        return (
          <Accordion
            key={sec.id}
            id={`section-${sec.id}`}
            expanded={expanded}
            onChange={() => onExpandSection(expanded ? "" : sec.id)}
            disableGutters
            variant="outlined"
            sx={{
              borderRadius: "12px !important",
              "&:before": { display: "none" },
              overflow: "hidden",
              borderColor: expanded ? "#0FA3B1" : "divider",
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMore />}
              sx={{
                minHeight: 56,
                bgcolor: isHidden ? alpha("#DDE9F2", 0.65) : "#EEF4F8",
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={1}
                sx={{ width: "100%", pr: 1 }}
              >
                <Typography variant="subtitle1" fontWeight={700} color="text.primary">
                  {messages.headings[sec.headingKey]}
                </Typography>
                <Stack direction="row" spacing={0.75} alignItems="center">
                  {isHidden ? (
                    <Chip size="small" label={messages.studio.hiddenBadge} />
                  ) : sec.recommended ? (
                    <Chip
                      size="small"
                      label={messages.studio.recommendedBadge}
                      sx={{ bgcolor: "#CDFBF0", color: "#023354", fontWeight: 600 }}
                    />
                  ) : (
                    <Chip size="small" variant="outlined" label={messages.studio.optionalBadge} />
                  )}
                </Stack>
              </Stack>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 1, pb: 2.5 }}>
              {sec.hideable && (
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                  sx={{ mb: 2, pb: 1, borderBottom: "1px solid", borderColor: "divider" }}
                >
                  <FieldLabelWithGuidance fieldKey="hiddenSections" lang={lang} />
                  <Button
                    type="button"
                    size="small"
                    variant="text"
                    startIcon={
                      isHidden ? (
                        <VisibilityOutlined fontSize="small" />
                      ) : (
                        <VisibilityOffOutlined fontSize="small" />
                      )
                    }
                    onClick={() => toggleHideSection(sec.id)}
                    sx={{ color: "#07617F", minHeight: 36 }}
                  >
                    {isHidden ? messages.studio.showSection : messages.studio.hideSection}
                  </Button>
                </Stack>
              )}
              {renderSectionBody(sec)}
            </AccordionDetails>
          </Accordion>
        );
      })}

      {/* Target Job Description (Optional) */}
      <Accordion
        id="section-targetJobDescription"
        expanded={expandedSection === "targetJobDescription"}
        onChange={() =>
          onExpandSection(
            expandedSection === "targetJobDescription" ? "" : "targetJobDescription"
          )
        }
        disableGutters
        variant="outlined"
        sx={{
          borderRadius: "12px !important",
          "&:before": { display: "none" },
          overflow: "hidden",
        }}
      >
        <AccordionSummary expandIcon={<ExpandMore />} sx={{ minHeight: 56 }}>
          <Typography variant="subtitle1" fontWeight={700} color="text.primary">
            {messages.studio.targetJdTitle}
          </Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ pt: 1, pb: 2.5 }}>
          <FieldLabelWithGuidance
            fieldKey="targetJobDescription"
            lang={lang}
            htmlFor="field-target-jd"
          />
          <Controller
            control={control}
            name="targetJobDescription"
            render={({ field }) => (
              <TextField
                {...field}
                id="field-target-jd"
                multiline
                minRows={4}
                fullWidth
                inputProps={{ maxLength: FIELD_LIMITS.jobDescription }}
              />
            )}
          />
        </AccordionDetails>
      </Accordion>

      {/* Document Settings always follows all content accordions */}
      <Accordion
        id="section-documentSettings"
        expanded={expandedSection === "documentSettings"}
        onChange={() =>
          onExpandSection(
            expandedSection === "documentSettings" ? "" : "documentSettings"
          )
        }
        disableGutters
        variant="outlined"
        sx={{
          borderRadius: "12px !important",
          "&:before": { display: "none" },
          overflow: "hidden",
        }}
      >
        <AccordionSummary expandIcon={<ExpandMore />} sx={{ minHeight: 56 }}>
          <Typography variant="subtitle1" fontWeight={700} color="text.primary">
            {messages.studio.documentSettingsTitle}
          </Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ pt: 1, pb: 2.5 }}>
          <Stack spacing={2}>
            <DocumentFontSelector
              value={docSettings.font}
              lang={lang}
              onChange={onFontChange}
              loading={fontLoading}
              error={fontError}
            />

            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6}>
                <FieldLabelWithGuidance fieldKey="paper" lang={lang} htmlFor="field-paper" />
                <Select
                  id="field-paper"
                  size="small"
                  fullWidth
                  value={docSettings.paper}
                  onChange={(e) =>
                    setValue("documentSettings.paper", e.target.value as PaperSize, {
                      shouldDirty: true,
                    })
                  }
                >
                  <MenuItem value="A4">A4 (210 x 297 mm)</MenuItem>
                  <MenuItem value="LETTER">Letter (215.9 x 279.4 mm)</MenuItem>
                </Select>
              </Grid>

              <Grid item xs={6} sm={6}>
                <FieldLabelWithGuidance fieldKey="marginMm" lang={lang} htmlFor="field-marginMm" />
                <TextField
                  id="field-marginMm"
                  type="number"
                  size="small"
                  fullWidth
                  value={docSettings.marginMm}
                  onChange={(e) =>
                    setValue("documentSettings.marginMm", Number(e.target.value), {
                      shouldDirty: true,
                    })
                  }
                  inputProps={{
                    min: SETTINGS_BOUNDS.marginMm.min,
                    max: SETTINGS_BOUNDS.marginMm.max,
                    step: 1,
                  }}
                />
              </Grid>

              <Grid item xs={6} sm={4}>
                <FieldLabelWithGuidance fieldKey="bodySize" lang={lang} htmlFor="field-bodySize" />
                <TextField
                  id="field-bodySize"
                  type="number"
                  size="small"
                  fullWidth
                  value={docSettings.bodySize}
                  onChange={(e) =>
                    setValue("documentSettings.bodySize", Number(e.target.value), {
                      shouldDirty: true,
                    })
                  }
                  inputProps={{
                    min: SETTINGS_BOUNDS.bodySize.min,
                    max: SETTINGS_BOUNDS.bodySize.max,
                    step: 0.5,
                  }}
                />
              </Grid>

              <Grid item xs={6} sm={4}>
                <FieldLabelWithGuidance fieldKey="nameSize" lang={lang} htmlFor="field-nameSize" />
                <TextField
                  id="field-nameSize"
                  type="number"
                  size="small"
                  fullWidth
                  value={docSettings.nameSize}
                  onChange={(e) =>
                    setValue("documentSettings.nameSize", Number(e.target.value), {
                      shouldDirty: true,
                    })
                  }
                  inputProps={{
                    min: SETTINGS_BOUNDS.nameSize.min,
                    max: SETTINGS_BOUNDS.nameSize.max,
                    step: 1,
                  }}
                />
              </Grid>

              <Grid item xs={6} sm={4}>
                <FieldLabelWithGuidance fieldKey="headingSize" lang={lang} htmlFor="field-headingSize" />
                <TextField
                  id="field-headingSize"
                  type="number"
                  size="small"
                  fullWidth
                  value={docSettings.headingSize}
                  onChange={(e) =>
                    setValue("documentSettings.headingSize", Number(e.target.value), {
                      shouldDirty: true,
                    })
                  }
                  inputProps={{
                    min: SETTINGS_BOUNDS.headingSize.min,
                    max: SETTINGS_BOUNDS.headingSize.max,
                    step: 0.5,
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FieldLabelWithGuidance fieldKey="lineHeight" lang={lang} htmlFor="field-lineHeight" />
                <TextField
                  id="field-lineHeight"
                  type="number"
                  size="small"
                  fullWidth
                  value={docSettings.lineHeight}
                  onChange={(e) =>
                    setValue("documentSettings.lineHeight", Number(e.target.value), {
                      shouldDirty: true,
                    })
                  }
                  inputProps={{
                    min: SETTINGS_BOUNDS.lineHeight.min,
                    max: SETTINGS_BOUNDS.lineHeight.max,
                    step: 0.05,
                  }}
                />
              </Grid>
            </Grid>

            <Divider />

            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={6}>
                <FieldLabelWithGuidance fieldKey="careerLevel" lang={lang} htmlFor="field-careerLevel" />
                <Select
                  id="field-careerLevel"
                  size="small"
                  fullWidth
                  value={careerLevel}
                  onChange={(e) => onCareerLevelChange(e.target.value as CareerLevel)}
                >
                  {CAREER_LEVEL_ORDER.map((lvl) => (
                    <MenuItem key={lvl} value={lvl}>
                      {messages.careerModels[lvl].name}
                    </MenuItem>
                  ))}
                </Select>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FieldLabelWithGuidance fieldKey="language" lang={lang} htmlFor="field-language" />
                <Select
                  id="field-language"
                  size="small"
                  fullWidth
                  value={lang}
                  onChange={(e) => onLanguageChange(e.target.value as Lang)}
                >
                  <MenuItem value="id">Bahasa Indonesia (ID)</MenuItem>
                  <MenuItem value="en">English (EN)</MenuItem>
                </Select>
              </Grid>
            </Grid>
          </Stack>
        </AccordionDetails>
      </Accordion>
    </Stack>
  );
}
