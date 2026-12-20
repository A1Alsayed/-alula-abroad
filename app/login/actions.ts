"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const name = String(form.get("name") || "").trim().slice(0, 60);
  const code = String(form.get("code") || "").trim();
  if (!name) return { error: "اكتب اسمك علشان يظهر على الطلاب اللي بتضيفهم." };
  if (!code) return { error: "اكتب كود الفريق." };

  const sb = await supabaseServer();
  const { data: ok, error } = await sb.rpc("verify_team_code", { c: code });
  if (error) return { error: "فيه مشكلة في الاتصال. جرّب تاني." };
  if (!ok) {
    await new Promise((r) => setTimeout(r, 800));
    return { error: "كود الفريق غلط. اطلبه من مدير القسم." };
  }
  const { error: e2 } = await sb.auth.signInWithPassword({ email: process.env.TEAM_EMAIL!, password: process.env.TEAM_PASSWORD! });
  if (e2) return { error: "الدخول مش شغال دلوقتي. كلّم أحمد." };

  (await cookies()).set("counselor", name, { httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 60 * 60 * 24 * 365 });
  redirect("/");
}
