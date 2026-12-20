"use client";
import { useState, useTransition } from "react";
import { setStatus } from "../../../actions";
import { STUDENT_STATUSES } from "@/lib/labels";

export default function StatusSelect({ id, value }: { id: string; value: string }) {
  const [v, setV] = useState(value);
  const [busy, start] = useTransition();
  return (
    <label className="status-sel">حالة الطالب
      <select value={v} disabled={busy} onChange={(e) => { const s = e.target.value; setV(s); start(() => setStatus(id, s)); }}>
        {STUDENT_STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
    </label>
  );
}
