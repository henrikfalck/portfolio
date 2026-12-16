import type { MetadataRoute } from "next";
import { getProjects, hasCase } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const cases = getProjects().filter(hasCase).map((project) => `/prosjekter/${project.slug}`);
  return ["/", "/om-meg", ...cases].map((path) => ({ url: `${SITE_URL}${path}` }));
}
