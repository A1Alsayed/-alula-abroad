// محرك الخطة: بياخد إجابات الطالب وجدول نسب الوزارة، ويطلع الخطة كاملة.
// دالة صافية (مفيش قاعدة بيانات ولا شبكة) عشان تتجرب وتشتغل في المتصفح والسيرفر بنفس الشكل.
import { MAJORS, majorByKey, type Major } from "./data/majors";
import { COUNTRIES, countryByKey, type Country, type CountryKey } from "./data/countries";
import { TRACKS, MOHE_ENGLISH, DISTINGUISHED_MEDICAL_MIN, DISTINGUISHED_AGE, PLAN_YEAR } from "./data/rules";
import { programsFor, type UniProgram } from "./data/universities";
import { PARTNERS } from "./data/partners";
import type { Answers, Requirements } from "./types";

export type Status = "ok" | "edge" | "no" | "unknown";
export type Eligibility = { track: string; title: string; status: Status; reasons: string[] };
export type ProgramFit = UniProgram & { pctFit: Status; ieltsFit: Status };
export type Option = {
  label: string;
  major: Major;
  country: Country;
  track: string;
  trackAr: string;
  route: "direct" | "foundation" | "depends";
  routeNote: string;
  requiredPct: number | null;
  programs: ProgramFit[];
  partners: { name: string; unis: string[] }[];
  why: string;
};
export type Exam = { name: string; current: string; target: string; status: Status; action: string };
export type Step = { date: Date; label: string; what: string; past: boolean; approx: boolean };
export type NextStep = { title: string; detail: string; owner: string; when: string; tone: "info" | "edge" | "no" };
export type Plan = {
  ready: boolean;
  nextSteps: NextStep[];
  headline: string;
  missing: string[];
  summary: string;
  eligibility: Eligibility[];
  options: Option[];
  exams: Exam[];
  timeline: Step[];
  documents: string[];
  costs: string[];
  alerts: string[];
};

const n = (v: string | number | null | undefined) => {
  if (v === null || v === undefined || v === "") return null;
  const x = Number(String(v).replace(",", "."));
  return isNaN(x) ? null : x;
};

export const reqKey = (major: string, country: string) => `${major}@${country}`;

function ageAt(birth: string, at: Date) {
  if (!birth) return null;
  const b = new Date(birth + "T00:00:00");
  if (isNaN(b.getTime())) return null;
  let a = at.getFullYear() - b.getFullYear();
  if (at.getMonth() < b.getMonth() || (at.getMonth() === b.getMonth() && at.getDate() < b.getDate())) a--;
  return a;
}

function startDate(a: Answers, today: Date) {
  const y = n(a.startYear) ?? (today.getMonth() >= 8 ? today.getFullYear() + 1 : today.getFullYear() + (a.grade === "11" ? 2 : 1));
  return a.intake === "jan" ? new Date(y, 0, 15) : new Date(y, 8, 15);
}

function pctStatus(pct: number | null, req: number | null, estimate: boolean): Status {
  if (pct === null || req === null) return "unknown";
  if (pct >= req) return estimate || pct - req < 1 ? "edge" : "ok";
  if (estimate && req - pct <= 2) return "edge";
  return "no";
}

