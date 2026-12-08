import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { cache } from "react";
import { getFrontmatter } from "next-mdx-remote-client/utils";

export const PROJECTS_DIR = path.join(process.cwd(), "content/projects");

/**
 * Sett til true når case-sidene er ferdige. Da lenker kortene til dem,
 * og søkemotorer får indeksere dem.
 */
export const CASES_PUBLISHED: boolean = true;

export type ProjectSize = "large" | "medium" | "small";

/** Faste kategorier, så samme kategori alltid skrives likt */
export const CATEGORIES = [
  "Identitet",
  "Logo",
  "Digital design",
  "Navn",
  "Motion",
  "Skriftdesign",
  "Redaksjonelt design",
  "Ikonografi",
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Faktaboksen på case-siden, i denne rekkefølgen. Tomme felt (–) vises ikke */
export const META_KEYS = ["Kunde", "Byrå", "Rolle", "År"] as const;

export type MetaKey = (typeof META_KEYS)[number];

export type ProjectFrontmatter = {
  client: string;
  description: string;
  /** Høyest vises først */
  order: number;
  size: ProjectSize;
  /** Vises på prosjektkortet og case-siden */
  categories: Category[];
  cover: string;
  /** Alt-tekst for cover-bildet på forsiden. Videoer er dekorative og trenger ikke */
  alt?: string;
  /** Kommer snart: kortet får «WIP»-merke og har ingen case-side */
  wip?: boolean;
  /** true = prosjektet har en case-side og kortet lenker dit. Uten, eller false: kortet vises uten lenke */
  case?: boolean;
  /** Stort bilde på case-siden. Faller tilbake på cover. */
  hero?: string;
  intro?: string;
  meta?: Partial<Record<MetaKey, string>>;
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
  for (const key of ["wip", "case"] as const) {
    if (frontmatter[key] !== undefined && typeof frontmatter[key] !== "boolean") {
      throw new Error(`${slug}/index.mdx: ${key} må være true eller false, uten anførselstegn`);
    }
  }
  const categories = frontmatter.categories ?? [];
  if (!Array.isArray(categories)) {
    throw new Error(`${slug}/index.mdx: categories må være en liste, f.eks. [Identitet, Logo]`);
  }
  for (const category of categories) {
    if (!CATEGORIES.includes(category)) {
      throw new Error(`${slug}/index.mdx: ukjent kategori «${category}». Bruk ${CATEGORIES.join(", ")}`);
    }
  }
  for (const key of Object.keys(frontmatter.meta ?? {})) {
    if (!META_KEYS.includes(key as MetaKey)) {
      throw new Error(`${slug}/index.mdx: ukjent felt «${key}» i meta. Bruk ${META_KEYS.join(", ")}`);
    }
  }

  return {
    ...frontmatter,
    categories,
    slug,
    source: strippedSource,
  };
}

/** Har prosjektet en case-side å lenke til? Kun med case: true, og aldri for WIP */
export const hasCase = (project: Project) => project.case === true && !project.wip;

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
  return (project.related ?? []).map((slug) => {
    const related = all.find((p) => p.slug === slug);
    if (!related) throw new Error(`${project.slug}/index.mdx: ukjent prosjekt «${slug}» i related`);
    return related;
  });
}

/** Offentlig URL til en mediefil som ligger i prosjektmappen */
export function mediaUrl(slug: string, file: string) {
  return `/projects/${slug}/${file}`;
}

export function mediaPath(slug: string, file: string) {
  return path.join(PROJECTS_DIR, slug, file);
}
