import { useEffect, type ReactNode } from "react";
import Head from "next/head";
import { Box, GlobalStyles } from "@mui/material";

interface BuilderShellProps {
  title: string;
  children: ReactNode;
}

const UI_FONT_FACES = [
  {
    "@font-face": {
      fontFamily: "Bricolage Grotesque",
      fontStyle: "normal",
      fontWeight: 600,
      fontDisplay: "swap",
      src: 'url("/fonts/ui/bricolage-grotesque-600.woff2") format("woff2")',
    },
  },
  {
    "@font-face": {
      fontFamily: "Bricolage Grotesque",
      fontStyle: "normal",
      fontWeight: 700,
      fontDisplay: "swap",
      src: 'url("/fonts/ui/bricolage-grotesque-700.woff2") format("woff2")',
    },
  },
  {
    "@font-face": {
      fontFamily: "Bricolage Grotesque",
      fontStyle: "normal",
      fontWeight: 800,
      fontDisplay: "swap",
      src: 'url("/fonts/ui/bricolage-grotesque-800.woff2") format("woff2")',
    },
  },
  {
    "@font-face": {
      fontFamily: "Plus Jakarta Sans",
      fontStyle: "normal",
      fontWeight: 400,
      fontDisplay: "swap",
      src: 'url("/fonts/ui/plus-jakarta-sans-400.woff2") format("woff2")',
    },
  },
  {
    "@font-face": {
      fontFamily: "Plus Jakarta Sans",
      fontStyle: "normal",
      fontWeight: 500,
      fontDisplay: "swap",
      src: 'url("/fonts/ui/plus-jakarta-sans-500.woff2") format("woff2")',
    },
  },
  {
    "@font-face": {
      fontFamily: "Plus Jakarta Sans",
      fontStyle: "normal",
      fontWeight: 600,
      fontDisplay: "swap",
      src: 'url("/fonts/ui/plus-jakarta-sans-600.woff2") format("woff2")',
    },
  },
  {
    "@font-face": {
      fontFamily: "Plus Jakarta Sans",
      fontStyle: "normal",
      fontWeight: 700,
      fontDisplay: "swap",
      src: 'url("/fonts/ui/plus-jakarta-sans-700.woff2") format("woff2")',
    },
  },
];

export default function BuilderShell({ title, children }: BuilderShellProps) {
  // Restore native cursor if react-animated-cursor left cursor: none on body after route transition.
  useEffect(() => {
    document.body.style.cursor = "auto";
    document.documentElement.style.cursor = "auto";
    return () => {
      document.body.style.cursor = "";
      document.documentElement.style.cursor = "";
    };
  }, []);

  return (
    <>
      <Head>
        <title>{title} | Portosite</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <GlobalStyles
        styles={[
          ...UI_FONT_FACES,
          {
            body: {
              fontFamily: '"Plus Jakarta Sans", sans-serif',
            },
            ".MuiPaper-root:not(.resume-canonical-paper), .MuiDialog-paper, .MuiPopover-paper, .MuiMenu-paper, .MuiAccordion-root":
              {
                backgroundColor: "#EEF4F8",
              },
            ".MuiInputBase-root": {
              backgroundColor: "#EEF4F8",
            },
          },
        ]}
      />
      <Box
        sx={{
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          "@media (prefers-reduced-motion: reduce)": {
            "& *, & *::before, & *::after": {
              animationDuration: "0.01ms !important",
              transitionDuration: "0.01ms !important",
            },
          },
        }}
      >
        {children}
      </Box>
    </>
  );
}
