"use client";
import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export default function Login() {
  const [state, action, busy] = useActionState<LoginState, FormData>(login, {});
  return (
    <main className="login">
      <section className="art">
        <span className="blob b1" aria-hidden="true" /><span className="blob b2" aria-hidden="true" /><span className="blob b3" aria-hidden="true" /><span className="blob b4" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/ula-symbol.svg" alt="" width={103} height={122} style={{ marginTop: 120 }} />
        <div>
          <p className="eyebrow">مركز العلا · قسم الابتعاث</p>
          <h1 style={{ marginTop: 8 }}>العلا <span>أبرود</span></h1>
          <p className="muted" style={{ marginTop: 12, maxWidth: 440 }}>جاوب أسئلة الطالب واحد واحد، وخد خطة ابتعاث واضحة: الأهلية للبعثة، والجامعات، والاختبارات، والمواعيد لحد السفر.</p>
        </div>
        <div style={{ height: 120 }} />
      </section>
      <section className="form">
        <form action={action}>
          <h2>دخول الكونسلر</h2>
          <p className="muted small" style={{ marginTop: -8 }}>اكتب اسمك وكود الفريق، ومن غير إيميل ولا باسورد.</p>
          <label className="f">اسمك<span className="hint">بيظهر على الطلاب اللي بتضيفهم</span><input name="name" type="text" autoComplete="name" required maxLength={60} /></label>
          <label className="f">كود الفريق<span className="hint">بتاخده من مدير القسم</span><input name="code" type="text" required className="ltr" autoCapitalize="characters" autoComplete="off" /></label>
          {state.error && <p className="err" role="alert">{state.error}</p>}
          <button className="btn" disabled={busy}>{busy ? "لحظة..." : "دخول"}</button>
        </form>
      </section>
    </main>
  );
}
