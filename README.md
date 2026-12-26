# Portefølje – Henrik Falck Mentzoni

Next.js (App Router) med prosjekter skrevet i MDX. Ingen CMS, alt ligger i `content/`.

```bash
npm install
npm run dev
```

## Fonter

ABC Areal (variabel WOFF2) ligger i `src/fonts/` og lastes med `next/font/local`.
Fonten er gratis under Dinamos «free fonts license», som dekker web, men forbyr å legge
fontfilene i offentlige repoer. Gjøres repoet offentlig, må fonten ut av git.

## Legge til et prosjekt

Lag en mappe i `content/projects/<slug>/` med en `index.mdx` og mediefilene ved siden av.
Mappenavnet blir URL-en: `/prosjekter/<slug>`.

```mdx
---
client: Berg B                      # tittel på case-siden
description: Ny identitet for …     # vises etter pila på prosjektkortet
order: 50                           # høyest vises først
size: large                         # large (5/8) | medium (4/8) | small (3/8)
categories: [Identitet, Logo]       # på prosjektkortet og case-siden, se under
cover: cover.jpg                    # bilde eller video på prosjektkortet
hero: hero.jpg                      # valgfri, stort bilde på case-siden (standard: cover)
wip: false                          # true = «Kommer snart!», WIP-merke, ingen case-side
case: true                          # true = case-side og lenke fra kortet. Uten, eller false: ingen case, ingen lenke
intro: Et digitalbyrå skulle …      # ingress på case-siden
meta:                               # faktaboks på case-siden, – = vises ikke
  Kunde: Selvinitiert
  Byrå: –
  Rolle: Konsept, tegning og produksjon
  År: 2025–2026
related: [fm-tekst, nsi]          # slugs til lignende prosjekter
---

![Alt-tekst](liggende.jpg)
![Alt-tekst](staende-1.jpg)
![Alt-tekst](staende-2.jpg)

![Alt-tekst](plakat.gif "Bildetekst")

<Media src="film.mp4" width={1080} height={1350} />
```

- Kategorier: Identitet, Logo, Digital design, Navn, Motion, Skriftdesign,
  Redaksjonelt design, Ikonografi. Andre verdier stopper bygget.
- Liggende bilder går i full bredde, stående og kvadratiske i halv bredde, så to
  stående bilder etter hverandre havner side om side.
- Videoer kan ikke måles. Uten `width`/`height` går de i full bredde.
- Bilder, GIF-er og video (`.mp4`, `.webm`, `.mov`) bruker samme `![]()`-syntaks.
  Video spilles av automatisk, uten lyd og i loop.
- Teksten i anførselstegn etter filnavnet blir bildetekst (↳).
- Bildene vises i sitt eget format, så beskjær dem før de legges inn.

Mediefilene kopieres til `public/projects/` automatisk ved `npm run dev` og `npm run build`.

### Store filer (video) i Vercel Blob

Filer over et par titalls MB bør ikke ligge i git. Last dem opp til Vercel Blob
(Vercel-dashboardet → Storage → Blob) og bruk hele URL-en i stedet for filnavnet:

```mdx
cover: https://xxxx.public.blob.vercel-storage.com/film.mp4

![Alt-tekst](https://xxxx.public.blob.vercel-storage.com/film.mp4)

<Media src="https://xxxx.public.blob.vercel-storage.com/plakat.jpg" width={2400} height={3000} />
```

Video fungerer uten mer. Eksterne bilder i galleriet trenger `width` og `height`
(pikselmålene til originalen), siden de ikke kan måles lokalt. Bilder til `cover` og
`hero` må ligge i prosjektmappen, fordi sideforholdet måles fra fila.

## Om meg

Tekst og tabeller ligger i `content/om-meg.mdx`.
