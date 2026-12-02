# SPEC.md: Personal Site v0 (Groundwork)

> Paste this file into the repo root and tell Cursor: "Read SPEC.md and execute Phase 0 through Phase 5 in order. Stop at the end of each phase, run the checks listed, and report."

## 0. What this is (read first, agent)

You are building the **UI foundation** for a personal site. It is not a portfolio or a resume. It is a personal **workbench**: a place where the owner publishes writing, hosts small tools, and keeps things he's into. Some areas face the public, others are scratch space.

**What this build is NOT:**
- Not the brand. No logo, no final palette, no final fonts, no copy. Everything brand-related is a token or a config value with a placeholder.
- Not content. **Do not invent projects, bios, posts, quotes, stats, tools, or testimonials.** Every content file ships empty. Every surface must look intentional when empty.
- Not a template. No top nav bar with Home / About / Projects / Contact. No hero with "Hi, I'm X." No stack of full-width sections you scroll through.
- **Not gimmicky.** The quality comes from typography, spacing, depth and physics, not from effects.

**What it IS:** an advanced, Apple-grade, tech-forward shell. It should feel like a first-party OS app: quiet, precise, physically convincing. The structure is unconventional because of how surfaces relate in space, not because of tricks.

## 1. Design direction

### 1.1 The feel
- **Apple-level craft** is the bar. Study how iOS / visionOS / macOS handle hierarchy, materials, and motion: translucent materials, layered depth, interruptible springs, type that does the heavy lifting.
- **Tech-forward through restraint.** It should read as advanced because everything is exact (alignment, timing, optical spacing), not because it shows off.
- **Crypto-app smoothness** (Phantom, Fomo, Novig) shows up only as *feel*: soft generous radii, springs with mass, satisfying presses, sheets that track the finger. No crypto motifs, no price data, no trading UI patterns.
- **Designer-house prestige** (Margiela, Acne, Stone Island, Aesop) shows up as editorial confidence: lots of negative space, a strict typographic system, few elements per screen, nothing explaining itself.
- **Golf pedigree** is a later brand layer. Leave a reserved token slot for it and nothing more.

### 1.2 Anti-gimmick rules (hard rules, put them in `.cursor/rules/ui.mdc`)
Motion is allowed **only** when it explains a spatial relationship or a state change (where something came from, where it went, what changed). Therefore, never:
- marquees, tickers, auto-scrolling or looping ambient animation
- live clocks, "currently playing", status dots, or any widget that exists to look alive
- custom cursors, cursor-follow spotlights, magnetic buttons
- typewriter / scramble / glitch text, blinking cursors
- grain, noise, scanlines, gradient blobs, glow, particles, 3D heroes, WebGL backgrounds
- scroll-jacking, parallax for decoration, scroll-triggered fade-in on every block
- bento-grid dashboards of widgets
- emoji or decorative icons as filler

If you are unsure whether something is a gimmick, it is. Leave it out and ask.

### 1.3 Taste references (for calibration only, do not copy)
apple.com product pages (pacing and type), the iOS Settings / Photos / Music apps (layering and sheets), visionOS materials, linear.app, emilkowal.ski, rauno.me, paco.me.

## 2. Stack

- **Vite + React 19 + TypeScript**, npm
- **React Router** (data router, lazy routes)
- **Tailwind CSS v4** (CSS-first, `@theme` tokens)
- **motion** (`motion/react`) for springs, layout and shared-element animation. Plain CSS transitions for simple hover/press.
- **base-ui** for accessible unstyled primitives
- **cmdk** for the command palette
- **Vaul** for mobile sheets
- **Sonner** for toasts
- **zod** for validating content JSON
- **fast-xml-parser** + **DOMPurify** for the Substack reader
- Dev: ESLint (flat), Prettier, `@playwright/test`

Before adding *any* dependency not listed, invoke the `pick-ui-library` skill.

## 3. Phase 0: Tooling, skills, MCP

### 3.1 Scaffold
```bash
npm create vite@latest . -- --template react-ts
npm install
```

