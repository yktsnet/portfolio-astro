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
- Before committing, run `python3 .claude/scripts/guarantees.py changed` and ask the user about any existing guarantee it reports that was not approved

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

Set body text in `font-sans` (sans-serif). Limit `font-mono` (monospace) to the site name, English labels, numbers, code, repo names, and text inside diagrams. Diagrams position text by monospace glyph widths, so `.dg` specifies monospace.

Use `ui-card` boxes for things that are links and things that hold diagrams. Do not box read-only lists; separate them with lines. At md and up, the whole of a large card containing a diagram or body text is a link; on mobile only the 「詳しく見る」 button is. On mobile the card exceeds one screen, and if the whole card were a link, touching anywhere on the screen would navigate.

On mobile, fold body text with `Fold.astro`. It stays open at md and up. It is opened by one `FoldToggle.astro` button per section or card, which opens everything inside the `data-fold-group` surrounding the button. Do not make items open one by one. Fold the contents (explanations of reasons, step bodies, the other side of a comparison); always show the claims (headings, summaries, numbers, diagrams) and destinations (links to detail pages or repos). Do not decide whether to fold by section length. Pass links to in-page sections to `sections` of `MainLayout` to line them up under the header.

Set font sizes with `type-*` in `global.css`; do not hard-code them like `text-sm` or `text-[13px]`. `src/styles/type-scale.test.ts` rejects hard-coding. `type-*` sets only the size, so write line height, weight, and color separately with `leading-*` and the like.

| Class | Size (mobile → sm and up) | Where used |
|---|---|---|
| `type-display` | 20px → 24px | Page heading (h1), top page section headings, site name |
| `type-heading` | 18px → 20px | Detail page section headings (h2), service card headings |
| `type-subheading` | 15px → 16px | Card and step headings (h3), section headings of `/contact/`, photo country names |
| `type-lead` | 14px → 15px | Intro text right under a heading |
| `type-metric` | 30px → 36px | Example numbers |
| `type-body` | 14px | Body text |
| `type-small` | 13px | Tables, bullet lists, descriptions inside cards |
| `type-caption` | 12px | Notes, links, small headings |
| `type-label` | 11px | English labels (DECIDE, OPERATIONS, etc.) |

When a new size is needed, add a `type-*` class instead of hard-coding.

## Architecture notes

### Page rendering and data flow

`src/data/services.ts` is the data source for the Services section of the top page, the head of each detail page (service name and description), and the offering names. Put the rest of a detail page's text in `src/data/<slug>.ts` and write the layout in `src/pages/services/<slug>.astro`. Likewise, the text of the development workflow page is in `src/data/workflow.ts`. Each service's overview diagram is written directly as SVG in `src/components/services/Diagram*.astro`.

The About, Services, and Workflow sections of the top page are written directly in `src/pages/index.astro`. The timeline and technical coverage of the About section are in `src/components/Career.astro`. `/about` redirects to the About section of the top page.

### Icon system

**Lucide icons** (service icons, navigation, etc.):
- A custom subset with SVG paths listed by hand in `src/lib/lucide.ts`
- To use a new icon, add an entry to that file (do not use the npm package)

**Brand icons** (colored logos used in the technology display of Career):
- `src/lib/brand-icons.ts` re-exports only what is needed from `simple-icons`
- To add a new brand, append it to that file

### Multilingual

Both Japanese and English are emitted into the HTML, and CSS (`global.css`) hides one according to `<html data-lang>`. `MainLayout.astro` decides the initial language from `localStorage` (`'ja'` if unset), and `LangToggle.astro` switches it. Below md, no toggle is shown and the page is Japanese regardless of the saved language.

- For text written directly in components, place `<span class="lang-ja">` and `<span class="lang-en">` side by side
- Text held in `src/data/` carries both `{ ja, en }` as `MultilingualText` (`src/lib/i18n.ts`), and the renderer expands it into the same two spans
- Write things shown only below md (mobile diagrams, the `FoldToggle.astro` button) in Japanese only. The diagram parts (`src/components/diagram/`) output Japanese only when `en` is not passed

### API layer

The Hono app is defined in `src/lib/api.ts`, and `src/pages/api/[...route].ts` bridges it.
`prerender = false` is set because it runs as Edge Functions.
Access Cloudflare bindings (D1, ASSETS, secrets) only via `c.env`.
