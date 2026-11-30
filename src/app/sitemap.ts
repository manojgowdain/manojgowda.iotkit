/**
 * Dynamic sitemap for Next.js 16 App Router.
 * Fetches published projects, blog posts, and jobs from Supabase with caching.
 */

import type { MetadataRoute } from 'next';
import { getPublishedProjectsForStatic, getPublishedPostsForStatic, getPublishedJobsForStatic } from '../lib/content';

export const revalidate = 3600; // Revalidate every hour

type Dated = { updated_at?: string | null; published_at?: string | null };

// Real content dates only. Stamping every URL with "now" on each regeneration
// teaches Google that this sitemap's <lastmod> values can't be trusted.
const contentDate = (item: Dated) => {
  const value = item.updated_at || item.published_at;
  return value ? new Date(value) : undefined;
};

const latest = (items: Dated[]) =>
  items
    .map(contentDate)
    .filter((d): d is Date => Boolean(d))
    .sort((a, b) => b.getTime() - a.getTime())[0];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://manojgowda.iotkit.in';

  // Use cached fetchers (which use the hybrid cache)
  const { items: projects = [] } = await getPublishedProjectsForStatic();
  const { items: posts = [] } = await getPublishedPostsForStatic();
  const { items: jobs = [] } = await getPublishedJobsForStatic();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: latest([...projects, ...posts]), changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/projects`, lastModified: latest(projects), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/blog`, lastModified: latest(posts), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/contact`, changeFrequency: 'monthly', priority: 0.6 },
  ];

  // The jobs board is noindex while empty (see app/jobs/page.js), so only list
  // it once there is something on it.
  if (jobs.length > 0) {
    staticRoutes.push({ url: `${siteUrl}/jobs`, lastModified: latest(jobs), changeFrequency: 'daily', priority: 0.9 });
  }

  const projectUrls: MetadataRoute.Sitemap = projects.map((p) => ({
    url: `${siteUrl}/projects/${p.slug}`,
    lastModified: contentDate(p),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const postUrls: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${siteUrl}/blog/${p.slug}`,
    lastModified: contentDate(p),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const jobUrls: MetadataRoute.Sitemap = jobs.map((j) => ({
    url: `${siteUrl}/jobs/${j.slug}`,
    lastModified: contentDate(j),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...projectUrls, ...postUrls, ...jobUrls];
}