export function buildPlan(a: Answers, reqs: Requirements, today = new Date()): Plan {
  const majors = [a.major1, a.major2, a.major3].map(majorByKey).filter(Boolean) as Major[];
  const countries = [a.country1, a.country2, a.country3].map(countryByKey).filter(Boolean) as Country[];
  const missing: string[] = [];
  if (!a.schoolType) missing.push("نوع المدرسة");
  if (!a.stream) missing.push("علمي ولا أدبي");
  if (!majors.length) missing.push("التخصص الأول");
  if (!countries.length) missing.push("الدولة الأولى");

  const pct = n(a.percent);
  const start = startDate(a, today);
  const kw = a.nationality === "kw";
  const age = ageAt(a.birthDate, start);
  const ieltsBand = n(a.ieltsMinBand);
  const ieltsOverall = n(a.ieltsOverall);
  const toefl = n(a.toefl);
  const englishOk = (ieltsBand !== null && ieltsBand >= MOHE_ENGLISH.ieltsBand) || (toefl !== null && toefl >= MOHE_ENGLISH.toefl);
  const thanwiaSchool = a.schoolType === "gov" || a.schoolType === "private_ar";
  const alerts: string[] = [];

  const m1 = majors[0];
  const c1 = countries[0];
  const req1 = m1 && c1 ? reqs[reqKey(m1.key, c1.key)]?.min_pct ?? null : null;

  // ---------- الأهلية ----------
  const elig: Eligibility[] = [];
  {
    const r: string[] = [];
    let s: Status = "unknown";
    if (!kw) { s = "no"; r.push("البعثات الحكومية للكويتيين بس."); }
    else if (m1 && a.stream === "lit" && m1.stream === "sci") { s = "no"; r.push(`${m1.ar} محتاج ثانوية علمي، والطالب أدبي.`); }
    else if (m1 && c1) {
      s = pctStatus(pct, req1, a.percentEstimate);
      if (req1 === null) r.push(`نسبة ${m1.ar} في ${c1.ar} مش متسجلة في جدول النسب. أضفها من صفحة قاعدة المعرفة من جدول الوزارة.`);
      else if (pct === null) r.push(`المطلوب ${req1}%، ونسبة الطالب لسه مش متسجلة.`);
      else r.push(`نسبة الطالب ${pct}%${a.percentEstimate ? " (تقدير)" : ""} والمطلوب ${req1}% حسب خطة ${reqs[reqKey(m1.key, c1.key)]?.plan_year || PLAN_YEAR}.`);
      if (m1.aptitude) r.push("التخصص ده محتاج اختبار القدرات.");
      r.push(englishOk ? "اللغة توصل لشرط التسجيل (IELTS 5.5 في كل band أو TOEFL 47)." : "لسه محتاج يوصل IELTS 5.5 في كل band أو TOEFL 47 قبل التسجيل.");
      if (s === "ok" && !englishOk) s = "edge";
    }
    elig.push({ track: "original", title: TRACKS[0].ar, status: s, reasons: r });
  }
  {
    const r: string[] = [];
    let s: Status = "edge";
    if (!kw) { s = "no"; r.push("للكويتيين بس."); }
    if (age !== null && (age < DISTINGUISHED_AGE[0] || age > DISTINGUISHED_AGE[1])) { s = "no"; r.push(`السن وقت البداية ${age} سنة، والمسموح من 16 لـ 23.`); }
    if (a.grade === "grad" && n(a.gradYear) !== null && start.getFullYear() - (n(a.gradYear) as number) > 2) { s = "no"; r.push("الثانوية أقدم من سنتين."); }
    if (m1?.medical) {
      if (pct !== null && pct < DISTINGUISHED_MEDICAL_MIN) { s = "no"; r.push(`${m1.ar} في المتميزة محتاج 95% على الأقل، ونسبة الطالب ${pct}%.`); }
      else r.push("الطب والأسنان والصيدلة في المتميزة: 95% على الأقل.");
    } else if (req1 !== null && pct !== null && pct < req1) { s = "no"; r.push(`النسبة أقل من حد الخطة للتخصص (${req1}%).`); }
    if (s !== "no") r.push("محتاج قبول في جامعة وتخصص من قائمة البعثات المتميزة، معتمد من المكتب الثقافي.");
    elig.push({ track: "distinguished", title: TRACKS[1].ar, status: s, reasons: r });
  }
  {
    const r: string[] = [];
    let s: Status = a.selfFund === "no" ? "no" : kw ? "ok" : "no";
    if (!kw) r.push("للكويتيين بس.");
    else if (a.selfFund === "no") r.push("الأهل مش هيقدروا يصرفوا على السنة الأولى، والضم محتاج الطالب يبدأ على حسابه.");
    else r.push("يبدأ على حسابه في تخصص وجامعة الوزارة بتبعث لها، وبعد 30 وحدة بمعدل 2.50 (أو نجاح السنة الأولى في النظام السنوي) يقدّم على الضم في سبتمبر أو يناير.");
    elig.push({ track: "joining", title: TRACKS[2].ar, status: s, reasons: r });
  }

  // ---------- الخيارات ----------
  const pairs: [Major, Country][] = [];
  for (const m of majors) for (const c of countries) pairs.push([m, c]);
  const origStatus = elig[0].status;
  const govWanted = a.wantsGov !== "no";

  const makeOption = (label: string, m: Major, c: Country, forceSelf = false): Option => {
    const req = reqs[reqKey(m.key, c.key)]?.min_pct ?? null;
    let st = kw && !(a.stream === "lit" && m.stream === "sci") ? pctStatus(pct, req, a.percentEstimate) : "no";
    let track = "original";
    if (forceSelf || !govWanted || st === "no") track = a.selfFund === "no" ? "original" : "joining";
    if (!kw) track = "self";
    const trackAr = track === "original" ? "بعثة أصلية" : track === "joining" ? "على حسابه ثم الضم للبعثة" : "على حسابه";
    const entry = a.schoolType ? c.entry[a.schoolType] : { route: "depends" as const, note: "حدد نوع المدرسة عشان نعرف طريقة الدخول." };
    let routeNote = entry.note;
    if ((c.key === "usa" || c.key === "canada") && (ieltsOverall ?? 0) < 6) routeNote += " الإنجليزي الحالي أقل من 6، فغالباً هيبدأ ببرنامج لغة أو Pathway.";
    const programs: ProgramFit[] = programsFor(c.key, m.key).slice(0, 5).map((p) => ({
      ...p,
      pctFit: !thanwiaSchool || p.thanwiaMin === null || pct === null ? "unknown" : pct >= p.thanwiaMin ? "ok" : p.thanwiaMin - pct <= 3 ? "edge" : "no",
      ieltsFit: p.ieltsMin === null || ieltsOverall === null ? "unknown" : ieltsOverall >= p.ieltsMin ? "ok" : p.ieltsMin - ieltsOverall <= 0.5 ? "edge" : "no",
    }));
    const partners = PARTNERS.map((p) => ({ name: p.name, unis: p.countries[c.key] || [] })).filter((p) => p.unis.length);
    let why = "";
    if (track === "original") why = st === "ok" ? "النسبة توصل لشرط الخطة." : st === "edge" ? "النسبة على الحافة، فلازم خيار بديل جاهز." : "النسبة المطلوبة لسه مش متسجلة، راجعها من جدول الوزارة.";
    else if (track === "joining") why = "النسبة مش كفاية للبعثة الأصلية في الاختيار ده، فالطريق إنه يبدأ على حسابه ويتضم بعدين.";
    else why = "الطالب مش كويتي، فالخطة على حسابه.";
    return { label, major: m, country: c, track, trackAr, route: entry.route, routeNote, requiredPct: req, programs, partners, why };
  };

  const options: Option[] = [];
  if (pairs.length) {
    options.push(makeOption("الخيار الأساسي", ...pairs[0]));
    const second = pairs.find(([m, c]) => !(m === pairs[0][0] && c === pairs[0][1]));
    if (second) options.push(makeOption("الخيار البديل", ...second));
    // الاحتياطي: لو الأساسي مش مضمون والأهل ممكن يصرفوا، مسار الضم في دولة بنظام الساعات
    if (origStatus !== "ok" && kw && a.selfFund !== "no" && m1) {
      const credit = countries.find((c) => c.system === "credit") || countryByKey("usa")!;
      options.push(makeOption("الخيار الاحتياطي", m1, credit, true));
    } else {
      const third = pairs.find(([m, c]) => !options.some((o) => o.major === m && o.country === c));
      if (third) options.push(makeOption("الخيار الاحتياطي", ...third));
    }
  }

  // ---------- الاختبارات ----------
  const exams: Exam[] = [];
  const optCountries = new Set(options.map((o) => o.country.key));
  const uniIelts = Math.max(0, ...options.flatMap((o) => o.programs.map((p) => p.ieltsMin ?? 0)));
  const usaLike = [...optCountries].some((k) => k === "usa" || k === "canada");
  const target = Math.max(MOHE_ENGLISH.ieltsBand, uniIelts || 0, usaLike ? 6.5 : 0);
  exams.push({
    name: optCountries.has("uk") ? "IELTS Academic (UKVI لبريطانيا)" : "IELTS Academic أو TOEFL iBT",
    current: ieltsOverall !== null ? `${ieltsOverall} (أقل band ${ieltsBand ?? "؟"})` : toefl !== null ? `TOEFL ${toefl}` : "لسه مدخلش",
    target: `5.5 في كل band للتسجيل في البعثة، و${target.toFixed(1)} للجامعة`,
    status: englishOk ? ((ieltsOverall ?? 0) >= target ? "ok" : "edge") : "no",
    action: englishOk ? "يكمل تحضير لحد درجة الجامعة (عنده سنة بعد القبول)." : "كورس IELTS في العلا، واختبار تحديد مستوى الأسبوع ده.",
  });
  if (options.some((o) => o.major.aptitude)) {
    exams.push({
      name: "اختبار القدرات",
      current: a.aptitude === "done" ? `خلص${a.aptitudeScore ? ` (${a.aptitudeScore})` : ""}` : a.aptitude === "planned" ? "محجوز" : "لسه",
      target: "مطلوب للطب والأسنان والصيدلة والبيطري والهندسة في خطة البعثات",
      status: a.aptitude === "done" ? "ok" : a.aptitude === "planned" ? "edge" : "no",
      action: a.aptitude === "done" ? "يحتفظ بالنتيجة للتسجيل." : "يحجز أقرب دورة قبل تسجيل الخطة، ويحضّر رياضيات وإنجليزي.",
    });
  }
  const medUk = options.some((o) => o.major.medical && (o.country.key === "uk" || o.country.key === "ireland" || o.country.key === "australia"));
  if (medUk) {
    const u = n(a.ucat);
    exams.push({
      name: "UCAT",
      current: u !== null ? String(u) : "لسه",
      target: "حوالي 1650 أو أعلى للطب في بريطانيا (والـ Foundation الطبي بيطلبه كمان)",
      status: u === null ? "no" : u >= 1650 ? "ok" : "edge",
      action: "كورس UCAT في العلا، والاختبار في الصيف قبل سنة التقديم.",
    });
  }
  if (optCountries.has("usa")) {
    const s = n(a.sat);
    exams.push({
      name: "SAT",
      current: s !== null ? String(s) : "لسه",
      target: "اختياري في جامعات كتير، بس بيقوي الملف والمنح",
      status: s === null ? "unknown" : s >= 1200 ? "ok" : "edge",
      action: "كورس SAT في العلا لو هيقدّم على جامعات بتطلبه.",
    });
  }

  // ---------- الجدول الزمني ----------
  const Y = start.getFullYear();
  const steps: Omit<Step, "past">[] = [];
  const add = (y: number, m: number, d: number, label: string, what: string, approx = true) => steps.push({ date: new Date(y, m, d), label, what, approx });
  if (!englishOk) add(today.getFullYear(), today.getMonth(), today.getDate(), "الأسبوع ده", "اختبار تحديد مستوى وبداية كورس IELTS في العلا.", false);
  const anyUkDirect = options.some((o) => o.country.key === "uk" && o.route === "direct");
  const anyFoundation = options.some((o) => o.route !== "direct");
  if (medUk) add(Y - 1, 6, 1, "يوليو - سبتمبر", "اختبار UCAT.");
  if (anyUkDirect && medUk) add(Y - 1, 9, 15, "15 أكتوبر", "آخر موعد UCAS للطب والأسنان (دخول مباشر).");
  if (anyFoundation) add(Y - 1, 9, 1, "من أكتوبر", "التقديم على الـ Foundation مباشرة مع مزود الـ Pathway (INTO أو Study Group أو Kaplan).");
  if (optCountries.has("usa")) add(Y - 1, 10, 1, "نوفمبر - يناير", "التقديم على الجامعات الأمريكية (Early ثم Regular).");
  if (anyUkDirect) add(Y, 0, 14, "منتصف يناير", "آخر موعد UCAS المعتاد للبكالوريوس في بريطانيا.");
  if (govWanted && kw) {
    add(Y, 1, 24, "لحد 24 فبراير", "التسجيل في البعثات المتميزة لو معاه قبول من قائمتها (الموعد ده لخطة 2026/2027).", Y !== 2027);
    if (options.some((o) => o.major.aptitude)) add(Y, 2, 1, "مارس - مايو", "اختبار القدرات قبل تسجيل الخطة.");
    add(Y, 5, 14, "منتصف يونيو - أوائل يوليو", "التسجيل في خطة البعثات على موقع الوزارة (في 2026 كان من 14 يونيو لـ 7 يوليو).");
    add(Y, 6, 11, "يوليو", "نتايج الخطة، وبعدها 60 يوم لاستكمال الإجراءات.");
  }
  add(Y, 6, 20, "يوليو - أغسطس", optCountries.has("usa") ? "الفيزا: CAS لبريطانيا أو I-20 لأمريكا، والسكن." : "الفيزا والـ CAS والسكن.");
  add(start.getFullYear(), start.getMonth(), 1, a.intake === "jan" ? "يناير" : "سبتمبر", "السفر وبداية الدراسة.", false);
  const timeline: Step[] = steps
    .sort((x, y) => x.date.getTime() - y.date.getTime())
    .map((s) => ({ ...s, past: s.date.getTime() < new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() && s.label !== "الأسبوع ده" }));

  // ---------- المستندات ----------
  const documents = [
    "جواز سفر ساري لمدة سنة على الأقل بعد موعد السفر",
    "البطاقة المدنية",
    "شهادة الثانوية وكشف الدرجات (مصدّقين)",
    "شهادة IELTS أو TOEFL",
    "Personal Statement (خطاب شخصي) عن التخصص",
    "خطاب توصية أو اتنين من المدرسة",
  ];
  if (options.some((o) => o.major.aptitude)) documents.push("نتيجة اختبار القدرات");
  if (medUk) documents.push("نتيجة UCAT");
  if (a.selfFund !== "no" && options.some((o) => o.track !== "original")) documents.push("كشف حساب بنكي لولي الأمر (للفيزا لما الطالب على حسابه)");

  // ---------- التكلفة ----------
  const costs: string[] = [];
  if (options.some((o) => o.track !== "original")) {
    if (optCountries.has("uk")) costs.push("Foundation في بريطانيا: تقريباً 18,000 لـ 29,000 جنيه استرليني للسنة حسب الجامعة والمدينة (أسعار 2026/2027 من مواقع المزودين).");
    costs.push("المعيشة والسكن بتختلف حسب المدينة، والكونسلر يحسبها مع الأهل من موقع الجامعة.");
  }

  // ---------- تنبيهات ----------
  if (a.percentEstimate) alerts.push("النسبة تقدير. الخطة لازم تتراجع لما النتيجة النهائية تطلع.");
  if (a.visaRefusal) alerts.push("الطالب اترفضله فيزا قبل كده. لازم يتذكر ده في طلب الفيزا الجديد، والكونسلر يراجع السبب.");
  if (age !== null && age < 18) alerts.push(`الطالب هيبقى عنده ${age} سنة وقت السفر. أقل من 18 محتاج ولي أمر أو مرافق وترتيبات سكن خاصة.`);
  if (a.companion) alerts.push("الطالب محتاج مرافق. راجع شروط المرافق في البعثة وفيزا المرافق للدولة.");
  if (a.specialNeeds) alerts.push(`احتياجات خاصة: ${a.specialNeeds}`);
  if (thanwiaSchool && pct !== null && pct < 70) alerts.push("النسبة أقل من 70%: أغلب برامج الـ Foundation الشريكة بتطلب 70% لـ 80%.");
  if (options.some((o) => o.programs.length === 0)) alerts.push("فيه خيار ملوش برامج في بيانات Study Group. الكونسلر يدور على بوابة INTO وKaplan.");

  // ---------- الخلاصة ----------
  let summary = "";
  if (options[0]) {
    const o = options[0];
    const route = o.route === "foundation" ? "سنة Foundation ثم البكالوريوس" : o.route === "direct" ? "دخول مباشر للبكالوريوس" : "دخول مباشر أو Foundation حسب الجامعة";
    summary = `${o.trackAr}، ${o.major.ar} في ${o.country.ar}، ${route}.`;
    if (options[1]) summary += ` البديل: ${options[1].major.ar} في ${options[1].country.ar}.`;
  }

  // ---------- الخطوات الجاية ----------
  const nextSteps: NextStep[] = [];
  const fmt = (d: Date) => d.toLocaleDateString("ar-KW-u-nu-latn", { day: "numeric", month: "long" });
  if (!englishOk) nextSteps.push({ title: "يبدأ كورس IELTS في العلا", detail: `الهدف ${target.toFixed(1)} وكل band 5.5 على الأقل`, owner: "الكونسلر", when: "الأسبوع ده", tone: "no" });
  else if ((ieltsOverall ?? 0) < target) nextSteps.push({ title: "يرفع درجة IELTS", detail: `دلوقتي ${ieltsOverall ?? "؟"} والجامعة عايزة ${target.toFixed(1)}`, owner: "الطالب", when: "خلال ٣ شهور", tone: "edge" });
  if (options.some((o) => o.major.aptitude) && a.aptitude !== "done" && kw && govWanted) nextSteps.push({ title: "يحجز اختبار القدرات", detail: "مطلوب للتخصص ده في خطة البعثات", owner: "الطالب وولي الأمر", when: "قبل مارس", tone: "edge" });
  if (medUk && n(a.ucat) === null) nextSteps.push({ title: "يحضّر UCAT", detail: "كورس UCAT في العلا، والاختبار في الصيف", owner: "الكونسلر", when: "يبدأ دلوقتي", tone: "edge" });
  const nextDated = timeline.find((s) => !s.past && s.label !== "الأسبوع ده");
  if (anyFoundation) nextSteps.push({ title: "نجهّز طلب Foundation مع الشريك", detail: "INTO أو Study Group أو Kaplan، ٣ جامعات", owner: "الكونسلر", when: nextDated ? fmt(nextDated.date) : "قريب", tone: "info" });
  else if (nextDated) nextSteps.push({ title: nextDated.what, detail: nextDated.label, owner: "الكونسلر", when: fmt(nextDated.date), tone: "info" });
  nextSteps.push({ title: "يجهّز الأوراق الأساسية", detail: "جواز سفر ساري، كشف الدرجات، خطاب شخصي", owner: "الطالب", when: "الشهر ده", tone: "info" });

  const headline = options[0]
    ? `${options[0].track === "original" ? "بعثة أصلية" : options[0].trackAr} لـ${options[0].major.ar} في ${options[0].country.ar}${options[0].route === "foundation" ? "، عن طريق سنة Foundation" : options[0].route === "direct" ? "، دخول مباشر" : ""} تبدأ ${a.intake === "jan" ? "يناير" : "سبتمبر"} ${start.getFullYear()}`
    : "";

  return { ready: missing.length === 0, nextSteps: nextSteps.slice(0, 3), headline, missing, summary, eligibility: elig, options, exams, timeline, documents, costs, alerts };
}

export { MAJORS, COUNTRIES };
export type { CountryKey };
