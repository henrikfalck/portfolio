import type { MetadataRoute } from "next";
import { CASES_PUBLISHED, getProjects } from "@/lib/projects";

const BASE = "https://www.henrikfalck.no";

export default function sitemap(): MetadataRoute.Sitemap {
  // Case-sidene er noindex til CASES_PUBLISHED er true, så de hører ikke hjemme her før da
  const cases = CASES_PUBLISHED
    ? getProjects()
        .filter((project) => !project.wip)
        .map((project) => `/prosjekter/${project.slug}`)
    : [];

  return ["", "/om-meg", ...cases].map((path) => ({ url: BASE + path }));
}
