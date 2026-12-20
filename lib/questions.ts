// الأسئلة المتفرعة: سؤال واحد في المرة، وكل سؤال ليه شرط ظهور (when) حسب الإجابات اللي قبله.
// unlocks: بيوصف للكونسلر الأسئلة اللي الإجابة دي هتفتحها، وبيظهر تحت الاختيارات.
import { MAJORS, type Major } from "./data/majors";
import { COUNTRIES } from "./data/countries";
import type { Answers } from "./types";

export type StageKey = "student" | "study" | "wish" | "english" | "funding" | "review";
export const STAGES: { key: StageKey; title: string }[] = [
  { key: "student", title: "الطالب" },
  { key: "study", title: "الدراسة" },
  { key: "wish", title: "التخصص والدولة" },
  { key: "english", title: "اللغة والاختبارات" },
  { key: "funding", title: "التمويل والبعثة" },
  { key: "review", title: "مراجعة وإصدار الخطة" },
];

type K = keyof Answers;
export type Option = { value: string; label: string; hint?: string; icon?: string; unlocks?: string[] };
export type Field = { key: K; label: string; type?: "text" | "tel" | "number" | "date"; placeholder?: string; hint?: string; ltr?: boolean; wide?: boolean };
export type Question = {
  id: string;
  stage: StageKey;
  title: (a: Answers) => string;
  sub?: (a: Answers) => string;
  when?: (a: Answers) => boolean;
  optional?: boolean;
} & (
  | { kind: "choice"; key: K; options: (a: Answers) => Option[]; columns?: 1 | 2 | 3 }
  | { kind: "fields"; fields: (a: Answers) => Field[]; checks?: { key: K; label: string }[] }
  | { kind: "checks"; checks: { key: K; label: string; hint?: string }[]; fields?: Field[] }
  | { kind: "review" }
);

const FIELD_GROUP: Record<string, Answers["field"]> = {
  "طبي وصحي": "medical",
  "هندسة": "engineering",
  "كمبيوتر وعلوم": "computing",
  "أعمال": "business",
  "إنساني وفنون": "humanities",
};
export const majorField = (m: Major) => FIELD_GROUP[m.group] || "unsure";
const thanwia = (a: Answers) => a.schoolType === "gov" || a.schoolType === "private_ar";
const selectedMajors = (a: Answers) => [a.major1, a.major2].map((k) => MAJORS.find((m) => m.key === k)).filter(Boolean) as Major[];
const selectedCountries = (a: Answers) => [a.country1, a.country2].filter(Boolean) as string[];
const isKw = (a: Answers) => a.nationality !== "other";

const majorOptions = (a: Answers, exclude?: string): Option[] =>
  MAJORS.filter((m) => (a.field && a.field !== "unsure" ? majorField(m) === a.field : true))
    .filter((m) => !(a.stream === "lit" && m.stream === "sci"))
    .filter((m) => m.key !== exclude)
    .map((m) => ({
      value: m.key,
      label: m.ar,
      hint: [m.en, m.aptitude ? "محتاج القدرات" : ""].filter(Boolean).join(" · "),
      unlocks: [m.aptitude ? "اختبار القدرات" : "", m.medical ? "UCAT لو الدولة بريطانيا أو أيرلندا" : ""].filter(Boolean),
    }));

