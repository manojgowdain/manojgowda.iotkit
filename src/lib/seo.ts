/**
 * Shared SEO metadata builder.
 * Every page should build its metadata through `pageMetadata` so title,
 * description, canonical, Open Graph, and Twitter cards stay consistent.
 *
 * `path` is relative to the site root (e.g. "/projects", "/blog/hello-world").
 * `image` is an optional absolute URL; when omitted the site logo is used.
 */

import type { Metadata } from 'next';
import { MAIN_SITE_URL } from './site-config';
import { limitSeoKeywords } from './content-seo';

const siteUrl = MAIN_SITE_URL;
const logoUrl = "https://cdn.manojgowda.qzz.io/manojgowdaimg.svg";

// Import centralized SEO database
import { keywords, descriptions } from "../seo/index";

export const siteMeta = {
  siteName: "Manoj Gowda",
  siteUrl,
  logoUrl,
  titleDefault: "Manoj Gowda — Developer, builder, curious human",
  descriptionDefault:
    "The personal website of Manoj Gowda — a collection of projects, writing, and ideas about building for the web.",
};

// Verified social profiles, surfaced as <link rel="me"> so Google can expand
// the Knowledge Graph entry from the site itself.
export const socialProfiles = [
  "https://www.linkedin.com/in/manojgowdain",
  "https://www.instagram.com/manojgowda.in",
  "https://github.com/manojgowdain",
  "https://manojgowda.iotkit.in",
  "https://manojgowda.in",
];

// Export centralized SEO database for external use
export { keywords, descriptions };

// Helper to normalize URL - remove trailing slash for consistency
function normalizeUrl(url: string): string {
  return url.replace(/\/+$/, "") || "/";
}

export interface PageMetadataOptions {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  keywords?: string[];
  authors?: string[];
  noIndex?: boolean;
  noFollow?: boolean;
  baseUrl?: string;
}

/**
 * Build SEO metadata object for Next.js Metadata API.
 */
export default function pageMetadata({
  title,
  description,
  path = "/",
  image,
  type = "website",
  publishedTime,
  modifiedTime,
  section,
  keywords,
  authors = ["Manoj Gowda"],
  noIndex = false,
  noFollow = false,
  baseUrl = siteUrl,
}: PageMetadataOptions = {}): Metadata {
  const fullTitle = title ? `${title} | Manoj Gowda` : siteMeta.titleDefault;
  const metaDescription = description || siteMeta.descriptionDefault;
  const url = normalizeUrl(`${baseUrl}${path}`);
  const imageUrl = image || siteMeta.logoUrl;

  const robots = {
    index: !noIndex,
    follow: !noFollow,
    googleBot: {
      index: !noIndex,
      follow: !noFollow,
      "max-video-preview": -1,
      "max-image-preview": "large" as const,
      "max-snippet": -1,
    },
  };

  const og: Metadata['openGraph'] = {
    type,
    url,
    title: fullTitle,
    description: metaDescription,
    siteName: siteMeta.siteName,
    images: [
      {
        url: imageUrl,
        width: 1200,
        height: 630,
        alt: title || siteMeta.titleDefault,
      },
    ],
  };

  if (section) (og as any).section = section;
  if (publishedTime) (og as any).publishedTime = publishedTime;
  if (modifiedTime) (og as any).modifiedTime = modifiedTime;

  const metadata: Metadata = {
    title: title || siteMeta.titleDefault,
    description: metaDescription,
    alternates: {
      canonical: url,
      languages: {
        en: url,
      },
    },
    keywords: limitSeoKeywords(keywords),
    authors: authors.map(a => ({ name: a })),
    robots,
    openGraph: og,
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: metaDescription,
      images: [imageUrl],
      creator: "@manojgowdain",
    },
    other: {
      "social:profile": socialProfiles,
    },
  };

  return metadata;
}