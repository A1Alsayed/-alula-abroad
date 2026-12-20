"use client";
import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export default function Login() {
  const [state, action, busy] = useActionState<LoginState, FormData>(login, {});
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
        <form action={action}>
          <h2>دخول الكونسلر</h2>
          <label className="f">اسمك<span className="hint">بيظهر على الطلاب اللي بتضيفهم</span><input name="name" type="text" autoComplete="name" required maxLength={60} /></label>
          <label className="f">كود الفريق<span className="hint">بتاخده من مدير القسم</span><input name="code" type="text" required className="ltr" autoCapitalize="characters" autoComplete="off" /></label>
          {state.error && <p className="err" role="alert">{state.error}</p>}
          <button className="btn" disabled={busy}>{busy ? "لحظة..." : "دخول"}</button>
        </form>
      </section>
    </main>
  );
}
