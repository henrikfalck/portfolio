import type { Metadata } from "next";
import { Fragment } from "react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import { getFrontmatter } from "next-mdx-remote-client/utils";
import { LinkRow } from "@/components/ExternalLink";
import { PageTransition } from "@/components/PageTransition";
import { Categories } from "@/components/Tag";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Om meg",
};

type Row = string[];

type AboutFrontmatter = {
  links?: [label: string, href: string][];
  skills?: string[];
  awards?: Row[];
  cv?: Row[];
};

function Table({ title, rows, className }: { title: string; rows: Row[]; className: string }) {
  if (rows.length === 0) return null;

  return (
    <section className={`${styles.section} ${className} tabular`}>
      <h2 className="label">{title}</h2>
      <ul>
        {rows.map((row, i) => (
          <li key={i} className={styles.row}>
            {row.map((cell, j) => (
              // Siste kolonne er årstall og settes i mono
              <span key={j} className={j === row.length - 1 ? "mono" : undefined}>
                {withArrows(cell)}
              </span>
            ))}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** «UI Designer → Lead UI Designer»: pilen vises, skjermlesere hører «deretter» */
function withArrows(text: string) {
  return text.split(" → ").map((part, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <>
          {" "}
          <span aria-hidden="true">→</span>
          <span className="visually-hidden">deretter</span>{" "}
        </>
      )}
      {part}
    </Fragment>
  ));
}

export default function AboutPage() {
  const file = path.join(process.cwd(), "content/om-meg.mdx");
  const { frontmatter, strippedSource } = getFrontmatter<AboutFrontmatter>(
    readFileSync(file, "utf8"),
  );

  return (
    <PageTransition>
      <main className={styles.main}>
        <h1 className="visually-hidden">Om meg</h1>
        <div className={styles.intro}>
          <div className={styles.bio}>
            <MDXRemote source={strippedSource} />
          </div>
          <LinkRow links={frontmatter.links ?? []} />
        </div>
        {frontmatter.skills && (
          <section className={styles.section}>
            <h2 className="label">Skills</h2>
            <Categories items={frontmatter.skills} />
          </section>
        )}
        {/* Plassholder til portrettet */}
        <div className={styles.image} aria-hidden="true" />
        <Table
          title="Utmerkelser & nominasjoner"
          rows={frontmatter.awards ?? []}
          className={styles.awards}
        />
        <Table title="CV" rows={frontmatter.cv ?? []} className={styles.cv} />
      </main>
    </PageTransition>
  );
}
