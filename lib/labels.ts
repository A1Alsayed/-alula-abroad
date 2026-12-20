import type { Status } from "./plan";
export const STATUS_AR: Record<Status, string> = { ok: "مؤهل", edge: "على الحافة", no: "مش مؤهل", unknown: "ناقص بيانات" };
export const FIT_AR: Record<Status, string> = { ok: "يوصل", edge: "قريب", no: "أقل", unknown: "؟" };
export const STUDENT_STATUSES = ["جديد", "بيجاوب الأسئلة", "الخطة جاهزة", "بيقدّم", "اتقبل", "سافر", "متوقف"];
// الحالات القديمة قبل التصميم الجديد
const OLD: Record<string, string> = { "اتعملت الخطة": "الخطة جاهزة", "بيحضّر للاختبارات": "الخطة جاهزة", "قدّم على الجامعات": "بيقدّم" };
export const normStatus = (s: string | null | undefined) => (s && OLD[s]) || (s && STUDENT_STATUSES.includes(s) ? s : "جديد");
export const STATUS_COLOR: Record<string, string> = { "جديد": "#6E6E7A", "بيجاوب الأسئلة": "#29B5CC", "الخطة جاهزة": "#2C2B72", "بيقدّم": "#F3C21B", "اتقبل": "#137A55", "سافر": "#D61F35", "متوقف": "#9A9AA6" };
export const fmtDate = (d: string | Date) =>
  new Date(d).toLocaleDateString("ar-KW-u-nu-latn", { day: "numeric", month: "long", year: "numeric" });
