import type { MetadataRoute } from "next";
import { CASES_PUBLISHED, getProjects, hasCase } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Case-sidene er noindex til de er publisert, så de hører ikke hjemme her
  const cases = CASES_PUBLISHED
    ? getProjects()
        .filter(hasCase)
        .map((project) => `/prosjekter/${project.slug}`)
    : [];

  return ["/", "/om-meg", ...cases].map((path) => ({ url: `${SITE_URL}${path}` }));
}
