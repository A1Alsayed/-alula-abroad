import Link from "next/link";
import Header from "@/components/Header";
import { supabaseServer } from "@/lib/supabase/server";
import { createStudent } from "./actions";
import { majorByKey } from "@/lib/data/majors";
import { countryByKey } from "@/lib/data/countries";
import { fmtDate } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  let query = sb.from("students").select("id,name,phone,status,answers,updated_at,created_by_email").order("updated_at", { ascending: false }).limit(300);
  if (q.trim()) query = query.or(`name.ilike.%${q.trim().replace(/[%,()]/g, "")}%,phone.ilike.%${q.trim().replace(/[%,()]/g, "")}%`);
  const { data: students, error } = await query;

  return (
    <>
      <Header email={user?.email} />
      <main className="page">
        <div className="hero-list">
          <div>
            <h1>ملفات الطلاب</h1>
            <p className="muted">كل طالب ليه ملف: أسئلته، وخطته، وحالته. افتح الملف وكمّل من مكان ما وقفت.</p>
          </div>
          <form action={createStudent}><button className="btn red">+ طالب جديد</button></form>
        </div>

        <form className="row" role="search">
          <input type="search" name="q" defaultValue={q} placeholder="دوّر بالاسم أو رقم التليفون" aria-label="بحث" style={{ maxWidth: 420 }} />
          <button className="ghost">بحث</button>
        </form>

        {error && <p className="err">{error.message}</p>}

        {students && students.length === 0 ? (
          <div className="card empty">
            <svg viewBox="0 0 260 140" aria-hidden="true"><rect x="40" y="30" width="180" height="96" rx="12" fill="#EEEDF5"/><rect x="60" y="50" width="90" height="10" rx="5" fill="#2C2B72"/><rect x="60" y="70" width="140" height="8" rx="4" fill="#D9D8E6"/><rect x="60" y="86" width="120" height="8" rx="4" fill="#D9D8E6"/><circle cx="200" cy="36" r="18" fill="#D61F35"/><path d="M193 36h14M200 29v14" stroke="#fff" strokeWidth="3" strokeLinecap="round"/></svg>
            <h2>{q ? "مفيش طالب بالاسم ده" : "لسه مفيش طلاب"}</h2>
            <p className="muted">{q ? "جرّب جزء من الاسم أو رقم التليفون." : "ابدأ أول ملف، وجاوب الأسئلة مع الطالب، والخطة هتطلع جنبك وانت بتكتب."}</p>
            {!q && <form action={createStudent}><button className="btn">ابدأ أول طالب</button></form>}
          </div>
        ) : (
          <div className="card scroll" style={{ padding: 0 }}>
            <table className="stack">
              <thead><tr><th>الطالب</th><th>التخصص والدولة</th><th>الحالة</th><th>آخر تعديل</th><th>الكونسلر</th></tr></thead>
              <tbody>
                {students?.map((s) => {
                  const a = (s.answers || {}) as Record<string, string>;
                  const m = majorByKey(a.major1)?.ar;
                  const c = countryByKey(a.country1)?.ar;
                  return (
                    <tr key={s.id}>
                      <td><Link href={`/students/${s.id}`}><b>{s.name || "طالب بدون اسم"}</b></Link>{s.phone && <div className="small muted ltr">{s.phone}</div>}</td>
                      <td>{m ? `${m}${c ? ` · ${c}` : ""}` : <span className="muted">لسه</span>}</td>
                      <td className="status">{s.status}</td>
                      <td className="small">{fmtDate(s.updated_at)}</td>
                      <td className="small muted">{s.created_by_email?.split("@")[0]}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
