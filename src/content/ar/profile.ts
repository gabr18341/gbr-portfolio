/** Arabic profile. Translated from content/en/profile.ts; same claims, nothing added. */
import { profile as en } from "../en/profile";
import type { Localized } from "../types";

export const profile: Localized<typeof en> = {
  ...en,
  name: "جابر أحمد",
  greeting: "مرحباً، أنا جابر أحمد",
  rolesPrefix: "وأعمل",
  roles: ["مهندس برمجيات متكامل (Full-Stack)", "مطوّر أنظمة ERP وأنظمة أعمال", "مهندس حلول برمجية"],
  intro:
    "أنا مهندس برمجيات متكامل أبني تطبيقات ويب ومنصات أعمال جاهزة للتشغيل الفعلي. تشمل خبرتي React و Next.js و TypeScript و Supabase و PostgreSQL، وربط الأنظمة عبر واجهات API، والمصادقة وإدارة الصلاحيات، والنشر السحابي. عملت على أنظمة ERP وسير عمل تشغيلية معقدة، وأحوّل متطلبات العمل الحقيقية إلى برمجيات آمنة وقابلة للتوسع وسهلة الاستخدام.",
  // Social labels are brand names and stay as written (en.socials).
  tagline: "أنظمة أعمال. تجارب ويب.",
};
