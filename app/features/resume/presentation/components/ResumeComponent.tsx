import { StyledLink } from "@/app/features/landing/presentation/components/peripherals/StyledLink/StyledLinkComponent";
import useResponsive from "@/app/global/hooks/useResponsive";
import {
  Box,
  Container,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import { Circle, Work } from "@mui/icons-material";
import {
  About,
  ContactPerson,
  Education,
  FullName,
  HardSkills,
  SoftSkills,
  WorkExperience,
} from "../interface/resume.interface";

const ResumeComponent = () => {
  const isDesktop = useResponsive({ query: "up", start: "md" });

  return (
    <Container
      maxWidth="xl"
      sx={{
        display: "flex",
        flexGrow: 1,
        minHeight: "80dvh",
        pt: isDesktop ? "unset" : "5dvh",
      }}
    >
      <Stack direction="column" spacing={3}>
        <Box>
          <Typography variant="h2" textTransform="uppercase">
            {FullName}
          </Typography>
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            divider={
              <Divider
                flexItem
                orientation="vertical"
                sx={{ borderWidth: ".075rem" }}
              />
            }
          >
            {Object.entries(ContactPerson).map(([key, value]) => (
              <Box key={key} color="action.disabled">
                {key === "email" ? (
                  <StyledLink
                    variant="h6"
                    href={`mailto:${value}`}
                    target="_blank"
                  >
                    {value}
                  </StyledLink>
                ) : key === "linkedin" || key === "website" ? (
                  <StyledLink
                    variant="h6"
                    href={`https://${value}/`}
                    target="_blank"
                  >
                    {value}
                  </StyledLink>
                ) : (
                  <Typography variant="h6">{value}</Typography>
                )}
              </Box>
            ))}
          </Stack>
        </Box>
        <Box>
          <Typography variant="body2">{[...About].join(" ")}</Typography>
        </Box>
        <Box>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Typography
                variant="h6"
                textTransform="uppercase"
                fontWeight="bolder"
              >
                Work Experience
              </Typography>
              <Divider
                flexItem
                sx={{
                  borderWidth: ".120rem",
                  mb: 1,
                  borderColor: "text.primary",
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Stack direction="column" spacing={2}>
                {WorkExperience.map((work, index) => (
                  <Box key={index}>
                    <Stack>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography variant="subtitle2" fontWeight="bold">
                          {work.place}
                          <Typography
                            component="span"
                            fontWeight="bold"
                            color="text.disabled"
                          >
                            {" "}
                            - {work.location}
                          </Typography>
                        </Typography>
                        <Typography variant="subtitle2">
                          {work.start} - {work.end ? work.end : "Present"}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" fontStyle="italic">
                        {work.position}
                      </Typography>
                      <Box>
                        {work.jobDesk.length > 0 && (
                          <List dense disablePadding>
                            {work.jobDesk.map((desk, idx) => (
                              <ListItem alignItems="flex-start" key={idx} disableGutters disablePadding>
                                <ListItemIcon sx={{ minWidth: "1.5rem" }}>
                                  <Work
                                    sx={{ width: ".875rem", height: ".875rem" }}
                                  />
                                </ListItemIcon>
                                <ListItemText
                                  primary={
                                    <Typography variant="body2">
                                      {desk}
                                    </Typography>
                                  }
                                />
                              </ListItem>
                            ))}
                          </List>
                        )}
                      </Box>
                      <Box
                        sx={{ display: "flex", flexDirection: "row", gap: 0.5 }}
                      >
                        <Typography variant="body2" fontWeight="bold">
                          Projects:
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={1}
                          flexWrap="wrap"
                          divider={
                            <Divider
                              flexItem
                              orientation="vertical"
                              sx={{
                                borderColor: "black",
                              }}
                            />
                          }
                        >
                          {work.projects.length > 0 ? work.projects.map((project, idx) => (
                            <StyledLink
                              key={project}
                              variant="body2"
                              fontWeight="bold"
                              href={`https://${project}/`}
                              target="_blank"
                            >
                              {project}
                            </StyledLink>
                          )) : <Typography variant="body2" fontStyle="italic">Internal undisclosed projects.</Typography>}
                        </Stack>
                      </Box>
                      <Box
                        sx={{ display: "flex", flexDirection: "row", gap: 0.5 }}
                      >
                        <Typography variant="body2" fontWeight="bold">
                          Tech Stacks:
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={1}
                          flexWrap="wrap"
                          divider={
                            <Divider
                              flexItem
                              orientation="vertical"
                              sx={{
                                borderWidth: ".05rem",
                                borderColor: "black",
                              }}
                            />
                          }
                        >
                          {work.stacks.map((stack, idx) => (
                            <Typography key={idx} variant="body2">
                              {stack}
                            </Typography>
                          ))}
                        </Stack>
                      </Box>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </Grid>
          </Grid>
        </Box>
        <Box>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Typography
                variant="h6"
                textTransform="uppercase"
                fontWeight="bolder"
              >
                Education
              </Typography>
              <Divider
                flexItem
                sx={{
                  borderWidth: ".120rem",
                  mb: 1,
                  borderColor: "text.primary",
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Stack direction="column" spacing={2}>
                {Education.map((edu, index) => (
                  <Box key={index}>
                    <Stack>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography variant="subtitle2" fontWeight="bold">
                          {edu.name}
                        </Typography>
                        <Typography variant="subtitle2">
                          {edu.start} - {edu.end ? edu.end : "Present"}
                        </Typography>
                      </Stack>
                      <Typography variant="body2" fontStyle="italic">
                        {edu.degree}
                        {edu.degree && edu.field ? ", " : ""}
                        {edu.field}
                      </Typography>
                    </Stack>
                  </Box>
                ))}
              </Stack>
            </Grid>
          </Grid>
        </Box>
        <Box>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Typography
                variant="h6"
                textTransform="uppercase"
                fontWeight="bolder"
              >
                Skills
              </Typography>
              <Divider
                flexItem
                sx={{
                  borderWidth: ".120rem",
                  mb: 1,
                  borderColor: "text.primary",
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Stack direction="column" spacing={1} flexWrap="wrap">
                <Box sx={{ display: "flex", flexDirection: "column" }}>
                  <Typography variant="body2" fontWeight="bold">
                    Hard Skills:
                  </Typography>
                  <Stack direction="row" flexWrap="wrap">
                    {HardSkills.map((skill, idx) => (
                      <Typography key={idx} variant="body2">
                        {skill}
                        {idx !== HardSkills.length - 1 ? ", " : ""}
                      </Typography>
                    ))}
                  </Stack>
                </Box>
                <Box sx={{ display: "flex", flexDirection: "column" }}>
                  <Typography variant="body2" fontWeight="bold">
                    Soft Skills:
                  </Typography>
                  <Stack direction="row" flexWrap="wrap">
                    {SoftSkills.map((skill, idx) => (
                      <Typography key={idx} variant="body2">
                        {skill}
                        {idx !== SoftSkills.length - 1 ? ", " : ""}
                      </Typography>
                    ))}
                  </Stack>
                </Box>
              </Stack>
            </Grid>
          </Grid>
        </Box>
      </Stack>
    </Container>
  );
};

export default ResumeComponent;
