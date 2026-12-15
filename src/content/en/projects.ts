/**
 * All 21 projects from the legacy site, verbatim. Wording boundaries per project are in
 * docs/content-evidence.md. `privateSource` marks the six owner-confirmed private repos:
 * they show a noninteractive "Private source code" label and never a source link.
 */
import type { StaticImageData } from "next/image";
import erp from "@/assets/images/prsso-erp-dashboard.png";
import trp from "@/assets/images/trp.jpg";
import mizan from "@/assets/images/mizan-erp-dashboard.png";
import prssoCom from "@/assets/images/prsso-com.webp";
import saudiFlavor from "@/assets/images/saudi-flavor-house.webp";
import dra from "@/assets/images/dra.png";
import draEvents from "@/assets/images/dra-events.png";
import qoon from "@/assets/images/qoon.jpeg";
import dragon from "@/assets/images/dragon.jpeg";
import filmpire from "@/assets/images/filmpire.jpeg";
import bazar from "@/assets/images/bazar.jpeg";
import fitness from "@/assets/images/fitness.jpeg";
import booking from "@/assets/images/booking.png";
import jsEcommerce from "@/assets/images/js-ecommerce.jpeg";
import store from "@/assets/images/store.png";
import productManager from "@/assets/images/product-manager.jpeg";
import templateCss from "@/assets/images/template-css-animation.png";
import templateModern from "@/assets/images/template-modern.jpg";
import templateResponsive from "@/assets/images/template-responsive.jpg";
import memory from "@/assets/images/memory-game.png";
import hangman from "@/assets/images/hangman.png";

export type ProjectCategory =
  | "business-systems"
  | "company-websites"
  | "web-applications"
  | "interface-experiments";

export const categoryLabels: Record<ProjectCategory, string> = {
  "business-systems": "Business Systems",
  "company-websites": "Company Websites",
  "web-applications": "Web Applications",
  "interface-experiments": "Interface Experiments",
};

export type ProjectLink =
  | { kind: "case-study"; href: string }
  | { kind: "website"; href: string }
  | { kind: "archived-preview" }; // links to the project's own preview image

export type Project = {
  slug: string;
  title: string;
  category: ProjectCategory;
  description: string;
  contribution: string;
  tech: string[];
  link: ProjectLink;
  privateSource?: boolean;
  /** Screenshot; projects without one get a typographic brand cover. */
  image?: StaticImageData;
  /** Alt text when the screenshot carries meaning beyond the title (otherwise decorative). */
  imageAlt?: string;
  /** object-position for cropped screenshots, e.g. keep the start of an RTL site in view. */
  imagePosition?: string;
};

export const linkLabels = {
  "case-study": "View Case Study",
  website: "Visit Website",
  "archived-preview": "View Archived Preview",
} as const;

export const selectedProjects: Project[] = [
  {
    slug: "mizan-erp",
    title: "Mizan ERP",
    category: "business-systems",
    description:
      "A cloud ERP for supermarkets and wholesale traders in Sudan, connecting accounting, inventory and sales in one platform. Its point of sale keeps selling without internet, items can be priced in dollars or pounds against a daily exchange rate, and invoices and statements are shared over WhatsApp.",
    contribution:
      "Defined the product requirements and data model, and built the platform with Next.js and Supabase: posting and permission rules enforced inside PostgreSQL, an offline point of sale that syncs each invoice exactly once, and a mobile-first owner dashboard in Arabic.",
    tech: ["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL", "PWA"],
    link: { kind: "website", href: "https://mizan-erp-sd.com/" },
    privateSource: true,
    image: mizan,
    imageAlt:
      "Mizan ERP owner dashboard with sample data: today's sales, customer debts, cash on hand, quick actions and the current dollar rate.",
  },
  {
    slug: "prsso-erp",
    title: "PRSSO ERP",
    category: "business-systems",
    description:
      "An operational platform connecting sales, purchasing, inventory, manufacturing, and approvals for PRSSO.",
    contribution:
      "Lead requirements and workflow design, contribute to interface implementation, and coordinate validation of Daftara reviews, approvals, and invoice printing.",
    tech: ["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL"],
    link: { kind: "case-study", href: "/en/work/prsso-erp" },
    image: erp,
  },
  {
    slug: "prsso-com",
    title: "PRSSO.com",
    category: "company-websites",
    description:
      "A product and brand website helping visitors explore the range, find retail locations, and make business enquiries.",
    contribution:
      "Developed and maintained the website, including location and contact pages, delivery-app links, and registration flows.",
    tech: ["Nuxt", "Vue", "Supabase", "Tailwind CSS"],
    link: { kind: "website", href: "https://prsso.com/" },
    image: prssoCom,
    imagePosition: "right top",
  },
  {
    slug: "saudi-flavor-house",
    title: "Saudi Flavor House",
    category: "company-websites",
    description:
      "A bilingual website presenting flavor development, laboratory capabilities, and solutions for food manufacturers.",
    contribution:
      "Built and refined the bilingual site, including localized pages, contact access, and search presentation.",
    tech: ["Next.js", "React", "TypeScript", "GSAP"],
    link: { kind: "website", href: "https://saudi-flavor.sa/" },
    image: saudiFlavor,
    imagePosition: "right top",
  },
  {
    slug: "trp",
    title: "TRP.sa",
    category: "web-applications",
    description:
      "An Arabic website for an IT services company: Odoo and ERPNext implementation, custom software, hosting, and business analysis.",
    contribution: "Developed the website's web interface, including the service pages and contact access.",
    tech: ["Next.js", "React", "Tailwind CSS"],
    link: { kind: "website", href: "https://trp.sa/" },
    privateSource: true,
    image: trp,
  },
];

