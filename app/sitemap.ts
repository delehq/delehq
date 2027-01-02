import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { getPublishedProjects } from "@/lib/data/projects";
import { getPublishedPosts } from "@/lib/data/blog";
import { getAllBragProjects } from "@/lib/data/brag-sheet";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([
    getPublishedProjects(),
    getPublishedPosts(),
  ]);
  const bragProjects = await getAllBragProjects();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/work`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/brag-sheet`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.7 },
  ];

  if (posts.length > 0) {
    staticRoutes.push({
      url: `${SITE_URL}/blog`,
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${SITE_URL}/work/${project.slug}`,
    lastModified: project.updated_at,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const bragProjectRoutes: MetadataRoute.Sitemap = bragProjects.map((project) => ({
    url: `${SITE_URL}/brag-sheet/${project.slug}`,
    lastModified: project.updatedAt,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const bragTopicRoutes: MetadataRoute.Sitemap = bragProjects.flatMap((project) =>
    project.topics.map((topic) => ({
      url: `${SITE_URL}/brag-sheet/${project.slug}/${topic.slug}`,
      lastModified: topic.updatedAt,
      changeFrequency: "monthly",
      priority: 0.7,
    })),
  );

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.updated_at,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [
    ...staticRoutes,
    ...projectRoutes,
    ...bragProjectRoutes,
    ...bragTopicRoutes,
    ...postRoutes,
  ];
}
