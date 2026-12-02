# AGENTS.md

Personal workbench site. Vite + React 19 + TypeScript, Tailwind v4, motion, base-ui.

## Read before working

- `SPEC.md`: the build spec, phases, and quality gates.
- `DESIGN.md`: tokens, type, motion, taste rules, don'ts. Before building or changing UI, read DESIGN.md.
- `docs/ui-cheatsheet.md` and `docs/performance-cheatsheet.md`: hard rules.
- `.agents/skills/`: design skills. `apple-design` governs; when it conflicts with another skill, follow `apple-design` and note the conflict.

## Hard rules

- **No invented content.** Never write projects, bios, posts, quotes, stats, tools, testimonials, or placeholder copy. Files in `/content` ship empty. Fake data lives only in `src/lib/__fixtures__.ts` (dev only).
- **Empty must look intentional.** An empty value renders nothing, not a placeholder string.
- **No gimmicks.** Motion only explains a spatial relationship or a state change. See `DESIGN.md › Don'ts`. If unsure whether something is a gimmick, it is: leave it out and ask.
- **Tokens only.** No raw hex outside `src/styles/tokens.css`.
- **New dependencies** go through the `pick-ui-library` skill first.
- **Verify visually** with the Playwright MCP at 390 / 768 / 1440 in light and dark before calling UI work done.
- **Motion components are `m.*`, never `motion.*`.** The app runs under a strict `LazyMotion` (features load after first paint) and `motion.*` throws. Animate motion values with `animateValue` from `src/lib/animate.ts`, not `animate`.
- **Lab is private.** The repo is public. Lab tools (`src/lab/<slug>/`, `content/lab.json`) are gitignored and dev-only; never commit them or make them reachable in production. A tool's dev fixtures live in its own folder.
- **zod stays out of the browser.** `content/*.json` is validated by the `content` plugin in `vite.config.ts`; client code imports schema types only.
