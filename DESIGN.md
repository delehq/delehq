---
name: Dele portfolio and admin
description: Unified Obsidian & Brushed Titanium dark developer system for the DeleDev portfolio, admin dashboard, and Business Development operations.
colors:
  obsidian-canvas: "#0d0e11"
  obsidian-sidebar: "#12141a"
  carbon-surface: "#15171c"
  gunmetal-band: "#1c2028"
  titanium-contact: "#14161c"
  elevated-surface: "#222630"
  platinum-accent: "#d6dce6"
  silver-highlight: "#e2e8f0"
  primary-ink: "#f4f6fa"
  muted-ink: "#9ea6b4"
  bd-line: "rgba(255, 255, 255, 0.1)"
  bd-green: "#34d399"
  bd-green-surface: "rgba(52, 211, 153, 0.12)"
  bd-warning-bg: "rgba(251, 191, 36, 0.12)"
  bd-warning-ink: "#fcd34d"
  bd-danger-bg: "rgba(248, 113, 113, 0.14)"
  bd-danger-ink: "#fca5a5"
  bd-success-bg: "rgba(52, 211, 153, 0.14)"
  bd-success-ink: "#6ee7b7"
  brand-red: "#eb4d6d"
typography:
  admin-headline:
    fontFamily: "Geist, Archivo, sans-serif"
    fontSize: "28px"
    fontWeight: 600
  admin-body:
    fontFamily: "Geist, Archivo, sans-serif"
    fontSize: "14px"
  bd-headline:
    fontFamily: "Geist, Archivo, sans-serif"
    fontSize: "clamp(25px, 2.4vw, 34px)"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.035em"
  bd-title:
    fontFamily: "Geist, Archivo, sans-serif"
    fontSize: "18px"
    fontWeight: 650
    letterSpacing: "-0.015em"
  bd-body:
    fontFamily: "Geist, Archivo, sans-serif"
    fontSize: "14px"
    lineHeight: 1.55
  bd-label:
    fontFamily: "Geist, Archivo, sans-serif"
    fontSize: "12px"
    fontWeight: 550
  bd-metric:
    fontFamily: "Geist, Archivo, sans-serif"
    fontSize: "23px"
    fontWeight: 600
    letterSpacing: "-0.025em"
rounded:
  badge: "5px"
  field: "6px"
  action: "7px"
  control: "8px"
  panel: "12px"
  admin-panel: "16px"
spacing:
  compact: "8px"
  standard: "16px"
  compact-panel: "18px"
  admin-panel: "20px"
  bd-panel: "23px"
  section: "24px"
  main-tablet: "32px"
components:
  button-admin:
    backgroundColor: "{colors.platinum-accent}"
    textColor: "{colors.obsidian-canvas}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
  button-bd-primary:
    backgroundColor: "{colors.platinum-accent}"
    textColor: "{colors.obsidian-canvas}"
    rounded: "{rounded.action}"
    padding: "8px 13px"
  button-bd-secondary:
    backgroundColor: "{colors.gunmetal-band}"
    textColor: "{colors.primary-ink}"
    rounded: "{rounded.action}"
    padding: "8px 13px"
  button-bd-stop:
    backgroundColor: "{colors.bd-danger-bg}"
    textColor: "{colors.bd-danger-ink}"
    rounded: "{rounded.action}"
    padding: "8px 13px"
  input-bd:
    backgroundColor: "{colors.obsidian-canvas}"
    textColor: "{colors.primary-ink}"
    rounded: "{rounded.field}"
    padding: "9px 10px"
    typography: "{typography.bd-body}"
  badge-bd:
    rounded: "{rounded.badge}"
    padding: "3px 8px"
  card-admin:
    backgroundColor: "{colors.carbon-surface}"
    rounded: "{rounded.admin-panel}"
    padding: "{spacing.admin-panel}"
  panel-bd:
    backgroundColor: "{colors.carbon-surface}"
    textColor: "{colors.primary-ink}"
    rounded: "{rounded.panel}"
    padding: "{spacing.bd-panel}"
---

# Design System: Dele portfolio and admin

## Overview

**Creative North Star: "Obsidian & Brushed Titanium"**

Both the public DeleDev portfolio (`app/(site)/**`, scoped under `.cinema-shell`) and the protected Admin Dashboard & Business Development workspace (`app/admin/**`, scoped under `.admin-shell`) share the same dark developer Obsidian & Brushed Titanium visual system (`#0d0e11` pitch matte obsidian canvas, `#15171c` dark carbon work surfaces, `#1c2028` brushed gunmetal-titanium panels/controls, `#d6dce6` brushed platinum primary actions with `#0d0e11` ink, and `#f4f6fa` crisp light typography).