### 3.2 Install Emil Kowalski's UI skills (required)
```bash
npx skills@latest add emilkowalski/skills -a cursor
```
Choose **Copy** if prompted. Confirm where they landed (`.cursor/skills/` or `.agents/skills/`) and list them back. Copy `ui-cheatsheet.md` and `performance-cheatsheet.md` from that repo into `docs/` and treat them as hard rules.

| When | Skill |
| --- | --- |
| Always, while writing UI | `emil-design-eng`, `apple-design` |
| Building any animation | `animate` |
| Several elements moving together (layer push/pop) | `choreograph` |
| Drag / swipe / sheets | `gestures` |
| After each phase | `find-animation-opportunities`, then `remove-animations` |
| Mobile pass | `mobile-native` |
| Frame drops | `animation-performance` |
| Before installing a library (manual) | `pick-ui-library` |
| End of each phase (manual) | `review-animations`, `break-ui` |
| Exploring alternatives for one component (manual) | `prototype` |
| End of session (manual) | `learn-taste` (writes rules to `DESIGN.md`) |
| Unsure which applies (manual) | `ask-emil` |

`apple-design` is the governing skill for this project. When it and another skill disagree, follow `apple-design` and note the conflict.

### 3.3 MCP servers: `.cursor/mcp.json`
```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    },
    "context7": {
      "url": "https://mcp.context7.com/mcp"
    }
  }
}
```
- **Playwright MCP**: after every visual change, open localhost and screenshot at 390 / 768 / 1440 widths in both themes. Look at the screenshots before calling anything done.
- **Context7**: pull current docs for Tailwind v4, motion, base-ui, React Router, Vaul before writing code against them.
- **Figma MCP (optional, later)**: only once a brand file exists.

### 3.4 Agent memory files
- `AGENTS.md`: short. Points to `SPEC.md`, `DESIGN.md`, `docs/*-cheatsheet.md`. States the no-invented-content and anti-gimmick rules.
- `DESIGN.md`: `## Tokens`, `## Type`, `## Motion`, `## Taste rules` (empty, filled by `learn-taste`), `## Don'ts` (seed with section 1.2).
- `.cursor/rules/ui.mdc` (alwaysApply): no invented content, anti-gimmick list, tokens only (no raw hex), no `transition: all`, animate only `transform` / `opacity` / `filter`, respect `prefers-reduced-motion`, verify with Playwright.

## 4. Phase 1: Structure and config

```
/content              # ships EMPTY
  site.json           # identity + links (placeholders)
  writing.json        # pins / hides for Substack posts
  lab.json            # registry of hosted tools
  collection.json     # things he's into, any domain
/src
  /app                # router, providers, layer stack
  /components/ui      # primitives on base-ui (Button, Sheet, Label, List, Row)
  /components/shell   # LayerStack, CommandPalette, ThemeSwitch
  /routes
  /lab                # hosted tools, one folder each, lazy loaded
    /_template        # hidden scaffold
  /lib                # loaders, zod schemas, substack, motion presets
  /styles             # tokens.css, base.css, fonts
/docs
/tests/visual
```

### `content/site.json`
```json
{
  "name": "",
  "tagline": "",
  "links": { "substack": "", "x": "", "github": "", "email": "" },
  "labels": {
    "writing": "writing",
    "lab": "lab",
    "collection": "collection",
    "contact": "contact"
  }
}
```
All section names come from `labels`, never hard-coded.

### Other content files
Each is `{ "items": [] }` with a rich zod schema in `src/lib/schemas.ts` (title, slug, tags, date, status, visibility, url, media, note) so content can be added without refactors.

**Visibility** on every item: `"public" | "unlisted" | "draft"`.
- `public`: listed everywhere.
- `unlisted`: reachable by direct URL only, never listed, never in sitemap. Obscurity, not security.
- `draft`: renders only in `npm run dev`.

### Scripts
`dev`, `build`, `preview`, `typecheck`, `lint`, `format`, `test:visual`.

### vite.config.ts
- Alias `@/` → `src/`
- Dev proxy `/api/substack` → the feed URL from `site.json`. Leave `TODO(deploy)`: production needs a small serverless function or build-time fetch.

