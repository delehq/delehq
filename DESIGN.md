---
name: Dele portfolio and admin
description: The incumbent Archivo and neutral admin system, extended for Business Development operations.
colors:
  cream: "#faf7f3"
  black: "#111111"
  brand-red: "#eb4d6d"
  admin-shell: "#f5f5f4"
  white: "#fff"
  bd-ink: "#171917"
  bd-muted: "#555e58"
  bd-line: "#dce1dd"
  bd-green: "#1d5b43"
  bd-green-light: "#e9f3ed"
  bd-red: "#9a2727"
  bd-warning-bg: "#f5edda"
  bd-warning-ink: "#624512"
  bd-danger-bg: "#f8e9e9"
  bd-danger-ink: "#802222"
  bd-success-bg: "#e6f2ea"
  bd-success-ink: "#22553a"
typography:
  admin-headline:
    fontFamily: "Archivo, sans-serif"
    fontSize: "28px"
    fontWeight: 600
  admin-body:
    fontFamily: "Archivo, sans-serif"
    fontSize: "14px"
  bd-headline:
    fontFamily: "Archivo, sans-serif"
    fontSize: "clamp(25px, 2.4vw, 34px)"
    fontWeight: 650
    lineHeight: 1.2
    letterSpacing: "-0.035em"
  bd-title:
    fontFamily: "Archivo, sans-serif"
    fontSize: "18px"
    fontWeight: 650
    letterSpacing: "-0.015em"
  bd-body:
    fontFamily: "Archivo, sans-serif"
    fontSize: "14px"
    lineHeight: 1.55
  bd-label:
    fontFamily: "Archivo, sans-serif"
    fontSize: "12px"
    fontWeight: 550
  bd-metric:
    fontFamily: "Archivo, sans-serif"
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
    backgroundColor: "{colors.black}"
    textColor: "{colors.cream}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
  button-bd-primary:
    backgroundColor: "{colors.bd-green}"
    textColor: "{colors.white}"
    rounded: "{rounded.action}"
    padding: "8px 13px"
  button-bd-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.bd-ink}"
    rounded: "{rounded.action}"
    padding: "8px 13px"
  button-bd-stop:
    backgroundColor: "{colors.white}"
    textColor: "{colors.bd-red}"
    rounded: "{rounded.action}"
    padding: "8px 13px"
  input-bd:
    backgroundColor: "{colors.white}"
    textColor: "{colors.bd-ink}"
    rounded: "{rounded.field}"
    padding: "9px 10px"
    typography: "{typography.bd-body}"
  badge-bd:
    rounded: "{rounded.badge}"
    padding: "3px 8px"
  card-admin:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.admin-panel}"
    padding: "{spacing.admin-panel}"
  panel-bd:
    backgroundColor: "{colors.white}"
    textColor: "{colors.bd-ink}"
    rounded: "{rounded.panel}"
    padding: "{spacing.bd-panel}"
---

# Design System: Dele portfolio and admin

## Overview

**Creative North Star: "The existing Dele admin work area"**

This is a descriptive record of the incumbent system, not a new identity. Archivo, dark text, warm cream and the light neutral admin shell establish continuity between the public portfolio and its management tools. White work areas, quiet borders and compact controls keep the admin readable at working density.

Business Development extends that shell with restrained operational green, amber and red. Its status treatments communicate the actual state of work; they do not imply that provider accounts, a worker or production communication are ready. The surface-specific composition remains in `.impeccable/business-development.md`.

**Key Characteristics:**

- One inherited Archivo family, with weight and size creating hierarchy.
- White work areas on a light neutral shell, separated by fine borders.
- Compact native controls and readable records, with local scrolling for wide content.
- Text labels alongside operational status color.

Scope: shared tokens come from `app/globals.css` and `app/layout.tsx`; admin patterns come from the protected layout, sidebar, fields, dashboard and list header. The Business Development component and stylesheet own the scoped extension. This is not an exhaustive audit of public portfolio page compositions.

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
