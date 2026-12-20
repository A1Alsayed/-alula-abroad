import { notFound } from "next/navigation";
import Wizard from "./Wizard";
import { supabaseServer } from "@/lib/supabase/server";
import { normStatus } from "@/lib/labels";
import { emptyAnswers, type Requirements, type Student } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function StudentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const [{ data: s }, { data: reqRows }] = await Promise.all([
    sb.from("students").select("*").eq("id", id).maybeSingle(),
    sb.from("major_requirements").select("major,country,min_pct,plan_year,updated_at"),
  ]);
  if (!s) notFound();
  const reqs: Requirements = {};
  for (const r of reqRows ?? []) reqs[`${r.major}@${r.country}`] = { min_pct: Number(r.min_pct), plan_year: r.plan_year, updated_at: r.updated_at };
  const student = s as Student;
  return <Wizard id={student.id} initial={{ ...emptyAnswers(), ...(student.answers || {}) }} initialStatus={normStatus(student.status)} reqs={reqs} />;
}
