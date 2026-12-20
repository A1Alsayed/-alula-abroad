import type { Status } from "./plan";
export const STATUS_AR: Record<Status, string> = { ok: "مؤهل", edge: "على الحافة", no: "مش مؤهل", unknown: "ناقص بيانات" };
export const FIT_AR: Record<Status, string> = { ok: "يوصل", edge: "قريب", no: "أقل", unknown: "؟" };
export const STUDENT_STATUSES = ["جديد", "اتعملت الخطة", "بيحضّر للاختبارات", "قدّم على الجامعات", "اتقبل", "سافر", "متوقف"];
export const fmtDate = (d: string | Date) =>
  new Date(d).toLocaleDateString("ar-KW-u-nu-latn", { day: "numeric", month: "long", year: "numeric" });
