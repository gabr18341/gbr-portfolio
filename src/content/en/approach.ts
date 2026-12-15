/**
 * "How I work" — the spine of the Traveling Record story.
 * `status` is the record state shown when the record passes each step (phase 5).
 */
export const approach = {
  eyebrow: "How I work",
  title: ["From business needs", "to working software."],
  steps: [
    {
      number: "01",
      title: "Understand the workflow",
      body: "Clarify requirements, business rules, and who needs access.",
      status: "Understood",
      icon: "understand",
    },
    {
      number: "02",
      title: "Connect the pieces",
      body: "Translate the workflow into interfaces, data, and integrations.",
      status: "Connected",
      icon: "connect",
    },
    {
      number: "03",
      title: "Validate & refine",
      body: "Review real scenarios, check permissions, and iterate on the details.",
      status: "Validated",
      icon: "validate",
    },
  ],
  links: [
    { label: "View Selected Work", href: "#portfolio" },
    { label: "Contact Me", href: "#contact" },
  ],
} as const;
