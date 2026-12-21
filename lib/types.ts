import type { CountryKey, SchoolType } from "./data/countries";
import type { Ucas } from "./ucas";

export type Answers = {
  name: string;
  phone: string;
  guardianPhone: string;
  nationality: "kw" | "other" | "";
  birthDate: string;
  grade: "11" | "12" | "grad" | "";
  gradYear: string;
  schoolType: SchoolType | "";
  stream: "sci" | "lit" | "";
  percent: string;
  percentEstimate: boolean;
  math: string;
  physics: string;
  chemistry: string;
  biology: string;
  english: string;
  otherQualifications: string;
  field: "medical" | "engineering" | "computing" | "business" | "humanities" | "unsure" | "";
  englishTest: "ielts" | "toefl" | "none" | "";
  igcseCount: string;
  aLevels: string;
  gpa: string;
  ibPoints: string;
  ieltsOverall: string;
  ieltsMinBand: string;
  toefl: string;
  aptitude: "done" | "planned" | "no" | "";
  aptitudeScore: string;
  ucat: string;
  sat: string;
  major1: string;
  major2: string;
  major3: string;
  country1: CountryKey | "";
  country2: CountryKey | "";
  country3: CountryKey | "";
  cityPref: string;
  intake: "sep" | "jan" | "";
  startYear: string;
  wantsGov: "yes" | "no" | "";
  selfFund: "yes" | "maybe" | "no" | "";
  budget: string;
  sponsor: string;
  companion: boolean;
  visaRefusal: boolean;
  specialNeeds: string;
  siblingsAbroad: string;
  counselorNotes: string;
  ucas?: Ucas;
};

export const emptyAnswers = (): Answers => ({
  name: "", phone: "", guardianPhone: "", nationality: "kw", birthDate: "", grade: "", gradYear: "",
  schoolType: "", stream: "", percent: "", percentEstimate: false,
  math: "", physics: "", chemistry: "", biology: "", english: "", otherQualifications: "", field: "", englishTest: "", igcseCount: "", aLevels: "", gpa: "", ibPoints: "",
  ieltsOverall: "", ieltsMinBand: "", toefl: "", aptitude: "", aptitudeScore: "", ucat: "", sat: "",
  major1: "", major2: "", major3: "", country1: "", country2: "", country3: "", cityPref: "",
  intake: "sep", startYear: "", wantsGov: "yes", selfFund: "", budget: "", sponsor: "",
  companion: false, visaRefusal: false, specialNeeds: "", siblingsAbroad: "", counselorNotes: "",
});

// الحد الأدنى لنسبة التخصص في الدولة من جدول الوزارة، key = `${major}@${country}`
export type Requirements = Record<string, { min_pct: number; plan_year: string; updated_at?: string }>;

export type Student = {
  id: string;
  name: string;
  phone: string | null;
  status: string;
  answers: Answers;
  counselor_note: string | null;
  created_at: string;
  updated_at: string;
  created_by_email: string | null;
};