export const clientProjects: Project[] = [
  {
    slug: "dra",
    title: "DRA.sa",
    category: "company-websites",
    description: "A company website presenting web development, app development, and graphic design services.",
    contribution: "Developed the company website interface for presenting digital services.",
    tech: ["HTML", "CSS", "JavaScript"],
    link: { kind: "website", href: "https://dra.sa/" },
    privateSource: true,
    image: dra,
  },
  {
    slug: "dra-events",
    title: "DRA Events",
    category: "company-websites",
    description: "A company website presenting event planning, venue selection, and event management services.",
    contribution: "Developed the frontend presentation of event planning and management services.",
    tech: ["Next.js", "React", "Tailwind CSS"],
    link: { kind: "website", href: "https://dra.agency" },
    privateSource: true,
    image: draEvents,
  },
  {
    slug: "qoon-express",
    title: "Qoon Express",
    category: "web-applications",
    description: "A social commerce interface connecting shoppers with products and local stores.",
    contribution: "Built the shopping interface for exploring products and local stores.",
    tech: ["JavaScript", "HTML", "CSS"],
    link: { kind: "website", href: "https://jibler.app/expresstest/" },
    privateSource: true,
    image: qoon,
  },
  {
    slug: "dragon-app",
    title: "Dragon App",
    category: "web-applications",
    description: "A restaurant and café ordering interface for browsing meals, beverages, and local venues.",
    contribution: "Built the restaurant and café browsing interface for meals, drinks, and venues.",
    tech: ["JavaScript", "HTML", "CSS"],
    link: { kind: "website", href: "https://engaztechnology.net/DragonAppUi/" },
    privateSource: true,
    image: dragon,
  },
];

