import type { Plan } from "@/lib/plan";
import { STATUS_AR, FIT_AR, fmtDate } from "@/lib/labels";
import { RULES_REVIEWED, PLAN_YEAR } from "@/lib/data/rules";
import { UNI_DATA_SOURCE } from "@/lib/data/universities";

const ROUTE_AR = { direct: "دخول مباشر", foundation: "سنة Foundation الأول", depends: "حسب الجامعة" } as const;

export default function PlanView({ plan, name, print = false }: { plan: Plan; name: string; print?: boolean }) {
  if (!plan.ready) {
    return (
      <div className="sec">
        <h3>الخطة لسه مش جاهزة</h3>
        <p className="muted">جاوب على دول والخطة هتطلع هنا على طول:</p>
        <ul>{plan.missing.map((m) => <li key={m}>{m}</li>)}</ul>
      </div>
    );
  }
  return (
    <div className="plan">
      <div className="plan-hero">
        <span className="k">خطة {name || "الطالب"} · العلا أبرود · {fmtDate(new Date())}</span>
        <h2>{plan.summary}</h2>
      </div>

      {plan.alerts.length > 0 && (
        <div className="sec">
          <h3>{print ? "ملاحظات مهمة" : "تنبيهات للكونسلر"}</h3>
          {plan.alerts.map((a) => <div key={a} className="alert">{a}</div>)}
        </div>
      )}

      <div className="sec">
        <h3>الأهلية للبعثة</h3>
        <div className="elig">
          {plan.eligibility.map((e) => (
            <div key={e.track}>
              <div className="row spread"><b>{e.title}</b><span className={`pill ${e.status}`}>{STATUS_AR[e.status]}</span></div>
              <ul>{e.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>

      <div className="sec">
        <h3>الخيارات</h3>
        {plan.options.map((o, i) => (
          <div key={o.label + o.major.key + o.country.key} className={`opt${i === 0 ? " main" : ""}`}>
            <span className="tag">{o.label}</span>
            <h4>{o.major.ar} في {o.country.ar}</h4>
            <div className="facts">
              <span className="fact">{o.trackAr}</span>
              <span className="fact">{ROUTE_AR[o.route]}</span>
              <span className="fact">نسبة الوزارة: {o.requiredPct !== null ? `${o.requiredPct}%` : "لسه مش متسجلة"}</span>
            </div>
            <p className="small">{o.why}</p>
            <p className="small muted">{o.routeNote}</p>
            {o.programs.length > 0 && (
              <div className="scroll">
                <table className="stack">
                  <thead><tr><th>الجامعة</th><th>البرنامج</th><th>شرط الثانوية</th><th>شرط اللغة</th><th>الطالب</th></tr></thead>
                  <tbody>
                    {o.programs.slice(0, print ? 8 : 6).map((p) => (
                      <tr key={p.uni + p.src + p.degree}>
                        <td data-l="الجامعة"><b>{p.uni}</b>{p.city && <div className="small muted">{p.city}{p.rank ? ` · ترتيب ${p.rank}` : ""}</div>}{p.note && <div className="small" style={{ color: "var(--red)" }}>{p.note}</div>}</td>
                        <td data-l="البرنامج" className="small ltr">{p.degree || p.src}</td>
                        <td data-l="الثانوية">{p.thanwia || "—"}</td>
                        <td data-l="اللغة">{p.ielts || "—"}</td>
                        <td data-l="الطالب"><span className={`pill ${p.pctFit}`}>نسبة: {FIT_AR[p.pctFit]}</span> <span className={`pill ${p.ieltsFit}`}>لغة: {FIT_AR[p.ieltsFit]}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {o.partners.length > 0 && (
              <p className="small"><b>عن طريق شركائنا: </b>{o.partners.map((p) => `${p.name} (${p.unis.slice(0, 4).join("، ")}${p.unis.length > 4 ? "…" : ""})`).join(" · ")}</p>
            )}
          </div>
        ))}
        <p className="note">شروط الجامعات من {UNI_DATA_SOURCE}. لازم تتأكد من بوابة الشريك قبل ما تتقال للطالب.</p>
      </div>

      <div className="sec">
        <h3>الاختبارات</h3>
        <div className="scroll">
          <table className="stack">
            <thead><tr><th>الاختبار</th><th>دلوقتي</th><th>المطلوب</th><th>الحالة</th><th>الخطوة</th></tr></thead>
            <tbody>
              {plan.exams.map((e) => (
                <tr key={e.name}>
                  <td data-l="الاختبار"><b>{e.name}</b></td>
                  <td data-l="دلوقتي">{e.current}</td>
                  <td data-l="المطلوب">{e.target}</td>
                  <td data-l="الحالة"><span className={`pill ${e.status}`}>{STATUS_AR[e.status]}</span></td>
                  <td data-l="الخطوة" className="small">{e.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="sec">
        <h3>الجدول الزمني</h3>
        <ol className="tl">
          {plan.timeline.map((s) => (
            <li key={s.label + s.date.toISOString()} className={s.past ? "past" : ""}>
              <b>{s.approx ? "حوالي " : ""}{fmtDate(s.date)}</b>
              <div><b style={{ fontFamily: "var(--display)" }}>{s.label}</b><div className="small muted">{s.what}</div></div>
            </li>
          ))}
        </ol>
      </div>

      <div className="grid2">
        <div className="sec"><h3>الأوراق المطلوبة</h3><ul>{plan.documents.map((d) => <li key={d}>{d}</li>)}</ul></div>
        <div className="sec"><h3>التكلفة التقريبية</h3><ul>{plan.costs.map((d) => <li key={d}>{d}</li>)}</ul></div>
      </div>

      <p className="note">قواعد البعثات حسب خطة {PLAN_YEAR}، آخر مراجعة {fmtDate(RULES_REVIEWED)}. الخطة استرشادية والقرار النهائي لوزارة التعليم العالي والجامعة.</p>
    </div>
  );
}
