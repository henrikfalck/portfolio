import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import rehypeUnwrapImages from "rehype-unwrap-images";
import { ExternalLink } from "@/components/ExternalLink";
import { Media, mediaRatio } from "@/components/Media";
import { getMdxComponents } from "@/components/MdxComponents";
import { PageTransition } from "@/components/PageTransition";
import { ProjectGrid } from "@/components/ProjectGrid";
import { Categories } from "@/components/Tag";
import { EMAIL } from "@/lib/contact";
import { columnSizes } from "@/lib/layout";
import { META_KEYS, hasCase, getProject, getProjects, getRelatedProjects } from "@/lib/projects";
import styles from "./page.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects()
    .filter(hasCase)
    .map((project) => ({ slug: project.slug }));
}

export async function generateMetadata(props: PageProps<"/prosjekter/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: project.client,
    description: project.intro,
  };
}

export default async function CasePage(props: PageProps<"/prosjekter/[slug]">) {
  const { slug } = await props.params;
  const project = getProject(slug);
  if (!project || !hasCase(project)) notFound();

  const related = getRelatedProjects(project);
  // Neste case i rekkefølgen, rundt til starten igjen. De som står under «Lignende» hoppes over
  const cases = getProjects().filter(hasCase);
  const at = cases.findIndex((p) => p.slug === slug);
  const next = [...cases.slice(at + 1), ...cases.slice(0, at)]
    .filter((p) => !project.related?.includes(p.slug))
    .slice(0, 1);
  const hero = project.hero ?? project.cover;
  const meta = META_KEYS.flatMap((key) => {
    // String(): YAML leser «År: 2024» som tall
    const value = String(project.meta?.[key] ?? "").trim();
    return value && value !== "–" ? [[key, value] as const] : [];
  });

  return (
    <PageTransition>
      <main className={styles.main}>
        <header className={styles.header}>
          <div className={`${styles.text} load-in`}>
            <h1 className={styles.title}>{project.client}</h1>
            <Categories items={project.categories} className={styles.categories} />
            {project.intro && <p className={styles.lead}>{project.intro}</p>}
          </div>

          {meta.length > 0 && (
            <dl className={`${styles.meta} load-in`} style={{ "--i": 2 } as CSSProperties}>
              {meta.map(([key, value]) => (
                <div key={key}>
                  <dt className="label">{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div
            className={`${styles.featured} load-in`}
            style={{ "--i": 3, aspectRatio: mediaRatio({ slug, src: hero }) } as CSSProperties}
          >
            <Media
              slug={slug}
              src={hero}
              alt=""
              fill
              // Hele innholdsbredden: bildet går ikke ut i kantene
              sizes={columnSizes([1, 1], [1, 1], [1, 1])}
              priority
            />
          </div>
        </header>

        <div className={styles.gallery}>
          <MDXRemote
            source={project.source}
            components={getMdxComponents(slug)}
            options={{ mdxOptions: { rehypePlugins: [rehypeUnwrapImages] } }}
          />
        </div>

        <ProjectGrid
          title="Lignende prosjekter"
          projects={related.map((p) => ({ ...p, size: "medium" }))}
        />

        <ProjectGrid title="Neste prosjekt" projects={next.map((p) => ({ ...p, size: "medium" }))} />

        <section className={styles.contact}>
          <h2 className="label">Kontakt</h2>
          <ExternalLink href={`mailto:${EMAIL}`}>{EMAIL}</ExternalLink>
        </section>
      </main>
    </PageTransition>
  );
}
