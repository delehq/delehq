import { createClient } from "@/lib/supabase/server";
import { requireAdminSession } from "@/lib/auth/dal";
import { createBragProject } from "@/lib/brag-sheet";
import { saveBragProject } from "@/lib/actions/brag-sheet.actions";
import { BragSheetEditor } from "@/components/admin/BragSheetEditor";

export default async function NewBragSheetPage() {
  await requireAdminSession();
  const supabase=await createClient();
  const {data,error}=await supabase.from("brag_sheet_projects").select("sort_order").order("sort_order",{ascending:false}).limit(1);
  if(error)throw new Error("Unable to load project ordering.");
  const nextSort=(data?.[0]?.sort_order??-1)+1;
  return <BragSheetEditor isNew initial={createBragProject(nextSort+1)} sortOrder={nextSort} published={false} action={saveBragProject.bind(null,null,null)}/>;
}
