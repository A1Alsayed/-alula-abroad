import Header from "@/components/Header";
import { counselorName } from "@/lib/counselor";
import ReqEditor from "./ReqEditor";
import { supabaseServer } from "@/lib/supabase/server";
import { TRACKS, SOURCES, RULES_REVIEWED, PLAN_YEAR } from "@/lib/data/rules";
import { COUNTRIES } from "@/lib/data/countries";
import { PARTNERS } from "@/lib/data/partners";
import { PROGRAMS, UNI_DATA_SOURCE } from "@/lib/data/universities";
import { majorByKey } from "@/lib/data/majors";
import { fmtDate } from "@/lib/labels";
import { STAGES_UCAS, OFFER_GUIDE, MAX_MEDICAL } from "@/lib/ucas";

export const dynamic = "force-dynamic";
const ROUTE_AR = { direct: "مباشر", foundation: "Foundation", depends: "حسب الجامعة" } as const;
const SCHOOL_AR = { gov: "حكومي", private_ar: "خاص عربي", british: "بريطاني", american: "أمريكي", ib: "IB" } as const;

export default async function Knowledge({ searchParams }: { searchParams: Promise<{ c?: string; m?: string }> }) {
  const { c = "uk", m = "" } = await searchParams;
  const sb = await supabaseServer();
  const [{ data: reqRows }] = await Promise.all([
    sb.from("major_requirements").select("major,country,min_pct,plan_year,updated_at,updated_by_email").order("major"),
  ]);
  const progs = PROGRAMS.filter((p) => p.country === c && (!m || p.major === m));
  const majorsInCountry = [...new Set(PROGRAMS.filter((p) => p.country === c).map((p) => p.major))];

  return (
    <>
      <Header email={await counselorName()} active="knowledge" />
      <main className="page">
        <div>
          <h1>قاعدة المعرفة</h1>
          <p className="muted">كل اللي الخطة بتعتمد عليه: قواعد البعثات، نسب التخصصات، وشروط الجامعات. خطة {PLAN_YEAR}، آخر مراجعة {fmtDate(RULES_REVIEWED)}.</p>
        </div>

        <section className="sec">
          <h2>نسب التخصصات في خطة الوزارة</h2>
          <p className="small muted">الخطة بتقارن نسبة الطالب بالرقم ده. انقله من <a href={SOURCES.majorsTable.url} target="_blank" rel="noreferrer">جدول الوزارة</a>، وأي تعديل بيتطبق على كل الطلاب على طول.</p>
          <ReqEditor who={await counselorName()} rows={(reqRows ?? []).map((r) => ({ ...r, min_pct: Number(r.min_pct) }))} />
        </section>

        <section className="sec">
          <h2>مسارات البعثة</h2>
          <div className="grid2">
            {TRACKS.map((t) => (
              <div key={t.key} className="opt">
                <h4>{t.ar}</h4>
                <p className="small">{t.summary}</p>
                <ul>{t.conditions.map((x) => <li key={x}>{x}</li>)}</ul>
                <p className="small"><b>المواعيد: </b>{t.dates}</p>
                <a className="small" href={SOURCES[t.source].url} target="_blank" rel="noreferrer">المصدر: {SOURCES[t.source].label}</a>
              </div>
            ))}
          </div>
        </section>

        <section className="sec">
          <h2>الدول وطريقة الدخول</h2>
          <div className="scroll">
            <table className="stack">
              <thead><tr><th>الدولة</th><th>المواعيد</th><th>اللغة</th>{Object.values(SCHOOL_AR).map((s) => <th key={s}>{s}</th>)}</tr></thead>
              <tbody>{COUNTRIES.map((co) => (
                <tr key={co.key}>
                  <td data-l="الدولة"><b>{co.ar}</b><div className="small muted">{co.appPortal}</div></td>
                  <td data-l="المواعيد" className="small">{co.intakes}</td>
                  <td data-l="اللغة" className="small">{co.englishTest}</td>
                  {(Object.keys(SCHOOL_AR) as (keyof typeof SCHOOL_AR)[]).map((s) => (
                    <td key={s} data-l={SCHOOL_AR[s]} title={co.entry[s].note}><span className={`pill ${co.entry[s].route === "direct" ? "ok" : co.entry[s].route === "foundation" ? "edge" : "unknown"}`}>{ROUTE_AR[co.entry[s].route]}</span></td>
                  ))}
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>

        <section className="sec">
          <h2>شركاؤنا</h2>
          <div className="grid2">
            {PARTNERS.map((p) => (
              <div key={p.name} className="opt">
                <h4>{p.name}</h4><p className="small muted">{p.product}</p>
                {Object.entries(p.countries).map(([k, unis]) => (
                  <p key={k} className="small"><b>{COUNTRIES.find((x) => x.key === k)?.ar}: </b>{unis?.join("، ")}</p>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="sec" id="programs">
          <h2>شروط الجامعات</h2>
          <p className="small muted">من {UNI_DATA_SOURCE}. الأرقام قديمة، اتأكد منها قبل ما تقولها للطالب.</p>
          <form className="row" action="/knowledge#programs">
            <select name="c" defaultValue={c} aria-label="الدولة" style={{ width: "auto" }}>
              {COUNTRIES.map((co) => <option key={co.key} value={co.key}>{co.ar}</option>)}
            </select>
            <select name="m" defaultValue={m} aria-label="التخصص" style={{ width: "auto" }}>
              <option value="">كل التخصصات</option>
              {majorsInCountry.map((k) => <option key={k} value={k}>{majorByKey(k)?.ar ?? k}</option>)}
            </select>
            <button className="ghost sm">اعرض</button>
            <span className="small muted">{progs.length} برنامج</span>
          </form>
          {progs.length === 0 ? <p className="muted">مفيش بيانات للدولة دي في ملف Study Group. دوّر على بوابة INTO وKaplan.</p> : (
            <div className="scroll">
              <table className="stack">
                <thead><tr><th>الجامعة</th><th>التخصص</th><th>البرنامج</th><th>الثانوية</th><th>اللغة</th><th>الترتيب</th></tr></thead>
                <tbody>{progs.map((p, i) => (
                  <tr key={i}>
                    <td data-l="الجامعة"><b>{p.uni}</b>{p.city && <div className="small muted">{p.city}</div>}{p.note && <div className="small" style={{ color: "var(--red)" }}>{p.note}</div>}</td>
                    <td data-l="التخصص">{majorByKey(p.major)?.ar ?? p.major}</td>
                    <td data-l="البرنامج" className="small ltr">{p.degree || p.src}</td>
                    <td data-l="الثانوية">{p.thanwia || "—"}</td>
                    <td data-l="اللغة">{p.ielts || "—"}</td>
                    <td data-l="الترتيب">{p.rank || "—"}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </section>
        <div className="sec" id="ucas">
          <h2>دليل UCAS (بكالوريوس بريطانيا)</h2>
          <p className="small">UCAS هي البوابة الموحدة للتقديم على البكالوريوس في بريطانيا: طلب واحد فيه بيانات الطالب ومؤهلاته والخطاب الشخصي والتوصية، ولحد 5 رغبات. الماجستير والدكتوراه غالباً بالتقديم المباشر على موقع الجامعة.</p>
          <div className="grid2">
            <div className="opt">
              <b>الرغبات الخمسة</b>
              <ul className="small"><li>٢ طموح: شروطها أعلى من مستوى الطالب بشوية.</li><li>٢ متوازن: مطابقة لمؤهلاته.</li><li>١ آمن: شروطها أقل لضمان مقعد.</li><li>الطب والأسنان والبيطري: {MAX_MEDICAL} رغبات بحد أقصى، والخامسة تخصص علمي قريب.</li></ul>
            </div>
            <div className="opt">
              <b>روابط الدخول (Saml/Login)</b>
              <p className="small">الروابط اللي شكلها accounts.ucas.com/Saml/Login?samlContext=… دي جلسة دخول مؤقتة، مافيهاش بيانات الطالب، وبتبوظ بعد دقايق أو لو اتفتحت من جهاز تاني. ماتبعتهاش واتساب. وجّه الطالب لـ ucas.com ثم Sign in.</p>
            </div>
          </div>
          <div className="scroll"><table className="stack">
            <thead><tr><th>المرحلة</th><th>المهمة</th></tr></thead>
            <tbody>{STAGES_UCAS.map((s) => <tr key={s.key}><td data-l="المرحلة"><b>{s.stage}</b></td><td data-l="المهمة">{s.task}</td></tr>)}</tbody>
          </table></div>
          <div className="scroll"><table className="stack">
            <thead><tr><th>العرض أو القرار</th><th>معناه</th><th>المطلوب</th></tr></thead>
            <tbody>{OFFER_GUIDE.map((o) => <tr key={o.k}><td data-l="القرار"><b>{o.k}</b></td><td data-l="معناه" className="small">{o.what}</td><td data-l="المطلوب" className="small">{o.todo}</td></tr>)}</tbody>
          </table></div>
          <p className="note">المصدر: دليل UCAS الداخلي لـ ULA Center. متابعة كل طالب (الرغبات، الردود، Firm و Insurance، ورسالة ولي الأمر) في صفحة خطته تحت تبويب UCAS.</p>
        </div>
      </main>
    </>
  );
}
