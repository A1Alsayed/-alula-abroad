"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [invite, setInvite] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const sb = supabaseBrowser();
    try {
      if (mode === "up") {
        const { error } = await sb.auth.signUp({ email, password, options: { data: { invite: invite.trim() } } });
        if (error) throw new Error(/database|invite/i.test(error.message) ? "كود الفريق غلط. اطلبه من مدير القسم." : error.message);
      }
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error(/invalid/i.test(error.message) ? "الإيميل أو كلمة السر غلط." : error.message);
      router.replace("/");
      router.refresh();
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <section className="art">
        <div>
          <p style={{ fontFamily: "var(--display)", opacity: 0.8 }}>مركز العلا · قسم الابتعاث</p>
          <h1>العلا أبرود</h1>
          <p style={{ marginTop: 10, maxWidth: 420, opacity: 0.9 }}>جاوب أسئلة الطالب، وخد خطة ابتعاث كاملة: الأهلية للبعثة، والجامعات، والاختبارات، والمواعيد لحد السفر.</p>
        </div>
        <svg viewBox="0 0 520 300" aria-hidden="true">
          <circle cx="400" cy="90" r="46" fill="#F3C21B" />
          <path d="M0 250 Q130 170 260 220 T520 200 V300 H0Z" fill="#3D3C8F" />
          <path d="M0 270 Q160 220 300 255 T520 245 V300 H0Z" fill="#232259" />
          <g transform="translate(120 120) rotate(-12)">
            <path d="M0 18 L150 0 L170 10 L150 22 L0 26 Z" fill="#fff" />
            <path d="M70 12 L40 -30 L58 -30 L100 10 Z" fill="#fff" fillOpacity=".85" />
            <path d="M75 20 L50 60 L68 60 L105 20 Z" fill="#fff" fillOpacity=".7" />
            <path d="M10 18 L-6 0 L6 0 L24 16 Z" fill="#D61F35" />
          </g>
          <path d="M60 160 C120 150 170 140 230 110" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeDasharray="2 10" fill="none" strokeLinecap="round" />
        </svg>
      </section>
      <section className="form">
        <form onSubmit={submit}>
          <h2>{mode === "in" ? "دخول الكونسلر" : "حساب كونسلر جديد"}</h2>
          <label className="f">الإيميل<input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="ltr" /></label>
          <label className="f">كلمة السر<input id="password" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} className="ltr" /></label>
          {mode === "up" && (
            <label className="f">كود الفريق<span className="hint">بياخده الكونسلر من مدير القسم</span><input id="invite" type="text" required value={invite} onChange={(e) => setInvite(e.target.value)} className="ltr" /></label>
          )}
          {err && <p className="err" role="alert">{err}</p>}
          <button className="btn" disabled={busy}>{busy ? "لحظة..." : mode === "in" ? "دخول" : "اعمل الحساب وادخل"}</button>
          <button type="button" className="ghost" onClick={() => { setMode(mode === "in" ? "up" : "in"); setErr(""); }}>
            {mode === "in" ? "أول مرة؟ اعمل حساب بكود الفريق" : "عندي حساب، دخول"}
          </button>
        </form>
      </section>
    </main>
  );
}
