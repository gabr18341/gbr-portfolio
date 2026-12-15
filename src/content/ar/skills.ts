import { skills as en } from "../en/skills";
import type { Localized } from "../types";

export const skills: Localized<typeof en> = {
  eyebrow: "الأدوات التقنية",
  title: "مهاراتي",
  groups: [
    {
      ...en.groups[0],
      title: "الواجهات",
      items: [
        "TypeScript و JavaScript",
        "React و Next.js",
        "Vue و Nuxt",
        "HTML و CSS و Tailwind CSS",
        "التصميم المتجاوب والتنقل بلوحة المفاتيح",
      ],
    },
    {
      ...en.groups[1],
      title: "البيانات وسير العمل",
      items: [
        "Supabase و PostgreSQL",
        "واجهات REST والتكاملات",
        "المصادقة وإدارة الصلاحيات",
        "حالات التحقق والمراجعة",
        "معالجة البيانات بدقة عشرية تامة",
      ],
    },
    {
      ...en.groups[2],
      title: "التسليم",
      items: [
        "Git و GitHub",
        "سير النشر على Vercel",
        "فحوص TypeScript واختبارات الانحدار",
        "واجهات مستخدم متصلة بواجهات API",
        "التكرار من المتطلبات إلى الواجهة",
      ],
    },
  ],
};
