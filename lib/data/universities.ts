// شروط دخول برامج Study Group (Foundation / Pathway) للطالب الكويتي، لكل تخصص وجامعة.
// المصدر: ملف Study Group "Kuwait Approved Subjects" (2022). الأرقام قديمة: لازم تتأكد من بوابة Study Group قبل ما تتقال للطالب.
import raw from "./studygroup-2022.json";
import type { CountryKey } from "./countries";

export type UniProgram = {
  country: CountryKey;
  major: string;
  src: string;
  uni: string;
  city: string | null;
  degree: string | null;
  thanwia: string | null;
  thanwiaMin: number | null;
  ielts: string | null;
  ieltsMin: number | null;
  rank: string | null;
  progression: number | null;
  note: string | null;
};

export const UNI_DATA_SOURCE = "ملف Study Group للتخصصات المعتمدة للكويت (2022)";
export const PROGRAMS = raw as UniProgram[];

export const programsFor = (country: string, major: string) =>
  PROGRAMS.filter((p) => p.country === country && p.major === major).sort((a, b) => {
    const ra = Number(a.rank), rb = Number(b.rank);
    return (isNaN(ra) ? 999 : ra) - (isNaN(rb) ? 999 : rb);
  });
