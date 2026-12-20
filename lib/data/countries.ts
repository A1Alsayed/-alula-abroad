// الدول اللي الأداة بتغطيها في المرحلة الأولى، وطريقة الدخول الاسترشادية لكل نوع ثانوية.
// المصدر: صفحات القبول في الجامعات ومزودي الـ Pathway. الوزارة ما نشرتش قاعدة عامة للـ Foundation.
export type CountryKey = "uk" | "usa" | "ireland" | "australia" | "canada";
export type SchoolType = "gov" | "private_ar" | "british" | "american" | "ib";

export type Country = {
  key: CountryKey;
  ar: string;
  intakes: string;
  system: "annual" | "credit";
  englishTest: string;
  appPortal: string;
  entry: Record<SchoolType, { route: "direct" | "foundation" | "depends"; note: string }>;
};

export const COUNTRIES: Country[] = [
  {
    key: "uk",
    ar: "بريطانيا",
    intakes: "سبتمبر أساساً، وبعض برامج الـ Foundation بتبدأ يناير",
    system: "annual",
    englishTest: "IELTS for UKVI (مطلوب للفيزا لبرامج الـ Foundation)",
    appPortal: "UCAS للبكالوريوس، ومباشرة مع مزود الـ Pathway للـ Foundation",
    entry: {
      gov: { route: "foundation", note: "الثانوية الكويتية غالباً مش كفاية للدخول المباشر في بريطانيا، فالطالب بيدخل سنة Foundation الأول." },
      private_ar: { route: "foundation", note: "نفس الثانوية الكويتية: غالباً سنة Foundation." },
      british: { route: "direct", note: "A-Level (أو IGCSE + A-Level) بتدخل مباشر غالباً لو الدرجات توصل لشروط الجامعة." },
      american: { route: "depends", note: "الدبلومة الأمريكية لوحدها غالباً Foundation، ومع AP أو SAT قوي ممكن دخول مباشر حسب الجامعة." },
      ib: { route: "direct", note: "الـ IB Diploma بيدخل مباشر غالباً لو مجموع النقاط يوصل لشرط الجامعة." },
    },
  },
  {
    key: "ireland",
    ar: "أيرلندا",
    intakes: "سبتمبر",
    system: "annual",
    englishTest: "IELTS Academic",
    appPortal: "مباشرة مع الجامعة أو مزود الـ Pathway",
    entry: {
      gov: { route: "foundation", note: "الثانوية الكويتية غالباً بتحتاج سنة Foundation (International Study Centre)." },
      private_ar: { route: "foundation", note: "غالباً سنة Foundation." },
      british: { route: "direct", note: "A-Level بتدخل مباشر غالباً." },
      american: { route: "depends", note: "حسب الجامعة، ومع AP ممكن دخول مباشر." },
      ib: { route: "direct", note: "الـ IB Diploma بيدخل مباشر غالباً." },
    },
  },
  {
    key: "usa",
    ar: "أمريكا",
    intakes: "أغسطس ويناير",
    system: "credit",
    englishTest: "TOEFL iBT أو IELTS Academic (وبعض الجامعات Duolingo)",
    appPortal: "Common App أو بوابة الجامعة",
    entry: {
      gov: { route: "direct", note: "الدخول بالثانوية مباشر. لو الإنجليزي أقل من المطلوب، الطالب بيبدأ ببرنامج لغة أو Pathway." },
      private_ar: { route: "direct", note: "الدخول بالثانوية مباشر، والإنجليزي هو اللي بيحدد هل يحتاج Pathway." },
      british: { route: "direct", note: "دخول مباشر، وممكن A-Level تتحسب ساعات معتمدة." },
      american: { route: "direct", note: "دخول مباشر، والـ SAT بيقوي الملف في الجامعات اللي بتطلبه." },
      ib: { route: "direct", note: "دخول مباشر، وممكن مواد الـ IB تتحسب ساعات." },
    },
  },
  {
    key: "canada",
    ar: "كندا",
    intakes: "سبتمبر ويناير",
    system: "credit",
    englishTest: "IELTS Academic أو TOEFL iBT",
    appPortal: "بوابة الجامعة أو OUAC في أونتاريو",
    entry: {
      gov: { route: "direct", note: "دخول بالثانوية مباشر غالباً، ولو الإنجليزي أقل من المطلوب برنامج لغة أو Pathway." },
      private_ar: { route: "direct", note: "دخول مباشر غالباً." },
      british: { route: "direct", note: "دخول مباشر." },
      american: { route: "direct", note: "دخول مباشر." },
      ib: { route: "direct", note: "دخول مباشر." },
    },
  },
  {
    key: "australia",
    ar: "أستراليا",
    intakes: "فبراير ويوليو",
    system: "annual",
    englishTest: "IELTS Academic أو PTE Academic",
    appPortal: "مباشرة مع الجامعة أو مزود الـ Foundation",
    entry: {
      gov: { route: "foundation", note: "الثانوية الكويتية غالباً بتحتاج سنة Foundation (زي Taylors College لجامعة سيدني)." },
      private_ar: { route: "foundation", note: "غالباً سنة Foundation." },
      british: { route: "direct", note: "A-Level بتدخل مباشر غالباً." },
      american: { route: "depends", note: "حسب الجامعة: مع AP أو SAT قوي ممكن دخول مباشر." },
      ib: { route: "direct", note: "الـ IB Diploma بيدخل مباشر غالباً." },
    },
  },
];

export const countryByKey = (k?: string | null) => COUNTRIES.find((c) => c.key === k);

export const SCHOOL_TYPES: { key: SchoolType; ar: string }[] = [
  { key: "gov", ar: "حكومي (ثانوية كويتية)" },
  { key: "private_ar", ar: "خاص عربي (ثانوية كويتية)" },
  { key: "british", ar: "بريطاني (IGCSE / A-Level)" },
  { key: "american", ar: "أمريكي (High School Diploma)" },
  { key: "ib", ar: "IB" },
];
