/**
 * Arabic project text. Same projects, links, images and stacks as content/en/projects.ts;
 * only the words change, and every claim stays within docs/content-evidence.md.
 * Brand and product names keep their own spelling.
 */
import * as en from "../en/projects";
import type { Project } from "../en/projects";
import type { Localized } from "../types";

type Words = { title?: string; description: string; contribution: string; imageAlt?: string };

const words: Record<string, Words> = {
  "mizan-erp": {
    description:
      "نظام ERP سحابي لمحلات السوبرماركت وتجار الجملة في السودان، يربط المحاسبة والمخزون والمبيعات في منصة واحدة. تواصل نقطة البيع فيه البيع دون إنترنت، ويمكن تسعير الأصناف بالدولار أو الجنيه وفق سعر صرف يومي، وتُرسل الفواتير وكشوف الحساب عبر واتساب.",
    contribution:
      "حدّدت متطلبات المنتج ونموذج البيانات، وبنيت المنصة بـ Next.js و Supabase: قواعد الترحيل والصلاحيات مطبّقة داخل PostgreSQL، ونقطة بيع تعمل دون اتصال وتزامن كل فاتورة مرة واحدة فقط، ولوحة للمالك بالعربية مصممة للجوال أولاً.",
    imageAlt:
      "لوحة المالك في Mizan ERP ببيانات توضيحية: مبيعات اليوم، وديون العملاء، والنقد المتوفر، وإجراءات سريعة، وسعر الدولار الحالي.",
  },
  "prsso-erp": {
    description: "منصة تشغيلية تربط المبيعات والمشتريات والمخزون والتصنيع والاعتمادات لدى PRSSO.",
    contribution:
      "أقود المتطلبات وتصميم سير العمل، وأساهم في تنفيذ الواجهات، وأنسّق التحقق من مراجعات دفترة والاعتمادات وطباعة الفواتير.",
  },
  "prsso-com": {
    description: "موقع للمنتجات والعلامة التجارية يساعد الزوار على استكشاف المنتجات، والعثور على نقاط البيع، وإرسال استفسارات الأعمال.",
    contribution: "طوّرت الموقع وأتولّى صيانته، بما في ذلك صفحات المواقع والتواصل، وروابط تطبيقات التوصيل، ومسارات التسجيل.",
  },
  "saudi-flavor-house": {
    title: "سعودي فليفر هاوس", // the company's own Arabic name (saudi-flavor.sa)
    description: "موقع ثنائي اللغة يعرض تطوير النكهات وقدرات المختبر والحلول المقدّمة لمصنّعي الأغذية.",
    contribution: "بنيت الموقع ثنائي اللغة وحسّنته، بما في ذلك الصفحات المترجمة وسبل التواصل وطريقة ظهوره في البحث.",
  },
  trp: {
    description: "موقع عربي لشركة خدمات تقنية: تطبيق Odoo و ERPNext، والبرمجيات المخصصة، والاستضافة، وتحليل الأعمال.",
    contribution: "طوّرت واجهة الموقع، بما في ذلك صفحات الخدمات وسبل التواصل.",
  },
  dra: {
    description: "موقع شركة يعرض خدمات تطوير المواقع والتطبيقات والتصميم الجرافيكي.",
    contribution: "طوّرت واجهة موقع الشركة لعرض خدماتها الرقمية.",
  },
  "dra-events": {
    description: "موقع شركة يعرض خدمات تخطيط الفعاليات واختيار المواقع وإدارة الفعاليات.",
    contribution: "طوّرت الواجهة الأمامية لعرض خدمات تخطيط الفعاليات وإدارتها.",
  },
  "qoon-express": {
    description: "واجهة تجارة اجتماعية تربط المتسوقين بالمنتجات والمتاجر المحلية.",
    contribution: "بنيت واجهة التسوق لاستكشاف المنتجات والمتاجر المحلية.",
  },
  "dragon-app": {
    description: "واجهة طلبات للمطاعم والمقاهي لتصفّح الوجبات والمشروبات والأماكن المحلية.",
    contribution: "بنيت واجهة تصفّح المطاعم والمقاهي للوجبات والمشروبات والأماكن.",
  },
  filmpire: {
    description: "تطبيق React لاكتشاف الأفلام، فيه تصفّح حسب النوع، ومقاطع دعائية، ومعلومات طاقم العمل، وتسجيل دخول، بتنسيق Material UI.",
    contribution: "بنيت واجهة أمامية لاكتشاف الأفلام بصفحات تصفّح وتفاصيل.",
  },
  bazar: {
    title: "متجر Bazar",
    description: "تجربة متجر إلكتروني بـ React فيها بحث عن المنتجات وتصفية وسلة مشتريات وشاشات دفع.",
    contribution: "بنيت واجهة المتجر بتصفية المنتجات والسلة وشاشات الدفع.",
  },
  "fitness-exercises": {
    title: "تمارين اللياقة",
    description: "مستكشف تمارين بـ React فيه تصفية حسب مجموعة العضلات، وتعليمات مفصّلة، ومقاطع فيديو ذات صلة، وربط بواجهة API.",
    contribution: "بنيت مستكشف تمارين بتصفية وصفحات تفاصيل متصلة بواجهة API.",
  },
  "hotel-booking": {
    title: "واجهة حجز فنادق",
    description: "واجهة حجز فنادق بـ React فيها بحث وترتيب وتصفية وتخطيطات متجاوبة.",
    contribution: "بنيت الواجهة الأمامية للحجز بالبحث والترتيب والتخطيطات المتجاوبة.",
  },
  "js-ecommerce": {
    title: "متجر إلكتروني بـ JavaScript",
    description: "متجر متجاوب متعدد الصفحات فيه بحث عن المنتجات وسلة مشتريات، مبني بـ HTML و CSS و JavaScript.",
    contribution: "نفّذت صفحات المتجر والبحث عن المنتجات وتفاعلات سلة المشتريات.",
  },
  "responsive-storefront": {
    title: "واجهة متجر متجاوبة",
    description: "واجهة متجر متجاوبة مبنية بـ HTML و CSS و JavaScript، بتخطيطات قابلة لإعادة الاستخدام و Flexbox و CSS Grid.",
    contribution: "بنيت تخطيطات متجر قابلة لإعادة الاستخدام بـ Flexbox و CSS Grid.",
  },
  "product-management": {
    title: "نظام إدارة المنتجات",
    description: "مدير منتجات بـ JavaScript فيه إضافة وتعديل وحذف وبحث، وحساب الأسعار، والتحقق من المدخلات، والتخزين المحلي.",
    contribution: "نفّذت عمليات إدارة المنتجات والتحقق وحساب الأسعار والتخزين المحلي.",
  },
  "css-animation-template": {
    title: "قالب حركات CSS",
    description: "قالب موقع متجاوب يستكشف تحويلات CSS وحركاتها والتأثيرات التفاعلية.",
    contribution: "بنيت قالباً تدريبياً لاستكشاف التخطيط والحركة في CSS.",
  },
  "modern-interface-template": {
    title: "قالب واجهة حديثة",
    description: "واجهة متجاوبة مبنية بـ CSS Grid و Flexbox وتخطيطات تتكيّف مع أحجام الشاشات المختلفة.",
    contribution: "نفّذت واجهة تدريبية بـ HTML و CSS.",
  },
  "responsive-website-template": {
    title: "قالب موقع متجاوب",
    description: "قالب موقع مبني بـ HTML و CSS، بأقسام قابلة لإعادة الاستخدام وتخطيطات متجاوبة.",
    contribution: "بنيت قالب موقع متجاوباً للتدرّب على التخطيط عبر أحجام الشاشات.",
  },
  "memory-blocks": {
    title: "لعبة مكعبات الذاكرة",
    description: "لعبة مطابقة للذاكرة تعمل في المتصفح، مبنية بـ JavaScript.",
    contribution: "نفّذت تفاعلات المطابقة وحالة اللعبة بـ JavaScript.",
  },
  hangman: {
    title: "لعبة الرجل المشنوق",
    description: "لعبة تخمين كلمات مبنية بـ JavaScript.",
    contribution: "نفّذت اختيار الكلمات وتفاعلات التخمين وحالة اللعبة بـ JavaScript.",
  },
};

