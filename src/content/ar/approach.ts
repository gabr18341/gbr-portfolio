import { approach as en } from "../en/approach";
import type { Localized } from "../types";

export const approach: Localized<typeof en> = {
  eyebrow: "طريقتي في العمل",
  title: ["من احتياجات العمل", "إلى برمجيات تعمل."],
  steps: [
    { ...en.steps[0], title: "فهم سير العمل", body: "توضيح المتطلبات وقواعد العمل، ومن يحتاج إلى أي صلاحية." },
    { ...en.steps[1], title: "ربط الأجزاء", body: "تحويل سير العمل إلى واجهات وبيانات وتكاملات." },
    { ...en.steps[2], title: "التحقق والتحسين", body: "مراجعة سيناريوهات حقيقية، والتحقق من الصلاحيات، وتحسين التفاصيل." },
  ],
  links: [
    { label: "استعرض الأعمال المختارة", href: "#portfolio" },
    { label: "تواصل معي", href: "#contact" },
  ],
};
