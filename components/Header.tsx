import Link from "next/link";

export default function Header({ email }: { email?: string | null }) {
  // email هنا هو اسم الكونسلر (من الكوكي)
  return (
    <header className="top">
      <Link href="/" className="brand" aria-label="العلا أبرود، الرئيسية">
        <svg viewBox="0 0 64 64" width="36" height="36" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#fff" fillOpacity=".12"/><path d="M14 44 L32 14 L50 44" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round"/><circle cx="32" cy="46" r="5" fill="#D61F35"/></svg>
        <span><b>العلا أبرود</b><small>Al-Ula Abroad · مركز العلا</small></span>
      </Link>
      <nav>
        <Link href="/">الطلاب</Link>
        <Link href="/knowledge">قاعدة المعرفة</Link>
      </nav>
      {email && (
        <form action="/auth/signout" method="post" className="who">
          <span>{email}</span>
          <button className="ghost sm" type="submit">خروج</button>
        </form>
      )}
    </header>
  );
}
