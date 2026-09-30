import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import path from "node:path";
import { MDXRemote } from "next-mdx-remote-client/rsc";
import { getFrontmatter } from "next-mdx-remote-client/utils";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Om meg",
};

type Row = [string, string, string];

type AboutFrontmatter = {
  awards: Row[];
  cv: Row[];
};

function Table({
  title,
  rows,
  columns,
}: {
  title: string;
  rows: Row[];
  columns: string;
}) {
  return (
    <section className={`${styles.table} tabular`}>
      <h2 className={styles.heading}>{title}</h2>
      <ul>
        {rows.map((row, i) => (
          <li key={i} className={styles.row} style={{ gridTemplateColumns: columns }}>
            {row.map((cell, j) => (
              <span key={j}>{cell}</span>
            ))}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function AboutPage() {
  const file = path.join(process.cwd(), "content/om-meg.mdx");
  const { frontmatter, strippedSource } = getFrontmatter<AboutFrontmatter>(
    readFileSync(file, "utf8"),
  );

  return (
    <main className={styles.main}>
      <div className={styles.bio}>
        <MDXRemote source={strippedSource} />
      </div>
      <div className={styles.tables}>
        <Table
          title="Utmerkelser & nominasjoner"
          rows={frontmatter.awards ?? []}
          columns="1.5fr 1fr 1fr"
        />
        <Table title="CV" rows={frontmatter.cv ?? []} columns="1fr 2fr 1fr" />
      </div>
    </main>
  );
}
