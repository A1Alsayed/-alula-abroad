"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { buildPlan } from "@/lib/plan";
import { STAGES, visibleQuestions, isAnswered, readiness, type Question, type Option } from "@/lib/questions";
import { Brand } from "@/components/Header";
import { deleteStudent } from "../../actions";
import type { Answers, Requirements } from "@/lib/types";

type K = keyof Answers;

// اسم قصير لكل سؤال في ملخص "اللي عرفناه"
const SHORT: Record<string, string> = {
  name: "الاسم", nationality: "الجنسية", birth: "الميلاد", grade: "السنة", gradYear: "سنة التخرج", school: "المدرسة", stream: "القسم",
  percent: "النسبة", british: "IGCSE / A-Level", american: "GPA / SAT", ib: "IB", subjects: "المواد", field: "المجال", major1: "التخصص",
  major2: "التخصص البديل", country1: "الدولة", country2: "الدولة البديلة", intake: "البداية", englishTest: "اللغة", ielts: "IELTS", toefl: "TOEFL",
  aptitude: "القدرات", aptitudeScore: "نتيجة القدرات", ucat: "UCAT", sat: "SAT", wantsGov: "بعثة حكومية", selfFund: "على حسابه", budget: "الميزانية", extras: "ملاحظات",
};

function answerText(q: Question, a: Answers): string {
  if (q.kind === "choice") {
    const v = a[q.key];
    if (v === "" || v === undefined) return "";
    return q.options(a).find((o) => o.value === v)?.label ?? String(v);
  }
  if (q.kind === "fields") {
    const vals = q.fields(a).map((f) => String(a[f.key] ?? "").trim()).filter(Boolean);
    if (q.id === "percent" && vals[0]) return `${vals[0]}%${a.percentEstimate ? " (تقدير)" : ""}`;
    if (q.id === "name") return vals[0] ?? "";
    return vals.join(" · ");
  }
  if (q.kind === "checks") {
    const on = q.checks.filter((c) => a[c.key]).map((c) => c.label);
    const f = (q.fields ?? []).map((x) => String(a[x.key] ?? "").trim()).filter(Boolean);
    return [...on, ...f].join("، ");
  }
  return "";
}

