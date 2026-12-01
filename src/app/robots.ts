import { headers } from "next/headers";
import { getRequestHost, isJobsHost, JOBS_SITE_URL, MAIN_SITE_URL } from "../lib/site-config";

/**
 * robots.txt configuration for Next.js 16 App Router
 * Returns a Robots configuration that Next.js converts to the robots.txt file
 */

export default async function robots() {
  const requestHeaders = await headers();
  const jobsSite = isJobsHost(getRequestHost(requestHeaders));

  if (jobsSite) {
    return {
      rules: [
        {
          userAgent: "*",
          allow: ["/", "/jobs", "/jobs/", "/_next/", "/static/"],
          disallow: ["/admin", "/admin/", "/api"],
        },
      ],
      sitemap: `${JOBS_SITE_URL}/sitemap.xml`,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/projects",
          "/blog",
          "/contact",
          "/jobs",
          "/sitemap.xml",
          "/_next/",      // Allow Next.js static assets for rendering
          "/static/",     // Allow static assets
        ],
        disallow: [
          "/admin",
          "/admin/",
          "/admin/*",
          "/api",
          "/api/",
          "/_next/data/", // Block Next.js data routes (not needed for rendering)
        ],
      },
      {
        userAgent: "Googlebot",
        allow: [
          "/",
          "/projects",
          "/blog",
          "/contact",
          "/jobs",
          "/sitemap.xml",
          "/_next/",
          "/static/",
        ],
        disallow: [
          "/admin",
          "/admin/",
          "/admin/*",
          "/api",
          "/api/",
        ],
      },
      {
        userAgent: "AdsBot-Google",
        allow: [
          "/",
          "/projects",
          "/blog",
          "/contact",
          "/jobs",
        ],
        disallow: [
          "/admin",
          "/admin/",
          "/admin/*",
          "/api",
          "/api/",
        ],
      },
    ],
    sitemap: `${MAIN_SITE_URL}/sitemap.xml`,
  };
}