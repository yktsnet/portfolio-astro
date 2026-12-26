# structure.md

## Directory layout

```
src/
  assets/
    photos/       # For the photo gallery (.webp). Dimensions are read and images resized at build time
    profile/      # Profile images. Resized at build time to the display size
  components/     # Reusable Astro components. Those used across pages go directly here
    diagram/      # SVG diagram parts (text, boxes, lane headings)
    services/     # Parts used by service pages and the service cards on the top page
    workflow/     # Parts used by the development workflow page
  data/           # Static data and page text (services.ts / operations.ts / workflow.ts, etc.)
  layouts/        # Page layouts
  lib/            # Utilities, API logic, i18n
  pages/          # Routing (follows the Astro file structure)
    api/          # Edge Functions (Hono, prerender = false)
  styles/         # Global CSS
```

## Routing

The file structure of `src/pages/` maps directly to paths. Everything except `/api/*` is static output.

The service detail pages `/services/operations/` and `/services/ai-development/` are each laid out individually in a dedicated `.astro` file.

## Data flow

- Services and photos are in `src/data/*.ts`
- Service detail page text is in `src/data/<slug>.ts` (`operations.ts`, `ai-development.ts`). Layout is in `src/pages/services/<slug>.astro`
- Text of the development workflow page (`/services/ai-development/workflow/`) is in `src/data/workflow.ts`. Diagrams are written directly in `DevDiagram.astro`
- Top page sections are written directly in `src/pages/index.astro`
- The career timeline and technical coverage are written directly in `Career.astro`

## API endpoints

The Hono app is defined in `src/lib/api.ts`. `src/pages/api/[...route].ts` bridges it.

| Endpoint | Role |
|---|---|
| `POST /api/contact` | Turnstile verification → forward to Telegram |

## Static assets

```
public/
  _headers        # Security headers added to static pages (CSP, etc.)
  images/         # Default OGP image
```
