import { createClient } from "@/lib/supabase/server";
import { requireAdminSession } from "@/lib/auth/dal";
import { bragSummarySchema } from "@/lib/brag-sheet-schema";
import { saveBragSummary } from "@/lib/actions/brag-sheet.actions";
import { BragSummaryEditor } from "@/components/admin/BragSheetEditor";

export default async function BragSummaryPage() {
  await requireAdminSession();
  const supabase=await createClient();
  const {data,error}=await supabase.from("brag_sheet_settings").select("*").eq("id",1).single();
  if(error)throw new Error("Unable to load summary metrics.");
  return <BragSummaryEditor initial={bragSummarySchema.parse(data.summary_metrics)} action={saveBragSummary.bind(null,data.updated_at)}/>;
}