export default function Wizard({ id, initial, initialStatus, reqs }: { id: string; initial: Answers; initialStatus: string; reqs: Requirements }) {
  const router = useRouter();
  const [a, setA] = useState<Answers>(initial);
  const [status, setStatus] = useState(initialStatus);
  const [save, setSave] = useState<"saved" | "dirty" | "saving" | "error">("saved");
  const [picked, setPicked] = useState<Option | null>(null);
  const first = useRef(true);
  const sb = useMemo(() => supabaseBrowser(), []);

  const qs = useMemo(() => visibleQuestions(a), [a]);
  // نبدأ من أول سؤال أساسي لسه ماتجاوبش
  const [qid, setQid] = useState<string>(() => {
    const v = visibleQuestions(initial);
    return (v.find((q) => !q.optional && q.kind !== "review" && !isAnswered(q, initial)) ?? v[0]).id;
  });
  const idx = Math.max(0, qs.findIndex((q) => q.id === qid));
  const q = qs[idx];
  const stageIdx = STAGES.findIndex((s) => s.key === q.stage);
  const plan = useMemo(() => buildPlan(a, reqs), [a, reqs]);
  const ready = readiness(a);

  const set = <T extends K>(k: T, v: Answers[T]) => {
    setA((p) => ({ ...p, [k]: v }));
    setSave("dirty");
    if (status === "جديد") setStatus("بيجاوب الأسئلة");
  };

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(async () => {
      setSave("saving");
      const { error } = await sb.from("students").update({ answers: a, name: a.name.trim(), phone: a.phone.trim() || null, status }).eq("id", id);
      setSave(error ? "error" : "saved");
    }, 600);
    return () => clearTimeout(t);
  }, [a, status, id, sb]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (save === "dirty" || save === "saving") e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [save]);

  const go = (i: number) => {
    const n = qs[Math.min(Math.max(i, 0), qs.length - 1)];
    setQid(n.id);
    setPicked(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const goStage = (s: number) => {
    const inStage = qs.filter((x) => STAGES.findIndex((st) => st.key === x.stage) === s);
    const target = inStage.find((x) => !x.optional && !isAnswered(x, a)) ?? inStage[0];
    if (target) { setQid(target.id); setPicked(null); }
  };

  async function issuePlan() {
    const next = ["جديد", "بيجاوب الأسئلة"].includes(status) ? "الخطة جاهزة" : status;
    setSave("saving");
    const { error } = await sb.from("students").update({ answers: a, name: a.name.trim(), phone: a.phone.trim() || null, status: next }).eq("id", id);
    if (error) { setSave("error"); return; }
    setStatus(next);
    setSave("saved");
    router.push(`/students/${id}/plan`);
  }

  const answered = isAnswered(q, a);
  const canNext = q.optional || q.kind === "review" || answered;
  const saveText = { saved: "اتحفظ", dirty: "فيه تعديل", saving: "بيتحفظ…", error: "ماتحفظش، اتأكد من النت" }[save];
  const known = qs.filter((x) => x.kind !== "review" && x.id !== "name").map((x) => [x, answerText(x, a)] as const).filter(([, t]) => t);

  return (
    <>
      <header className="wz-top">
        <div className="wz-top-in">
          <Brand small />
          <div className="wz-title">
            <b>{a.name.trim() || "طالب جديد"}</b>
            <span>{STAGES[stageIdx].title} · سؤال {idx + 1} من {qs.length}</span>
          </div>
          <span className={`save ${save}`} role="status">{saveText}</span>
          <Link href="/" className="ghost sm">كل الطلاب</Link>
          {plan.ready && <Link href={`/students/${id}/plan`} className="btn sm">الخطة</Link>}
        </div>
        <div className="progress" aria-hidden="true"><i style={{ width: `${((idx + 1) / qs.length) * 100}%` }} /></div>
      </header>

      <main className="wz">
        <nav className="stages" aria-label="مراحل الأسئلة">
          {STAGES.map((s, i) => {
            const inStage = qs.filter((x) => x.stage === s.key && x.kind !== "review");
            const done = s.key === "review" ? plan.ready : inStage.length > 0 && inStage.every((x) => x.optional || isAnswered(x, a));
            const cnt = inStage.filter((x) => isAnswered(x, a) && !x.optional).length;
            const tot = inStage.filter((x) => !x.optional).length;
            return (
              <button key={s.key} type="button" className={`stage${i === stageIdx ? " cur" : done ? " done" : ""}`} onClick={() => goStage(i)} aria-current={i === stageIdx ? "step" : undefined}>
                <span className="num">{done && i !== stageIdx ? "✓" : i + 1}</span>
                <span><b>{s.title}</b><small>{s.key === "review" ? (plan.ready ? "جاهزة للإصدار" : "لسه") : `${cnt} من ${tot}`}</small></span>
              </button>
            );
          })}
        </nav>

        <section className="qcard" aria-labelledby="qtitle">
          <div>
            <span className="qcount">{STAGES[stageIdx].title}{q.optional ? " · اختياري" : ""}</span>
            <h1 id="qtitle" style={{ marginTop: 6 }}>{q.title(a)}</h1>
            {q.sub?.(a) && <p className="sub">{q.sub(a)}</p>}
          </div>

          {q.kind === "choice" && (
            <>
              <div className={`opts${q.columns === 3 ? " c3" : ""}`} style={{ ["--cols" as string]: q.columns ?? 2 }} role="group" aria-labelledby="qtitle">
                {q.options(a).map((o) => (
                  <button key={o.value} type="button" className="opt-c" aria-pressed={a[q.key] === o.value}
                    onClick={() => { set(q.key, o.value as never); setPicked(o); }}>
                    <span className="ic" aria-hidden="true">{o.icon ?? o.label.charAt(0)}</span>
                    <span><b>{o.label}</b>{o.hint && <small>{o.hint}</small>}</span>
                    <span className="tick" aria-hidden="true" />
                  </button>
                ))}
              </div>
              {(() => {
                const cur = picked && picked.value === a[q.key] ? picked : q.options(a).find((o) => o.value === a[q.key]);
                return cur?.unlocks?.length ? (
                  <div className="branch" aria-live="polite">
                    <p>علشان اخترت «{cur.label}»، الأسئلة الجاية هتشمل:</p>
                    <div className="chips">{cur.unlocks.map((u) => <span key={u}>{u}</span>)}</div>
                  </div>
                ) : null;
              })()}
            </>
          )}

          {q.kind === "fields" && (
            <form className="qs" onSubmit={(e) => { e.preventDefault(); if (canNext) go(idx + 1); }}>
              <div className="fields">
                {q.fields(a).map((f, i) => (
                  <label key={f.key} className={`f${f.wide ? " wide" : ""}`}>{f.label}{f.hint && <span className="hint">{f.hint}</span>}
                    <input autoFocus={i === 0} type={f.type || "text"} className={f.ltr ? "ltr" : undefined} placeholder={f.placeholder}
                      inputMode={f.type === "number" ? "decimal" : undefined} value={String(a[f.key] ?? "")}
                      onChange={(e) => set(f.key, e.target.value as never)} />
                  </label>
                ))}
              </div>
              {q.checks?.map((c) => (
                <label key={c.key} className="check"><input type="checkbox" checked={Boolean(a[c.key])} onChange={(e) => set(c.key, e.target.checked as never)} />{c.label}</label>
              ))}
              <button hidden />
            </form>
          )}

          {q.kind === "checks" && (
            <div className="qs">
              {q.checks.map((c) => (
                <label key={c.key} className="check"><input type="checkbox" checked={Boolean(a[c.key])} onChange={(e) => set(c.key, e.target.checked as never)} />
                  <span>{c.label}{c.hint && <span className="small muted"> · {c.hint}</span>}</span></label>
              ))}
              {q.fields && <div className="fields">{q.fields.map((f) => (
                <label key={f.key} className="f">{f.label}<input type="text" value={String(a[f.key] ?? "")} onChange={(e) => set(f.key, e.target.value as never)} /></label>
              ))}</div>}
            </div>
          )}

          {q.kind === "review" && (
            <div className="review">
              {!plan.ready && (
                <div className="missing"><b>ناقص كام إجابة عشان الخطة تطلع:</b><ul>{plan.missing.map((m) => <li key={m}>{m}</li>)}</ul></div>
              )}
              {STAGES.filter((s) => s.key !== "review").map((s, si) => {
                const items = qs.filter((x) => x.stage === s.key).map((x) => [x, answerText(x, a)] as const);
                return (
                  <section key={s.key}>
                    <header><b>{s.title}</b><button type="button" className="linkbtn" onClick={() => goStage(si)}>عدّل</button></header>
                    <dl>{items.map(([x, t]) => <div key={x.id}><dt>{SHORT[x.id] ?? x.id}</dt><dd>{t || <span className="muted">—</span>}</dd></div>)}</dl>
                  </section>
                );
              })}
              <label className="f">ملاحظات الكونسلر<span className="hint">للفريق بس، مش بتظهر في خطة الطالب</span>
                <textarea value={a.counselorNotes} onChange={(e) => set("counselorNotes", e.target.value)} rows={4} />
              </label>
            </div>
          )}

          <div className="qnav">
            <button type="button" className="ghost" disabled={idx === 0} onClick={() => go(idx - 1)}>→ السابق</button>
            <div className="row">
              {q.optional && !answered && q.kind !== "review" && <button type="button" className="skip" onClick={() => go(idx + 1)}>تخطّي</button>}
              {q.kind === "review"
                ? <button type="button" className="btn" disabled={!plan.ready || save === "saving"} onClick={issuePlan}>طلّع الخطة ←</button>
                : <button type="button" className="btn" disabled={!canNext} onClick={() => go(idx + 1)}>التالي ←</button>}
            </div>
          </div>
        </section>

        <aside className="wz-side">
          <div className="known">
            <h3>اللي عرفناه لحد دلوقتي</h3>
            {known.length === 0 ? <p className="small muted">الإجابات هتتجمع هنا وانت ماشي.</p> : (
              <dl>{known.map(([x, t]) => (
                <div key={x.id}><dt>{SHORT[x.id] ?? x.id}</dt><dd>{t}</dd></div>
              ))}</dl>
            )}
          </div>
          <div className="building">
            <h3>الخطة بتتبني</h3>
            <div className="bar"><i style={{ width: `${ready}%` }} /></div>
            <p>{plan.ready ? plan.headline : `الملف ${ready}% جاهز. ${plan.missing.length ? `ناقص: ${plan.missing.slice(0, 2).join("، ")}` : ""}`}</p>
          </div>
          <form action={deleteStudent.bind(null, id)} onSubmit={(e) => { if (!confirm("تمسح ملف الطالب ده؟ مش هينفع يرجع.")) e.preventDefault(); }}>
            <button className="linkbtn" style={{ color: "var(--muted)" }}>امسح ملف الطالب</button>
          </form>
        </aside>
      </main>
    </>
  );
}
