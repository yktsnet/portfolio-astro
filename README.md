[🇬🇧 English](README.md) | [🇯🇵 日本語](README.ja.md)

# ykts.net

[![CI](https://github.com/yktsnet/portfolio-astro/actions/workflows/ci.yml/badge.svg)](https://github.com/yktsnet/portfolio-astro/actions/workflows/ci.yml)

> Find what's worth fixing in the numbers, build it without changing how people already work, and hand it over so the team can keep it running on their own.

Personal portfolio.  
https://ykts.net

## Tech Stack

Chosen to balance flexibility and implementation speed.

| Area | Tech | Reason |
|---|---|---|
| Framework | Astro | Static output by default, with room to add dynamic features later. A change in design direction doesn't require a major rebuild |
| Hosting | Cloudflare Workers | CDN edge delivery, Edge Functions, and KV all in one ecosystem |
| Styling | Tailwind CSS | Speeds up design, and the build output is small |
| API Layer | Hono | Lightweight router that runs on Edge Functions |

## Infrastructure

```
Cloudflare Workers
  ├─ Static output (SSG)
  └─ /api/*  ─ Edge Functions (Hono)
                  └─ /api/contact  ─ Telegram + Turnstile
```

## Deploy

Pushing to the main branch builds and deploys automatically through GitHub Actions (Cloudflare Workers, `wrangler deploy`).  
The required GitHub Secrets are managed in the repository's operations docs, not in this README.

## Development

```bash
npm install
npm run dev
npm run build     # Production build
npm run preview   # Local check after build
npm test          # Unit tests
npm run typecheck # Type checking
```

## Docs

- [docs/guarantees.md](docs/guarantees.md): the behavior of the contact API and form that tests guarantee

## License

MIT
