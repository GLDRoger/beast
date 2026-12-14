---
name: search-visibility
description: Audit and fix web discoverability across Google SEO and AI answer engines (AEO): meta/OG tags, canonicals, JSON-LD structured data, sitemaps, robots.txt, AI crawler rules, llms.txt, and answer-first content.
---

# Search Visibility (SEO + AEO)

Unified workflow for conventional search (Google) and AI answer engines (ChatGPT, Perplexity, Claude, Google AI Overviews). Detect the stack once, then load only the mode references you need.

## Phase 1: Detect the stack

Inspect `package.json`, framework config (`next.config.*`, `astro.config.*`, `vite.config.*`, `nuxt.config.*`), layout/head files, `public/`, and existing `robots.*`, `sitemap.*`, `llms.txt`, and JSON-LD blocks.

## Phase 2: Choose mode and load references

- **Full SEO + AEO audit/fix:** read [references/seo-audit.md](references/seo-audit.md) and [references/aeo-audit.md](references/aeo-audit.md).
- **Conventional SEO only** (title, meta description, headings, OG/Twitter cards, canonicals, sitemap, internal links, alt text, Core Web Vitals): read [references/seo-audit.md](references/seo-audit.md).
- **AI Answer Engine Optimization (AEO) only** (JSON-LD schemas by site type, `llms.txt`, AI crawler `robots.txt` directives, answer-first/semantic chunking, entity consistency): read [references/aeo-audit.md](references/aeo-audit.md) (and [references/aeo-guide.md](references/aeo-guide.md) for deep examples).

## Shared core checklist (apply once across both modes)

1. **Metadata & canonicals:** Unique `<title>` (50–60 ch) and `<meta name="description">` (120–160 ch), single `<h1>`, valid canonical URL, complete Open Graph + Twitter cards with real OG image.
2. **Structured data (JSON-LD):** Match page type (`Organization`, `WebSite`, `SoftwareApplication`, `Article`/`BlogPosting`, `FAQPage`, `HowTo`, `BreadcrumbList`) with real, visible page facts—never fabricated ratings or claims.
3. **Crawling & discovery:** Dynamic/complete `sitemap.xml`, explicit `robots.txt` covering both search bots and AI retrieval bots (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, plus training bots per user preference), and a clean `/llms.txt` index.
4. **Content structure:** Answer-first opening summary, scannable semantic headings, concrete data-backed claims, internal links, and descriptive image `alt` text.

## Phase 3: Score, fix, verify

Report a concise pass/warn/fail scorecard by signal, implement fixes matching the repo's framework conventions, and verify rendered HTML, `robots.txt`, `sitemap.xml`, `llms.txt`, and JSON-LD syntax (`JSON.parse` clean).
