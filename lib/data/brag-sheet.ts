import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { bragProjectSchema, bragSummarySchema } from "@/lib/brag-sheet-schema";
import type { BragProject, BragMetric } from "@/lib/brag-sheet";

// Explicitly filter publication even for signed-in administrators, so drafts
// can never leak through the public site while the owner is logged in.
export const getAllBragProjects = cache(async (): Promise<BragProject[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("brag_sheet_projects")
    .select("content").eq("is_published", true).order("sort_order").order("slug");
  if (error) throw new Error("Unable to load brag sheets.");
  return (data ?? []).map((row) => bragProjectSchema.parse(row.content));
});

export const getBragSummaryMetrics = cache(async (): Promise<BragMetric[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("brag_sheet_settings")
    .select("summary_metrics").eq("id", 1).single();
  if (error) throw new Error("Unable to load brag-sheet summary.");
  return bragSummarySchema.parse(data.summary_metrics);
});

export async function getBragProject(slug: string): Promise<BragProject | undefined> {
  return (await getAllBragProjects()).find((p) => p.slug === slug);
}

export async function getBragTopic(projectSlug: string, topicSlug: string) {
  const project = await getBragProject(projectSlug);
  const topic = project?.topics.find((t) => t.slug === topicSlug);
  return project && topic ? { project, topic } : undefined;
}
export async function getAdjacentBragTopics(projectSlug: string, topicSlug: string) {
  const flat = (await getAllBragProjects()).flatMap((project) =>
    project.topics.map((topic) => ({ project, topic })));
  const i = flat.findIndex(({ project, topic }) => project.slug === projectSlug && topic.slug === topicSlug);
  return { prev: i > 0 ? flat[i-1] : null, next: i >= 0 && i < flat.length-1 ? flat[i+1] : null };
}
export const getTotalBragTopicCount = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("brag_sheet_projects").select("topic_count").eq("is_published", true);
  if (error) throw new Error("Unable to load brag-sheet counts.");
  return (data ?? []).reduce((sum, row) => sum + row.topic_count, 0);
});