Business Development preserves its exact layout, responsive breakpoints, and operational status clarity in dark mode using high-contrast translucent status pills and banners (emerald for confirmed/ready, amber for paused/simulation/held, soft rose/red for stopped/errors/emergency actions). Status treatments communicate the actual state of work; they do not imply that provider accounts, a worker or production communication are ready.

**Key Characteristics:**

- Unified `Geist` + `Geist Mono` + `Unbounded` (display) typography across the public site and admin workspace.
- Pitch obsidian ground (`#0d0e11`) with dark carbon work panels (`#15171c`), hairline `rgba(255,255,255,0.10)` borders, and platinum primary controls (`#d6dce6` fill with `#0d0e11` ink).
- Compact native controls and readable records, with local scrolling for wide tables and section navigation.
- Text labels alongside operational status color.

Scope: shared tokens come from `app/globals.css` and `app/layout.tsx`. The public portfolio (`app/(site)/**` and `components/site/**`) runs in `.cinema-shell` with full-viewport stacking project showcases, a 3D isometric engineering architecture diagram, a top-right scroll-spy floating nav + drawer, animated 4-step wireframe contact wizard, and a dark obsidian-steel starry horizon footer. The admin workspace (`app/admin/**` and `components/admin/**`) runs in `.admin-shell` with a sticky `#12141a` sidebar (with active route highlight and live-site shortcut), dark carbon CRUD panels/editors, and the scoped Obsidian & Brushed Titanium Business Development CSS (`business-development.css`).

## Colors

The shared palette is warm and neutral; Business Development adds muted status colors within its own boundary. Frontmatter values are normative. The sidecar's generated tonal ramps are panel swatches, not additional application tokens.

### Primary

- **Black** is the shared text and admin action color. **Cream** supplies the public page ground and reversed action text.
- **Brand red** remains the existing global accent. It is distinct from the darker Business Development danger color.
- **Operational green** (`bd-green`) marks Business Development primary actions, active section navigation, links, focus and checkboxes. **Pale operational green** (`bd-green-light`) carries the weekly-meeting summary.

### Secondary

- **Warm warning** (`bd-warning-bg` / `bd-warning-ink`) carries simulation, paused or held communication and advisory messages.
- **Muted danger** (`bd-danger-bg` / `bd-danger-ink`) carries errors and the stopped banner. **Stop red** (`bd-red`) identifies the emergency action.
- **Confirmed green** (`bd-success-bg` / `bd-success-ink`) carries successful notices and qualified, delivered or confirmed badges. Neutral/pending badges remain warm and subdued.

### Neutral

- **Admin shell** sits behind **white** panels and sidebar.
- **Business Development ink**, **muted text** and **line** separate primary copy, supporting facts and dividers. Existing admin pages instead use shared black with opacity variants for supporting text and borders; preserve that distinction.

**The Status Text Rule.** Pair status color with a visible state label. A green accent or a recent heartbeat does not establish production readiness.

## Typography

**Display and Body Font:** Archivo, loaded by `next/font/google` into `--font-archivo-sans`, with a sans-serif fallback. The global `clash` alias currently resolves to the same family; no separate Clash font is installed. There is no separate mono face in the documented admin surface.

### Hierarchy

- **Admin headline:** the established page-title role. Admin navigation and ordinary actions use compact body-sized text, with medium weight for emphasis.
- **Business Development headline:** fluid on larger screens, then fixed at 26px below 580px. Section headings use the title role; subheadings are 15px at weight 600.
- **Body:** the Business Development base role is the frontmatter body token. Supporting descriptions are generally 13px, fields inherit body text, and paragraphs stop at 75ch. Message bodies preserve line breaks and wrap long strings.
- **Label:** Business Development form labels and actions use 12px text; table headings, metadata and small helpers generally use 11px, while badges use 10px. The existing admin fields use 15px text and 14px labels.
- **Metrics:** use tabular numerals. Metric size becomes 20px at the 810px layout adjustment, then returns to 23px below 580px; do not assume a monotonic fluid type scale.

**The One Family Rule.** Extend the inherited Archivo hierarchy before adding another typeface.

## Layout

The protected admin fills the viewport. Its main area scrolls vertically, clips page-wide horizontal overflow and uses 20px padding, increasing to 32px at the 810px tablet breakpoint. The white sidebar is a sticky 220px column from that breakpoint; below it, a mobile header opens a fixed 260px drawer with a dark translucent overlay. The global desktop breakpoint is 1280px.

