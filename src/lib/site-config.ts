const withoutTrailingSlash = (value: string) => value.replace(/\/+$/, '');

export const MAIN_SITE_URL = withoutTrailingSlash(
  process.env.NEXT_PUBLIC_SITE_URL || 'https://manojgowda.iotkit.in',
);

export const JOBS_SITE_URL = withoutTrailingSlash(
  process.env.NEXT_PUBLIC_JOBS_SITE_URL || 'https://jobs.iotkit.in',
);

export const MAIN_SITE_HOST = new URL(MAIN_SITE_URL).hostname.toLowerCase();
export const JOBS_SITE_HOST = new URL(JOBS_SITE_URL).hostname.toLowerCase();

function normalizeHost(host: string | null | undefined) {
  const value = host
    ?.split(',')[0]
    .trim()
    .toLowerCase();

  if (value?.startsWith('[')) {
    return value.slice(1, value.indexOf(']'));
  }

  return value?.replace(/:\d+$/, '');
}

export function isJobsHost(host: string | null | undefined) {
  return normalizeHost(host) === JOBS_SITE_HOST;
}

export function isMainSiteHost(host: string | null | undefined) {
  return normalizeHost(host) === MAIN_SITE_HOST;
}

export function isLocalHost(host: string | null | undefined) {
  const hostname = normalizeHost(host);

  return (
    hostname === 'localhost' ||
    hostname?.endsWith('.localhost') === true ||
    hostname === '127.0.0.1' ||
    hostname === '::1'
  );
}

export function getSiteNavigationHref(host: string | null | undefined, path: string) {
  if (!host) {
    return path;
  }

  if (path === '/jobs') {
    return isLocalHost(host) ? path : `${JOBS_SITE_URL}/`;
  }

  if (isJobsHost(host)) {
    return path === '/' ? MAIN_SITE_URL : `${MAIN_SITE_URL}${path}`;
  }

  return path;
}

export function getRequestHost(headers: Headers) {
  return headers.get('x-forwarded-host') || headers.get('host');
}
