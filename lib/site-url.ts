/**
 * Absolute site URL for metadata, sitemap and robots.
 * Order: NEXT_PUBLIC_SITE_URL (set this once you have a custom domain) →
 * Vercel's production domain → the current Vercel deployment → localhost.
 */
function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const siteUrl = resolveSiteUrl();
