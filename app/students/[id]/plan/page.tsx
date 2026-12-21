import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import PrintButton from "./PrintButton";
import StatusSelect from "./StatusSelect";
import UcasPanel from "./UcasPanel";
import { counselorName } from "@/lib/counselor";
import { supabaseServer } from "@/lib/supabase/server";
import { buildPlan, type Option, type Status } from "@/lib/plan";
import { readiness } from "@/lib/questions";
import { STATUS_AR, FIT_AR, fmtDate, normStatus } from "@/lib/labels";
import { RULES_REVIEWED, PLAN_YEAR } from "@/lib/data/rules";
import { UNI_DATA_SOURCE } from "@/lib/data/universities";
import { emptyAnswers, type Answers, type Requirements } from "@/lib/types";

export const dynamic = "force-dynamic";

const ROUTE_AR = { direct: "دخول مباشر", foundation: "سنة Foundation الأول", depends: "حسب الجامعة" } as const;
const ELIG_COLOR: Record<Status, string> = { ok: "var(--ok)", edge: "var(--yellow)", no: "var(--red)", unknown: "#C9C9D1" };
const TABS = [["summary", "الخلاصة"], ["options", "الخيارات"], ["unis", "الجامعات"], ["exams", "الاختبارات"], ["timeline", "الجدول الزمني"], ["docs", "الأوراق والتكلفة"], ["elig", "الأهلية للبعثة"]];
const UCAS_TAB = ["ucas", "UCAS"];
const PRIVATE = (s: string) => s.startsWith("احتياجات خاصة") || s.includes("فيزا قبل");

function reqRows(o: Option, a: Answers) {
  const pct = a.percent ? Number(a.percent) : null;
  const rows: { k: string; need: string; has: string; st: Status }[] = [];
  if (o.track !== "self") {
    const r = o.requiredPct;
    rows.push({
      k: "نسبة الوزارة", need: r !== null ? `${r}%` : "مش متسجلة", has: pct !== null ? `${pct}%` : "—",
      st: r === null || pct === null ? "unknown" : pct >= r ? (a.percentEstimate ? "edge" : "ok") : r - pct <= 2 && a.percentEstimate ? "edge" : "no",
    });
  }
  const p0 = o.programs.find((p) => p.ielts);
  const ie = a.ieltsOverall ? Number(a.ieltsOverall) : null;
  rows.push({ k: "اللغة للجامعة", need: p0?.ielts || (o.country.key === "usa" ? "IELTS 6.5 / TOEFL 80" : "IELTS 6.0+"), has: ie !== null ? `IELTS ${ie}` : a.toefl ? `TOEFL ${a.toefl}` : "لسه", st: p0?.ieltsFit ?? (ie === null ? "no" : "unknown") });
  if (o.major.aptitude && o.track !== "self") rows.push({ k: "القدرات", need: "مطلوب", has: a.aptitude === "done" ? "خلّصه" : a.aptitude === "planned" ? "محجوز" : "لسه", st: a.aptitude === "done" ? "ok" : a.aptitude === "planned" ? "edge" : "no" });
  if (o.major.medical && ["uk", "ireland", "australia"].includes(o.country.key)) rows.push({ k: "UCAT", need: "حوالي 1650+", has: a.ucat || "لسه", st: !a.ucat ? "no" : Number(a.ucat) >= 1650 ? "ok" : "edge" });
  return rows;
}

function waLink(phone: string, text: string) {
  let d = phone.replace(/\D/g, "");
  if (d.length === 8) d = "965" + d;
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}

