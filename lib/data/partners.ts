// مزودي الـ Pathway اللي العلا أبرود بيشتغل معاهم في الموجة الأولى، والجامعات المعروفة في شبكة كل مزود.
// الأسماء دي للعرض بس. البرامج والشروط الحالية تتأكد من بوابة المزود قبل التقديم.
import type { CountryKey } from "./countries";

export type Partner = { name: string; product: string; countries: Partial<Record<CountryKey, string[]>> };

export const PARTNERS: Partner[] = [
  {
    name: "INTO",
    product: "Foundation و International Year One و Pre-Master's",
    countries: {
      uk: ["Manchester Metropolitan University", "Newcastle University", "Queen's University Belfast", "University of East Anglia", "University of Exeter", "University of Manchester", "University of Stirling", "Lancaster University", "City, University of London"],
      usa: ["George Mason University", "Hofstra University", "Oregon State University", "Saint Louis University", "University of Alabama at Birmingham", "UMass Amherst", "Illinois State University", "Drew University", "Marshall University", "University of Oklahoma"],
    },
  },
  {
    name: "Study Group",
    product: "International Foundation و International Year One و Pre-Master's",
    countries: {
      uk: ["Cardiff University", "Durham University", "Lancaster University", "University of Leeds", "University of Sheffield", "University of Strathclyde", "University of Surrey", "University of Sussex", "Royal Holloway", "Teesside University", "University of Aberdeen"],
      ireland: ["University College Dublin"],
      usa: ["Baylor University", "DePaul University", "James Madison University", "University of Hartford", "Western Washington University", "Florida Atlantic University", "Long Island University", "Texas A&M Corpus Christi"],
      australia: ["The University of Sydney (Taylors College)"],
    },
  },
  {
    name: "Kaplan",
    product: "Foundation و International Year One و Pre-Master's، وبرامج لغة",
    countries: {
      uk: ["Bournemouth University", "University of Essex", "Nottingham Trent University", "University of Birmingham", "University of Brighton", "University of Bristol", "University of Westminster", "University of York", "University of Nottingham", "University of Liverpool", "University of Glasgow", "Cranfield University", "Queen Mary University of London"],
      usa: ["Arizona State University", "Pace University", "Simmons University"],
      australia: ["University of Newcastle", "University of Adelaide", "Murdoch University"],
      canada: ["University of Victoria"],
    },
  },
];
