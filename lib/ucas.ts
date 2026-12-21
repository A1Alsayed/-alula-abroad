// دليل UCAS للعلا أبرود: الرغبات الخمسة، مراحل الملف الست، أنواع العروض، ورسالة ولي الأمر.
// المصدر: دليل UCAS الداخلي لـ ULA Center (ديسمبر 2026).
import { majorByKey } from "./data/majors";
import { programsFor } from "./data/universities";
import type { Answers } from "./types";

export type Tier = "طموح" | "متوازن" | "آمن";
export const TIERS: Tier[] = ["طموح", "طموح", "متوازن", "متوازن", "آمن"];
export const MAX_MEDICAL = 4; // UCAS: 4 رغبات بحد أقصى للطب والأسنان والبيطري
const UCAS_MEDICAL = new Set(["medicine", "dentistry", "vet"]);

export type OfferStatus = "" | "pending" | "conditional" | "unconditional" | "unsuccessful";
export const OFFER_AR: Record<OfferStatus, string> = {
  "": "لسه ماتقدّمش", pending: "مستني الرد", conditional: "عرض مشروط", unconditional: "عرض غير مشروط", unsuccessful: "اعتذار",
};
export const OFFER_TONE: Record<OfferStatus, string> = { "": "unknown", pending: "indigo", conditional: "edge", unconditional: "ok", unsuccessful: "no" };

export type UcasChoice = { tier: Tier; uni: string; course: string; medical: boolean; status: OfferStatus; conditions: string };
export type Ucas = { id: string; stages: Record<string, boolean>; choices: UcasChoice[]; firm: number; insurance: number };

export const STAGES_UCAS = [
  { key: "screen", stage: "التأهيل المبدئي", task: "مراجعة الشهادات والمعدل الحالي مقابل متطلبات التخصص" },
  { key: "lang", stage: "التأهيل المبدئي", task: "تحديد اختبار اللغة (IELTS for UKVI أو TOEFL iBT) وتثبيت موعد يطلع نتيجته قبل الإغلاق" },
  { key: "choices", stage: "بناء الطلب", task: "اعتماد الرغبات الخمسة: ٢ طموح، ٢ متوازن، ١ آمن" },
  { key: "docs", stage: "بناء الطلب", task: "مراجعة الخطاب الشخصي والتوصية والدرجات المتوقعة (Predicted Grades)" },
  { key: "submit", stage: "التقديم والتوثيق", task: "مراجعة مزدوجة من مستشار تاني، دفع الرسوم، وتسجيل رقم UCAS ID" },
  { key: "offers", stage: "إدارة العروض", task: "تثبيت الـ Firm والـ Insurance قبل الموعد، واستيفاء الشروط" },
  { key: "cas", stage: "القبول والإغلاق", task: "استخراج الـ CAS، ثم التأشيرة والسكن، أو Clearing / Extra لو محتاج" },
];

export const OFFER_GUIDE: { k: string; what: string; todo: string }[] = [
  { k: "عرض غير مشروط (Unconditional)", what: "قبول نهائي، الطالب استوفى كل الشروط.", todo: "لو اتثبت Firm المقعد بيتأكد وباقي الرغبات بتتلغي. نبدأ السكن والتأشيرة." },
  { k: "عرض مشروط (Conditional)", what: "قبول مبدئي بشرط نتيجة معينة (معدل أو IELTS/TOEFL).", todo: "نركز على استيفاء الشرط قبل الموعد ونبعت النتايج للجامعة." },
  { k: "اعتذار (Unsuccessful)", what: "الجامعة مش هتقدّم مقعد في التخصص ده.", todo: "نكمل باقي الرغبات، أو UCAS Extra لو كل الرغبات اترفضت." },
  { k: "الخيار الأساسي (Firm)", what: "الرغبة الأولى من العروض اللي وصلت.", todo: "لو مشروط، بيبقى مقعد مؤكد أول ما الشروط تتحقق." },
  { k: "الخيار الاحتياطي (Insurance)", what: "شبكة أمان لو شروط الـ Firm ماتحققتش.", todo: "لازم شروطه تكون أقل من الـ Firm عشان يأدي دوره." },
  { k: "Clearing", what: "مقاعد شاغرة بتفتح كل سنة للي ماخدش عروض أو ماستوفاش الشروط.", todo: "نبحث فوراً عن المقاعد المتبقية ونكلم الجامعات مباشرة." },
];

export const LETTER_SIGNATURE = ["فريق القبول الجامعي — م. أحمد السيد", "ULA Center", "هاتف: +965 6581 5428", "البريد الإلكتروني: president@ulacenter.com"];

export const isUcasMedical = (major: string) => UCAS_MEDICAL.has(major);