export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const [{ data: s }, { data: rr }] = await Promise.all([
    sb.from("students").select("answers,status,updated_at").eq("id", id).maybeSingle(),
    sb.from("major_requirements").select("major,country,min_pct,plan_year"),
  ]);
  if (!s) notFound();
  const reqs: Requirements = {};
  for (const r of rr ?? []) reqs[`${r.major}@${r.country}`] = { min_pct: Number(r.min_pct), plan_year: r.plan_year };
  const a: Answers = { ...emptyAnswers(), ...(s.answers || {}) };
  const plan = buildPlan(a, reqs);
  const name = a.name.trim() || "الطالب";
  const who = await counselorName();

  if (!plan.ready) {
    return (
      <>
        <Header email={who} active="students" />
        <main className="page" style={{ maxWidth: 720 }}>
          <div className="panel">
            <span className="eyebrow">خطة {name}</span>
            <h1>الخطة لسه مش جاهزة</h1>
            <p className="muted">ناقص كام إجابة: {plan.missing.join("، ")}.</p>
            <Link className="btn" href={`/students/${id}`} style={{ alignSelf: "start" }}>كمّل الأسئلة</Link>
          </div>
        </main>
      </>
    );
  }

  const ready = readiness(a);
  const best = plan.eligibility[0].status === "ok" ? "مؤهل للبعثة الأصلية" : plan.eligibility[0].status === "edge" ? "على الحافة للأصلية"
    : plan.eligibility[2].status === "ok" ? "عن طريق الضم" : a.nationality === "other" ? "على حسابه" : "محتاج مراجعة";
  const nextDate = plan.timeline.find((t) => !t.past);
  const [main, ...alts] = plan.options;
  const hasUk = plan.options.some((o) => o.country.key === "uk");
  const wa = [
    `خطة ${name} من العلا أبرود`,
    plan.headline,
    "",
    "الخطوات الجاية:",
    ...plan.nextSteps.map((n, i) => `${i + 1}. ${n.title} (${n.when})`),
    "",
    ...plan.options.map((o) => `${o.label}: ${o.major.ar} في ${o.country.ar}، ${o.trackAr}`),
  ].join("\n");

  return (
    <>
      <Header email={who} active="students" />
      <main className="page">
        <div className="row spread no-print">
          <Link href={`/students/${id}`} className="small">→ رجوع للأسئلة</Link>
          <StatusSelect id={id} value={normStatus(s.status)} />
        </div>

        <section className="p-hero">
          <div>
            <span className="eyebrow">خطة {name} · العلا أبرود · {fmtDate(new Date())}</span>
            <h1>{plan.headline}</h1>
            <p className="lead">{plan.summary}</p>
            {alts.length > 0 && <div className="alts">{alts.map((o) => <span key={o.label}>{o.label}: {o.major.ar} في {o.country.ar}</span>)}</div>}
            <div className="acts no-print">
              <PrintButton />
              <a className="ghost" href={waLink(a.phone || a.guardianPhone, wa)} target="_blank" rel="noopener">ابعتها واتساب</a>
            </div>
          </div>
          <div className="stats">
            <div className="stat"><span>الأهلية</span><b>{best}</b></div>
            <div className="stat"><span>جاهزية الملف</span><b>{ready}%</b><div className="bar"><i style={{ width: `${ready}%` }} /></div></div>
            <div className="stat"><span>أول موعد مهم</span><b>{nextDate ? `${nextDate.label}` : "—"}</b>{nextDate && <span>{nextDate.what}</span>}</div>
          </div>
        </section>

        <nav className="tabs" aria-label="أقسام الخطة">{(hasUk ? [...TABS.slice(0, 3), UCAS_TAB, ...TABS.slice(3)] : TABS).map(([k, t]) => <a key={k} href={`#${k}`}>{t}</a>)}</nav>

        <section id="summary" className="psec">
          <header><h2>الخطوات الجاية</h2><span className="small muted">أهم ٣ حاجات تتعمل دلوقتي</span></header>
          <div className="steps3">
            {plan.nextSteps.map((n, i) => (
              <article key={n.title} className={`nstep ${n.tone}`}>
                <span className="no">{String(i + 1).padStart(2, "0")}</span>
                <b>{n.title}</b>
                <p>{n.detail}</p>
                <footer><span className={`pill ${n.tone === "no" ? "red" : n.tone === "edge" ? "yellow" : "indigo"}`}>{n.when}</span><span className="muted">المسؤول: {n.owner}</span></footer>
              </article>
            ))}
          </div>
          {plan.alerts.length > 0 && (
            <div className="alerts">{plan.alerts.map((x) => <div key={x} className={`alert${PRIVATE(x) ? " no-print" : ""}`}>{x}</div>)}</div>
          )}
        </section>

        <section id="options" className="psec">
          <header><h2>الخيارات الثلاثة</h2><span className="small muted">الأساسي، وبديل لو ماجاش، واحتياطي مضمون</span></header>
          <div className="opts3">
            {plan.options.map((o) => (
              <article key={o.label} className={`ocard${o === main ? " main" : ""}`}>
                <span className="tag">{o.label}</span>
                <h3>{o.major.ar} في {o.country.ar}</h3>
                <div className="route">
                  <span className={`pill ${o.track === "original" ? "ok" : "indigo"}`}>{o.trackAr}</span>
                  <span className="pill teal">{ROUTE_AR[o.route]}</span>
                </div>
                <table className="req">
                  <thead><tr><th>الشرط</th><th>المطلوب</th><th>الطالب</th></tr></thead>
                  <tbody>{reqRows(o, a).map((r) => (
                    <tr key={r.k}><td>{r.k}</td><td>{r.need}</td><td><span className={`pill ${r.st}`}>{r.has}</span></td></tr>
                  ))}</tbody>
                </table>
                <p>{o.why}</p>
                <p className="muted">{o.routeNote}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="unis" className="psec">
          <header><h2>الجامعات المقترحة</h2><span className="small muted">شروط القبول مقارنة بالطالب</span></header>
          {plan.options.filter((o) => o.programs.length).map((o) => (
            <div key={o.label} className="panel">
              <b style={{ fontFamily: "var(--display)" }}>{o.label}: {o.major.ar} في {o.country.ar}</b>
              <div className="scroll">
                <table className="stack">
                  <thead><tr><th>الجامعة</th><th>البرنامج</th><th>شرط الثانوية</th><th>شرط اللغة</th><th>الطالب</th></tr></thead>
                  <tbody>{o.programs.map((p) => (
                    <tr key={p.uni + p.src + p.degree}>
                      <td data-l="الجامعة"><b>{p.uni}</b>{p.city && <div className="small muted">{p.city}{p.rank ? ` · ترتيب ${p.rank}` : ""}</div>}{p.note && <div className="small" style={{ color: "var(--red)" }}>{p.note}</div>}</td>
                      <td data-l="البرنامج" className="small ltr">{p.degree || p.src}</td>
                      <td data-l="الثانوية">{p.thanwia || "—"}</td>
                      <td data-l="اللغة">{p.ielts || "—"}</td>
                      <td data-l="الطالب"><span className={`pill ${p.pctFit}`}>نسبة: {FIT_AR[p.pctFit]}</span> <span className={`pill ${p.ieltsFit}`}>لغة: {FIT_AR[p.ieltsFit]}</span></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              {o.partners.length > 0 && <p className="small"><b>عن طريق شركائنا: </b>{o.partners.map((p) => `${p.name} (${p.unis.slice(0, 4).join("، ")}${p.unis.length > 4 ? "…" : ""})`).join(" · ")}</p>}
            </div>
          ))}
          <p className="note">شروط الجامعات من {UNI_DATA_SOURCE}. لازم تتأكد من بوابة الشريك قبل ما تتقال للطالب.</p>
        </section>

        {hasUk && (
          <section id="ucas" className="psec no-print">
            <header><h2>ملف UCAS (بريطانيا)</h2><span className="small muted">الرغبات، الردود، والتثبيت. الدخول دايماً من ucas.com مش من روابط Saml/Login</span></header>
            <UcasPanel id={id} answers={a} />
          </section>
        )}

        <section id="exams" className="psec">
          <header><h2>الاختبارات</h2></header>
          <div className="panel scroll" style={{ padding: 0 }}>
            <table className="stack">
              <thead><tr><th>الاختبار</th><th>دلوقتي</th><th>المطلوب</th><th>الحالة</th><th>الخطوة</th></tr></thead>
              <tbody>{plan.exams.map((e) => (
                <tr key={e.name}>
                  <td data-l="الاختبار"><b>{e.name}</b></td><td data-l="دلوقتي">{e.current}</td><td data-l="المطلوب" className="small">{e.target}</td>
                  <td data-l="الحالة"><span className={`pill ${e.status}`}>{STATUS_AR[e.status]}</span></td><td data-l="الخطوة" className="small">{e.action}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>

        <section id="timeline" className="psec">
          <header><h2>الطريق لحد السفر</h2></header>
          <div className="panel">
            <ol className="timeline">
              {plan.timeline.map((t) => (
                <li key={t.label + t.date.toISOString()} className={t.past ? "past" : t === nextDate ? "next" : ""}>
                  <span className="d">{t.approx ? "حوالي " : ""}{fmtDate(t.date)}</span>
                  <b>{t.label}</b>
                  <p>{t.what}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="docs" className="psec">
          <header><h2>الأوراق والتكلفة</h2></header>
          <div className="grid2">
            <div className="panel"><h3>الأوراق المطلوبة</h3><ul className="checklist">{plan.documents.map((d) => <li key={d}><span>{d}</span></li>)}</ul></div>
            <div className="panel"><h3>التكلفة التقريبية</h3><ul className="costs">{plan.costs.map((d) => <li key={d}>{d}</li>)}</ul></div>
          </div>
        </section>

        <section id="elig" className="psec">
          <header><h2>الأهلية للبعثة</h2></header>
          <div className="elig">
            {plan.eligibility.map((e) => (
              <article key={e.track} className="ecard" style={{ ["--c" as string]: ELIG_COLOR[e.status] }}>
                <div className="row spread"><b style={{ fontFamily: "var(--display)" }}>{e.title}</b><span className={`pill ${e.status}`}>{STATUS_AR[e.status]}</span></div>
                <ul>{e.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
              </article>
            ))}
          </div>
        </section>

        <p className="note">قواعد البعثات حسب خطة {PLAN_YEAR}، آخر مراجعة {fmtDate(RULES_REVIEWED)}. الخطة استرشادية والقرار النهائي لوزارة التعليم العالي والجامعة.</p>
      </main>
    </>
  );
}
