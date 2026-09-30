// Kopierer mediefiler fra content/projects/<slug>/ til public/projects/<slug>/
// slik at MDX-filene kan referere til filer som ligger ved siden av dem.
import { cpSync, readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";

const src = path.join(process.cwd(), "content/projects");
const dest = path.join(process.cwd(), "public/projects");

rmSync(dest, { recursive: true, force: true });

for (const slug of readdirSync(src)) {
  const dir = path.join(src, slug);
  if (!statSync(dir).isDirectory()) continue;
  cpSync(dir, path.join(dest, slug), {
    recursive: true,
    filter: (file) => !file.endsWith(".mdx"),
  });
}
