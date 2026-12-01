import { NextResponse } from "next/server";
import { updateSession } from "./lib/middleware";
import {
  isJobsHost,
  isMainSiteHost,
  JOBS_SITE_URL,
  MAIN_SITE_URL,
} from "./lib/site-config";

export async function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");

  if (isJobsHost(host)) {
    if (pathname === "/") {
      const jobsUrl = request.nextUrl.clone();
      jobsUrl.pathname = "/jobs";
      return NextResponse.rewrite(jobsUrl);
    }

    const isJobsRoute =
      pathname === "/jobs" ||
      pathname.startsWith("/jobs/") ||
      pathname === "/api/jobs" ||
      pathname.startsWith("/api/jobs/") ||
      pathname === "/robots.txt" ||
      pathname === "/sitemap.xml" ||
      pathname.startsWith("/_next/") ||
      /\.[a-z0-9]+$/i.test(pathname);

    if (!isJobsRoute) {
      return NextResponse.redirect(new URL(`${pathname}${search}`, MAIN_SITE_URL), 308);
    }
  }

  if (
    isMainSiteHost(host) &&
    (pathname === "/jobs" || pathname.startsWith("/jobs/"))
  ) {
    const jobsPath = pathname === "/jobs" || pathname === "/jobs/" ? "/" : pathname;
    return NextResponse.redirect(new URL(`${jobsPath}${search}`, JOBS_SITE_URL), 308);
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return updateSession(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"],
};
