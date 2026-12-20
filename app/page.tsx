import Link from "next/link";
import Header from "@/components/Header";
import { counselorName } from "@/lib/counselor";
import { supabaseServer } from "@/lib/supabase/server";
import { createStudent } from "./actions";
import { majorByKey } from "@/lib/data/majors";
import { countryByKey } from "@/lib/data/countries";
import { normStatus, STATUS_COLOR } from "@/lib/labels";
import { readiness } from "@/lib/questions";
import { emptyAnswers, type Answers } from "@/lib/types";

export const dynamic = "force-dynamic";

const PIPE = ["جديد", "بيجاوب الأسئلة", "الخطة جاهزة", "بيقدّم", "اتقبل"];

function ago(d: string) {
  const days = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
  return days <= 0 ? "النهارده" : days === 1 ? "امبارح" : days < 30 ? `من ${days} يوم` : new Date(d).toLocaleDateString("ar-KW-u-nu-latn", { day: "numeric", month: "short" });
}

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const sb = await supabaseServer();
  let query = sb.from("students").select("id,name,phone,status,answers,updated_at,created_by_email").order("updated_at", { ascending: false }).limit(500);
  const term = q.trim().replace(/[%,()]/g, "");
  if (term) query = query.or(`name.ilike.%${term}%,phone.ilike.%${term}%`);
  const { data, error } = await query;
  const who = await counselorName();
  const students = (data ?? []).map((s) => ({ ...s, status: normStatus(s.status), a: { ...emptyAnswers(), ...(s.answers || {}) } as Answers }));
  const by = (st: string) => students.filter((s) => s.status === st);
  const week = students.filter((s) => Date.now() - new Date(s.updated_at).getTime() < 7 * 86400000).length;
  const kpis = [
    { n: students.length, t: "كل الطلاب", c: "var(--ink)" },
    { n: by("بيجاوب الأسئلة").length + by("جديد").length, t: "لسه بيجاوبوا", c: "var(--teal)" },
    { n: by("الخطة جاهزة").length + by("بيقدّم").length, t: "خطتهم جاهزة أو بيقدّموا", c: "var(--indigo)" },
    { n: by("اتقبل").length + by("سافر").length, t: "اتقبلوا أو سافروا", c: "var(--red)" },
  ];
  const archived = [...by("سافر"), ...by("متوقف")];

  return (
    <>
      <Header email={who} active="students" />
      <main className="page">
        <div className="dash-head">
          <div>
            <span className="eyebrow">لوحة الطلاب</span>
            <h1>أهلاً{who ? ` ${who}` : ""}، {week ? `اتشغل على ${week} ملف الأسبوع ده` : "يلا نبدأ"}</h1>
          </div>
          <div className="dash-tools">
            <form role="search" className="row" style={{ gap: 8 }}>
              <input type="search" name="q" defaultValue={q} placeholder="دوّر بالاسم أو التليفون" aria-label="بحث" />
            </form>
            <form action={createStudent}><button className="btn">+ طالب جديد</button></form>
          </div>
        </div>

        {error && <p className="err">{error.message}</p>}

        <div className="kpis">{kpis.map((k) => <div key={k.t} className="kpi" style={{ ["--c" as string]: k.c }}><b>{k.n}</b><span>{k.t}</span></div>)}</div>

        {students.length === 0 ? (
          <div className="card empty">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/ula-symbol.svg" alt="" width={70} height={83} />
            <h2>{q ? "مفيش طالب بالاسم ده" : "لسه مفيش طلاب"}</h2>
            <p className="muted">{q ? "جرّب جزء من الاسم أو رقم التليفون." : "ابدأ أول ملف، وجاوب الأسئلة مع الطالب واحد واحد، والخطة هتتبني وانت ماشي."}</p>
            {!q && <form action={createStudent}><button className="btn">ابدأ أول طالب</button></form>}
          </div>
        ) : (
          <>
            <div className="board" aria-label="مراحل الطلاب">
              {PIPE.map((st) => {
                const list = by(st);
                return (
                  <section key={st} className="col" aria-label={st}>
                    <div className="col-h"><span><span className="dot" style={{ ["--c" as string]: STATUS_COLOR[st] }} />{st}</span><span className="n">{list.length}</span></div>
                    {list.length === 0 && <div className="col-empty">مفيش حد هنا</div>}
                    {list.map((s) => {
                      const m = majorByKey(s.a.major1)?.ar;
                      const c = countryByKey(s.a.country1)?.ar;
                      const r = readiness(s.a);
                      const href = st === "جديد" || st === "بيجاوب الأسئلة" ? `/students/${s.id}` : `/students/${s.id}/plan`;
                      return (
                        <Link key={s.id} href={href} className="scard">
                          <b>{s.name || "طالب بدون اسم"}</b>
                          <div className="meta">
                            {m ? <span className="pill indigo">{m}</span> : <span className="pill">لسه مااختارش تخصص</span>}
                            {c && <span className="pill teal">{c}</span>}
                          </div>
                          {(st === "جديد" || st === "بيجاوب الأسئلة") && <div className="bar" aria-label={`الملف ${r}% جاهز`}><i style={{ width: `${r}%` }} /></div>}
                          <div className="foot"><span>{s.created_by_email || ""}</span><span>{ago(s.updated_at)}</span></div>
                        </Link>
                      );
                    })}
                  </section>
                );
              })}
            </div>
            {archived.length > 0 && (
              <div className="panel">
                <b style={{ fontFamily: "var(--display)" }}>سافروا أو متوقفين ({archived.length})</b>
                <div className="archive">{archived.map((s) => (
                  <Link key={s.id} href={`/students/${s.id}/plan`} className="pill" style={{ textDecoration: "none" }}>{s.name || "بدون اسم"} · {s.status}</Link>
                ))}</div>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
