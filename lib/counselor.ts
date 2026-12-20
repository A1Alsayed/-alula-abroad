import { cookies } from "next/headers";
export async function counselorName() {
  return (await cookies()).get("counselor")?.value || "";
}
