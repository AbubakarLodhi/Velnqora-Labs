import type { MetadataRoute } from "next";
import { caseStudies, plans, posts } from "@/lib/data";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/services", "/pricing", "/contact", "/case-study", "/blog", "/changelog", "/licenses"];
  return [
    ...pages.map((p) => ({ url: `${siteUrl}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...caseStudies.map((c) => ({ url: `${siteUrl}/case-study/${c.slug}`, changeFrequency: "yearly" as const, priority: 0.6 })),
    ...posts.map((p) => ({ url: `${siteUrl}/post/${p.slug}`, lastModified: p.date, changeFrequency: "yearly" as const, priority: 0.6 })),
    ...plans.map((p) => ({ url: `${siteUrl}/pricing-plan/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
