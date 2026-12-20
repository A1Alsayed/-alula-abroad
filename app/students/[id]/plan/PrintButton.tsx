"use client";
export default function PrintButton() {
  return <button className="ghost" onClick={() => window.print()}>اطبع أو احفظ PDF</button>;
}
