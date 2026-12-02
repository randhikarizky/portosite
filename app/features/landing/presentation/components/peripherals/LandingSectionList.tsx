import customShadows from "@/assets/theme/customShadows";
import { ArrowOutward } from "@mui/icons-material";
import {
  Avatar,
  Box,
  Chip,
  Grid,
  Stack,
  Typography,
  alpha,
  styled,
} from "@mui/material";
import type {
  LandingDescriptionSegment,
  LandingSection,
} from "../../interface/landing.interface";
import { StyledLink } from "./StyledLink/StyledLinkComponent";

const StyledGrid = styled(Grid)(({ theme }) => ({
  transition: "all .1s ease-in-out",
  borderRadius: theme.spacing(2),
  ".arrow-title": {
    transition: "all .1s ease-in-out",
  },
  [theme.breakpoints.up("sm")]: {
    padding: theme.spacing(2),
    "&:hover": {
      boxShadow: customShadows().primary,
      backgroundColor: alpha("#CDFBF0", 0.2),
      ".arrow-title": {
        transform: "translate(5px, -5px)",
      },
    },
  },
}));

function renderDescriptionParts(parts: LandingDescriptionSegment[]) {
  return parts.map((segment, idx) =>
    typeof segment === "string" ? (
      <span key={idx}>{segment}</span>
    ) : (
      <StyledLink
        key={idx}
        href={segment.href}
        target="_blank"
        onClick={(e) => e.stopPropagation()}
      >
        {segment.label}
      </StyledLink>
    )
  );
}

interface LandingSectionListProps {
  section: LandingSection;
  isDesktop: boolean;
}

export default function LandingSectionList({
  section,
  isDesktop,
}: LandingSectionListProps) {
  const chipColor = section.chipColor ?? "primary";

  return (
    <Box>
      <Typography
        variant="h6"
        sx={{
          px: isDesktop ? "1rem" : "unset",
          marginBottom: !isDesktop ? "2rem" : "unset",
        }}
      >
        {section.heading}
      </Typography>
      <Stack rowGap={5}>
        {section.items.map((item) => {
          const hasLink = Boolean(item.link && item.link.trim() !== "");
          return (
            <StyledGrid
              key={item.id}
              container
              className="link-grid"
              onClick={() => hasLink && window.open(item.link, "_blank")}
              sx={{ cursor: hasLink ? "pointer" : "default" }}
            >
              <Grid item xs={12} md={4}>
                {section.variant === "timeline" ? (
                  item.period && (
                    <Typography
                      variant="overline"
                      color="text.disabled"
                      paragraph={!isDesktop}
                    >
                      {item.period}
                    </Typography>
                  )
                ) : (
                  item.image && (
                    <Box px={2}>
                      <Avatar
                        src={item.image}
                        alt={item.title}
                        variant="rounded"
                        sx={{
                          minWidth: "100%",
                          height: "auto",
                          background: "transparent",
                        }}
                      />
                    </Box>
                  )
                )}
              </Grid>

              <Grid item xs={12} md={8}>
                <Stack rowGap={1}>
                  <Box>
                    <Typography variant="h6" color="primary.main">
                      {item.title}
                      {hasLink && (
                        <ArrowOutward
                          className="arrow-title"
                          fontSize="inherit"
                          sx={{ ml: 0.5 }}
                        />
                      )}
                    </Typography>
                    {item.subtitle && (
                      <Typography variant="body1" color="text.disabled">
                        {item.subtitle}
                      </Typography>
                    )}
                  </Box>

                  {(item.descriptionParts || item.description) && (
                    <Box>
                      <Typography
                        variant="body2"
                        color="text.disabled"
                        paragraph
                        align="justify"
                      >
                        {item.descriptionParts
                          ? renderDescriptionParts(item.descriptionParts)
                          : item.description}
                      </Typography>
                    </Box>
                  )}

                  {item.stacks && item.stacks.length > 0 && (
                    <Stack direction="row" gap={1} flexWrap="wrap">
                      {item.stacks.map((stack) => (
                        <Chip
                          key={stack}
                          label={stack}
                          size="small"
                          variant="outlined"
                          color={chipColor}
                        />
                      ))}
                    </Stack>
                  )}
                </Stack>
              </Grid>
            </StyledGrid>
          );
        })}
      </Stack>
    </Box>
  );
}
