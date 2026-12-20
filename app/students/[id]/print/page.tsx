import { notFound } from "next/navigation";
import PlanView from "@/components/PlanView";
import PrintButton from "./PrintButton";
import { supabaseServer } from "@/lib/supabase/server";
import { buildPlan } from "@/lib/plan";
import { emptyAnswers, type Requirements } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = await supabaseServer();
  const [{ data: s }, { data: reqRows }] = await Promise.all([
    sb.from("students").select("answers").eq("id", id).maybeSingle(),
    sb.from("major_requirements").select("major,country,min_pct,plan_year"),
  ]);
  if (!s) notFound();
  const reqs: Requirements = {};
  for (const r of reqRows ?? []) reqs[`${r.major}@${r.country}`] = { min_pct: Number(r.min_pct), plan_year: r.plan_year };
  const a = { ...emptyAnswers(), ...(s.answers || {}) };
  const plan = buildPlan(a, reqs);
  plan.alerts = plan.alerts.filter((x) => !x.startsWith("احتياجات خاصة") && !x.includes("فيزا قبل"));
  return (
    <main className="page" style={{ maxWidth: 900 }}>
      <div className="row spread no-print"><span className="muted small">دي النسخة اللي بتتطبع أو تتحفظ PDF للطالب.</span><PrintButton /></div>
      <PlanView plan={plan} name={a.name} print />
    </main>
  );
}
