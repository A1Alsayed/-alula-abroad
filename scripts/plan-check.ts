// اختبار سريع لمحرك الخطة: npm test
import assert from "node:assert/strict";
import { buildPlan } from "../lib/plan";
import { emptyAnswers } from "../lib/types";
import { suggestChoices, ucasWarnings, emptyUcas, parentLetter } from "../lib/ucas";
import { visibleQuestions, readiness, QUESTIONS } from "../lib/questions";

const today = new Date(2026, 11, 20);
const base = { ...emptyAnswers(), name: "تجربة", schoolType: "gov" as const, stream: "sci" as const, percent: "92", grade: "12" as const, birthDate: "2009-03-01" };

const empty = buildPlan(emptyAnswers(), {}, today);
assert.equal(empty.ready, false);
assert.ok(empty.missing.length >= 3);

const p = buildPlan({ ...base, major1: "medicine", country1: "uk", ieltsOverall: "6", ieltsMinBand: "5.5" }, { "medicine@uk": { min_pct: 90, plan_year: "2026/2027" } }, today);
assert.equal(p.ready, true);
assert.ok(p.options.length >= 1);
assert.equal(p.options[0].requiredPct, 90);
assert.equal(p.options[0].route, "foundation");
assert.ok(p.exams.some((e) => e.name.includes("UCAT")));
assert.ok(p.timeline.length > 3);
assert.equal(p.eligibility.find((e) => e.track === "original")?.status, "ok");

const low = buildPlan({ ...base, percent: "80", major1: "medicine", country1: "uk", selfFund: "yes", country2: "usa" }, { "medicine@uk": { min_pct: 90, plan_year: "2026/2027" } }, today);
assert.equal(low.eligibility.find((e) => e.track === "original")?.status, "no");

const lit = buildPlan({ ...base, stream: "lit", major1: "civil", country1: "uk" }, {}, today);
assert.notEqual(lit.eligibility.find((e) => e.track === "original")?.status, "ok");

const txt = JSON.stringify([p, low, lit]);
assert.ok(!/عمولة|commission|%\s*من الرسوم/i.test(txt), "مفيش عمولات تظهر في الخطة");
// الأسئلة المتفرعة
const ids = (x: Partial<typeof base>) => visibleQuestions({ ...emptyAnswers(), ...x }).map((q) => q.id);
assert.ok(ids({ schoolType: "british" }).includes("british") && !ids({ schoolType: "british" }).includes("percent"), "البريطاني بيفتح IGCSE مش النسبة");
assert.ok(ids({ schoolType: "gov" }).includes("percent") && !ids({ schoolType: "gov" }).includes("american"));
assert.ok(!ids({ nationality: "other" }).includes("wantsGov"), "غير الكويتي مايتسألش عن البعثة");
assert.ok(ids({ nationality: "kw", major1: "medicine", country1: "uk" }).includes("ucat"));
assert.ok(!ids({ nationality: "kw", major1: "business", country1: "uk" }).includes("ucat"));
const fieldQ = QUESTIONS.find((q) => q.id === "field")!;
assert.ok(fieldQ.kind === "choice" && !fieldQ.options({ ...emptyAnswers(), stream: "lit" }).some((o) => o.value === "medical"), "الأدبي مايشوفش الطبي");
const m1 = QUESTIONS.find((q) => q.id === "major1")!;
assert.ok(m1.kind === "choice" && m1.options({ ...emptyAnswers(), field: "medical" }).every((o) => o.value !== "business"));
assert.ok(readiness(emptyAnswers()) < 30);
assert.ok(p.nextSteps.length >= 1 && p.headline.includes("بريطانيا"));
// UCAS
const med = suggestChoices({ ...base, major1: "medicine", country1: "uk" });
assert.equal(med.length, 5);
assert.deepEqual(med.map((c) => c.tier), ["طموح", "طموح", "متوازن", "متوازن", "آمن"]);
assert.ok(med.filter((c) => c.medical).length <= 4 && !med[4].medical, "الطب ٤ بحد أقصى والخامسة مش طب");
const u = emptyUcas({ ...base, major1: "accounting", country1: "uk" });
u.choices.forEach((c) => (c.medical = true));
assert.ok(ucasWarnings(u).some((w) => w.includes("بيسمح")));
u.firm = 4; u.insurance = 0; u.choices[4].status = "conditional"; u.choices[0].status = "conditional";
assert.ok(ucasWarnings(u).some((w) => w.includes("أصعب")));
assert.ok(parentLetter("سارة", u).includes("Firm") && !/إسلام/.test(parentLetter("سارة", u)));
console.log("plan-check: كل الاختبارات عدّت ✓");
