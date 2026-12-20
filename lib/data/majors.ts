// قائمة التخصصات اللي الأداة بتشتغل عليها.
// stream: "sci" = محتاج ثانوية علمي، "any" = علمي أو أدبي (استرشادي، يتراجع على جدول الوزارة).
// aptitude: محتاج اختبار القدرات في خطة البعثات.
// medical: من مجموعة الطب والأسنان والصيدلة (حدها الأدنى في البعثات المتميزة 95%).
export type MajorKey = string;
export type Major = {
  key: MajorKey;
  ar: string;
  en: string;
  stream: "sci" | "any";
  aptitude?: boolean;
  medical?: boolean;
  group: string;
};

export const MAJORS: Major[] = [
  { key: "medicine", ar: "الطب البشري", en: "Medicine", stream: "sci", aptitude: true, medical: true, group: "طبي وصحي" },
  { key: "dentistry", ar: "طب الأسنان", en: "Dentistry", stream: "sci", aptitude: true, medical: true, group: "طبي وصحي" },
  { key: "pharmacy", ar: "الصيدلة", en: "Pharmacy", stream: "sci", aptitude: true, medical: true, group: "طبي وصحي" },
  { key: "vet", ar: "الطب البيطري", en: "Veterinary Medicine", stream: "sci", aptitude: true, group: "طبي وصحي" },
  { key: "nursing", ar: "التمريض", en: "Nursing", stream: "sci", group: "طبي وصحي" },
  { key: "physio", ar: "العلاج الطبيعي", en: "Physiotherapy", stream: "sci", group: "طبي وصحي" },
  { key: "radiography", ar: "الأشعة", en: "Radiography", stream: "sci", group: "طبي وصحي" },
  { key: "speech", ar: "علاج النطق", en: "Speech Pathology", stream: "sci", group: "طبي وصحي" },
  { key: "biomed_sci", ar: "العلوم الطبية الحيوية", en: "Biomedical Sciences", stream: "sci", group: "طبي وصحي" },
  { key: "nutrition", ar: "التغذية وعلوم الغذاء", en: "Nutrition", stream: "sci", group: "طبي وصحي" },
  { key: "health_sci", ar: "علوم الصحة والأداء", en: "Health & Performance Science", stream: "sci", group: "طبي وصحي" },
  { key: "civil", ar: "الهندسة المدنية", en: "Civil Engineering", stream: "sci", aptitude: true, group: "هندسة" },
  { key: "electrical", ar: "الهندسة الكهربائية والإلكترونية", en: "Electrical Engineering", stream: "sci", aptitude: true, group: "هندسة" },
  { key: "mechanical", ar: "الهندسة الميكانيكية", en: "Mechanical Engineering", stream: "sci", aptitude: true, group: "هندسة" },
  { key: "chemical", ar: "الهندسة الكيميائية", en: "Chemical Engineering", stream: "sci", aptitude: true, group: "هندسة" },
  { key: "computer_eng", ar: "هندسة الكمبيوتر", en: "Computer Engineering", stream: "sci", aptitude: true, group: "هندسة" },
  { key: "architectural", ar: "الهندسة المعمارية والعمارة", en: "Architectural Engineering", stream: "sci", aptitude: true, group: "هندسة" },
  { key: "biomedical_eng", ar: "الهندسة الطبية الحيوية", en: "Biomedical Engineering", stream: "sci", aptitude: true, group: "هندسة" },
  { key: "environmental", ar: "الهندسة البيئية", en: "Environmental Engineering", stream: "sci", aptitude: true, group: "هندسة" },
  { key: "cs", ar: "علوم الكمبيوتر", en: "Computer Science", stream: "sci", group: "كمبيوتر وعلوم" },
  { key: "cyber", ar: "الأمن السيبراني", en: "Cyber Security", stream: "sci", group: "كمبيوتر وعلوم" },
  { key: "math", ar: "الرياضيات والإحصاء", en: "Mathematics & Statistics", stream: "sci", group: "كمبيوتر وعلوم" },
  { key: "sciences", ar: "العلوم (كيمياء، أحياء، فيزياء، جيولوجيا)", en: "Sciences", stream: "sci", group: "كمبيوتر وعلوم" },
  { key: "agri", ar: "العلوم الزراعية", en: "Agricultural Sciences", stream: "sci", group: "كمبيوتر وعلوم" },
  { key: "mis", ar: "نظم المعلومات الإدارية", en: "Management Information Systems", stream: "any", group: "أعمال" },
  { key: "accounting", ar: "المحاسبة", en: "Accounting", stream: "any", group: "أعمال" },
  { key: "finance", ar: "التمويل والاقتصاد", en: "Finance & Economics", stream: "any", group: "أعمال" },
  { key: "business", ar: "إدارة الأعمال", en: "Business Administration", stream: "any", group: "أعمال" },
  { key: "marketing", ar: "التسويق", en: "Marketing", stream: "any", group: "أعمال" },
  { key: "media", ar: "الإعلام والاتصال", en: "Media & Communication", stream: "any", group: "إنساني وفنون" },
  { key: "polsci", ar: "العلوم السياسية والعلاقات الدولية", en: "Political Science & IR", stream: "any", group: "إنساني وفنون" },
  { key: "english", ar: "الأدب الإنجليزي", en: "English Literature", stream: "any", group: "إنساني وفنون" },
  { key: "design", ar: "التصميم (جرافيك وداخلي)", en: "Design", stream: "any", group: "إنساني وفنون" },
  { key: "education", ar: "التربية الخاصة", en: "Special Education", stream: "any", group: "إنساني وفنون" },
];

export const majorByKey = (k?: string | null) => MAJORS.find((m) => m.key === k);
