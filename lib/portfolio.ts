import type { ProjectData } from "@/components/ProjectModal";

export const PROJECTS: ProjectData[] = [
  {
    id: "project-01", num: "01", total: "02", title: "GORDON COLLEGE / iSCHO", subtitle: "ONLINE SCHOLARSHIP PORTAL", category: "SCHOLARSHIP PORTAL", year: "2026",
    stack: ["NEXT.JS", "POSTGRESQL"],
    description: "A portal where students apply for scholarships and track their applications.",
    challenge: "Bring paper applications and supporting documents into one place.",
    solution: "Built online application forms, document review tools, and status updates.",
    metrics: ["Student applications and staff review", "Organized applicant records"],
    architecture: ["Online applications", "Document review", "Status tracking", "Applicant records"],
    githubUrl: "https://github.com/icz3us/iSCHO-2",
  },
  {
    id: "project-02", num: "02", total: "02", title: "SEA & RIVER VIEW", subtitle: "RESORT BOOKING WEBSITE", category: "RESORT BOOKING", year: "2026",
    stack: ["NEXT.JS", "REACT"],
    description: "A resort website where guests explore the property and reserve a room.",
    challenge: "Help guests explore the resort and check room availability.",
    solution: "Built a mobile-friendly website with room bookings, an availability calendar, and a virtual tour.",
    metrics: ["Live website", "Mobile-friendly booking experience"],
    architecture: ["360° resort tour", "Room availability", "Guest reservations", "Booking calendar"],
    demoUrl: "https://sea-and-river.vercel.app/", githubUrl: "https://github.com/icz3us",
  },
];

export const CATEGORIES = [
  { id: "frontend", num: "01", name: "WEB DEVELOPMENT", summary: "Websites that work across phones and desktops.", items: [{ name: "React & Next.js" }, { name: "TypeScript" }, { name: "HTML & CSS" }] },
  { id: "backend", num: "02", name: "APP FEATURES", summary: "The tools behind bookings, forms, and online services.", items: [{ name: "PHP & Laravel" }, { name: "Node.js" }, { name: "Payment integrations" }] },
  { id: "database", num: "03", name: "DATA MANAGEMENT", summary: "Organized records and controlled access to information.", items: [{ name: "PostgreSQL" }, { name: "Supabase" }, { name: "MySQL & SQLite" }] },
  { id: "systems", num: "04", name: "DESIGN & DELIVERY", summary: "Clear layouts, accessible pages, and ready-to-use websites.", items: [{ name: "Website design" }, { name: "Accessibility" }, { name: "Git & website hosting" }] },
];
