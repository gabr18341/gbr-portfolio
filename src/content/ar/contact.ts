import { contact as en } from "../en/contact";
import type { Localized } from "../types";

export const contact: Localized<typeof en> = {
  eyebrow: "لنبدأ الحديث",
  title: ["لنناقش وظيفة", "أو مشروعاً"],
  body: "هل توظّف لدور في هندسة البرمجيات، أو تخطط لتطبيق ويب؟ حدّثني عن الفريق والمشكلة وما تريد بناءه.",
  status: en.status,
  form: {
    note: "يفتح هذا النموذج مسودة في تطبيق البريد لديك، ولا يرسل أي رسالة تلقائياً.",
    name: "اسمك",
    email: "البريد الإلكتروني",
    topic: "أودّ مناقشة",
    topics: ["وظيفة", "مشروع", "أمر آخر"],
    message: "رسالتك",
    submit: "افتح مسودة البريد",
  },
};