export const earlierProjects: Project[] = [
  {
    slug: "filmpire",
    title: "Filmpire",
    category: "web-applications",
    description:
      "A React movie discovery app with genre browsing, trailers, cast information, and authentication, styled with Material UI.",
    contribution: "Built a movie-discovery frontend with browsing and detail views.",
    tech: ["React", "JavaScript"],
    link: { kind: "website", href: "https://filmepire-gbr.netlify.app/" },
    image: filmpire,
  },
  {
    slug: "bazar",
    title: "Bazar E-Commerce",
    category: "web-applications",
    description: "A React storefront experiment with product search, filtering, cart management, and checkout screens.",
    contribution: "Built the storefront interface with product filters, cart, and checkout screens.",
    tech: ["React", "JavaScript"],
    link: { kind: "website", href: "https://bazar-gbr.netlify.app/" },
    image: bazar,
  },
  {
    slug: "fitness-exercises",
    title: "Fitness Exercises",
    category: "web-applications",
    description:
      "A React exercise explorer with muscle-group filters, detailed instructions, related videos, and API integration.",
    contribution: "Built an exercise explorer with filters and API-connected detail views.",
    tech: ["React", "JavaScript"],
    link: { kind: "website", href: "https://fitness-exercises-app-gbr.netlify.app/" },
    image: fitness,
  },
  {
    slug: "hotel-booking",
    title: "Hotel Booking Interface",
    category: "web-applications",
    description: "A React hotel reservation interface with search, sorting, filters, and responsive layouts.",
    contribution: "Built the reservation frontend with search, sorting, and responsive layouts.",
    tech: ["React", "JavaScript"],
    link: { kind: "website", href: "https://boking-gbr.netlify.app/" },
    image: booking,
  },
  {
    slug: "js-ecommerce",
    title: "JavaScript E-Commerce",
    category: "web-applications",
    description:
      "A responsive, multi-page store with product search and shopping cart functionality, built with HTML, CSS, and JavaScript.",
    contribution: "Implemented store pages, product search, and shopping cart interactions.",
    tech: ["HTML", "CSS", "JavaScript"],
    link: { kind: "archived-preview" },
    image: jsEcommerce,
  },
  {
    slug: "responsive-storefront",
    title: "Responsive Storefront",
    category: "web-applications",
    description:
      "A responsive storefront built with HTML, CSS, and JavaScript, using reusable layouts, Flexbox, and CSS Grid.",
    contribution: "Built reusable storefront layouts with Flexbox and CSS Grid.",
    tech: ["HTML", "CSS", "JavaScript"],
    link: { kind: "archived-preview" },
    image: store,
  },
  {
    slug: "product-management",
    title: "Product Management System",
    category: "web-applications",
    description:
      "A JavaScript product manager with create, edit, delete, and search features, price calculations, validation, and local storage.",
    contribution: "Implemented product CRUD, validation, price calculations, and local storage.",
    tech: ["HTML", "CSS", "JavaScript"],
    link: { kind: "archived-preview" },
    image: productManager,
  },
  {
    slug: "css-animation-template",
    title: "CSS Animation Template",
    category: "interface-experiments",
    description: "A responsive website template exploring CSS transforms, animations, and interactive effects.",
    contribution: "Built a practice template to explore CSS layout and animation.",
    tech: ["HTML", "CSS"],
    link: { kind: "archived-preview" },
    image: templateCss,
  },
  {
    slug: "modern-interface-template",
    title: "Modern Interface Template",
    category: "interface-experiments",
    description: "A responsive interface built with CSS Grid, Flexbox, and layouts that adapt to different screen sizes.",
    contribution: "Implemented a practice interface with HTML and CSS.",
    tech: ["HTML", "CSS"],
    link: { kind: "archived-preview" },
    image: templateModern,
  },
  {
    slug: "responsive-website-template",
    title: "Responsive Website Template",
    category: "interface-experiments",
    description: "A website template built with HTML and CSS, reusable sections, and responsive layouts.",
    contribution: "Built a responsive website template to practice layout across screen sizes.",
    tech: ["HTML", "CSS"],
    link: { kind: "archived-preview" },
    image: templateResponsive,
  },
  {
    slug: "memory-blocks",
    title: "Memory Blocks",
    category: "web-applications",
    description: "A browser-based memory matching game built with JavaScript.",
    contribution: "Implemented matching interactions and game state in JavaScript.",
    tech: ["HTML", "CSS", "JavaScript"],
    link: { kind: "archived-preview" },
    image: memory,
  },
  {
    slug: "hangman",
    title: "Hangman",
    category: "web-applications",
    description: "A word guessing game built with JavaScript.",
    contribution: "Implemented word selection, guessing interactions, and game state in JavaScript.",
    tech: ["HTML", "CSS", "JavaScript"],
    link: { kind: "archived-preview" },
    image: hangman,
  },
];

export const work = {
  eyebrow: "Selected work",
  title: "Built around a purpose.",
  note: "Selected business systems and web applications.",
  filters: [
    { value: "all", label: "All Selected Work" },
    { value: "business-systems", label: "Business Systems" },
    { value: "company-websites", label: "Company Websites" },
    { value: "web-applications", label: "Web Applications" },
  ],
  archives: [
    {
      id: "client-projects",
      title: "More Client Projects",
      intro: "Additional company websites and customer-facing interfaces. Source code is private; website links are retained.",
      projects: clientProjects,
    },
    {
      id: "earlier-work",
      title: "Earlier Work & Experiments",
      intro:
        "Earlier applications, templates, and games. These show my frontend foundations. Where a current demo could not be established under my GitHub account, the original project preview is preserved.",
      projects: earlierProjects,
    },
  ],
} as const;

export function projectHref(project: Project): string {
  if (project.link.kind === "archived-preview") return project.image?.src ?? "#";
  return project.link.href;
}
