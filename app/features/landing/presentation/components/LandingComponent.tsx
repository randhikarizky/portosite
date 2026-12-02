import { useEffect, useRef, useState } from "react";
import useResponsive from "@/app/global/hooks/useResponsive";
import customShadows from "@/assets/theme/customShadows";
import {
  GitHub,
  Instagram,
  LinkedIn,
  Description,
  PostAdd,
} from "@mui/icons-material";
import {
  Box,
  ClickAwayListener,
  Container,
  Grid,
  IconButton,
  ListItemIcon,
  ListItemText,
  MenuItem,
  MenuList,
  Paper,
  Popper,
  Stack,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import { landingSections, selfTitle } from "../interface/landing.interface";
import { useRouter } from "next/router";
import { StyledLink } from "./peripherals/StyledLink/StyledLinkComponent";
import LandingSectionList from "./peripherals/LandingSectionList";

const LandingComponent = () => {
  const isDesktop = useResponsive({ query: "up", start: "md" });
  const router = useRouter();
  const [resumeMenuOpen, setResumeMenuOpen] = useState(false);
  const resumeTriggerRef = useRef<HTMLButtonElement | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);

  const clearHoverCloseTimer = () => {
    if (hoverCloseTimerRef.current !== null) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearHoverCloseTimer();
  }, []);

  const handleResumeHoverOpen = () => {
    if (!isDesktop) return;
    clearHoverCloseTimer();
    setResumeMenuOpen(true);
  };

  const handleResumeHoverClose = () => {
    if (!isDesktop) return;
    clearHoverCloseTimer();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setResumeMenuOpen(false);
    }, 120);
  };

  const handleResumeNavigate = (href: string) => {
    clearHoverCloseTimer();
    setResumeMenuOpen(false);
    router.push(href);
  };

  return (
    <Container
      maxWidth="lg"
      sx={{
        display: "flex",
        flexGrow: 1,
        minHeight: "80dvh",
        pt: isDesktop ? "unset" : "5dvh",
      }}
    >
      <Grid container>
        <Grid item xs={12} md={6}>
          <Box
            sx={{
              position: isDesktop ? "fixed" : "flex",
              height: isDesktop ? "80dvh" : "40dvh",
            }}
          >
            <Stack
              sx={{
                height: "100%",
              }}
              justifyContent={{ md: "space-between", sm: "center" }}
            >
              <Box>
                <Typography variant="h2" color="primary.main">
                  {selfTitle.full_name}
                </Typography>
                <Typography variant="h4">{selfTitle.position}</Typography>
                <Typography variant="body1" color="text.disabled" mt={3}>
                  {selfTitle.slogan}
                </Typography>
              </Box>
              <Stack
                direction="row"
                columnGap={2}
                sx={{
                  mt: isDesktop ? "unset" : "1dvh",
                  opacity: 0.75,
                }}
              >
                <ClickAwayListener onClickAway={() => setResumeMenuOpen(false)}>
                  <Box
                    onMouseEnter={handleResumeHoverOpen}
                    onMouseLeave={handleResumeHoverClose}
                    onKeyDown={(e) => {
                      if (e.key === "Escape" && resumeMenuOpen) {
                        setResumeMenuOpen(false);
                        resumeTriggerRef.current?.focus();
                      }
                    }}
                    sx={{ display: "inline-flex", position: "relative" }}
                  >
                    <IconButton
                      ref={resumeTriggerRef}
                      size="medium"
                      aria-label="Resume options"
                      aria-haspopup="menu"
                      aria-expanded={resumeMenuOpen}
                      aria-controls={
                        resumeMenuOpen ? "resume-selector-menu" : undefined
                      }
                      onClick={() => setResumeMenuOpen((prev) => !prev)}
                      sx={{
                        "&:focus-visible": {
                          outline: "2px solid #07617F",
                          outlineOffset: 2,
                        },
                      }}
                    >
                      <Description />
                    </IconButton>

                    <Popper
                      id="resume-selector-menu"
                      open={resumeMenuOpen}
                      anchorEl={resumeTriggerRef.current}
                      placement={isDesktop ? "top-start" : "bottom-start"}
                      sx={{ zIndex: 1300 }}
                      modifiers={[{ name: "offset", options: { offset: [0, 8] } }]}
                    >
                      <Paper
                        elevation={0}
                        onMouseEnter={handleResumeHoverOpen}
                        onMouseLeave={handleResumeHoverClose}
                        sx={{
                          minWidth: 230,
                          borderRadius: 2,
                          border: "1px solid",
                          borderColor: "divider",
                          bgcolor: "#EEF4F8",
                          boxShadow: customShadows().primary,
                          overflow: "hidden",
                        }}
                      >
                        <MenuList dense={false} sx={{ p: 0.75 }}>
                          <MenuItem
                            onClick={() => handleResumeNavigate("/resume")}
                            sx={{
                              borderRadius: 1.5,
                              minHeight: 44,
                              "&:hover": {
                                bgcolor: alpha("#CDFBF0", 0.35),
                              },
                            }}
                          >
                            <ListItemIcon
                              sx={{ minWidth: 34, color: "#07617F" }}
                            >
                              <Description fontSize="small" />
                            </ListItemIcon>
                            <ListItemText
                              primary="My Digital Resume"
                              secondary="View Randhika's resume"
                              primaryTypographyProps={{
                                variant: "body2",
                                fontWeight: 700,
                                color: "#212E4D",
                              }}
                              secondaryTypographyProps={{
                                variant: "caption",
                                color: "#4C5B73",
                              }}
                            />
                          </MenuItem>
                          <MenuItem
                            onClick={() =>
                              handleResumeNavigate("/resume-builder")
                            }
                            sx={{
                              borderRadius: 1.5,
                              minHeight: 44,
                              mt: 0.25,
                              "&:hover": {
                                bgcolor: alpha("#CDFBF0", 0.35),
                              },
                            }}
                          >
                            <ListItemIcon
                              sx={{ minWidth: 34, color: "#07617F" }}
                            >
                              <PostAdd fontSize="small" />
                            </ListItemIcon>
                            <ListItemText
                              primary="ATS Resume Builder"
                              secondary="Create your own CV"
                              primaryTypographyProps={{
                                variant: "body2",
                                fontWeight: 700,
                                color: "#212E4D",
                              }}
                              secondaryTypographyProps={{
                                variant: "caption",
                                color: "#4C5B73",
                              }}
                            />
                          </MenuItem>
                        </MenuList>
                      </Paper>
                    </Popper>
                  </Box>
                </ClickAwayListener>
                <Tooltip title="Let's get connected on LinkedIn!">
                  <IconButton
                    href="https://www.linkedin.com/in/randhikar"
                    target="_blank"
                    size="medium"
                  >
                    <LinkedIn />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Checkout my Github!">
                  <IconButton
                    href="https://www.github.com/randhikarizky"
                    target="_blank"
                    size="medium"
                    disableRipple
                  >
                    <GitHub />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Follow my Instagram!">
                  <IconButton
                    href="https://www.instagram.com/randhikar_"
                    target="_blank"
                    size="medium"
                    disableRipple
                  >
                    <Instagram />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>
          </Box>
        </Grid>

        <Grid item xs={12} md={6}>
          <Stack rowGap={20}>
            <Box
              sx={{
                padding: isDesktop ? "1rem" : "unset",
              }}
            >
              <Typography variant="h6" mb={2}>
                ABOUT
              </Typography>
              <Stack rowGap={3} color="text.disabled">
                <Typography variant="body2">
                  In 2016, as a kid I decided to challenge myself to deepen my
                  computer skill through the Software Engineering department at
                  my school, SMKN 1 Cianjur and tumbled into the rabbit hole of
                  coding and web development.
                </Typography>
                <Typography variant="body2">
                  Fast-forward to today. Now, I have had the opportunity to gain
                  experience and be trusted to be part of an{" "}
                  <StyledLink href="http://www.hexadaya.id/" target="_blank">
                    Automation System Integration Engineering Company
                  </StyledLink>
                  , an{" "}
                  <StyledLink href="https://www.crowde.co/" target="_blank">
                    Agricultural-Focused Technology and Financial Company
                  </StyledLink>
                  , a{" "}
                  <StyledLink href="https://www.lenmarc.com/" target="_blank">
                    POS Start-up
                  </StyledLink>
                  , a{" "}
                  <StyledLink href="https://asqi.co.id/" target="_blank">
                    Fintech Start-up
                  </StyledLink>
                  , a{" "}
                  <StyledLink href="https://autopedia.id/id" target="_blank">
                    Big Corporation
                  </StyledLink>
                  , and even one of{" "}
                  <StyledLink href="https://alto.id/" target="_blank">
                    The Biggest Switching Company in Indonesia
                  </StyledLink>
                  .
                </Typography>
                <Typography variant="body2">
                  My main focus in these past months is developing and
                  maintaining a project for my main-job company at{" "}
                  <StyledLink href="https://alto.id/" target="_blank">
                    Alto
                  </StyledLink>
                  . I love making global components and functions as reliable as
                  possible so I don&apos;t have to create a same or similiar one
                  in another line of codes and components. I also have a
                  Freelance Front-End Developer role at{" "}
                  <StyledLink href="https://asqi.co.id/" target="_blank">
                    ASQI
                  </StyledLink>{" "}
                  for their{" "}
                  <StyledLink href="https://ergb.co.id/" target="_blank">
                    RGB (Rundown Gantangan Burung)
                  </StyledLink>{" "}
                  project.
                </Typography>
                <Typography variant="body2">
                  When I&apos;m not in front of a PC screen, I usually have a
                  slow walk while listening to music, badminton, hanging out, or
                  maybe practicing guitar.
                </Typography>
              </Stack>
            </Box>

            {landingSections.map((section) => (
              <LandingSectionList
                key={section.id}
                section={section}
                isDesktop={isDesktop}
              />
            ))}

            <Typography variant="body2" color="text.disabled" paragraph>
              Sincerely built with{" "}
              <StyledLink href="https://www.nextjs.org" target="_blank">
                NextJS
              </StyledLink>{" "}
              and{" "}
              <StyledLink href="https://www.mui.com" target="_blank">
                Material UI
              </StyledLink>
              . Coded in{" "}
              <StyledLink href="https://code.visualstudio.com/" target="_blank">
                Visual Studio Code
              </StyledLink>
              . Truly inspired by{" "}
              <StyledLink href="https://brittanychiang.com/" target="_blank">
                Brittany Chiang.
              </StyledLink>
            </Typography>
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
};

export default LandingComponent;
