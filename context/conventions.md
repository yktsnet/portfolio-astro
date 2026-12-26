# conventions.md

## File naming

| Target | Rule | Example |
|---|---|---|
| Astro components | PascalCase | `SiteHeader.astro`, `ServiceCard.astro` |
| Page files | kebab-case | `contact.astro`, `index.astro` |
| TypeScript modules | kebab-case | `brand-icons.ts`, `site.config.ts` |
| CSS files | kebab-case | `global.css` |

## Components

- Default to Astro components; write client-side behavior with `<script>` or Custom Elements
- Place components in `src/components/`

## TypeScript

- `strict: true`
- Use `as any` only for external environment bindings (Cloudflare `c.env`)
- Define types locally within the module. Only types shared by multiple files go in `src/types.ts`

## Styling

Use Tailwind CSS utility classes. Global styles are in `src/styles/global.css`.

Set body text in `font-sans` (gothic). Limit `font-mono` (monospace) to the site name, English labels, numbers, code, repo names, and text inside diagrams. Diagrams position text by monospace glyph widths, so `.dg` specifies monospace.

Use `ui-card` boxes for things that are links and things that hold diagrams. Do not box read-only lists; separate them with lines. A large card containing a diagram or body text is a link as a whole at md and up; on mobile only the 「詳しく見る」 button is a link. On mobile the card exceeds one screen, and if the whole card were a link, touching anywhere on the screen would navigate.

On mobile, fold body text with `Fold.astro`. It stays open at md and up. It is opened by one `FoldToggle.astro` button per section or card, which opens everything inside the `data-fold-group` surrounding the button. Do not make items open one by one. Fold the contents (explanations of reasons, step bodies, the other side of a comparison); always show the claims (headings, summaries, numbers, diagrams) and destinations (links to detail pages or repos). Do not decide whether to fold by section length. Links to in-page sections line up under the header when passed to `sections` of `MainLayout`.

Set font sizes with `type-*` in `global.css`; do not hard-code them like `text-sm` or `text-[13px]`. `src/styles/type-scale.test.ts` rejects hard-coding. `type-*` decides only size, so write line height, weight, and color separately with `leading-*` and the like.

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

## API layer

- Define the Hono application itself in `src/lib/api.ts`
- `src/pages/api/[...route].ts` only bridges Astro and Hono
- Access environment variables and bindings via `c.env` (do not hard-code)
