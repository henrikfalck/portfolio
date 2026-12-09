import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import rehypeUnwrapImages from "rehype-unwrap-images";
import { Media } from "@/components/Media";
import { getMdxComponents } from "@/components/MdxComponents";
import { PageTransition } from "@/components/PageTransition";
import { ProjectGrid } from "@/components/ProjectGrid";
import { Categories } from "@/components/Tag";
import { CASES_PUBLISHED, META_KEYS, hasCase, getProject, getProjects, getRelatedProjects } from "@/lib/projects";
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
    // Uferdige case-sider skal ikke dukke opp i søk
    ...(!CASES_PUBLISHED && { robots: { index: false, follow: false } }),
  };
}

export default async function CasePage(props: PageProps<"/prosjekter/[slug]">) {
  const { slug } = await props.params;
  const project = getProject(slug);
  if (!project || !hasCase(project)) notFound();

  const related = getRelatedProjects(project);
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
                  <dt className="mono">{key}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className={`${styles.featured} load-in`} style={{ "--i": 3 } as CSSProperties}>
            <Media
              slug={slug}
              src={project.hero ?? project.cover}
              alt=""
              fill
              // Hele innholdsbredden: bildet går ikke ut i kantene (--page-padding)
              sizes="(max-width: 599px) calc(100vw - 32px), (max-width: 1023px) calc(100vw - 48px), min(100vw - 64px, 2560px)"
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

        {related.length > 0 && (
          <ProjectGrid
            title="Lignende prosjekter"
            projects={related.map((p) => ({ ...p, size: "medium" }))}
          />
        )}
      </main>
    </PageTransition>
  );
}
