import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteConfig";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "weekly", priority: 1.0 },
    {
      path: "/ad-free-photo-geotagging",
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      path: "/exif-photo-geotagging",
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      path: "/bulk-geotag-photos-online",
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      path: "/gps-map-camera-alternative",
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      path: "/property-registration-india",
      changeFrequency: "monthly",
      priority: 0.9,
    },
    { path: "/check-photo-gps", changeFrequency: "monthly", priority: 0.8 },
    {
      path: "/guides/whatsapp-removes-gps-location",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.4 },
  ];

  return routes.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
