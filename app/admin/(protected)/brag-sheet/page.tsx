import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireAdminSession } from "@/lib/auth/dal";
import { bragProjectSchema } from "@/lib/brag-sheet-schema";
import { AdminListHeader } from "@/components/admin/AdminListHeader";

export default async function AdminBragSheetPage() {
  await requireAdminSession();
  const supabase=await createClient();
  const { data, error }=await supabase.from("brag_sheet_projects").select("*").order("sort_order").order("slug");
  if(error) throw new Error("Unable to load brag sheets.");
  const items=(data??[]).map(row=>({...row,project:bragProjectSchema.parse(row.content)}));
  return <div className="mx-auto flex max-w-[1200px] flex-col gap-6">
    <AdminListHeader title="Brag Sheet" newHref="/admin/brag-sheet/new"/>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#15171c] p-4">
      <div><p className="text-[15px] font-medium text-white">{items.length} projects · {items.reduce((sum,row)=>sum+row.project.topics.length,0)} architecture topics</p><p className="text-[13px] text-white/55">Manage public engineering evidence without deploying code.</p></div>
      <div className="flex flex-wrap gap-4 text-[13px]"><Link href="/admin/brag-sheet/summary" className="text-[#d6dce6] underline underline-offset-4">Edit summary metrics</Link><Link href="/brag-sheet" className="text-white/65 hover:underline" target="_blank" rel="noopener noreferrer">View public page ↗</Link></div>
    </div>
    <div className="flex flex-col divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#15171c]">
      {items.map(row=><div key={row.slug} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="min-w-0 flex-1"><p className="font-medium text-white">{row.project.name} <span className="ml-2 rounded-full border border-white/12 px-2 py-0.5 text-[11px] text-white/65">{row.is_published?"Published":"Draft"}</span></p><p className="text-[13px] text-white/55">{row.project.domain} · {row.project.topics.length} topics · /{row.slug}</p></div>
        <div className="flex shrink-0 items-center gap-4 text-[13px]"><Link href={"/admin/brag-sheet/edit/"+row.slug} className="text-[#d6dce6] underline underline-offset-4">Edit</Link>{row.is_published&&<Link href={"/brag-sheet/"+row.slug} target="_blank" rel="noopener noreferrer" className="text-white/60 hover:underline">View ↗</Link>}</div>
      </div>)}
      {!items.length&&<p className="px-5 py-8 text-center text-white/45">No brag projects yet.</p>}
    </div>
  </div>;
}
