export const APP_SUBDOMAIN_PREFIX = "app.";

/**
 * Strip port and normalize a Host header to a lowercase hostname.
 */
export function normalizeHost(host: string | null | undefined): string {
  if (!host) return "";
  return host.split(":")[0].trim().toLowerCase();
}

/**
 * Returns true when the incoming Host header targets the public `app.*` subdomain
 * (e.g. `app.modern.io.vn` or `app.localhost:3000`).
 */
export function isAppSubdomainHost(host: string | null | undefined): boolean {
  const hostname = normalizeHost(host);
  return hostname.startsWith(APP_SUBDOMAIN_PREFIX);
}

/**
 * Converts an internal mini-app route (`/apps/notes`) into its clean subdomain path (`/notes`).
 */
export function toSubdomainAppPath(href: string): string {
  if (href === "/apps") return "/";
  if (href.startsWith("/apps/")) {
    return href.slice("/apps".length);
  }
  return href;
}

/**
 * Given a Host header on `app.*`, returns the corresponding root host (preserving port if present).
 * Example: `app.modern.io.vn` -> `modern.io.vn`, `app.localhost:3000` -> `localhost:3000`.
 */
export function stripAppSubdomainFromHost(host: string): string {
  if (host.toLowerCase().startsWith(APP_SUBDOMAIN_PREFIX)) {
    return host.slice(APP_SUBDOMAIN_PREFIX.length);
  }
  return host;
}

/**
 * Given a root Host header (`modern.io.vn` or `localhost:3000`), returns the `app.*` subdomain host.
 */
export function buildAppSubdomainHost(host: string): string {
  if (!host) return "app.modern.io.vn";
  if (isAppSubdomainHost(host)) return host;
  const clean = host.replace(/^www\./i, "");
  return `${APP_SUBDOMAIN_PREFIX}${clean}`;
}
