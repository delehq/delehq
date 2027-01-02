import { z } from "zod";
import { BRAG_DOMAINS } from "./brag-sheet";

const slug = z.string().max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens.");
const text = z.string().trim().min(1).max(18000);
const short = z.string().trim().min(1).max(600);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const strings = z.array(text).max(100);
const optionalUrl = z.string().url().refine((url) => /^https?:\/\//i.test(url), "Only HTTP or HTTPS links are supported.").optional();

export const bragMetricSchema = z.object({ value: short, label: short, context: text }).strict();
const sectionSchema = z.object({
  id: slug, index: short, title: short, paragraphs: strings,
  flowSteps: strings.optional(),
  inlineList: z.object({ title: short, items: strings }).strict().optional(),
  panel: z.object({ label: short, items: strings }).strict().optional(),
}).strict();
const topicSchema = z.object({
  slug, index: short, title: short, shortSummary: text, seoDescription: text,
  readTimeMinutes: z.number().int().min(1).max(120), tags: strings,
  metrics: z.array(bragMetricSchema).max(20),
  sections: z.array(sectionSchema).min(1).max(60)
    .refine((sections) => new Set(sections.map((s) => s.id)).size === sections.length, "Section IDs must be unique."),
  stack: strings, updatedAt: date,
}).strict();

export const bragProjectSchema = z.object({
  slug, index: short, name: short, subtitle: short, domain: z.enum(BRAG_DOMAINS),
  role: short, timeline: short, year: z.number().int().min(1900).max(2200),
  description: text, seoDescription: text, liveUrl: optionalUrl, repoUrl: optionalUrl,
  caseStudySlug: slug.optional(), highlights: strings,
  topics: z.array(topicSchema).max(100)
    .refine((topics) => new Set(topics.map((t) => t.slug)).size === topics.length, "Topic slugs must be unique."),
  updatedAt: date,
}).strict();
export const bragSummarySchema = z.array(bragMetricSchema).max(4);
export const bragSortOrderSchema = z.coerce.number().int().min(0).max(100000);
