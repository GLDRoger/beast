# Next.js / web dev & production bottleneck triage

Diagnose slow or overheating Next.js apps in dev and production:

1. **Compile loops:** Check `ls -lh /tmp/*.log 2>/dev/null` (>100 MB indicates a hot-reload loop) and scan dev logs for repeated module-resolution errors (e.g., `geist/font/*` breaking Turbopack → switch to `next/font/google`).
2. **File-watching scope:** Runtime reads outside the project root (`path.join(process.cwd(), "..")`) make Turbopack watch parent dirs and trigger full recompiles. Scope reads inside the project (or temporarily quiet via `turbopack: {}` in `next.config.ts`).
3. **Uncached disk reads:** Search `rg "readFileSync|readdirSync" lib/ app/ src/`. Add module-level caching for functions called by server components on every request.
4. **Production bundle:** Run `npx @next/bundle-analyzer` (or `bundleAnalyzer: { enabled: process.env.ANALYZE === 'true' }`). Convert oversized client components to server components and eliminate duplicate/server-only client chunks.
5. **Expensive server components:** Search `rg "await fetch|readFileSync|prisma\.|supabase\." app/ -g "*.ts" -g "*.tsx"` and wrap repeated per-request calls with `import { cache } from 'react'`.
6. **Report:** Root cause, changed files, and expected/measured impact (idle CPU, HMR time, bundle delta).