export const QUESTIONS: Question[] = [
  // ---------- الطالب ----------
  {
    id: "name", stage: "student", kind: "fields",
    title: () => "نبدأ بالأساسيات: مين الطالب؟",
    sub: () => "الاسم والتليفون بيظهروا في ملف الطالب وفي الخطة المطبوعة.",
    fields: () => [
      { key: "name", label: "اسم الطالب", placeholder: "الاسم الثلاثي", wide: true },
      { key: "phone", label: "تليفون الطالب", type: "tel", ltr: true },
      { key: "guardianPhone", label: "تليفون ولي الأمر", type: "tel", ltr: true },
    ],
  },
  {
    id: "nationality", stage: "student", kind: "choice", key: "nationality", columns: 2,
    title: () => "الطالب كويتي؟",
    sub: () => "البعثات الحكومية للكويتيين بس، فالإجابة دي بتغيّر شكل الخطة كلها.",
    options: () => [
      { value: "kw", label: "كويتي", icon: "KW", hint: "نشوف البعثة الأصلية والمتميزة والضم", unlocks: ["أسئلة البعثة الحكومية"] },
      { value: "other", label: "مش كويتي", icon: "؟", hint: "الخطة هتبقى على حسابه", unlocks: ["أسئلة الميزانية بدل البعثة"] },
    ],
  },
  {
    id: "birth", stage: "student", kind: "fields",
    title: () => "تاريخ ميلاد الطالب؟",
    sub: () => "بنحسب سنه وقت السفر: أقل من 18 محتاج ترتيبات سكن وولي أمر، والبعثات المتميزة من 16 لـ 23 سنة.",
    fields: () => [{ key: "birthDate", label: "تاريخ الميلاد", type: "date" }],
  },
  // ---------- الدراسة ----------
  {
    id: "grade", stage: "study", kind: "choice", key: "grade", columns: 3,
    title: () => "الطالب في سنة كام؟",
    options: () => [
      { value: "11", label: "حادي عشر", icon: "١١", hint: "الخطة على سنتين", unlocks: ["النسبة هتبقى متوقعة"] },
      { value: "12", label: "ثاني عشر", icon: "١٢", hint: "يتخرج السنة دي", unlocks: ["النسبة متوقعة أو نهائية"] },
      { value: "grad", label: "خريج", icon: "✓", hint: "خلص الثانوية", unlocks: ["سنة التخرج"] },
    ],
  },
  {
    id: "gradYear", stage: "study", kind: "fields", when: (a) => a.grade === "grad",
    title: () => "اتخرج من الثانوية سنة كام؟",
    sub: () => "البعثات المتميزة بتشترط إن الثانوية تكون من سنتين أو أقل.",
    fields: () => [{ key: "gradYear", label: "سنة التخرج", type: "number", placeholder: "2026", ltr: true }],
  },
  {
    id: "school", stage: "study", kind: "choice", key: "schoolType", columns: 2,
    title: () => "الطالب في أنهي نوع مدرسة؟",
    sub: () => "الإجابة دي بتحدد الأسئلة الجاية: نوع الشهادة، والدرجات اللي هنسأل عليها، وهل يدخل الجامعة مباشر ولا بسنة تأسيسية.",
    options: () => [
      { value: "gov", label: "حكومي", icon: "ح", hint: "ثانوية كويتية، نسبة مئوية", unlocks: ["النسبة المئوية", "درجات المواد"] },
      { value: "private_ar", label: "خاص عربي", icon: "خ", hint: "ثانوية كويتية، نسبة مئوية", unlocks: ["النسبة المئوية", "درجات المواد"] },
      { value: "british", label: "بريطاني", icon: "UK", hint: "IGCSE و A-Level", unlocks: ["عدد مواد IGCSE", "مواد A-Level المتوقعة", "النسبة بعد المعادلة"] },
      { value: "american", label: "أمريكي", icon: "US", hint: "High School Diploma و SAT/AP", unlocks: ["GPA", "SAT", "النسبة بعد المعادلة"] },
      { value: "ib", label: "IB", icon: "IB", hint: "IB Diploma بالنقاط", unlocks: ["نقاط IB", "النسبة بعد المعادلة"] },
    ],
  },
  {
    id: "stream", stage: "study", kind: "choice", key: "stream", columns: 2,
    title: (a) => (thanwia(a) ? "القسم علمي ولا أدبي؟" : "الشهادة بعد المعادلة هتتحسب علمي ولا أدبي؟"),
    sub: () => "التخصصات الطبية والهندسية والعلوم محتاجة علمي، فالأدبي بيخفي التخصصات دي.",
    options: () => [
      { value: "sci", label: "علمي", icon: "ع", hint: "كل التخصصات متاحة" },
      { value: "lit", label: "أدبي", icon: "أ", hint: "أعمال وإعلام وعلوم إنسانية", unlocks: ["هنخفي التخصصات العلمية"] },
    ],
  },
  {
    id: "percent", stage: "study", kind: "fields", when: thanwia,
    title: (a) => (a.grade === "grad" ? "نسبة الثانوية كام؟" : "النسبة المتوقعة كام؟"),
    sub: () => "بنقارنها بحد التخصص في جدول الوزارة. لو لسه النتيجة ماطلعتش علّم إنها تقدير.",
    fields: () => [{ key: "percent", label: "النسبة المئوية %", type: "number", placeholder: "92", ltr: true }],
    checks: [{ key: "percentEstimate", label: "دي نسبة تقديرية، النتيجة لسه ماطلعتش" }],
  },
  {
    id: "british", stage: "study", kind: "fields", when: (a) => a.schoolType === "british",
    title: () => "درجات IGCSE و A-Level",
    sub: () => "الجامعات البريطانية بتقبل مباشر بالـ A-Level، والوزارة بتعادلها لنسبة.",
    fields: () => [
      { key: "igcseCount", label: "عدد مواد IGCSE اللي نجح فيها", type: "number", ltr: true },
      { key: "aLevels", label: "مواد A-Level والدرجات المتوقعة", placeholder: "Maths A, Physics B, Chemistry B", ltr: true, wide: true },
      { key: "percent", label: "النسبة بعد معادلة الوزارة % (لو معروفة)", type: "number", ltr: true },
    ],
    checks: [{ key: "percentEstimate", label: "النسبة دي تقديرية" }],
  },
  {
    id: "american", stage: "study", kind: "fields", when: (a) => a.schoolType === "american",
    title: () => "درجات الشهادة الأمريكية",
    sub: () => "الـ GPA و SAT بيحددوا الدخول المباشر في أمريكا، والوزارة بتعادل الشهادة لنسبة.",
    fields: () => [
      { key: "gpa", label: "GPA (من 4)", type: "number", placeholder: "3.6", ltr: true },
      { key: "sat", label: "SAT (لو امتحنه)", type: "number", placeholder: "1250", ltr: true },
      { key: "percent", label: "النسبة بعد معادلة الوزارة % (لو معروفة)", type: "number", ltr: true },
    ],
    checks: [{ key: "percentEstimate", label: "النسبة دي تقديرية" }],
  },
  {
    id: "ib", stage: "study", kind: "fields", when: (a) => a.schoolType === "ib",
    title: () => "نقاط IB Diploma",
    fields: () => [
      { key: "ibPoints", label: "النقاط المتوقعة (من 45)", type: "number", placeholder: "36", ltr: true },
      { key: "percent", label: "النسبة بعد معادلة الوزارة % (لو معروفة)", type: "number", ltr: true },
    ],
    checks: [{ key: "percentEstimate", label: "النسبة دي تقديرية" }],
  },
  {
    id: "subjects", stage: "study", kind: "fields", optional: true, when: (a) => a.stream === "sci",
    title: () => "درجات المواد العلمية والإنجليزي",
    sub: () => "اختياري، بس بيساعدنا نختار الجامعات الأنسب. سيبه فاضي لو مش معروف.",
    fields: () => [
      { key: "math", label: "رياضيات", type: "number", ltr: true },
      { key: "english", label: "إنجليزي", type: "number", ltr: true },
      { key: "physics", label: "فيزياء", type: "number", ltr: true },
      { key: "chemistry", label: "كيمياء", type: "number", ltr: true },
      { key: "biology", label: "أحياء", type: "number", ltr: true },
    ],
  },
  // ---------- التخصص والدولة ----------
  {
    id: "field", stage: "wish", kind: "choice", key: "field", columns: 2,
    title: () => "الطالب عايز يدرس في أنهي مجال؟",
    sub: () => "بعدها هنعرض تخصصات المجال ده بس.",
    options: (a) =>
      [
        { value: "medical", label: "طبي وصحي", icon: "+", hint: "طب، أسنان، صيدلة، تمريض...", unlocks: ["اختبار القدرات", "UCAT لبريطانيا"], sci: true },
        { value: "engineering", label: "هندسة", icon: "⚙", hint: "مدني، كهربا، ميكانيكا...", unlocks: ["اختبار القدرات"], sci: true },
        { value: "computing", label: "كمبيوتر وعلوم", icon: "</>", hint: "علوم كمبيوتر، أمن سيبراني، رياضيات", sci: true },
        { value: "business", label: "أعمال", icon: "$", hint: "إدارة، محاسبة، تمويل، تسويق" },
        { value: "humanities", label: "إنساني وفنون", icon: "✎", hint: "إعلام، علوم سياسية، تصميم" },
        { value: "unsure", label: "لسه مش متأكد", icon: "؟", hint: "هنعرض كل التخصصات" },
      ].filter((o) => !(a.stream === "lit" && o.sci)),
  },
  {
    id: "major1", stage: "wish", kind: "choice", key: "major1", columns: 2,
    title: () => "التخصص الأول؟",
    options: (a) => majorOptions(a),
  },
  {
    id: "major2", stage: "wish", kind: "choice", key: "major2", columns: 2, optional: true,
    title: () => "فيه تخصص بديل لو الأول ماجاش؟",
    sub: () => "اختياري. بيدخل في الخيار البديل في الخطة.",
    options: (a) => [{ value: "none", label: "مفيش بديل", icon: "—" }, ...majorOptions({ ...a, field: "unsure" } as Answers, a.major1)],
  },
  {
    id: "country1", stage: "wish", kind: "choice", key: "country1", columns: 2,
    title: () => "عايز يدرس فين؟",
    sub: () => "الدولة بتحدد اختبار اللغة، وطريقة الدخول، ومواعيد التقديم.",
    options: () =>
      COUNTRIES.map((c) => ({
        value: c.key,
        label: c.ar,
        icon: { uk: "UK", usa: "US", ireland: "IE", australia: "AU", canada: "CA" }[c.key],
        hint: c.intakes,
        unlocks: [c.key === "uk" ? "IELTS for UKVI" : c.key === "usa" || c.key === "canada" ? "TOEFL أو IELTS + SAT" : "IELTS Academic"],
      })),
  },
  {
    id: "country2", stage: "wish", kind: "choice", key: "country2", columns: 2, optional: true,
    title: () => "دولة تانية كبديل؟",
    options: (a) => [{ value: "none", label: "مفيش", icon: "—" }, ...COUNTRIES.filter((c) => c.key !== a.country1).map((c) => ({ value: c.key, label: c.ar, hint: c.intakes }))],
  },
  {
    id: "intake", stage: "wish", kind: "choice", key: "intake", columns: 2,
    title: () => "عايز يبدأ إمتى؟",
    options: () => [
      { value: "sep", label: "سبتمبر", icon: "٩", hint: "الموعد الأساسي لكل الدول" },
      { value: "jan", label: "يناير", icon: "١", hint: "متاح في بعض برامج Foundation وأمريكا" },
    ],
  },
  // ---------- اللغة والاختبارات ----------
  {
    id: "englishTest", stage: "english", kind: "choice", key: "englishTest", columns: 3,
    title: () => "عنده شهادة لغة إنجليزي؟",
    sub: () => "شرط البعثة: IELTS 5.5 في كل band أو TOEFL 47، والجامعة غالباً بتطلب أعلى.",
    options: () => [
      { value: "ielts", label: "IELTS", icon: "IE", unlocks: ["الدرجة الكلية وأقل band"] },
      { value: "toefl", label: "TOEFL", icon: "TO", unlocks: ["درجة TOEFL"] },
      { value: "none", label: "لسه", icon: "—", hint: "هنحط كورس العلا في الخطة", unlocks: ["كورس IELTS في الخطوات الجاية"] },
    ],
  },
  {
    id: "ielts", stage: "english", kind: "fields", when: (a) => a.englishTest === "ielts",
    title: () => "درجة IELTS كام؟",
    fields: () => [
      { key: "ieltsOverall", label: "الدرجة الكلية", type: "number", placeholder: "6.0", ltr: true },
      { key: "ieltsMinBand", label: "أقل band", type: "number", placeholder: "5.5", ltr: true },
    ],
  },
  {
    id: "toefl", stage: "english", kind: "fields", when: (a) => a.englishTest === "toefl",
    title: () => "درجة TOEFL iBT كام؟",
    fields: () => [{ key: "toefl", label: "TOEFL iBT", type: "number", placeholder: "80", ltr: true }],
  },
  {
    id: "aptitude", stage: "english", kind: "choice", key: "aptitude", columns: 3,
    when: (a) => isKw(a) && selectedMajors(a).some((m) => m.aptitude),
    title: () => "امتحن اختبار القدرات؟",
    sub: (a) => `مطلوب في خطة البعثات لـ ${selectedMajors(a).filter((m) => m.aptitude).map((m) => m.ar).join(" و")}.`,
    options: () => [
      { value: "done", label: "امتحنه", icon: "✓", unlocks: ["النتيجة"] },
      { value: "planned", label: "حاجز", icon: "…" },
      { value: "no", label: "لسه", icon: "—", hint: "هنحطه في الجدول" },
    ],
  },
  {
    id: "aptitudeScore", stage: "english", kind: "fields", optional: true, when: (a) => a.aptitude === "done" && selectedMajors(a).some((m) => m.aptitude),
    title: () => "نتيجة اختبار القدرات؟",
    fields: () => [{ key: "aptitudeScore", label: "النتيجة", type: "number", ltr: true }],
  },
  {
    id: "ucat", stage: "english", kind: "fields", optional: true,
    when: (a) => selectedMajors(a).some((m) => m.medical) && selectedCountries(a).some((c) => c === "uk" || c === "ireland" || c === "australia"),
    title: () => "امتحن UCAT؟",
    sub: () => "الطب والأسنان في بريطانيا وأيرلندا وأستراليا بيطلبوه. سيبه فاضي لو لسه.",
    fields: () => [{ key: "ucat", label: "درجة UCAT", type: "number", placeholder: "2600", ltr: true }],
  },
  {
    id: "sat", stage: "english", kind: "fields", optional: true,
    when: (a) => selectedCountries(a).includes("usa") && a.schoolType !== "american",
    title: () => "امتحن SAT؟",
    sub: () => "اختياري في جامعات كتير في أمريكا، بس بيقوي الملف.",
    fields: () => [{ key: "sat", label: "SAT", type: "number", placeholder: "1200", ltr: true }],
  },
  // ---------- التمويل ----------
  {
    id: "wantsGov", stage: "funding", kind: "choice", key: "wantsGov", columns: 2, when: isKw,
    title: () => "عايز يقدّم على بعثة حكومية؟",
    options: () => [
      { value: "yes", label: "أيوه", icon: "✓", hint: "نحسب الأهلية للأصلية والمتميزة", unlocks: ["مواعيد تسجيل الوزارة في الجدول"] },
      { value: "no", label: "لأ", icon: "—", hint: "الخطة على حسابه" },
    ],
  },
  {
    id: "selfFund", stage: "funding", kind: "choice", key: "selfFund", columns: 3,
    title: (a) => (isKw(a) ? "لو البعثة ماجتش، الأهل ممكن يصرفوا على السنة الأولى؟" : "الأهل هيصرفوا على الدراسة؟"),
    sub: (a) => (isKw(a) ? "لو أيوه، بنضيف خيار احتياطي: يبدأ على حسابه وبعدين يتضم للبعثة." : ""),
    options: () => [
      { value: "yes", label: "أيوه", icon: "✓", unlocks: ["الميزانية", "خيار الضم الاحتياطي"] },
      { value: "maybe", label: "ممكن", icon: "~", unlocks: ["الميزانية"] },
      { value: "no", label: "لأ", icon: "—", hint: "الخيارات كلها بعثة" },
    ],
  },
  {
    id: "budget", stage: "funding", kind: "fields", optional: true, when: (a) => a.selfFund === "yes" || a.selfFund === "maybe" || a.nationality === "other",
    title: () => "الميزانية السنوية التقريبية؟",
    fields: () => [
      { key: "budget", label: "بالدينار الكويتي في السنة", placeholder: "9000", ltr: true },
      { key: "sponsor", label: "مين هيصرف؟", placeholder: "الأهل، جهة عمل..." },
    ],
  },
  {
    id: "extras", stage: "funding", kind: "checks", optional: true,
    title: () => "حاجة تانية لازم نعرفها؟",
    sub: () => "علّم اللي ينطبق بس.",
    checks: [
      { key: "companion", label: "محتاج مرافق", hint: "نراجع شروط المرافق وفيزته" },
      { key: "visaRefusal", label: "اترفضله فيزا قبل كده", hint: "لازم يتذكر في الطلب الجديد" },
    ],
    fields: [
      { key: "siblingsAbroad", label: "إخوات بيدرسوا برا؟ فين؟" },
      { key: "specialNeeds", label: "احتياجات خاصة أو صحية" },
    ],
  },
  // ---------- مراجعة ----------
  {
    id: "review", stage: "review", kind: "review",
    title: () => "كده الملف كامل. راجع الملخص وطلّع الخطة",
  },
];

export const visibleQuestions = (a: Answers) => QUESTIONS.filter((q) => !q.when || q.when(a));

export function isAnswered(q: Question, a: Answers): boolean {
  if (q.kind === "choice") return a[q.key] !== "" && a[q.key] !== undefined;
  if (q.kind === "fields") return q.fields(a).some((f) => String(a[f.key] ?? "").trim() !== "");
  return true;
}

/** نسبة جاهزية الملف: الأسئلة الأساسية اللي اتجاوبت من الأسئلة الظاهرة */
export function readiness(a: Answers) {
  const req = visibleQuestions(a).filter((q) => !q.optional && q.kind !== "review");
  const done = req.filter((q) => isAnswered(q, a)).length;
  return req.length ? Math.round((done / req.length) * 100) : 0;
}
export const stageOf = (k: StageKey) => STAGES.findIndex((s) => s.key === k);
