export type { BotBeat, SectionId } from "@/lib/particleSculptor";

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: string;
  description: string;
  highlights: string[];
  technologies: string[];
  liveUrl: string;
  previewVariant: "papr" | "arterysync" | "civitas";
}

export interface SkillGroup {
  category: string;
  index: string;
  items: string[];
}

export interface AchievementItem {
  index: string;
  title: string;
  context: string;
  yearOrTag: string;
  link?: {
    label: string;
    url: string;
  };
}

export const PORTFOLIO_COPY = {
  name: "NAITIK VISHWAKARMA",
  role: "Developer & Creative Technologist",
  tagline: "Building digital experiences through code and creativity.",
  portfolioLabel: "PERSONAL PORTFOLIO",
  heroStatement:
    "Developer passionate about creating interactive digital experiences, building useful products, and solving real-world problems through technology.",
  heroCta: "CONTACT ME",
  scrollCue: "SCROLL TO EXPLORE ↓",
  about: {
    index: "01",
    label: "ABOUT ME",
    heading: "A LITTLE ABOUT ME.",
    paragraphs: [
      "I'm Naitik Vishwakarma, a BCA student and developer passionate about programming, interactive web experiences, and building practical digital products.",
      "I enjoy transforming ideas into functional applications and continuously improving my problem-solving and development skills.",
    ],
  },
  contact: {
    index: "05",
    label: "CONTACT",
    heading: "HAVE AN IDEA? LET'S BUILD IT.",
    email: "naitikwebdev001@gmail.com",
    github: "https://github.com/NAITIK-builds",
    linkedin: "https://www.linkedin.com/in/naitik-vishwakarma-9b78b8324",
  },
} as const;

export const NAV_ITEMS = [
  { id: "home", label: "Home", href: "#home" },
  { id: "about", label: "About", href: "#about" },
  { id: "skills", label: "Skills", href: "#skills" },
  { id: "projects", label: "Projects", href: "#projects" },
  { id: "achievements", label: "Achievements", href: "#achievements" },
  { id: "contact", label: "Contact", href: "#contact" },
] as const;

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: "01",
    category: "Programming",
    items: ["C", "C++", "Java", "JavaScript"],
  },
  {
    index: "02",
    category: "Frontend",
    items: ["HTML", "CSS", "React", "Next.js"],
  },
  {
    index: "03",
    category: "Backend",
    items: ["Node.js", "Express.js"],
  },
  {
    index: "04",
    category: "Database",
    items: ["MongoDB", "SQL"],
  },
  {
    index: "05",
    category: "Other",
    items: [
      "Git",
      "Data Structures & Algorithms",
      "Problem Solving",
      "UI/UX Design",
    ],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "papr",
    index: "01",
    title: "Papr",
    category: "Publishing Platform",
    description:
      "A Markdown-based publishing platform with custom slugs, editing capabilities, live preview, and AI-assisted writing.",
    highlights: [
      "Custom Slug Routing",
      "Split Live Markdown Preview",
      "AI-Assisted Writing Workflow",
    ],
    technologies: ["Next.js", "React", "Markdown", "Node.js", "MongoDB"],
    liveUrl: "https://pappr.vercel.app/",
    previewVariant: "papr",
  },
  {
    id: "arterysync",
    index: "02",
    title: "ArterySync",
    category: "Healthcare Connectivity",
    description:
      "A blood donor and patient connectivity platform featuring donor discovery, blood-group matching, location-based search, and verification.",
    highlights: [
      "Blood-Group Compatibility Matching",
      "Location-Based Donor Search",
      "Donor Verification Flow",
    ],
    technologies: ["React", "Node.js", "Express.js", "MongoDB", "Geolocation"],
    liveUrl: "https://arterysync.vercel.app/",
    previewVariant: "arterysync",
  },
  {
    id: "civitas",
    index: "03",
    title: "Civitas",
    category: "Civic Technology",
    description:
      "A citizen issue-reporting platform using location and live photo verification to help improve civic accountability.",
    highlights: [
      "Live Photo Capture & Verification",
      "Geo-Tagged Issue Reporting",
      "Civic Accountability Tracking",
    ],
    technologies: ["Next.js", "React", "Node.js", "SQL", "Location APIs"],
    liveUrl: "https://civitas-pied.vercel.app/",
    previewVariant: "civitas",
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    index: "01",
    title: "380+ LeetCode problems solved.",
    context: "Algorithmic Problem Solving & Data Structures",
    yearOrTag: "ALGORITHMS",
    link: {
      label: "LEETCODE PROFILE",
      url: "https://leetcode.com/u/EleetNaitik/",
    },
  },
  {
    index: "02",
    title:
      "Presented research on Phishing URL Detection using Minimal-Feature Machine Learning.",
    context: "Published on IEEE Xplore",
    yearOrTag: "RESEARCH",
    link: {
      label: "IEEE XPLORE",
      url: "https://ieeexplore.ieee.org/document/11679599",
    },
  },
  {
    index: "03",
    title: "GTSS 2026, MMMUT Gorakhpur.",
    context: "Research Symposium Presentation",
    yearOrTag: "SYMPOSIUM",
  },
  {
    index: "04",
    title: "Vercel React Foundations certification.",
    context: "Modern React Architecture & App Router Fundamentals",
    yearOrTag: "CERTIFICATION",
  },
  {
    index: "05",
    title: "HackerRank Problem Solving certifications.",
    context: "Verified Algorithmic & Logic Proficiency",
    yearOrTag: "CERTIFICATION",
  },
];