/** اقتراح الرغبات الخمسة: ٢ طموح، ٢ متوازن، ١ آمن، والطب بحد أقصى ٤ والخامسة تخصص علمي قريب */
export function suggestChoices(a: Answers): UcasChoice[] {
  const pct = a.percent ? Number(a.percent) : null;
  const m1 = a.major1;
  const medical = isUcasMedical(m1);
  const alt = a.major2 && a.major2 !== "none" && !isUcasMedical(a.major2) ? a.major2 : medical ? "biomed_sci" : a.major2 && a.major2 !== "none" ? a.major2 : "";
  const pool = programsFor("uk", m1).map((p) => ({ p, major: m1 }));
  const altPool = alt ? programsFor("uk", alt).map((p) => ({ p, major: alt })) : [];
  const tierOf = (min: number | null, rank: number): Tier => {
    if (pct !== null && min !== null) return min > pct ? "طموح" : pct - min <= 4 ? "متوازن" : "آمن";
    return rank <= 30 ? "طموح" : rank <= 60 ? "متوازن" : "آمن";
  };
  const used = new Set<string>();
  const out: UcasChoice[] = TIERS.map((tier, i) => {
    const wantAlt = medical && i === 4; // الخامسة مش طب
    const src = wantAlt ? altPool : medical ? pool : [...pool, ...altPool];
    const pick = src.find(({ p }) => !used.has(p.uni) && tierOf(p.thanwiaMin, Number(p.rank) || 999) === tier)
      ?? (wantAlt ? src.find(({ p }) => !used.has(p.uni)) : undefined);
    if (pick) used.add(pick.p.uni);
    const major = pick?.major ?? (wantAlt ? alt : m1);
    return {
      tier, uni: pick?.p.uni ?? "", course: pick?.p.degree ?? majorByKey(major)?.en ?? "",
      medical: isUcasMedical(major), status: "", conditions: "",
    };
  });
  return out;
}

export const emptyUcas = (a: Answers): Ucas => ({ id: "", stages: {}, choices: suggestChoices(a), firm: -1, insurance: -1 });

/** تنبيهات القواعد: حد الطب، والـ Insurance لازم يكون أسهل، والعرض غير المشروط كـ Firm بيلغي الباقي */
export function ucasWarnings(u: Ucas): string[] {
  const w: string[] = [];
  const med = u.choices.filter((c) => c.medical && (c.uni || c.course)).length;
  if (med > MAX_MEDICAL) w.push(`فيه ${med} رغبات طب/أسنان/بيطري، وUCAS بيسمح بـ ${MAX_MEDICAL} بس. الخامسة لازم تخصص علمي قريب.`);
  const f = u.choices[u.firm], ins = u.choices[u.insurance];
  if (f && ins && TIERS.indexOf(ins.tier) < TIERS.indexOf(f.tier)) w.push("الـ Insurance شروطه أصعب من الـ Firm، فمش هيأدي دوره كاحتياطي.");
  if (f?.status === "unconditional") w.push("الـ Firm عرض غير مشروط: المقعد اتأكد وUCAS هيلغي باقي العروض والـ Insurance.");
  if (u.firm >= 0 && u.firm === u.insurance) w.push("الـ Firm والـ Insurance نفس الرغبة.");
  for (const i of [u.firm, u.insurance]) if (i >= 0 && ["", "pending", "unsuccessful"].includes(u.choices[i]?.status)) w.push(`«${u.choices[i].uni || "الرغبة"}» لسه مافيهاش عرض، فماينفعش تتثبت.`);
  return w;
}

export function parentLetter(name: string, u: Ucas): string {
  const f = u.choices[u.firm], ins = u.choices[u.insurance];
  return [
    "السيد ولي أمر الطالب المحترم،",
    "تحية طيبة وبعد،",
    "",
    `يسر فريق العمل في ULA Center تهنئتكم بصدور عروض القبول الجامعي من الجامعات البريطانية لـ${name} عبر منصة UCAS الرسمية.`,
    "",
    "نصل الآن إلى مرحلة تثبيت الاختيارات لحجز المقعد الدراسي بصورة نهائية، ونود إحاطتكم بآلية العمل المتبعة وفق اللوائح البريطانية:",
    "",
    `الخيار الأساسي (Firm Choice): ${f ? `${f.uni} – ${f.course}` : "الجامعة والتخصص الذي يمثل الرغبة الأولى للطالب"}. في حال كان العرض مشروطاً (Conditional)، فإن المقعد يُحجز مبدئياً ويتحول إلى حجز نهائي فور تقديم النتائج النهائية واختبار اللغة بالدرجات المحددة.${f?.conditions ? ` الشروط: ${f.conditions}.` : ""}`,
    `الخيار الاحتياطي (Insurance Choice): ${ins ? `${ins.uni} – ${ins.course}` : "الجامعة البديلة"}، وتُعتمد كشبكة أمان دراسية باشتراطات أقل من الخيار الأساسي لضمان الالتحاق بها في حال لم يتم تحقيق متطلبات الرغبة الأولى بالكامل.${ins?.conditions ? ` الشروط: ${ins.conditions}.` : ""}`,
    "",
    "ملاحظة إجرائية مهمة: في حال اختيار عرض غير مشروط (Unconditional Offer) كرغبة أساسية (Firm Choice)، فإن المقعد يُعتبر محجوزاً فوراً وبشكل نهائي، ويلغي نظام UCAS تلقائياً كافة العروض الأخرى والخيار الاحتياطي.",
    "",
    "يقوم مستشارنا الأكاديمي المختص بالتواصل معكم لاعتماد التثبيت النهائي ومتابعة خطوات السكن والتأشيرة.",
    "",
    "وتفضلوا بقبول فائق التقدير والاحترام،",
    "",
    ...LETTER_SIGNATURE,
  ].join("\n");
}
