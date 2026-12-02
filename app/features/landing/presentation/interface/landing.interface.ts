import GurilapIMG from "@/assets/img/portfolio/gurilap.png";
import RGBIMG from "@/assets/img/portfolio/ergb.png";
import LemtronIMG from "@/assets/img/portfolio/lemtron.png";
import ECOWater from "@/assets/img/portfolio/ecowater.png";

export interface LandingInlineLink {
  label: string;
  href: string;
}

export type LandingDescriptionSegment = string | LandingInlineLink;

export interface LandingItem {
  id: string;
  title: string;
  subtitle?: string;
  period?: string;
  description?: string;
  descriptionParts?: LandingDescriptionSegment[];
  link?: string;
  additionalLink?: Array<{ link: string; as: string }>;
  stacks?: string[];
  image?: string;
}

export interface LandingSection {
  id: string;
  heading: string;
  variant: "timeline" | "media";
  chipColor?: "primary" | "secondary";
  items: LandingItem[];
}

export const selfTitle = {
  full_name: "Randhika Rizkyaldi",
  position: "Experienced Front-End Developer",
  slogan: "I really love working using NextJS & MaterialUI.",
};

export const experience: LandingItem[] = [
  {
    id: "alto-network",
    period: "JAN 2024 - PRESENT",
    title: "ALTO Network",
    subtitle: "Front-End Developer",
    link: "https://alto.id/",
    descriptionParts: [
      "My journey currently landed in one of The Biggest Switching Company in Indonesia, ",
      { label: "Alto Network", href: "https://alto.id/" },
      ". I feel proud of myself because I'm now part of their amazing teams and family. Something that I could've never imagined before. Here, I'm being trusted to help them maintain and developing a project called ",
      { label: "Alto Connect", href: "https://altoconnect.id/" },
      ". My main task here is to develop new features according to user requests and resolve existing bugs. I also tend to help team by participating in their Release & Deployment schedule. For the tech stack of this application, we use ReactJS and JavaScript. For API matters, we use Axios. We also created custom-built components & functions in order to use them globally.",
    ],
    stacks: ["NextJS", "Axios", "JavaScript", "HTML", "CSS"],
  },
  {
    id: "autopedia",
    period: "JUNE 2022 - DEC 2023",
    title: "Autopedia",
    subtitle: "Front-End Developer",
    link: "https://autopedia.id/id",
    descriptionParts: [
      "My work experience here has been very good and without problems. I was assigned to handle their internal administration project, which was integrated with a car sales application called ",
      { label: "Caroline.id", href: "https://caroline.id/" },
      ". I can't show the project that I handle, because this is intended for the internal administration of ",
      { label: "Caroline.id", href: "https://caroline.id/" },
      " itself. Apart from developing, I also ensure that this application runs smoothly with as few bugs as possible. My main task here is to develop new features according to requests and resolve existing bugs. For the tech stack of this application, we use ReactJS and TypeScript. Also, we use Bootstrap as the CSS Framework. For API matters, we use Axios and React-Query.",
    ],
    stacks: [
      "NextJS",
      "React-Query",
      "Axios",
      "TypeScript",
      "HTML",
      "CSS",
      "Bootstrap",
    ],
  },
  {
    id: "asqi",
    period: "OCT 2023 - PRESENT",
    title: "ASQI",
    subtitle: "Freelance Front-End Developer",
    link: "https://asqi.co.id",
    descriptionParts: [
      "Here, I was assigned to develop their project called ",
      { label: "RGB", href: "https://ergb.co.id" },
      ". This project is a web application that functions for event ticket management. There are 2 sides to this application, namely client-side and administrator-side. I am in charge of developing both sides in the Front-End section. For the tech stack of this application, I use ReactJS and TypeScript. Also, I use MUI as the component library. For API matters, I use Axios and React-Query.",
    ],
    stacks: [
      "NextJS",
      "React-Query",
      "Axios",
      "TypeScript",
      "HTML",
      "CSS",
      "Material UI",
    ],
  },
  {
    id: "hexa-daya-solusi",
    period: "DEC 2021 - JUNE 2022",
    title: "HEXA DAYA SOLUSI",
    subtitle: "Front-End Developer",
    link: "http://www.hexadaya.id/",
    description:
      "I work on their project for the Government of Jakarta. I use React.JS, Redux, Axios, & Material UI Framework for this project, I build the app user-friendly so that it's easy to use and mobile-friendly using CSS Responsive Breakpoints. The project is an app that can monitor every government's building in Jakarta's water usage called ECO WATER.",
    stacks: [
      "ReactJS",
      "Redux",
      "Axios",
      "JavaScript",
      "HTML",
      "CSS",
      "Material UI",
    ],
  },
  {
    id: "crowde",
    period: "JUL 2021 - DEC 2021",
    title: "CROWDE",
    subtitle: "Junior Front-End Developer",
    link: "https://www.crowde.co/",
    description:
      "I dealt with their company-internal React.JS based projects. I also sliced some of their Web Design from UI Design in Figma to React.JS Front-End and I integrated the API to the Front-End. Not just that, I also dealt with a variety of Front-End based bugs and fixed them so that the project ran properly.",
    stacks: [
      "ReactJS",
      "Redux",
      "Axios",
      "JavaScript",
      "HTML",
      "CSS",
      "Bootstrap",
    ],
  },
  {
    id: "lenmarc",
    period: "JUL 2019 - SEPT 2019",
    title: "LENMARC",
    subtitle: "Junior Front-End Developer & Quality Assurance",
    link: "https://www.lenmarc.com/",
    descriptionParts: [
      "I built their project, an online training app called ",
      { label: "LEMTRON", href: "https://lemtron.id/" },
      ". I used Laravel & Bootstrap for this project since I only handle the Front-End side. I also tested the project so it can run properly as a Quality Assurance.",
    ],
    stacks: ["Laravel", "JavaScript", "HTML", "CSS", "Bootstrap"],
  },
];

