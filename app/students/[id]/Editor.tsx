"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";
import { buildPlan } from "@/lib/plan";
import PlanView from "@/components/PlanView";
import { MAJORS } from "@/lib/data/majors";
import { COUNTRIES, SCHOOL_TYPES } from "@/lib/data/countries";
import { STUDENT_STATUSES } from "@/lib/labels";
import { deleteStudent } from "../../actions";
import type { Answers, Requirements } from "@/lib/types";

type K = keyof Answers;
const GROUPS = [...new Set(MAJORS.map((m) => m.group))];

const STEPS: { title: string; keys: K[] }[] = [
  { title: "البيانات", keys: ["name", "phone", "nationality", "birthDate"] },
  { title: "الدراسة", keys: ["grade", "schoolType", "stream", "percent"] },
  { title: "اللغة والاختبارات", keys: ["ieltsOverall", "toefl", "aptitude"] },
  { title: "الرغبات", keys: ["major1", "country1", "intake"] },
  { title: "التمويل", keys: ["wantsGov", "selfFund"] },
  { title: "ملاحظات", keys: ["counselorNotes"] },
];

export default function Editor({ id, initial, initialStatus, reqs }: { id: string; initial: Answers; initialStatus: string; reqs: Requirements }) {
  const [a, setA] = useState<Answers>(initial);
  const [status, setStatus] = useState(initialStatus);
  const [step, setStep] = useState(0);
  const [save, setSave] = useState<"saved" | "dirty" | "saving" | "error">("saved");
  const first = useRef(true);
  const sb = useMemo(() => supabaseBrowser(), []);

  const set = <T extends K>(k: T, v: Answers[T]) => { setA((p) => ({ ...p, [k]: v })); setSave("dirty"); };

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(async () => {
      setSave("saving");
      const { error } = await sb.from("students").update({ answers: a, name: a.name.trim(), phone: a.phone.trim() || null, status }).eq("id", id);
      setSave(error ? "error" : "saved");
    }, 700);
    return () => clearTimeout(t);
  }, [a, status, id, sb]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (save === "dirty" || save === "saving") e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [save]);

  const plan = useMemo(() => buildPlan(a, reqs), [a, reqs]);
  const done = (keys: K[]) => keys.every((k) => a[k] !== "" && a[k] !== null);

  const txt = (k: K, label: string, o: { type?: string; hint?: string; ltr?: boolean; ph?: string } = {}) => (
    <label className="f">{label}{o.hint && <span className="hint">{o.hint}</span>}
      <input type={o.type || "text"} className={o.ltr ? "ltr" : undefined} value={String(a[k] ?? "")} placeholder={o.ph}
        inputMode={o.type === "number" ? "decimal" : undefined} onChange={(e) => set(k, e.target.value as never)} />
    </label>
  );
  const seg = (k: K, label: string, opts: [string, string][]) => (
    <div className="f" role="group" aria-label={label}><label className="f">{label}</label>
      <div className="seg">{opts.map(([v, t]) => (
        <button type="button" key={v} aria-pressed={a[k] === v} onClick={() => set(k, (a[k] === v ? "" : v) as never)}>{t}</button>
      ))}</div>
    </div>
  );
  const sel = (k: K, label: string, opts: { v: string; t: string; g?: string }[], hint?: string) => {
    const groups = [...new Set(opts.map((o) => o.g).filter(Boolean))] as string[];
    return (
      <label className="f">{label}{hint && <span className="hint">{hint}</span>}
        <select value={String(a[k] ?? "")} onChange={(e) => set(k, e.target.value as never)}>
          <option value="">اختار</option>
          {groups.length ? groups.map((g) => <optgroup key={g} label={g}>{opts.filter((o) => o.g === g).map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}</optgroup>)
            : opts.map((o) => <option key={o.v} value={o.v}>{o.t}</option>)}
        </select>
      </label>
    );
  };
  const chk = (k: K, label: string) => (
    <label className="check"><input type="checkbox" checked={Boolean(a[k])} onChange={(e) => set(k, e.target.checked as never)} />{label}</label>
  );
  const majorOpts = GROUPS.flatMap((g) => MAJORS.filter((m) => m.group === g).map((m) => ({ v: m.key, t: m.ar, g })));
  const countryOpts = COUNTRIES.map((c) => ({ v: c.key, t: c.ar }));
  const saveText = { saved: "متسجل ✓", dirty: "فيه تعديل…", saving: "بيتسجل…", error: "ماتسجلش. اتأكد من النت." }[save];

  return (
    <>
      <div className="row spread no-print">
        <div>
          <Link href="/" className="small">→ كل الطلاب</Link>
          <h1>{a.name || "طالب جديد"}</h1>
        </div>
        <div className="row">
          <span className="save" role="status" style={save === "error" ? { color: "var(--no)" } : undefined}>{saveText}</span>
          <select aria-label="حالة الطالب" value={status} onChange={(e) => { setStatus(e.target.value); setSave("dirty"); }} style={{ width: "auto" }}>
            {STUDENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <Link className="btn" href={`/students/${id}/print`} target="_blank">اطبع الخطة</Link>
        </div>
      </div>

      <div className="editor">
        <div className="card qs no-print">
          <nav className="steps" aria-label="أقسام الأسئلة">
            {STEPS.map((s, i) => (
              <button key={s.title} type="button" aria-current={i === step ? "step" : undefined} className={done(s.keys) ? "done" : ""} onClick={() => setStep(i)}>
                <span className="dot" />{s.title}
              </button>
            ))}
          </nav>

          {step === 0 && <div className="fields">
            {txt("name", "اسم الطالب")}
            {txt("phone", "تليفون الطالب", { type: "tel", ltr: true })}
            {txt("guardianPhone", "تليفون ولي الأمر", { type: "tel", ltr: true })}
            {txt("birthDate", "تاريخ الميلاد", { type: "date", hint: "عشان شرط السن في البعثات المتميزة" })}
            {seg("nationality", "الجنسية", [["kw", "كويتي"], ["other", "غير كويتي"]])}
          </div>}

          {step === 1 && <div className="fields">
            {seg("grade", "السنة الدراسية", [["11", "حادي عشر"], ["12", "ثاني عشر"], ["grad", "خريج"]])}
            {txt("gradYear", "سنة التخرج من الثانوية", { type: "number", ph: "2027" })}
            {sel("schoolType", "نوع المدرسة", SCHOOL_TYPES.map((s) => ({ v: s.key, t: s.ar })))}
            {seg("stream", "القسم", [["sci", "علمي"], ["lit", "أدبي"]])}
            {txt("percent", "النسبة المئوية", { type: "number", hint: "النهائية أو المتوقعة" })}
            {chk("percentEstimate", "النسبة دي تقدير، لسه النتيجة ماطلعتش")}
            {txt("math", "درجة الرياضيات", { type: "number" })}
            {txt("english", "درجة الإنجليزي", { type: "number" })}
            {txt("physics", "درجة الفيزياء", { type: "number" })}
            {txt("chemistry", "درجة الكيمياء", { type: "number" })}
            {txt("biology", "درجة الأحياء", { type: "number" })}
            {txt("otherQualifications", "مؤهلات تانية", { hint: "A-Level، AP، IB points..." })}
          </div>}

          {step === 2 && <div className="fields">
            {txt("ieltsOverall", "IELTS الكلي", { type: "number", ph: "6.0" })}
            {txt("ieltsMinBand", "أقل band في IELTS", { type: "number", ph: "5.5" })}
            {txt("toefl", "TOEFL iBT", { type: "number" })}
            {seg("aptitude", "اختبار القدرات", [["done", "خلّصه"], ["planned", "هيمتحنه"], ["no", "لأ"]])}
            {txt("aptitudeScore", "نتيجة القدرات", { type: "number" })}
            {txt("ucat", "UCAT", { type: "number", hint: "للطب والأسنان في بريطانيا" })}
            {txt("sat", "SAT", { type: "number", hint: "لأمريكا" })}
          </div>}

          {step === 3 && <div className="fields">
            {sel("major1", "التخصص الأول", majorOpts)}
            {sel("major2", "التخصص التاني", majorOpts)}
            {sel("major3", "التخصص التالت", majorOpts)}
            {sel("country1", "الدولة الأولى", countryOpts)}
            {sel("country2", "الدولة التانية", countryOpts)}
            {sel("country3", "الدولة التالتة", countryOpts)}
            {txt("cityPref", "مدينة أو جامعة معينة؟")}
            {seg("intake", "موعد البداية", [["sep", "سبتمبر"], ["jan", "يناير"]])}
            {txt("startYear", "سنة البداية", { type: "number", ph: "2027" })}
          </div>}

          {step === 4 && <div className="fields">
            {seg("wantsGov", "عايز بعثة حكومية؟", [["yes", "أيوه"], ["no", "لأ"]])}
            {seg("selfFund", "ممكن يدرس على حسابه؟", [["yes", "أيوه"], ["maybe", "ممكن"], ["no", "لأ"]])}
            {txt("budget", "الميزانية السنوية التقريبية", { hint: "بالدينار" })}
            {txt("sponsor", "مين هيصرف؟", { hint: "الأهل، جهة عمل..." })}
            {chk("companion", "محتاج مرافق")}
            {chk("visaRefusal", "اترفضله فيزا قبل كده")}
            {txt("siblingsAbroad", "إخوات بيدرسوا برا؟", { hint: "فين؟" })}
            {txt("specialNeeds", "احتياجات خاصة أو صحية")}
          </div>}

          {step === 5 && <div className="qs">
            <label className="f">ملاحظات الكونسلر<span className="hint">مش بتظهر في الخطة المطبوعة</span>
              <textarea value={a.counselorNotes} onChange={(e) => set("counselorNotes", e.target.value)} rows={6} />
            </label>
            <form action={deleteStudent.bind(null, id)} onSubmit={(e) => { if (!confirm("تمسح ملف الطالب ده؟ مش هينفع يرجع.")) e.preventDefault(); }}>
              <button className="ghost sm" style={{ color: "var(--no)", borderColor: "var(--no)" }}>امسح ملف الطالب</button>
            </form>
          </div>}

          <div className="row spread">
            <button type="button" className="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>السابق</button>
            <button type="button" className="btn" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>التالي</button>
          </div>
        </div>

        <div className="sticky"><PlanView plan={plan} name={a.name} /></div>
      </div>
    </>
  );
}
