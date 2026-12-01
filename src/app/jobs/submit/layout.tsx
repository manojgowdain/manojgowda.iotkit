import type { Metadata } from "next";
import type { ReactNode } from "react";
import { JOBS_SITE_URL } from "../../../lib/site-config";

export const metadata: Metadata = {
  title: "Post a Job",
  alternates: {
    canonical: `${JOBS_SITE_URL}/jobs/submit`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function JobSubmitLayout({ children }: { children: ReactNode }) {
  return children;
}
