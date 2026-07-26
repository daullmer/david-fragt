// Public site URL, read at `next build` time (static export — there is no
// server to read process.env at request time). Set PUBLIC_SITE_URL as a
// build-time environment variable in your Pages project for production;
// it defaults to localhost for local dev builds.

export function getPublicSiteUrl(): string {
  return process.env.PUBLIC_SITE_URL || "http://localhost:3000";
}

export function getPublicSiteHost(): string {
  return new URL(getPublicSiteUrl()).host;
}
