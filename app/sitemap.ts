import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes = [
    { path: "/", priority: 1.0 },
    { path: "/christmas", priority: 0.9 },
    { path: "/birthday", priority: 0.9 },
    { path: "/shop", priority: 0.8 },
    { path: "/pricing", priority: 0.8 },
    { path: "/community", priority: 0.7 },
    { path: "/how-it-works", priority: 0.8 },
    { path: "/help", priority: 0.7 },
    { path: "/privacy-policy", priority: 0.4 },
    { path: "/terms-of-service", priority: 0.4 },
    { path: "/refund-policy", priority: 0.4 },
    { path: "/cookie-policy", priority: 0.4 },
  ];

  return routes.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    lastModified: now,
    changeFrequency: r.priority >= 0.8 ? "weekly" : "monthly",
    priority: r.priority,
  }));
}
