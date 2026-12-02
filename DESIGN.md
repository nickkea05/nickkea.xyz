# DESIGN.md

Neutral, swappable foundation. Nothing here is the brand. Source of truth for values is `src/styles/tokens.css` and `src/lib/motion.ts`; this file records roles and intent.

## Tokens

- **Color roles:** `--bg`, `--surface-1`, `--surface-2`, `--fg`, `--fg-secondary`, `--fg-tertiary`, `--separator` (semi-transparent hairline), `--accent` (blue; link text and the current-section underline, nothing else), `--reserved-heritage` (unused slot for a later golf layer).
- Color is almost absent. Type and space carry hierarchy.
- **Materials:** `--material-thin`, `--material-regular`, `--material-thick`. Translucent + `backdrop-filter: blur() saturate()`, 0.5px inner highlight, soft layered shadow. Only on surfaces floating above others (layers, palette, menus). Solid fallback when `backdrop-filter` is unsupported or `prefers-reduced-transparency: reduce`.
- **Radii:** `--r-sm 10px`, `--r-md 16px`, `--r-lg 28px`, `--r-pill 999px` (utilities `rounded-sm|md|lg|pill`). Where `corner-shape: squircle` is supported, every corner is a squircle and the three radii scale ×1.6 so they read the same size as the round fallback; pills stay round. Nested radius = outer radius minus padding.
- **Spacing:** 4px base (Tailwind's `--spacing`), generous. Page gutter `--gutter`, reading measure `--measure` (65ch). Fewer things per screen than feels comfortable.
- **Hairlines:** `hairline-t` / `hairline-b` utilities (0.5px on 2x screens, 1px otherwise), never a solid border.
- Tailwind's default palette, type scale, radii and fonts are removed; only the role tokens exist as utilities.
- Light and dark are both first-class. System preference by default, manual override stored in `localStorage.theme`, resolved before first paint by the inline script in `index.html`. Theme changes cross-fade via the View Transitions API. Hook: `useTheme()` in `src/lib/theme.ts`.

## Type

- `--font-sans` Geist Variable, `--font-mono` Geist Mono Variable, self-hosted via `@fontsource-variable`, system fallbacks behind them.
- `--font-display` Bricolage Grotesque Variable (opsz axis), as `font-display`, only on names and titles: the about name, page headings, featured work and post titles. Body, UI and small titles stay Geist.
- Link-preview cards (`build/og-card.ts`) use static Geist and Bricolage `.woff` files from `@fontsource`, since Satori can't read woff2.
- Named roles mirroring Apple text styles, as utilities `text-display` … `text-caption`. Each sets size, leading, tracking and weight together:

| Role     | Size            | Leading | Tracking | Weight |
| -------- | --------------- | ------- | -------- | ------ |
| display  | 40 → 72px fluid | 1.02    | -0.035em | 600    |
| title-1  | 30 → 44px fluid | 1.08    | -0.028em | 600    |
| title-2  | 22 → 28px fluid | 1.2     | -0.02em  | 600    |
| headline | 17px            | 1.4     | -0.01em  | 600    |
| body     | 16px            | 1.6     | 0        | 400    |
| callout  | 15px            | 1.5     | 0        | 400    |
| footnote | 13px            | 1.4     | 0.006em  | 400    |
| caption  | 12px            | 1.35    | 0.014em  | 500    |

- Display sizes: negative tracking, `-0.02em` to `-0.035em`. Small sizes: slight positive tracking.
- Body 16px, max measure 65ch. `tabular-nums` wherever numbers align.
- Hierarchy from weight and color (`fg` / `fg-secondary` / `fg-tertiary`), not boxes and borders.

## Structure

- A regular website: persistent header (name home, nav: about · work · writing · lab), one page at a time, document scroll, footer with contact links, theme and ⌘K. No sheets, panels, scrims or receding pages.
- `/` is the about page; its body is `content/about.md` (subset in `src/lib/prose.tsx`: paragraphs, held line breaks, `##`, `>`, `-`, `---`, `**`/`*`/`` ` ``/links).
- URLs still nest (`/writing/:slug`); entries show `← section` above the title, Escape goes up a level, and back restores scroll and focus.
- Email links open Outlook on the web addressed to `links.email` (`composeUrl()` in `src/lib/platform.ts`); the palette also offers copy email.

## Motion

- Presets in `src/lib/motion.ts` (`bounce` 0 = critically damped, `visualDuration` = when it appears to land):
  - `spring.default` 0.3s, bounce 0: most state changes, and a page arriving (10px rise + fade, `pageSpring()`).
  - `spring.responsive` 0.22s, bounce 0: presses, and anything the keyboard drove.
  - `spring.gentle` 0.42s and `spring.momentum` 0.36s / bounce 0.14: kept for future gesture work; nothing uses them now.
- The header underline moves between nav items (`layoutId="nav-current"`): the one motion in the chrome, because it shows where you went.
- CSS curves: `--ease-out`, `--ease-in-out`, `--ease-drawer` (also Tailwind `ease-out` etc.).
- UI responses under 300ms. Enter is ease-out, never ease-in.
- Movement animates only `transform`, `opacity`, `filter`. Never `transition: all`. Quiet hover color shifts are the only exception.
- Reduced motion: opacity only.
- Keyboard-driven changes are faster or instant (`viaKeyboard()` in `src/lib/input-modality.ts`): pages arrive on `spring.responsive` instead of `spring.default` (`pageSpring()`), and the nav underline, palette, theme switch and segmented control snap. Someone using the keyboard is moving fast; motion they triggered with a key shouldn't make them wait.
- Pressables use the `pressable` utility: `scale(0.97)` within 80ms of press, 160ms ease-out release, 150ms color shift. Tailwind's `hover:` only fires on `(hover: hover)` devices; hover is a color shift, never movement.

## Skill conflicts

`apple-design` governs. Logged conflicts and how they were resolved:

- **Font:** `apple-design` says default to the system font; the spec names Geist as a placeholder. Geist is loaded as the placeholder with the system stack as fallback, so swapping it out later is a one-line token change.
- **Command palette motion:** `emil-design-eng` says keyboard-opened palettes should not animate; the spec asks for scale-from-0.96 + fade. Resolved: a 150ms scale + fade on enter only when opened by pointer (the `⌘ K` button); ⌘K / Ctrl+K opens it instantly. No exit animation, so whatever the palette opens takes focus the instant it closes. Selected actions run after the close completes.

- **Cadi growth dashboard (`src/lab/growth/`):** a card grid of metrics, which Don'ts rules out as a "bento dashboard". Resolved: it's allowed for this one tool because the data is the point, styled as a calm big-tech analytics page (site fonts, both themes, one colour per metric from the `[data-growth]` tokens, a faint fill under area charts). No status dots, nothing animates on its own, and the rest of the site keeps every rule.

## Taste rules

<!-- Filled by the learn-taste skill. Only rules the owner expressed. -->

## Don'ts

Motion is allowed only when it explains a spatial relationship or a state change (where something came from, where it went, what changed). Never:

- marquees, tickers, auto-scrolling or looping ambient animation
- live clocks, "currently playing", status dots, or any widget that exists to look alive
- custom cursors, cursor-follow spotlights, magnetic buttons
- typewriter / scramble / glitch text, blinking cursors
- grain, noise, scanlines, gradient blobs, glow, particles, 3D heroes, WebGL backgrounds
- scroll-jacking, parallax for decoration, scroll-triggered fade-in on every block
- bento-grid dashboards of widgets
- emoji or decorative icons as filler

If you are unsure whether something is a gimmick, it is. Leave it out and ask.
