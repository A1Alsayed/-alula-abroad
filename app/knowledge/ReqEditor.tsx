"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { MAJORS, majorByKey } from "@/lib/data/majors";
import { COUNTRIES, countryByKey } from "@/lib/data/countries";
import { PLAN_YEAR } from "@/lib/data/rules";

type Row = { major: string; country: string; min_pct: number; plan_year: string; updated_at: string; updated_by_email: string | null };

export default function ReqEditor({ rows, who }: { rows: Row[]; who: string }) {
  const router = useRouter();
  const [major, setMajor] = useState("");
  const [country, setCountry] = useState("");
  const [pct, setPct] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const v = Number(pct.replace(",", "."));
    if (!major || !country || isNaN(v) || v < 0 || v > 100) { setErr("اختار التخصص والدولة واكتب نسبة من 0 لـ 100."); return; }
    setBusy(true); setErr("");
    const { error } = await supabaseBrowser().from("major_requirements").upsert({ major, country, min_pct: v, plan_year: PLAN_YEAR, updated_by_email: who || null, updated_at: new Date().toISOString() });
    setBusy(false);
    if (error) { setErr("ماتسجلش: " + error.message); return; }
    setPct(""); router.refresh();
  }
  async function remove(r: Row) {
    if (!confirm(`تمسح نسبة ${majorByKey(r.major)?.ar} في ${countryByKey(r.country)?.ar}؟`)) return;
    await supabaseBrowser().from("major_requirements").delete().eq("major", r.major).eq("country", r.country);
    router.refresh();
  }

  return (
    <div className="qs">
      <form className="fields" onSubmit={save} style={{ alignItems: "end" }}>
        <label className="f">التخصص
          <select value={major} onChange={(e) => setMajor(e.target.value)}><option value="">اختار</option>{MAJORS.map((m) => <option key={m.key} value={m.key}>{m.ar}</option>)}</select>
        </label>
        <label className="f">الدولة
          <select value={country} onChange={(e) => setCountry(e.target.value)}><option value="">اختار</option>{COUNTRIES.map((c) => <option key={c.key} value={c.key}>{c.ar}</option>)}</select>
        </label>
        <label className="f">الحد الأدنى %
          <input type="number" inputMode="decimal" step="0.01" value={pct} onChange={(e) => setPct(e.target.value)} placeholder="85" />
        </label>
        <button className="btn" disabled={busy}>{busy ? "بيتسجل…" : "سجّل النسبة"}</button>
      </form>
      {err && <p className="err" role="alert">{err}</p>}
      {rows.length === 0 ? <p className="muted small">لسه مفيش نسب متسجلة. لحد ما تتسجل، الخطة بتقول &quot;نسبة الوزارة لسه مش متسجلة&quot; بدل ما تخمّن.</p> : (
        <div className="scroll">
          <table className="stack">
            <thead><tr><th>التخصص</th><th>الدولة</th><th>النسبة</th><th>الخطة</th><th>آخر تعديل</th><th></th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.major + r.country}>
                <td data-l="التخصص">{majorByKey(r.major)?.ar ?? r.major}</td>
                <td data-l="الدولة">{countryByKey(r.country)?.ar ?? r.country}</td>
                <td data-l="النسبة"><b>{r.min_pct}%</b></td>
                <td data-l="الخطة">{r.plan_year}</td>
                <td data-l="آخر تعديل" className="small muted">{r.updated_by_email}</td>
                <td><button type="button" className="ghost sm" onClick={() => remove(r)}>امسح</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
