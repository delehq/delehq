"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireAdminSession } from "@/lib/auth/dal";
import { bragProjectSchema, bragSortOrderSchema, bragSummarySchema } from "@/lib/brag-sheet-schema";
import type { Json } from "@/types/database.types";

type FormState = { error?: string };
const asJson = (value: unknown): Json => JSON.parse(JSON.stringify(value)) as Json;

function invalidate() {
  revalidatePath("/admin/brag-sheet");
  revalidatePath("/brag-sheet", "layout");
  revalidatePath("/brag-sheet/[project]", "page");
  revalidatePath("/brag-sheet/[project]/[topic]", "page");
  revalidatePath("/work/[slug]", "page");
  revalidatePath("/about");
  revalidatePath("/sitemap.xml");
  revalidatePath("/", "layout");
}

function parsePayload(value: FormDataEntryValue | null): unknown {
  if (typeof value !== "string" || value.length > 850000) throw new Error("Invalid or oversized content.");
  return JSON.parse(value);
}

export async function saveBragProject(previousSlug: string | null, version: string | null, _state: FormState, formData: FormData): Promise<FormState> {
  await requireAdminSession();
  const supabase = await createClient();
  try {
    const project = bragProjectSchema.parse(parsePayload(formData.get("content")));
    const sort_order = bragSortOrderSchema.parse(formData.get("sort_order"));
    const published = formData.get("is_published") === "on";
    if (published && project.topics.length === 0) return { error: "Add at least one complete topic before publishing." };
    if (previousSlug && project.slug !== previousSlug) return { error: "Existing project URLs cannot be changed." };
    const today = new Date().toISOString().slice(0, 10);
    project.updatedAt = today;
    const now = new Date().toISOString();
    if (previousSlug) {
      if (!version) return { error: "Reload this project and try again." };
      const { data: old, error: loadError } = await supabase.from("brag_sheet_projects").select("content,updated_at").eq("slug", previousSlug).single();
      if (loadError || old.updated_at !== version) return { error: "This project changed in another tab. Reload before saving." };
      const oldProject = bragProjectSchema.parse(old.content);
      // Compare parsed topic fields without the separately tracked modified date.
      for (const topic of project.topics) {
        const prior = oldProject.topics.find((t) => t.slug === topic.slug);
        const currentFields = Object.fromEntries(Object.entries(topic).filter(([k]) => k !== "updatedAt"));
        const priorFields = prior && Object.fromEntries(Object.entries(prior).filter(([k]) => k !== "updatedAt"));
        // Parsed schemas preserve a consistent field order, including nested objects.
        topic.updatedAt = prior && priorFields &&
          JSON.stringify(currentFields) === JSON.stringify(priorFields)
          ? prior.updatedAt : today;
      }
      const { data, error } = await supabase.from("brag_sheet_projects").update({ content: asJson(project), sort_order, is_published: published, updated_at: now })
        .eq("slug", previousSlug).eq("updated_at", version).select("slug").maybeSingle();
      if (error || !data) return { error: "Save failed or another edit was saved first. Reload and try again." };
    } else {
      project.topics.forEach(topic => topic.updatedAt = today);
      const { error } = await supabase.from("brag_sheet_projects").insert({ slug: project.slug, content: asJson(project), sort_order, is_published: published, updated_at: now });
      if (error) return { error: error.code === "23505" ? "A project with this URL already exists." : "Unable to save project." };
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message.slice(0, 400) : "Invalid project content." };
  }
  invalidate();
  redirect("/admin/brag-sheet");
}

export async function saveBragSummary(version: string, _state: FormState, formData: FormData): Promise<FormState> {
  await requireAdminSession();
  const supabase = await createClient();
  try {
    const metrics = bragSummarySchema.parse(parsePayload(formData.get("metrics")));
    const { data, error } = await supabase.from("brag_sheet_settings")
      .update({ summary_metrics: asJson(metrics), updated_at: new Date().toISOString() })
      .eq("id", 1).eq("updated_at", version).select("id").maybeSingle();
    if (error || !data) return { error: "Summary could not be saved, or was edited in another tab. Reload and try again." };
  } catch (error) {
    return { error: error instanceof Error ? error.message.slice(0, 400) : "Invalid metrics." };
  }
  invalidate();
  redirect("/admin/brag-sheet");
}