## 5. Phase 2: Design system (neutral, swappable)

`src/styles/tokens.css` via Tailwind v4 `@theme`. Name by role.

**Themes:** light and dark, both first-class, following system preference by default with a manual override. No flash on load.

**Color roles:** `--bg`, `--surface-1`, `--surface-2`, `--fg`, `--fg-secondary`, `--fg-tertiary`, `--separator` (semi-transparent hairline), `--accent` (one, placeholder), `--reserved-heritage` (unused slot for the later golf layer). Mostly neutral. Color is almost absent; type and space carry hierarchy.

**Materials (Apple-style):** `--material-thin`, `--material-regular`, `--material-thick`: translucent backgrounds with `backdrop-filter: blur() saturate()`, a 0.5px inner highlight, and a soft layered shadow. Used only on surfaces that float above others (layers, palette, menus). Fallback to solid surface when `backdrop-filter` is unsupported or `prefers-reduced-transparency` is set.

**Type** (placeholders: `--font-sans` Geist or Inter, `--font-mono` Geist Mono; swap later):
- A strict scale with named roles: `display`, `title-1`, `title-2`, `headline`, `body`, `callout`, `footnote`, `caption`. Mirror Apple's text-style approach.
- Display sizes get negative tracking (about `-0.02em` to `-0.035em`), small sizes get slight positive tracking.
- Body 16px, 65ch max measure. `tabular-nums` wherever numbers align.
- Hierarchy comes from weight and color (`fg` / `fg-secondary` / `fg-tertiary`), not boxes and borders.

**Shape:** continuous-feeling radii. `--r-sm 10px`, `--r-md 16px`, `--r-lg 28px`, `--r-pill 999px`. Use `corner-shape: squircle` where supported, normal radius as fallback. Nested radius = outer minus padding.

**Spacing:** 4px base, generous. Fewer things per screen than feels comfortable.

**Motion presets** (`src/lib/motion.ts`): `spring.default` (critically damped feel), `spring.responsive` (for presses and drags), `spring.gentle` (for large layer moves). All interruptible. UI responses under 300ms. Enter is ease-out, never ease-in. Reduced motion: opacity only.

## 6. Phase 3: The structure (where the non-standard part lives)

### 6.1 The model: layers, not pages
The site is a **stack of surfaces in depth**, the way iOS stacks sheets. There is no page-to-page navigation in the usual sense.

- **Base layer: the Index.** One calm, typographic screen. The owner's name (from `site.json`, empty → nothing renders, no placeholder text), then the section labels set large in the type system as the primary interface. Under each label, its public entries are listed as quiet rows (title, date or status in `fg-tertiary`). Sections with no entries show only their label, dimmed to `fg-tertiary`, still selectable. This screen is the navigation, so there is no nav bar.
- **Opening anything pushes a layer.** Selecting a section or entry raises a new surface from where it was selected (shared `layoutId` from the row to the layer header). The layer beneath **recedes**: scales to ~0.94, dims slightly, rounds its corners, exactly like an iOS card stack. Opening an entry from inside a section pushes another layer on top.
- **Closing pops.** Escape, the back gesture, a drag down on the layer handle (velocity aware, rubber-banded, can be caught mid-flight), or clicking the receded layer behind. The underlying layer springs back to full size.
- **URLs stay real.** Every layer state maps to a URL (`/writing`, `/writing/:slug`, `/lab/:slug`), so deep links open the full stack (Index receded behind the target). Browser back/forward pop and push identically.
- **Desktop vs mobile:** on desktop, layers are wide centered panels with the receded stack visible at the edges. On mobile they are full-height Vaul sheets with a grabber.

Build the LayerStack first and get it perfect. It is the signature of the whole site. Use `choreograph` for push/pop and `gestures` for drag dismissal.

### 6.2 Command palette
⌘K / Ctrl+K opens a `material-thick` palette (Spotlight-like) to jump to any section, entry, tool or link, and run actions (theme, copy email). It is a utility, so keep it plain: no animated decorations, simple scale-from-0.96 + fade on enter.

