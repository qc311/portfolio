# lia-chen-portfolio

Portfolio site for Lia Chen. Built with [Astro](https://astro.build) — static HTML, no framework runtime, content in Markdown/MDX.
The plan, project list and visual system live in **`portfolio-brief.md`** — read that first.

## Run it

Needs Node 18.20+ (you have 24).

```bash
cd ~/Downloads/lia-chen-portfolio
npm install        # first time only
npm run dev        # → http://localhost:4321  (live-reloads as you edit)
npm run build      # → static site in dist/
```

## Where things live

```
content/
  site.json                 hero sentence, email, LinkedIn
  cv.json                   CV content shown on the About page
  about.md                  About page intro (write below the --- lines)
  projects/<slug>.mdx       one file per Selected Work — frontmatter + case study
  experiments/<slug>.mdx    one file per Experiment
assets/
  projects/<slug>/          web-sized images (JPG/WebP, long edge ~2000–2500px)
  experiments/<slug>/
  about/portrait.jpg        About portrait (4:5)
public/
  media/<slug>/loop.mp4     5–8s muted card loops (keep < ~3 MB)
raw/                        originals, Notion exports — gitignored, never published
src/                        templates, components, styles (design system: src/styles/tokens.css)
```

## Add a cover

1. Put the image at `assets/projects/<slug>/cover.jpg`.
2. In `content/projects/<slug>.mdx`, uncomment `cover:` and fill `coverAlt:`.
3. For motion work, also add `public/media/<slug>/loop.mp4` and uncomment `coverVideo:` — the image becomes the poster frame.

Homepage order = the `order:` field. `draft: true` hides a project.

## Write a case study

Use `## Brief`, `## The Move`, `## Making`, `## Outcome` as section headings — they hang in the margin and number themselves.
Building blocks work inside any `.mdx` file without importing. See them all rendered at **http://localhost:4321/dev/blocks/**.

```mdx
<Figure src="projects/abaka/booth.jpg" alt="Booth at ECCV" caption="…" />            {/* span="text" | "inset" | "wide" (default) | "full" — inset = card width, for low-res images */}
<Figure placeholder="What will go here" ratio="4 / 3" />                               {/* empty tile until the image exists */}
<Grid cols={2}> <Figure … /> <Figure … /> </Grid>                                      {/* 2-up / 3-up */}
<PullQuote>The reframe in one sentence.</PullQuote>
<Process label="Process"> <Step title="Research">…</Step> <Step title="System">…</Step> </Process>
<Video vimeo="123456789" title="…" />                                                  {/* or youtube="…" */}
<Embed src="/prototypes/x/index.html" title="…" ratio="4 / 3" mobileRatio="3 / 5" span="inset" />  {/* live page from public/; mobileRatio = taller frame on phones */}
<Shipped href="https://…">What shipped / was adopted.</Shipped>
<Credits items={[{ role: 'Team', names: 'Selina Zhou, Cassie Cai' }]} />
<Cells items={[{ label: 'Audience', text: '…' }, …]} />                               {/* 4-up → 2×2 → 1 */}
<Principles items={[{ title: '…', text: '…' }, …]} />                                  {/* numbered */}
<Feature title="…" text="…" src="projects/x/a.jpg" alt="…" />                           {/* or video="/media/x/a.mp4"; reverse flips */}
<Loop src="/media/x/clip.mp4" alt="…" caption="…" />                                    {/* short muted loop; <Video> for long ones */}
<Swatches items={[{ name: '…', hex: '#FD5F32', role: '…', weight: 3 }]} note="…" />     {/* cmyk only if official */}
<Specimen font="Inter" name="Inter" weights={[400, 600, 800]} />                         {/* or image="projects/x/spec.jpg" */}
```

`### Color` inside a section renders as a small gray caps label in the margin; the paragraph after it sits beside it.
New block styles live in `src/styles/blocks.css`.

`Figure src` paths are relative to `assets/`. Images are resized and converted to WebP automatically at build time.

## Deploy (GitHub → Cloudflare Pages)

1. Push this folder to a GitHub repo (GitHub Desktop is easiest: File → Add Local Repository → Publish).
   `.gitignore` already keeps out `node_modules/`, `dist/`, `.astro/`, `raw/` originals and `_to_delete/`.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick the repo.
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Node version comes from `.nvmrc` (22).
3. Every push to `main` rebuilds and publishes. Branches get their own preview URLs.
4. Before sharing the link: set `site` in `astro.config.mjs` to the real URL
   (the `*.pages.dev` address, or your custom domain once it's connected in Cloudflare → Custom domains).
   It feeds the canonical link and social-preview tags, so it must not stay `https://example.com`.

### Card blocks (Nov 2026)
Use cards sparingly: one or two per project page. Everything else stays as normal paragraphs.
- `<Cells>`: soft gray cards. Use in the Overview (Goal, My role, Channels, Constraint) or for a list of about three items. 3 in a row, 4 as 2×2.
- `<Principles>`: the same card with a number, title and one line. Use for three principles.
- `<Stats items={[{ value: '13', label: 'Benchmarks' }]} />`: big-number cards. Available but not used on any page; only for real counts.
- No two-column text layout.
