import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseServer } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const sb = await supabaseServer();
  // local: الحساب مشترك بين الفريق، فالخروج بيقفل الجهاز ده بس مش كل الأجهزة
  await sb.auth.signOut({ scope: "local" });
  (await cookies()).delete("counselor");
  return NextResponse.redirect(new URL("/login", req.url), { status: 303 });
}
