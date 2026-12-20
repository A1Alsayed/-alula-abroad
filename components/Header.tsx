import Link from "next/link";

export function Brand({ small = false }: { small?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label="العلا أبرود، الرئيسية">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/ula-symbol.svg" alt="" width={103} height={122} />
      {!small && <span><b>العلا أبرود</b><small>Ula · <i>STUDY ABROAD</i></small></span>}
    </Link>
  );
}

export default function Header({ email, active }: { email?: string | null; active?: "students" | "knowledge" }) {
  // email هنا هو اسم الكونسلر (من الكوكي)
  return (
    <header className="top">
      <Brand />
      <nav>
        <Link href="/" aria-current={active === "students" ? "page" : undefined}>الطلاب</Link>
        <Link href="/knowledge" aria-current={active === "knowledge" ? "page" : undefined}>قاعدة المعرفة</Link>
      </nav>
      {email && (
        <form action="/auth/signout" method="post" className="who">
          <span className="avatar" aria-hidden="true">{email.trim().charAt(0)}</span>
          <span>{email}</span>
          <button className="ghost sm" type="submit">خروج</button>
        </form>
      )}
    </header>
  );
}
