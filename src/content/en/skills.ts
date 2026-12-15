/** Skills — 15 labels in three groups, verbatim from the legacy site. */
export const skills = {
  eyebrow: "Technical toolkit",
  title: "My Skills",
  groups: [
    {
      id: "interfaces",
      title: "Interfaces",
      icon: "code",
      items: [
        "TypeScript & JavaScript",
        "React & Next.js",
        "Vue & Nuxt",
        "HTML, CSS & Tailwind CSS",
        "Responsive design & keyboard access",
      ],
    },
    {
      id: "data",
      title: "Data & workflows",
      icon: "data",
      items: [
        "Supabase & PostgreSQL",
        "REST APIs & integrations",
        "Authentication & authorization",
        "Validation & review states",
        "Exact-decimal data handling",
      ],
    },
    {
      id: "delivery",
      title: "Delivery",
      icon: "delivery",
      items: [
        "Git & GitHub",
        "Vercel deployment workflows",
        "TypeScript checks & regression tests",
        "API-connected user interfaces",
        "Requirements-to-interface iteration",
      ],
    },
  ],
} as const;