export const projects: LandingItem[] = [
  {
    id: "gurilap-cianjur",
    title: "GURILAP Cianjur",
    subtitle: "Dec 2023 - Now",
    description:
      "The GURILAP CIANJUR application is a groundbreaking platform designed to revolutionize the collection of toponymic data through dynamic crowdsourcing. This innovative approach actively engages the community to gather broad and insightful input on toponym names, fostering a collaborative effort to enrich geographical knowledge.",
    link: "https://gurilap.cianjurkab.go.id/",
    additionalLink: [
      {
        link: "https://play.google.com/store/apps/details?id=go.cianjur.gurilap",
        as: "Play Store",
      },
    ],
    stacks: ["NextJS", "TypeScript", "MaterialUI", "PHP", "Laravel"],
    image: GurilapIMG.src,
  },
  {
    id: "rgb",
    title: "RGB - Rundown Gantangan Burung",
    subtitle: "Oct 2023 - Feb 2024",
    description:
      "This project is a web application that functions for event ticket management. There are 2 sides to this application, namely client-side and administrator-side. I am in charge of developing both sides in the Front-End section. For the tech stack of this application, I use ReactJS and TypeScript. Also, I use MUI as the component library. For API matters, I use Axios and React-Query. This application is still being developed and is not yet available to the public.",
    link: "https://ergb.co.id/",
    additionalLink: [
      {
        link: "https://play.google.com/store/apps/details?id=com.asqi.ergb",
        as: "Play Store",
      },
    ],
    stacks: ["NextJS", "TypeScript", "MaterialUI", "Java"],
    image: RGBIMG.src,
  },
  {
    id: "eco-water",
    title: "ECO Water",
    subtitle: "Dec 2021 - Jun 2022",
    description:
      "This is a project for the Government of Jakarta. I use React.JS, Redux, Axios, & Material UI Framework for this project, I build the app user-friendly so that it's easy to use and mobile-friendly using CSS Responsive Breakpoints. The project is an app that can monitor every government’s building in Jakarta’s water usage called ECO Water.",
    link: "",
    additionalLink: [],
    stacks: ["ReactJS", "JavaScript", "MaterialUI", "Java"],
    image: ECOWater.src,
  },
  {
    id: "lemtron",
    title: "LEMTRON - Lenmarc Training Online",
    subtitle: "Jul 2019 - Sep 2019",
    description: "",
    link: "https://lemtron.id/",
    additionalLink: [],
    stacks: ["HTML", "JavaScript", "Bootstrap", "PHP", "Laravel"],
    image: LemtronIMG.src,
  },
];

// Add or reorder homepage sections here without editing LandingComponent.tsx.
export const landingSections: LandingSection[] = [
  {
    id: "experience",
    heading: "EXPERIENCE",
    variant: "timeline",
    chipColor: "primary",
    items: experience,
  },
  {
    id: "contributions",
    heading: "CONTRIBUTIONS",
    variant: "media",
    chipColor: "secondary",
    items: projects,
  },
];
