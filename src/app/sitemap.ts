/**
 * Dynamic sitemap for Next.js 16 App Router.
 * Fetches published projects, blog posts, and jobs from Supabase with caching.
 */

import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';
import { getPublishedProjectsForStatic, getPublishedPostsForStatic, getPublishedJobsForStatic } from '../lib/content';
import { getRequestHost, isJobsHost, JOBS_SITE_URL, MAIN_SITE_URL } from '../lib/site-config';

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
  const requestHeaders = await headers();
  const jobsSite = isJobsHost(getRequestHost(requestHeaders));

  // Use cached fetchers (which use the hybrid cache)
  if (jobsSite) {
    const { items: jobs = [] } = await getPublishedJobsForStatic();

    if (jobs.length === 0) return [];

    return [
      { url: JOBS_SITE_URL, lastModified: latest(jobs), changeFrequency: 'daily', priority: 1 },
      ...jobs.map((job) => ({
        url: `${JOBS_SITE_URL}/jobs/${job.slug}`,
        lastModified: contentDate(job),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
    ];
  }

  const siteUrl = MAIN_SITE_URL;
  const { items: projects = [] } = await getPublishedProjectsForStatic();
  const { items: posts = [] } = await getPublishedPostsForStatic();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: latest([...projects, ...posts]), changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/projects`, lastModified: latest(projects), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/blog`, lastModified: latest(posts), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/contact`, changeFrequency: 'monthly', priority: 0.6 },
  ];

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

  return [...staticRoutes, ...projectUrls, ...postUrls];
}
