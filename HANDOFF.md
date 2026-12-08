# Overlevering – porteføljen til Henrik Falck Mentzoni

Lim inn dette i en ny chat (Claude Code, arbeidsmappe `/Users/henrik/Developer/portfolio-2026/code`).

---

Du tar over arbeidet med porteføljesiden min. Les denne instruksjonen, `AGENTS.md` og `README.md` før du gjør noe. Svar meg alltid på norsk.

## Prosjektet

- Norsk porteføljeside, live på **henrikfalck.no** (Vercel, GitHub-repo `henrikfalck/portfolio`, privat).
- **Next.js 16.3.7** (App Router, Turbopack), React 19.2, TypeScript, **CSS Modules** (ingen Tailwind), innhold i **MDX** via `next-mdx-remote-client`. Ingen CMS.
- Next 16 har brytende endringer. Les relevant guide i `node_modules/next/dist/docs/` før du skriver Next-kode. Eksempler: `PageProps`/`LayoutProps` er genererte globale typer, `Image` bruker `loading="eager"` + `fetchPriority="high"` i stedet for `priority`, og `images.remotePatterns` tar `new URL(...)`.
- Design: Figma-fil **`gP80ThSOQhbvpsDu7Q2IRZ`** («Portefølje web»). Komponentsiden er node `91:647`. Frames finnes i tre viewports, LG, MD og SM.

## Kommandoer

- `npm run dev` (kjører `sync-media` først, som kopierer mediefiler fra `content/projects/<slug>/` til `public/projects/`)
- `npm run build`, `npx tsc --noEmit`, `npx eslint <filer>`
- Start dev-server med preview-verktøyet eller `.claude/launch.json`, ikke med Bash. Jeg kjører ofte min egen server på port 3000. Er porten opptatt, naviger dit i stedet for å starte en ny.

## Struktur

- `content/projects/<slug>/index.mdx` er prosjektene (frontmatter er dokumentert i README), med mediefiler i samme mappe. Store videoer ligger i Vercel Blob (full URL i `cover`/`src`).
- `content/om-meg.mdx` inneholder bio, `links` (kontaktlenker), `skills` (vises som «Fagområder») og CV.
- `src/lib/projects.ts` leser prosjektene. Flagget **`CASES_PUBLISHED`** (false) styrer både om prosjektkortene lenker til case-sidene og `noindex` på `/prosjekter/*`. Flagget finnes foreløpig bare på `main`, se åpne saker.
- `src/components/`:
  - `Media` (bilde/GIF/video, lokal eller Blob; video får automatisk `<videonavn>.poster.jpg` fra prosjektmappen som stillbilde)
  - `Video`
  - `MotionProvider` + `MotionToggle` (bryteren «Skru av animasjoner» i footeren, WCAG 2.2.2)
  - `VideoUnlock` (starter videoer ved første trykk når strømsparing blokkerer autoplay)
  - `ScrollReveal`, `PageTransition` (React `<ViewTransition>`, må ligge i hver `page.tsx`)
  - `ExternalLink`/`LinkRow`, `NavLink`, `Tag`, `ProjectCard`/`ProjectGrid`, `Header`, `Footer`, `CursorLabel`, `RotatingMonogram`
- `src/app/test/` og `public/test/` er mine eksperimenter. **Skal aldri committes.**

## Kodestil

- **Kommentarer og commit-meldinger på norsk.** Skriv korte kommentarer som forklarer *hvorfor*, i samme tetthet som koden rundt. Ingen engelske kommentarer.
- **CSS Modules** per komponent (`Komponent.module.css`), globale ting i `src/app/globals.css`.
- **Kun tokens, ingen hardkodede px.** Alle størrelser bruker `rem`-variabler som speiler Figma-variablene:
  - `--unit-25` … `--unit-800`, `--unit-full`
  - `--text-*`
  - `--page-padding`, `--grid-columns`, `--grid-gutter`, `--gutter`, `--default-gutter`, `--margin`, `--section-gap`
  - `--radius-*`, `--space-*`
  - Farger: `--color-primary`, `background`, `secondary`, `tertiary`, `tertiary-semi`, `surface`, `navigation`, `black`
  - Motion: `--ease-out-soft`, `--motion-*`, `--page-fade-*`
