"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { STAGES_UCAS, OFFER_AR, OFFER_TONE, MAX_MEDICAL, emptyUcas, suggestChoices, ucasWarnings, parentLetter, type Ucas, type OfferStatus, type UcasChoice } from "@/lib/ucas";
import type { Answers } from "@/lib/types";

function wa(phone: string, text: string) {
  let d = phone.replace(/\D/g, "");
  if (d.length === 8) d = "965" + d;
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}

export default function UcasPanel({ id, answers }: { id: string; answers: Answers }) {
  const [u, setU] = useState<Ucas>(() => answers.ucas ?? emptyUcas(answers));
  const [save, setSave] = useState<"saved" | "saving" | "error">("saved");
  const [copied, setCopied] = useState(false);
  const first = useRef(true);
  const sb = useMemo(() => supabaseBrowser(), []);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(async () => {
      setSave("saving");
      const { data } = await sb.from("students").select("answers").eq("id", id).maybeSingle();
      const { error } = await sb.from("students").update({ answers: { ...(data?.answers ?? answers), ucas: u } }).eq("id", id);
      setSave(error ? "error" : "saved");
    }, 700);
    return () => clearTimeout(t);
  }, [u, id, sb, answers]);

  const setChoice = (i: number, patch: Partial<UcasChoice>) => setU((p) => ({ ...p, choices: p.choices.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));
  const warnings = ucasWarnings(u);
  const done = STAGES_UCAS.filter((s) => u.stages[s.key]).length;
  const name = answers.name.trim() || "الطالب";
  const letter = parentLetter(name, u);
  const med = u.choices.filter((c) => c.medical).length;

  return (
    <div className="ucas">
      <div className="panel">
        <div className="row spread">
          <div>
            <h3>الرغبات الخمسة على UCAS</h3>
            <p className="small muted">٢ طموح (شروطها أعلى من الطالب بشوية)، ٢ متوازن (مطابقة)، ١ آمن (شروطها أقل). الطب والأسنان والبيطري {MAX_MEDICAL} رغبات بحد أقصى، والخامسة تخصص علمي قريب.</p>
          </div>
          <div className="row" style={{ gap: 8 }}>
            <span className={`save ${save}`} role="status">{save === "saved" ? "اتحفظ" : save === "saving" ? "بيتحفظ…" : "ماتحفظش"}</span>
            <button type="button" className="ghost sm" onClick={() => { if (confirm("ترجّع الرغبات للاقتراح الأوتوماتيكي؟ اللي كتبته في الجدول هيتمسح.")) setU((p) => ({ ...p, choices: suggestChoices(answers), firm: -1, insurance: -1 })); }}>اقتراح من جديد</button>
          </div>
        </div>
        <label className="f" style={{ maxWidth: 320 }}>رقم UCAS (Personal ID)<span className="hint">بيتسجل بعد الإرسال ودفع الرسوم</span>
          <input type="text" className="ltr" placeholder="123-456-7890" value={u.id} onChange={(e) => setU((p) => ({ ...p, id: e.target.value }))} />
        </label>
        <div className="scroll">
          <table className="stack ucas-t">
            <thead><tr><th>#</th><th>النوع</th><th>الجامعة</th><th>البرنامج</th><th>الرد</th><th>الشروط</th><th>Firm</th><th>Insurance</th></tr></thead>
            <tbody>{u.choices.map((c, i) => (
              <tr key={i}>
                <td data-l="#">{i + 1}</td>
                <td data-l="النوع"><span className={`pill ${c.tier === "طموح" ? "red" : c.tier === "متوازن" ? "indigo" : "teal"}`}>{c.tier}</span>{c.medical && <div className="small muted">طبي</div>}</td>
                <td data-l="الجامعة"><input type="text" className="ltr" value={c.uni} placeholder="اكتب الجامعة" onChange={(e) => setChoice(i, { uni: e.target.value })} aria-label={`جامعة الرغبة ${i + 1}`} /></td>
                <td data-l="البرنامج"><input type="text" className="ltr" value={c.course} onChange={(e) => setChoice(i, { course: e.target.value })} aria-label={`برنامج الرغبة ${i + 1}`} /></td>
                <td data-l="الرد">
                  <select value={c.status} onChange={(e) => setChoice(i, { status: e.target.value as OfferStatus })} aria-label={`رد الرغبة ${i + 1}`}>
                    {(Object.keys(OFFER_AR) as OfferStatus[]).map((k) => <option key={k} value={k}>{OFFER_AR[k]}</option>)}
                  </select>
                  {c.status && <span className={`pill ${OFFER_TONE[c.status]}`} style={{ marginTop: 4 }}>{OFFER_AR[c.status]}</span>}
                </td>
                <td data-l="الشروط"><input type="text" value={c.conditions} placeholder={c.status === "conditional" ? "مثلاً IELTS 6.5 و A A B" : ""} onChange={(e) => setChoice(i, { conditions: e.target.value })} aria-label={`شروط الرغبة ${i + 1}`} /></td>
                <td data-l="Firm"><input type="radio" name="firm" checked={u.firm === i} onChange={() => setU((p) => ({ ...p, firm: i }))} aria-label={`Firm الرغبة ${i + 1}`} /></td>
                <td data-l="Insurance"><input type="radio" name="ins" checked={u.insurance === i} onChange={() => setU((p) => ({ ...p, insurance: i }))} aria-label={`Insurance الرغبة ${i + 1}`} /></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <p className="note">الاقتراح من بيانات {med ? "الجامعات المتاحة للتخصص" : "الجامعات المتاحة"} عندنا، والخانات الفاضية يكملها الكونسلر. اتأكد من شروط كل برنامج على موقع الجامعة قبل الإرسال.</p>
        {warnings.length > 0 && <div className="alerts">{warnings.map((w) => <div key={w} className="alert">{w}</div>)}</div>}
      </div>

      <div className="grid2">
        <div className="panel">
          <div className="row spread"><h3>مراحل ملف UCAS</h3><span className="pill indigo">{done} من {STAGES_UCAS.length}</span></div>
          <div className="bar"><i style={{ width: `${(done / STAGES_UCAS.length) * 100}%` }} /></div>
          <ul className="ucas-steps">{STAGES_UCAS.map((s) => (
            <li key={s.key}>
              <label className="check"><input type="checkbox" checked={Boolean(u.stages[s.key])} onChange={(e) => setU((p) => ({ ...p, stages: { ...p.stages, [s.key]: e.target.checked } }))} />
                <span><small className="muted">{s.stage}</small><br />{s.task}</span></label>
            </li>
          ))}</ul>
        </div>
        <div className="panel">
          <h3>رسالة ولي الأمر عن التثبيت</h3>
          {u.firm < 0 ? <p className="small muted">اختار الـ Firm والـ Insurance من الجدول، والرسالة هتتكتب لوحدها بأسماء الجامعات والشروط.</p> : (
            <>
              <textarea readOnly value={letter} rows={10} style={{ fontSize: 13.5 }} />
              <div className="row">
                <button type="button" className="btn sm" onClick={async () => { await navigator.clipboard.writeText(letter); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>{copied ? "اتنسخت ✓" : "انسخ الرسالة"}</button>
                <a className="ghost sm" href={wa(answers.guardianPhone || answers.phone, letter)} target="_blank" rel="noopener">ابعتها لولي الأمر واتساب</a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
