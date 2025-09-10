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
import { Circle } from "@mui/icons-material";
import { ContactPerson, FullName } from "../interface/resume.interface";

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
      <Stack direction="column" spacing={1}>
        <Box>
          <Typography variant="h2" textTransform="uppercase">
            {FullName}
          </Typography>
          <Stack direction="row" spacing={2} alignItems="center">
            <Typography variant="subtitle1" color="action.disabled">
              {ContactPerson.phone}
            </Typography>
            <Divider flexItem orientation="vertical" />
          </Stack>
        </Box>
      </Stack>
    </Container>
  );
};

export default ResumeComponent;