- **Figma-modes følger viewport:** LG er standard, **MD er `@media (max-width: 1023px)`** og **SM er `@media (max-width: 599px)`**. Variabler som endres per mode, overstyres i `:root` i de mediespørringene. Base er 16px.
- **Font:** ABC Areal variabel (`src/fonts/`), med MONO-akse. Bruk de globale klassene `.mono` (100), `.semi-mono` (50) og `.tabular`. Designet bruker **mono, ikke semi mono**, på lenker og navigasjon. `ss04`/`ss05` er satt globalt på `body`.
- Komponenter skrives som navngitte eksporter og funksjonskomponenter. `"use client"` brukes bare der det trengs. Importer med alias `@/`.
- Respekter `prefers-reduced-motion` og `MotionProvider` i all ny bevegelse.
- Siden bruker ikke cookies eller localStorage, og det skal den fortsette med («Ingen cookies i bruk på denne siden»).

## Arbeidsmåte jeg forventer

1. **Figma til kode:** bruk skillen `figma:figma-design-to-code` før `get_design_context`. Hent hver state eller viewport for seg ved behov, og bruk `get_variable_defs` for tokens. Gjenbruk eksisterende komponenter og tokens. Figma-MCP-en må være autorisert (`/mcp`). Er den ikke det, si fra.
2. **Verifiser i nettleseren** etter visuelle endringer. Mål faktiske størrelser med `getComputedStyle`/`getBoundingClientRect` ved 1440, 768 og 428 px bredde, og sammenlign med Figma. Rapporter avvik ærlig, også de du ikke kan fikse.
3. **Still spørsmål før store omlegginger.** Gi anbefaling, ikke lange opplistinger.
4. **Git:**
   - Arbeid på **`dev`**. `main` er produksjon. Commit eller push **bare når jeg ber om det**.
   - Commit bare filer som hører til oppgaven. Jeg har ofte egne ucommittede endringer, særlig i `content/`, og de skal ikke feies med. Bruk delvis staging når en fil inneholder både mine og dine endringer.
   - Commit-meldinger skrives på norsk i imperativ, med kort punktliste i brødteksten.
   - Publisering skjer med en PR `dev` til `main` (`gh pr create`), og merge med `gh pr merge --merge` når jeg ber om det. Jeg kan ikke godkjenne mine egne PR-er.
5. **Svar kort på norsk:** si hva som er gjort og verifisert, hva som gjenstår, og om noe er committet eller pushet.

## Plugins og skills som er i bruk

- **Figma** (`figma:figma-design-to-code`, `figma:figma-use` m.fl.) brukes for design-til-kode og må autoriseres via `/mcp`.
- **Design-plugin** (`design:accessibility-review`, `design:design-critique`) brukes til UU-gjennomganger. En WCAG 2.1 AA-gjennomgang er gjort, se commit `27dfda5`.
- **`anthropic-skills:council`** («porteføljerådet») brukes bare når jeg ber om en vurdering av porteføljen.
- Caveman-skills er installert (`skills-lock.json`), men brukes ikke med mindre jeg ber om det.
- Den innebygde nettleseren brukes til verifisering. Claude in Chrome brukes bare når jeg ber om det.

## Status og åpne saker (per 2. november 2026)

- **Kritisk: produksjonsdeploy.** Siden 13. oktober havner alle Vercel-deployer som *Preview*, også merger til `main` (siste produksjonsdeploy er `620bac6`). Derfor er blant annet `noindex` på case-sidene, UU-fiksene og bryteren for animasjoner **ikke live** på henrikfalck.no. Sjekk med:
  - `gh api repos/henrikfalck/portfolio/deployments`
  - `curl -sL https://henrikfalck.no/prosjekter/berg-b | grep robots`

  Sannsynlig årsak er at produksjonsbranchen i Vercel er endret. Jeg må sjekke Settings → Git og/eller velge «Promote to Production» på siste deploy av `main`. Du har ikke tilgang til Vercel.
- **`dev` mangler commiten med `noindex`/`CASES_PUBLISHED`** (`ab19d3a`, kom inn i `main` via PR #4). Merge `main` inn i `dev` før neste PR.
- `dev` har én commit (`c50d392 Innhold`) som ikke er i `main`.
- Ucommittet hos meg: `content/projects/fm-tekst/index.mdx`, der alt-teksten er byttet til en plassholder («[trenger innhold]»). Ikke rør eller commit den uten å spørre.
- Kjente avvik fra Figma:
  - MD/SM-kort har faste formater (352/390, 720/380 og 396/320) fordi høydene varierer i Figma.
  - Relaterte kort er 617 px i Figma også på MD/SM.
  - Verdien av Unit/800 på MD er ukjent.
  - CV står i venstre kolonne fordi Utmerkelser er skjult.
- Footer-lenken «ABC Areal» bruker `ExternalLink` med egne farger for mørk bakgrunn (`--link-*` i `Footer.module.css`). Det finnes ingen mørk variant i Figma ennå.
- Tilbakeknappen i nettleseren gir ingen fade mellom sider (begrensning i Next). Det er kjent og akseptert.
