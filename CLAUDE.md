# CLAUDE.md

## Commands

```bash
npm run dev        # Start the local dev server (http://localhost:4321)
npm run build      # Build
npm run typecheck  # Astro / TypeScript type check
npm run test       # Run all tests with Vitest
npm run test:watch # Vitest watch mode
```

To run a single test:

```bash
npx vitest run src/lib/api.test.ts
```

## 検証手段

Pass `npm run typecheck` and `npm run test` before a PR. Put checks that require running the app in the PR's `## 検証手順` and leave them to the user.

Each promise made by the API (inputs and outputs of the `/api/*` routes in `src/lib/api.ts`) and the Contact form (the value `buildContactBody` in `src/lib/contact-form.ts` returns) is written as `// Guarantee: <one English sentence>` right before the test that holds it. Page appearance, type checks and data checks are not guarantees.

- Before adding, changing or removing a guarantee, put the English sentence and its Japanese translation in the issue's 保証 section and get the user's approval
- After editing the comments, regenerate `docs/guarantees.md` with `python3 .claude/scripts/guarantees.py list --write`. Do not edit it by hand
- Before committing, run `gh issue view <N> --json body --jq .body | python3 .claude/scripts/guarantees.py changed --approved` and ask the user about every guarantee it reports, because none of them was approved. If you touched a test without changing its promise, list the guarantee with the reason under `- 触れただけの保証:` in the issue's 保証 section. Without an issue, run `changed` alone

## Conventions

### Components

- Default to Astro components; write client-side behavior with `<script>` or Custom Elements
- Place components in `src/components/`

### TypeScript

- `strict: true`
- Use `as any` only for external environment bindings (Cloudflare `c.env`)
- Define types locally within the module. Only types shared by multiple files go in `src/types.ts`

### Styling

Use Tailwind CSS utility classes. Global styles are in `src/styles/global.css`.

Set body text in `font-sans` (sans-serif). Limit `font-mono` (monospace) to the site name, English labels, numbers, code, repo names, and text inside diagrams.

Use `ui-card` boxes for blocks that hold a diagram. Do not box read-only lists; separate them with lines. In Works and Workflow, each diagram shows one point and the section heading says why; leave details to the linked repository or article.

In the About section, fold body text on mobile with `Fold.astro`. It stays open at md and up. It is opened by one `FoldToggle.astro` button per block, which opens everything inside the `data-fold-group` surrounding the button. Do not make items open one by one. Fold the contents (explanations of reasons); always show the claims (headings, summaries, numbers) and destinations (links to repos or articles). Do not decide whether to fold by section length. Do not fold the Works and Workflow sections. Pass links to in-page sections to `sections` of `MainLayout` to line them up under the header.

Set font sizes with `type-*` in `global.css`; do not hard-code them like `text-sm` or `text-[13px]`. `src/styles/type-scale.test.ts` rejects hard-coding. `type-*` sets only the size, so write line height, weight, and color separately with `leading-*` and the like.

| Class | Size (mobile → sm and up) | Where used |
|---|---|---|
| `type-display` | 20px → 24px | Page heading (h1), top page section headings, site name |
| `type-heading` | 18px → 20px | Case numbers, Works card heading |
| `type-subheading` | 15px → 16px | Item headings (h3), photo country names |
| `type-lead` | 14px → 15px | Intro text right under a heading |
| `type-body` | 14px | Body text |
| `type-small` | 13px | Technology table, timeline |
| `type-caption` | 12px | Notes, links, small headings |
| `type-label` | 11px | English labels (DECIDE, BUILD, etc.) |

When a new size is needed, add a `type-*` class instead of hard-coding.

## Architecture notes

### Page rendering and data flow

The site is one top page plus `/photos/` and `/contact/`. The About, Works, and Workflow sections are written directly in `src/pages/index.astro`. The diagrams are SVG in `src/components/DiagramPlatform.astro`, `src/components/DiagramOperations.astro`, and `src/components/WorkflowDiagram.astro`, styled by `.dg` in `global.css`. The CASE block's text and numbers are in `src/components/CaseBlock.astro`, and the timeline and technical coverage are in `src/components/Career.astro`.

`redirects` in `astro.config.mjs` sends the URLs of removed pages to the matching section of the top page. Keep them, because articles link to those URLs.

The text is Japanese only. English is limited to short labels.

### Icon system

**Lucide icons** (section icons, arrows, link marks):
- A custom subset with SVG paths listed by hand in `src/lib/lucide.ts`
- To use a new icon, add an entry to that file (do not use the npm package)

**Brand icons** (colored logos used in the technology display of Career):
- `src/lib/brand-icons.ts` re-exports only what is needed from `simple-icons`
- To add a new brand, append it to that file

### API layer

The Hono app is defined in `src/lib/api.ts`, and `src/pages/api/[...route].ts` bridges it.
`prerender = false` is set because it runs as Edge Functions.
Access Cloudflare bindings (ASSETS, secrets) only via `c.env`.
