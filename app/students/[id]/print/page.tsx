import { redirect } from "next/navigation";
export default async function PrintPage({ params }: { params: Promise<{ id: string }> }) {
  redirect(`/students/${(await params).id}/plan`);
}
