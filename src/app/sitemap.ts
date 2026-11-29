import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "https://pullthru.co.za"
  ).replace(/\/+$/, "");

  const STATIC_LAST_MOD = "2026-11-24";

  return [
    {
      url: `${baseUrl}/`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/split-bill`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/create`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/for-venues`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/braai-calculator`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/5-a-side-and-padel`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: "weekly",
      priority: 0.88,
    },
    {
      url: `${baseUrl}/partiful-south-africa`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/quicket-alternative`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/group-gift-pot`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/help`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
