import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import rehypeUnwrapImages from "rehype-unwrap-images";
import { Media } from "@/components/Media";
import { getMdxComponents } from "@/components/MdxComponents";
import { ProjectGrid } from "@/components/ProjectGrid";
import { CASES_PUBLISHED, getProject, getProjects, getRelatedProjects } from "@/lib/projects";
import styles from "./page.module.css";
import { PageTransition } from "@/components/PageTransition";

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects()
    .filter((project) => !project.wip)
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
  if (!project || project.wip) notFound();

  const related = getRelatedProjects(project);

  return (
    <PageTransition>
      <main className={styles.main}>
        <div className={styles.hero}>
          <Media
            slug={slug}
            src={project.hero ?? project.cover}
            alt=""
            fill
            sizes="100vw"
            priority
          />
        </div>

        <header className={styles.intro}>
          <div className={styles.text}>
            {project.tags && project.tags.length > 0 && (
              <p className={styles.tag}>{project.tags.join(", ")}</p>
            )}
            <h1 className={styles.title}>{project.client}</h1>
            {project.intro && <p className={styles.lead}>{project.intro}</p>}
          </div>

          {project.awards && project.awards.length > 0 && (
            <section className={styles.awards}>
              <h2 className={`${styles.label} mono tabular`}>Nominasjoner og priser</h2>
              <ul className={styles.logos}>
                {project.awards.map((award) => (
                  <li key={award.name}>
                    <Media slug={slug} src={award.logo} alt={award.name} sizes="48px" />
                  </li>
                ))}
              </ul>
            </section>
          )}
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
