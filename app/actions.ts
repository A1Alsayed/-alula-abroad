"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabaseServer } from "@/lib/supabase/server";
import { emptyAnswers } from "@/lib/types";
import { counselorName } from "@/lib/counselor";
import { STUDENT_STATUSES } from "@/lib/labels";

export async function createStudent() {
  const sb = await supabaseServer();
  const { data, error } = await sb.from("students").insert({ name: "", answers: emptyAnswers(), created_by_email: (await counselorName()) || null }).select("id").single();
  if (error) throw new Error(error.message);
  redirect(`/students/${data.id}`);
}

export async function deleteStudent(id: string) {
  const sb = await supabaseServer();
  await sb.from("students").delete().eq("id", id);
  revalidatePath("/");
  redirect("/");
}

export async function setStatus(id: string, status: string) {
  if (!STUDENT_STATUSES.includes(status)) return;
  const sb = await supabaseServer();
  await sb.from("students").update({ status }).eq("id", id);
  revalidatePath("/");
  revalidatePath(`/students/${id}/plan`);
}