Business Development centers within a 1500px maximum width. Its default overview columns use a 1.6:1 ratio with a 280px minimum secondary column and a 22px gap. White panels have 23px padding and a 22px bottom margin. Metrics use six columns by default, four at 1200px or below, three at 810px or below, and two at 580px or below.

At 1200px or below, the header stacks and settings become one column. At 810px or below, overview columns stack, panel padding becomes 18px, and the weekly summary is followed by attention needs, metrics, then operating health. This ordering is specific to the Business Development overview. The section navigation scrolls horizontally within its own strip.

The conversation area has a 290px thread rail and a flexible message area, with a 580px minimum height. At 810px or below the rail becomes 220px. At 580px or below it stacks above the conversation, limits the list to 250px with local vertical scrolling, and reduces message-area padding to 16px. Filters wrap and two-column form groups become one column. Tables retain their columns inside a local overflow container.

The Business Development CSS uses inclusive `max-width` adjustments at 810px while the shell's tablet layout begins at 810px; preserve this observed overlap unless deliberately changing both owners.

## Elevation & Depth

The documented admin and Business Development surface use white fills, pale tints and one-pixel borders for separation. They do not use panel shadows. The mobile sidebar overlay provides modal depth, with the overlay at z-index 40 and drawer at 50. Do not turn flat working panels into floating dashboard tiles.

## Shapes

The existing admin favors gently rounded controls and more rounded panels. Business Development uses the smaller badge, field and action radii, with 12px panels. Conversation messages use a 9px radius; status dots are circular. Borders stay fine and quiet. Radius differences are observed component choices, not a single radius to normalize globally.

## Components

### Buttons

Existing admin add actions use black with cream text, 8px corners and 8px by 16px padding. Business Development actions are compact bordered controls with a 38px minimum height, 7px corners and 8px by 13px padding; below 580px their text becomes 11px and horizontal padding becomes 10px. The green primary darkens on hover. Secondary actions gain a pale neutral fill; the red stop action gains a pale red fill. Text actions underline on hover. Icon-only refresh retains an accessible name.

Business Development controls transition background and text color over 150ms. Its focus-visible outline is 2px operational green with a 3px offset. Disabled controls use 0.55 opacity and buttons have a disallowed cursor; busy mutations disable applicable actions.

### Chips

Status badges use compact semibold text, 5px corners and 3px by 8px padding. Their text names the state. Pending/general statuses are warm neutral; confirmed/succeeded/delivered/qualified/ready states use green; dead/unknown/bounced/unsubscribed/emergency states use red. Do not treat every pipeline stage as success.

### Cards / Containers

Existing dashboard cards use white fill, a shared-black opacity border, 16px corners and 20px padding. Business Development panels use white fill, the scoped line color and 12px corners. Both remain flat. The weekly summary is a pale green horizontal panel that wraps on smaller screens; it is not a global card replacement.

### Inputs / Fields

Existing admin fields use white fill, a shared-black opacity border, 8px corners and 10px by 16px padding; focus strengthens the border. Business Development fields use a muted green-gray border, 6px corners and 9px by 10px padding, with the common focus-visible outline. Labels are visible above fields, helper copy sits below, and errors appear in an alert with retry text where applicable. The initial workspace and selected-thread loading states have explicit text; empty states explain what will appear.

### Navigation

The admin sidebar uses 14px medium text with black opacity for secondary emphasis; hover introduces a pale black tint and full black text. Its current implementation does not mark an active route. The drawer moves over 300ms. Business Development's local section navigation uses 13px text and a green bottom border plus green text for the current section; it remains locally scrollable.

### Operational state and conversations

The persistent mode banner distinguishes stopped, paused, simulation, production held and production running. Error alerts use `role="alert"`; saved notices and initial loading use status text. Selected conversations receive a pale green row. Incoming and outgoing messages have different pale fills, visible metadata and wrapped content. Changing threads clears the previous history while the selected history loads. Takeover pauses that conversation; emergency stop and clearing its setting remain separate controls.

## Do's and Don'ts

### Do:

- **Do** inherit Archivo and the existing light admin shell.
- **Do** keep scoped Business Development status colors distinct from the global brand accent.
- **Do** keep visible labels for operating states, unknown facts and disabled or pending work.
- **Do** use local scrolling for wide tables and section navigation while keeping actions reachable on phones.
- **Do** preserve the surface contract for Business Development composition and interaction priorities.

### Don't:

- **Don't** promote the Business Development green palette or overview ordering into a redesign of the public portfolio.
- **Don't** replace quiet panel borders with decorative shadows or fabricated analytics.
- **Don't** imply production readiness through color, simulated records or a heartbeat alone.
- **Don't** add a typeface, raster asset or new visual identity without an explicit design decision.
