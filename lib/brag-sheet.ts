export type BragMetric = {
  value: string;
  label: string;
  context: string;
};

export type BragInlineList = {
  title: string;
  items: string[];
};

export type BragPanel = {
  label: string;
  items: string[];
};

export type BragSection = {
  id: string;
  index: string;
  title: string;
  paragraphs: string[];
  flowSteps?: string[];
  inlineList?: BragInlineList;
  panel?: BragPanel;
};

export type BragTopic = {
  slug: string;
  index: string;
  title: string;
  shortSummary: string;
  seoDescription: string;
  readTimeMinutes: number;
  tags: string[];
  metrics: BragMetric[];
  sections: BragSection[];
  stack: string[];
  updatedAt: string;
};

export type BragProject = {
  slug: string;
  index: string;
  name: string;
  subtitle: string;
  domain: "SaaS" | "FinTech" | "AI & Automation" | "Infrastructure" | "Healthcare" | "Business Software";
  role: string;
  timeline: string;
  year: number;
  description: string;
  seoDescription: string;
  liveUrl?: string;
  repoUrl?: string;
  caseStudySlug?: string;
  highlights: string[];
  topics: BragTopic[];
  updatedAt: string;
};

// The public content lives in Supabase. These types are safe to import from client components.
export const BRAG_DOMAINS = ["SaaS", "FinTech", "AI & Automation", "Infrastructure", "Healthcare", "Business Software"] as const;

export function createBragTopic(index: number): BragTopic {
  return { slug: "", index: String(index).padStart(2, "0"), title: "", shortSummary: "", seoDescription: "", readTimeMinutes: 5, tags: [], metrics: [], sections: [], stack: [], updatedAt: new Date().toISOString().slice(0, 10) };
}

export function createBragProject(index: number): BragProject {
  return { slug: "", index: String(index).padStart(2, "0"), name: "", subtitle: "", domain: "SaaS", role: "", timeline: String(new Date().getFullYear()), year: new Date().getFullYear(), description: "", seoDescription: "", highlights: [], topics: [], updatedAt: new Date().toISOString().slice(0, 10) };
}