### 6.3 Global feel
- Pressables: subtle `scale(0.97)` on active, spring release.
- Hover states only on `(hover: hover)` devices, and quiet (color shift, not movement).
- Focus rings are designed, token-based, always visible for keyboard users.
- Sonner toasts for confirmations like "copied".

## 7. Phase 4: Layers (empty-state-first)

### 7.1 Writing (Substack)
- Feed from `links.substack` + `/feed`, via `/api/substack`, parsed with fast-xml-parser.
- Section layer: editorial list, generous spacing, title in `title-2`, date and read time in `footnote` / `fg-tertiary`. No cards, no thumbnails unless a post has a cover image.
- Entry layer: **read in-app** from `content:encoded`, sanitized with DOMPurify, set in a proper reader (65ch, generous leading, styled blockquotes/figures, images can break the measure). End with a plain "read on substack" link and subscribe link. Truncated / paywalled posts end with a clean handoff to Substack.
- `writing.json` pins or hides posts by slug.
- No feed set → the section shows its label and nothing else in the Index, and the layer shows a single line in `fg-tertiary`. No console errors.

### 7.2 Lab (hosted tools)
- **Private and dev-only.** Lab holds personal tools. It exists only in `npm run dev`: production builds drop its routes, code and pages (`LAB_ENABLED` in `src/lib/sections.ts`). `src/lab/<slug>/` and `content/lab.json` are gitignored; only `_template` and `registry.ts` are public. A missing `lab.json` means an empty lab.
- Each tool is a self-contained React module in `src/lab/<slug>/`, registered in `lab.json` (slug, title, description, tags, status `live | wip | archived`, visibility, `fullscreen`).
- Section layer: a clean grouped list in the style of iOS Settings (title, one-line description, status in `fg-tertiary`).
- Entry layer: lazy-loads the tool inside the layer, with a minimal header (title, copy link, expand). `fullscreen: true` tools expand the layer to fill the viewport.
- Ship `_template` as `draft` with a README: how to add a tool in three steps. Ship no real tools.

### 7.3 Collection
- Things he's into, any domain, from `collection.json` (title, tag, optional image, optional link, optional note).
- Section layer: either a typographic list or an image grid when items have images. Filter by tag with a segmented control (Apple-style, sliding selection).
- Empty → label only.

### 7.4 Contact
Rendered inline in the Index as its links (only those with values), with copy-to-clipboard on email. No layer, no form.

### 7.5 `/__fixtures` (dev only)
Renders the Index and every layer with worst-case fake data for the `break-ui` skill (very long titles, 0 / 1 / 200 items, missing images, long tag names). Data lives only in `src/lib/__fixtures__.ts`, never in `/content`, excluded from production builds.

## 8. Phase 5: Quality gates

Report results for all of these:

1. `npm run typecheck && npm run lint && npm run build` pass.
2. `npm run dev` on `localhost:5173`, zero console errors or warnings, with all content empty.
3. Playwright screenshots: Index, each section layer, a nested entry layer (stack of 3), mid-drag dismissal, ⌘K open, at 390 / 768 / 1440, light + dark. Review every one.
4. `review-animations` pass on LayerStack push/pop, drag dismiss, palette, segmented control. Fix everything flagged.
5. Anti-gimmick audit: walk section 1.2 line by line against the build. Then run `remove-animations`.
6. `break-ui` pass on `/__fixtures`.
7. `mobile-native` pass (100vh, safe areas, tap highlight, input zoom, sticky hover).
8. Performance: Lighthouse performance ≥ 95 on `/` (production preview), no layout-property animation, initial JS under ~150kb gzip (reader, lab tools lazy).
9. Keyboard: everything reachable, Escape pops layers, focus is trapped in the top layer and restored on pop.
10. Grep: no raw hex outside `tokens.css`, no `transition: all`, no invented copy in `/content`.
11. Finish with `learn-taste`.

## 9. Out of scope for v0
Branding, logo, real copy, real tools, analytics, deployment, auth, CMS, signup forms beyond linking to Substack.
