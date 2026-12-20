// قواعد البعثات الخارجية - وزارة التعليم العالي الكويتية.
// كل قاعدة عليها مصدرها وتاريخ آخر مراجعة. لما الوزارة تعلن خطة 2027/2028 لازم الملف ده يتراجع كله.
export const RULES_REVIEWED = "2026-12-20";
export const PLAN_YEAR = "2026/2027";

export const SOURCES = {
  originalPage: { label: "صفحة خطة البعثات الأصلية 2026/2027 - وزارة التعليم العالي", url: "https://www.mohe.edu.kw/site/ar/eServices/ServiceDetails/1?PageID=3" },
  originalGuide: { label: "إرشادات خطة البعثات الأصلية 2026 (PDF)", url: "https://www.mohe.edu.kw/site/ar/pdf/2026/Guide_Original_2026.pdf" },
  majorsTable: { label: "جدول تخصصات ونسب الخطة 2026/2027 (PDF)", url: "https://www.mohe.edu.kw/site/assets/images/Uploads/202661485330.pdf" },
  joining: { label: "شروط ضم الطلبة الدارسين على حسابهم - وزارة التعليم العالي", url: "https://www.mohe.edu.kw/site/AR/eServices/ServiceDetails/51?PageID=3" },
  registrationNews: { label: "الجريدة: فتح التسجيل في خطة 2026-2027 من 14 يونيو لـ 7 يوليو", url: "https://www.aljarida.com/article/134518" },
  distinguished: { label: "شروط البعثات المتميزة - Dirasa Abroad", url: "https://scholarship.dirasaabroad.com/kuwait-missions/" },
} as const;

export type Track = {
  key: "original" | "distinguished" | "joining" | "self";
  ar: string;
  summary: string;
  conditions: string[];
  dates: string;
  source: keyof typeof SOURCES;
};

export const TRACKS: Track[] = [
  {
    key: "original",
    ar: "البعثة الأصلية (خطة البعثات)",
    summary: "البعثة الأساسية لخريجي الثانوية. الوزارة بتحدد التخصصات والدول والنسبة المطلوبة لكل تخصص في كل دولة.",
    conditions: [
      "كويتي الجنسية، وحاصل على الثانوية الكويتية أو ما يعادلها.",
      "نسبته توصل للحد الأدنى للتخصص في الدولة حسب جدول الخطة.",
      "اللغة للتسجيل: IELTS Academic 5.5 في كل band، أو TOEFL 47. بعد القبول عنده سنة يوصل لدرجة الجامعة.",
      "اختبار القدرات مطلوب للطب والأسنان والصيدلة والبيطري وكل تخصصات الهندسة.",
      "بريطانيا: شهادة اللغة لازم تكون IELTS for UKVI.",
    ],
    dates: "التسجيل في خطة 2026/2027 كان من 14 يونيو لـ 7 يوليو 2026، والنتايج 11 يوليو، وبعدها 60 يوم لاستكمال الإجراءات. خطة 2027/2028 بتتعلن قبل التسجيل.",
    source: "originalGuide",
  },
  {
    key: "distinguished",
    ar: "البعثات المتميزة",
    summary: "للطالب اللي معاه قبول في جامعة أو تخصص من قائمة الوزارة المتميزة.",
    conditions: [
      "كويتي، وسنه من 16 لـ 23 سنة.",
      "الثانوية من مدة مش أكتر من سنتين، وعلمي أو أدبي بس.",
      "مش معاه بكالوريوس، ومش موظف حكومي، ومخدش بعثة قبل كده.",
      "النسبة مش أقل من الحد الأدنى للتخصص نفسه في نفس الدولة في الخطة. الطب والأسنان والصيدلة: 95% على الأقل.",
      "قبول أكاديمي معتمد من المكتب الثقافي.",
      "IELTS 5.5 في كل band أو TOEFL 47.",
    ],
    dates: "التسجيل في البعثات المتميزة لسنة 2026/2027 مفتوح لحد 24 فبراير 2027.",
    source: "distinguished",
  },
  {
    key: "joining",
    ar: "ضم الطلبة الدارسين على حسابهم",
    summary: "الطالب يبدأ على حسابه في تخصص ودولة الوزارة بتبعث لها، وبعدين يقدّم ينضم للبعثة.",
    conditions: [
      "كويتي، مش موظف، ومعاه الثانوية ومش معاه شهادة جامعية.",
      "مقبول في جامعة موصى بيها وفي تخصص الوزارة بتبعث له، ومنتظم فيه.",
      "نظام الساعات (أمريكا وكندا): 30 وحدة فصلية (أو 45 ربعية) بمعدل تراكمي 2.50، و12 وحدة على الأقل في آخر فصل.",
      "النظام السنوي (بريطانيا وأستراليا وأيرلندا): ينجح في السنة الأولى.",
    ],
    dates: "الضم بيكون في سبتمبر ويناير بس.",
    source: "joining",
  },
  {
    key: "self",
    ar: "على حسابه الخاص",
    summary: "الأهل بيدفعوا الرسوم. مناسب لو التخصص أو الجامعة مش في الخطة، أو كبداية لمسار الضم.",
    conditions: ["مفيش شروط من الوزارة، الشروط هي شروط الجامعة نفسها.", "لو عايز يتضم بعدين، لازم يختار تخصص ودولة وجامعة الوزارة بتبعث لها."],
    dates: "حسب مواعيد الجامعة.",
    source: "joining",
  },
];

export const MOHE_ENGLISH = { ieltsBand: 5.5, toefl: 47 };
export const DISTINGUISHED_MEDICAL_MIN = 95;
export const DISTINGUISHED_AGE = [16, 23] as const;
