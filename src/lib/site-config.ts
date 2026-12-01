const withoutTrailingSlash = (value: string) => value.replace(/\/+$/, '');

export const MAIN_SITE_URL = withoutTrailingSlash(
  process.env.NEXT_PUBLIC_SITE_URL || 'https://manojgowda.iotkit.in',
);

export const JOBS_SITE_URL = withoutTrailingSlash(
  process.env.NEXT_PUBLIC_JOBS_SITE_URL || 'https://jobs.iotkit.in',
);

export const JOBS_SITE_HOST = new URL(JOBS_SITE_URL).hostname.toLowerCase();

export function isJobsHost(host: string | null | undefined) {
  const hostname = host
    ?.split(',')[0]
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, '');

  return hostname === JOBS_SITE_HOST;
}

export function getRequestHost(headers: Headers) {
  return headers.get('x-forwarded-host') || headers.get('host');
}
