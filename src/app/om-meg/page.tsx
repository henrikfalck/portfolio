import type { Metadata } from "next";
import { Fragment } from "react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import { getFrontmatter } from "next-mdx-remote-client/utils";
import styles from "./page.module.css";
import { LinkRow } from "@/components/ExternalLink";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Om meg",
};

type Row = string[];

type AboutFrontmatter = {
  links: [label: string, href: string][];
  skills: string[];
  awards: Row[];
  cv: Row[];
};

function Table({
  title,
  rows,
  className,
}: {
  title: string;
  rows: Row[];
  className: string;
}) {
  return (
    <section className={`${styles.table} ${className} tabular`}>
      <h2 className={styles.heading}>{title}</h2>
      <ul>
        {rows.map((row, i) => (
          <li key={i} className={styles.row}>
            {row.map((cell, j) => (
              // Siste kolonne er årstall og settes i mono
              <span key={j} className={j === 2 ? "mono" : undefined}>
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
        <div className={styles.bio}>
          <MDXRemote source={strippedSource} />
        </div>
        <LinkRow links={frontmatter.links ?? []} />
        <div className={styles.skills}>
          <Table
            title="Fagområder"
            rows={(frontmatter.skills ?? []).map((skill) => [skill])}
            className={styles.single}
          />
        </div>
        <div className={styles.tables}>
          {/* <Table
            title="Utmerkelser & nominasjoner"
            rows={frontmatter.awards ?? []}
            className={styles.awards}
          /> */}
          <Table title="CV" rows={frontmatter.cv ?? []} className={styles.cv} />
        </div>
      </main>
    </PageTransition>
  );
}