function translate(list: Project[]): Project[] {
  return list.map((p) => {
    const w = words[p.slug];
    if (!w) throw new Error(`Missing Arabic text for project "${p.slug}"`);
    const link = p.link.kind === "case-study" ? { ...p.link, href: "/ar/work/prsso-erp" } : p.link;
    return { ...p, ...w, title: w.title ?? p.title, link };
  });
}

export const categoryLabels: Localized<typeof en.categoryLabels> = {
  "business-systems": "أنظمة الأعمال",
  "company-websites": "مواقع الشركات",
  "web-applications": "تطبيقات الويب",
  "interface-experiments": "تجارب الواجهات",
};

export const linkLabels: Localized<typeof en.linkLabels> = {
  "case-study": "اقرأ دراسة الحالة",
  website: "زُر الموقع",
  "archived-preview": "اعرض المعاينة المؤرشفة",
};

export const selectedProjects = translate(en.selectedProjects);
export const clientProjects = translate(en.clientProjects);
export const earlierProjects = translate(en.earlierProjects);

export const work: Localized<typeof en.work> = {
  eyebrow: "أعمال مختارة",
  title: "مبنيّة حول غاية.",
  note: "أنظمة أعمال وتطبيقات ويب مختارة.",
  filters: [
    { value: "all", label: "كل الأعمال المختارة" },
    { value: "business-systems", label: "أنظمة الأعمال" },
    { value: "company-websites", label: "مواقع الشركات" },
    { value: "web-applications", label: "تطبيقات الويب" },
  ],
  archives: [
    {
      id: "client-projects",
      title: "مشاريع أخرى للعملاء",
      intro: "مواقع شركات وواجهات أخرى موجّهة للعملاء. الشيفرة المصدرية خاصة، وروابط المواقع محفوظة.",
      projects: clientProjects,
    },
    {
      id: "earlier-work",
      title: "أعمال وتجارب سابقة",
      intro:
        "تطبيقات وقوالب وألعاب سابقة تُظهر أساسياتي في الواجهات الأمامية. وحيث لم يتسنَّ إثبات نسخة تجريبية حالية تحت حساب GitHub الخاص بي، حُفظت معاينة المشروع الأصلية.",
      projects: earlierProjects,
    },
  ],
};
