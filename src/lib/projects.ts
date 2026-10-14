import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { getFrontmatter } from "next-mdx-remote-client/utils";

export const PROJECTS_DIR = path.join(process.cwd(), "content/projects");

/**
 * Sett til true når case-sidene er ferdige. Da lenker kortene til dem,
 * og søkemotorer får indeksere dem.
 */
export const CASES_PUBLISHED: boolean = false;

export type ProjectSize = "large" | "medium" | "small";

export type Award = {
  name: string;
  logo: string;
};

export type ProjectFrontmatter = {
  client: string;
  description: string;
  /** Høyest vises først */
  order: number;
  size: ProjectSize;
  deliverables: string[];
  cover: string;
  /** Alt-tekst for cover-bildet på forsiden. Videoer er dekorative og trenger ikke */
  alt?: string;
  wip?: boolean;
  /** Stort bilde øverst på case-siden. Faller tilbake på cover. */
  hero?: string;
  /** Merkelapp over tittelen på case-siden, f.eks. «UI, identitet» */
  tags?: string[];
  intro?: string;
  awards?: Award[];
  /** Slugs til lignende prosjekter */
  related?: string[];
};

export type Project = ProjectFrontmatter & {
  slug: string;
  source: string;
};

const SIZES: ProjectSize[] = ["large", "medium", "small"];

function readProject(slug: string): Project {
  const file = path.join(PROJECTS_DIR, slug, "index.mdx");
  const { frontmatter, strippedSource } = getFrontmatter<ProjectFrontmatter>(
    readFileSync(file, "utf8"),
  );

  for (const key of ["client", "description", "order", "size", "cover"] as const) {
    if (frontmatter[key] === undefined) {
      throw new Error(`${slug}/index.mdx mangler «${key}» i frontmatter`);
    }
  }
  if (!SIZES.includes(frontmatter.size)) {
    throw new Error(`${slug}/index.mdx: size må være ${SIZES.join(" | ")}`);
  }

  return {
    ...frontmatter,
    deliverables: frontmatter.deliverables ?? [],
    slug,
    source: strippedSource,
  };
}

/** Leser alle prosjekter én gang per render */
export const getProjects = cache((): Project[] =>
  readdirSync(PROJECTS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => readProject(entry.name))
    .sort((a, b) => b.order - a.order),
);

export function getProject(slug: string): Project | undefined {
  return getProjects().find((project) => project.slug === slug);
}

export function getRelatedProjects(project: Project): Project[] {
  const all = getProjects();
  return (project.related ?? [])
    .map((slug) => all.find((p) => p.slug === slug))
    .filter((p): p is Project => p !== undefined);
}

/** Offentlig URL til en mediefil som ligger i prosjektmappen */
export function mediaUrl(slug: string, file: string) {
  return `/projects/${slug}/${file}`;
}

export function mediaPath(slug: string, file: string) {
  return path.join(PROJECTS_DIR, slug, file);
}
