/**
 * PRSSO ERP case study. Wording boundary (docs/content-evidence.md): operational modules,
 * personal contributions, review-bound approval and shipped workflows only —
 * no throughput, revenue, time-saving or adoption estimates.
 * The dashboard image is an illustrative concept preview (docs/image-provenance.md).
 */
import erpDashboard from "@/assets/images/prsso-erp-dashboard.png";

export const caseStudy = {
  eyebrow: "Featured case study",
  title: "PRSSO ERP",
  note: "Business Systems · In production",
  lead: {
    title: ["Connecting the work", "behind the business."],
    paragraphs: [
      "Sales, purchasing, stock, and manufacturing are connected decisions. The operational challenge is keeping the records, review steps, and approvals connected too—especially when information arrives from another system.",
      "PRSSO ERP brings these workflows into one operational portal, with role-aware interfaces and review steps before consequential actions.",
    ],
    tags: ["Next.js", "React", "TypeScript", "Supabase", "PostgreSQL"],
  },
  image: {
    src: erpDashboard,
    alt: "PRSSO ERP dashboard concept with sales, purchasing, manufacturing, and approval workflows.",
    caption: "Concept preview · illustrative sample data",
  },
  product: {
    eyebrow: "The product",
    title: "A shared operational context",
    scope: [
      { label: "Sales orders and invoice printing", icon: "sales" },
      { label: "Purchasing and receiving", icon: "purchasing" },
      { label: "Inventory, warehouses, and batches", icon: "inventory" },
      { label: "Manufacturing orders and completion", icon: "manufacturing" },
      { label: "Role-based review and approvals", icon: "approvals" },
    ],
  },
  contribution: {
    eyebrow: "My contribution",
    title: "Requirements, Workflows & Delivery",
    body: "As Full-Stack Software Engineer at PRSSO, I lead the requirements and development direction of PRSSO ERP, translating day-to-day business needs into workflows across sales, purchasing, inventory, manufacturing, and approvals. My contribution includes defining business rules and access requirements, prioritizing improvements, and reviewing changes against operational scenarios. I have helped refine workflows such as partial dispatch, returns and reshipment, manufacturing costing, and task management. I contribute to implementing and refining operational interfaces, Daftara review workflows, approval safeguards, and invoice printing. I also coordinate implementation and validation, with particular attention to inventory consistency, permission boundaries, and auditability.",
  },
  outcome: {
    eyebrow: "The shipped outcome",
    title: "Review before action",
    body: "The deployed portal supports reviewing imported records, approving purchasing workflows, and printing linked invoices. Source or cost changes require a fresh review instead of silently reusing an earlier approval.",
    muted: "The focus is traceable decisions across connected workflows.",
    status: "Reviewed",
  },
} as const;
