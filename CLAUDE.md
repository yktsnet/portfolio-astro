# CLAUDE.md

@context/conventions.md
@context/structure.md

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

Pass `npm run typecheck` and `npm run test` before a PR. Write verification that needs running the app in the PR's `## 検証手順` and leave it to the user.

What the API (inputs and outputs of the `/api/*` routes in `src/lib/api.ts`) and the Contact form (the value `buildContactBody` in `src/lib/contact-form.ts` returns) promise is written as `// Guarantee: <one English sentence>` right before the test that holds it. Page appearance, type checks and data checks are not guarantees.

- Before adding, changing or removing a guarantee, put the English sentence and its Japanese translation in the issue's 保証 section and get the user's approval
- After editing the comments, regenerate `docs/guarantees.md` with `python3 .claude/scripts/guarantees.py list --write`. Do not edit it by hand
- Before committing, run `python3 .claude/scripts/guarantees.py changed` and ask the user about any existing guarantee it reports that was not approved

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
