import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/seo";

const PAGES: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/proof", priority: 0.9 },
  { path: "/how-it-works", priority: 0.9 },
  { path: "/security", priority: 0.9 },
  { path: "/features", priority: 0.8 },
  { path: "/docs", priority: 0.8 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PAGES.map((page) => ({
    url: `${SITE_URL}${page.path}`,
    lastModified,
    changeFrequency: page.path === "" ? "weekly" : "monthly",
    priority: page.priority,
  }));
}
