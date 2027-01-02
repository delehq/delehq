import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdminSession } from "@/lib/auth/dal";
import { bragProjectSchema } from "@/lib/brag-sheet-schema";
import { saveBragProject } from "@/lib/actions/brag-sheet.actions";
import { BragSheetEditor } from "@/components/admin/BragSheetEditor";

export default async function EditBragSheetPage({params}:{params:Promise<{slug:string}>}) {
  await requireAdminSession();
  const {slug}=await params; const supabase=await createClient();
  const {data,error}=await supabase.from("brag_sheet_projects").select("*").eq("slug",slug).maybeSingle();
  if(error) throw new Error("Unable to load brag sheet.");
  if(!data)notFound();
  return <BragSheetEditor initial={bragProjectSchema.parse(data.content)} sortOrder={data.sort_order} published={data.is_published} action={saveBragProject.bind(null,slug,data.updated_at)}/>;
}
