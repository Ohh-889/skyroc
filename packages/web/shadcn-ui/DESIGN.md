---
version: alpha
name: Skyroc Web UI
description: Default light theme of @skyroc/web-ui, a React 19 and Tailwind CSS 4 component library for product interfaces, dashboards and chat.
colors:
  background: '#FFFFFF'
  foreground: '#030712'
  card: '#FFFFFF'
  card-foreground: '#030712'
  popover: '#FFFFFF'
  popover-foreground: '#030712'
  muted: '#F3F4F6'
  muted-foreground: '#6B7280'
  accent: '#F3F4F6'
  accent-foreground: '#111827'
  border: '#E5E7EB'
  input: '#E5E7EB'
  ring: '#7C3AED'
  primary: '#646CFF'
  primary-600: '#4A4CD9'
  primary-foreground: '#FFFFFF'
  secondary: '#E0E2EB'
  secondary-foreground: '#3D435C'
  destructive: '#F72727'
  destructive-600: '#CF171D'
  destructive-foreground: '#FFFFFF'
  success: '#18CD55'
  success-600: '#0CA745'
  success-foreground: '#FFFFFF'
  warning: '#F5A524'
  warning-600: '#D18215'
  warning-foreground: '#FFFFFF'
  info: '#1476FF'
  info-600: '#0758DA'
  info-foreground: '#FFFFFF'
  carbon: '#27272A'
  carbon-600: '#050506'
  carbon-foreground: '#FAFAFA'
  sidebar-background: '#FAFAFA'
  sidebar-foreground: '#3F3F46'
  sidebar-accent: '#F4F4F5'
  sidebar-accent-foreground: '#18181B'
  sidebar-border: '#E5E7EB'
  sidebar-primary: '#646CFF'
typography:
  title-lg:
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-md:
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 28px
  title-sm:
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-md:
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  body-sm:
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  caption:
    fontSize: 10px
    fontWeight: '400'
    lineHeight: 12px
rounded:
  none: 0px
  sm: 4px
  md: 6px
  lg: 8px
  xl: 12px
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  control-height-xs: 24px
  control-height-sm: 28px
  control-height-md: 32px
  control-height-lg: 36px
  control-height-xl: 40px
  control-height-2xl: 48px
motion:
  collapse:
    duration: 200ms
    timingFunction: ease-out
  dialog:
    duration: 200ms
  skeleton-wave:
    duration: 1500ms
    timingFunction: linear
---

# Skyroc Web UI

## Overview

Skyroc is quiet and dense. White surfaces, thin gray borders and one violet accent leave attention on the content. Controls are 32 px tall with 14 px text by default. Hierarchy comes from spacing, text color and button variants first, and from shadow last.

The values above are the default light theme. In code, use the semantic classes (`bg-background`, `text-muted-foreground`, `border-border`) rather than hex values, so that color presets and dark mode keep working.

## Colors

| Role          | Use it for                                                        | Avoid                                    |
| ------------- | ----------------------------------------------------------------- | ---------------------------------------- |
| `primary`     | The main action, the selected state, links                        | Decoration, or several competing actions |
| `destructive` | Deleting, removing, errors                                        | Cancel and close                         |
| `success`     | A completed or healthy state                                      | The default submit button                |
| `warning`     | A state that needs attention but does not block                   | Errors                                   |
| `info`        | Neutral notices and hints                                         | A second brand color                     |
| `carbon`      | Strong neutral emphasis; dark in light mode, light in dark mode   | Body text; use `foreground`              |
| `secondary`   | Supporting actions with a tinted fill                             | The main action                          |
| `accent`      | Neutral controls and hover fills; it is gray, not a bright accent | Highlighting something important         |

- `foreground` is for titles and body text, `muted-foreground` for descriptions, metadata and placeholders.
- `muted` fills quiet areas such as code, summaries and received chat messages.
- `primary`, `destructive`, `success`, `warning`, `info` and `carbon` have steps from `50` to `950`, such as `bg-primary-100`. `secondary` and `accent` have only a base and a `-foreground`.
- Pair every solid fill with its own `-foreground` text.
- Never show a status by color alone. Add text or an icon.

## Typography

The font family is inherited from the app. Body text is 14 px. Use weight 600 for titles and 500 for labels and buttons; let `muted-foreground` separate secondary text instead of a smaller size. Keep 10 px text for keycaps and very small labels.

Use one page title at 24 px, section titles at 18 px and card titles at 16 px. Align numbers in columns with `tabular-nums`.

## Sizes

Every component takes the same `size` scale. Controls that share a row must share a size.

| Size  | Control height | Text  | Use                              |
| ----- | -------------- | ----- | -------------------------------- |
| `xs`  | 24 px          | 10 px | Actions inside dense rows        |
| `sm`  | 28 px          | 12 px | Toolbars, compact filters        |
| `md`  | 32 px          | 14 px | Default                          |
| `lg`  | 36 px          | 16 px | Sign-in and short, focused forms |
| `xl`  | 40 px          | 18 px | Prominent calls to action        |
| `2xl` | 48 px          | 20 px | Hero sections                    |

Set the size of a whole app with `ConfigProvider` rather than on every component.

## Layout

Work on a 4 px grid. Use 8 px between related controls, 16 px between fields and inside cards, 24 px between sections, and 32 px between page regions.

- Use `Layout` for an app shell with a sidebar and header. It turns the sidebar into a drawer on small screens.
- Limit forms and reading text to about 640 px. Lists and dashboards may use the full width.
- Put page actions at the end of the title row. Below `sm`, let them wrap under the title.
- Use `Card` for a group with its own title or actions. Do not nest cards.

## Elevation & Depth

Pages, cards and sidebars are separated by a 1 px `border`. Buttons have a small shadow by default, which `ghost` and `link` drop. Popovers, menus and dialogs float above the page; a dialog also dims and blurs what is behind it. Do not add larger shadows to static content.

## Shapes

One `--radius`, 8 px by default, drives the whole scale: `rounded-lg` equals it, `rounded-md` is 2 px less, `rounded-sm` 4 px less and `rounded-xl` 4 px more. Buttons and inputs use `rounded-md`. Keep full rounding for avatars, status dots, pills and circular icon buttons.

## Motion

Motion explains a change of state. Panels expand and dialogs fade and scale in over 200 ms. Do not animate content that is only being read, and respect reduced-motion preferences in your own animations.

## Components

### Button hierarchy

Choose `variant` for emphasis and `color` for meaning. They are independent.

| Emphasis  | Button                                            | Example                 |
| --------- | ------------------------------------------------- | ----------------------- |
| Main      | `solid` with `primary`                            | Create project          |
| Secondary | `outline`, `pure` or `plain`                      | Cancel, Export          |
| Tinted    | `soft`                                            | Add filter              |
| Quiet     | `ghost`                                           | Row and toolbar actions |
| Inline    | `link`                                            | View details            |
| Dangerous | `solid` with `destructive`, inside a confirmation | Delete project          |

- Use one solid primary button per page section or dialog.
- `pure` and `plain` are neutral with a gray border: `plain` takes its color on hover, `pure` only in the focus ring. `outline` is colored from the start.
- On the page, a dangerous action can be quieter, such as `outline` with `destructive`. Its confirmation button is solid.
- `ButtonIcon` always needs an `aria-label`. Add a `Tooltip` when the icon is not obvious.

### List pages

1. **Title row**: page title, and the main action at the end.
2. **Filters**: a search `Input`, then `Select` or `Combobox`. Use `Segment` for two to five exclusive views.
3. **Results**: `List` for rows with a title, a description and actions. There is no data table component; for real columns use a semantic `<table>` with `border-border` rows, or the table library already in the project.
4. **Row actions**: one visible action at most, the rest in a `DropdownMenu`.
5. **Pagination**: `Pagination` below the results, or `VirtualList` for very long lists.

Keep filters, page and scroll position when the user returns from a detail view.

### Forms

- Wrap fields in `Form` and `FormField`, which connect the label, description and error message.
- Use one column. Put labels above the fields and keep them visible; a placeholder is an example, not a label.
- Use `Radio` for up to about five options, `Select` for more, and `Combobox` when the list needs a search.
- Show errors below the field and keep what the user entered.
- Place the submit button after the last field, and show `loading` while submitting.

### Detail pages

Lead with the name, its status as a `Tag`, and the main action. Group facts into a few cards. Use `Tabs` when sections are separate topics, and `Collapsible` or `Accordion` for optional detail.

### Settings pages

Use `Tabs` or a side navigation for categories. `Switch` is for a setting that applies immediately, `Checkbox` for one that is saved with a form. Keep dangerous actions in their own section at the end, behind an `AlertDialog`.

### Chat

- Build a conversation from `MessageScroller`, `MessageScrollerItem`, `ChatMessage` and `Bubble`.
- Align the user's messages to the `end` and replies to the `start`. Use a quieter bubble, such as `muted`, for replies; long assistant answers read best as `ghost`.
- Use `Marker` for dates and system notes, and `Attachment` for files.
- Keep the composer fixed below the messages, built from `InputGroup` with `InputGroupTextarea`.

### States

| State                        | Show                                                 |
| ---------------------------- | ---------------------------------------------------- |
| First load                   | `Skeleton` in the shape of the content               |
| Refresh                      | The existing content, with a small `Spinner`         |
| Action in progress           | `loading` on the button that started it              |
| Known progress               | `Progress`                                           |
| Nothing created yet          | `Empty` with an action to create the first item      |
| No matching results          | `Empty` with an action to clear the filters          |
| Failed to load               | `Alert` in place of the content, with a retry button |
| Action succeeded             | `message.success()`                                  |
| Background event with detail | `notification`                                       |
| Disabled                     | `disabled`, with the reason nearby                   |

Do not show an empty state while data is loading or after it failed.

### Choose an overlay

| Need                                               | Use                                           |
| -------------------------------------------------- | --------------------------------------------- |
| Name or explain a control                          | `Tooltip`                                     |
| Preview on hover, nothing essential                | `HoverCard`                                   |
| A few inputs or options next to a control          | `Popover`                                     |
| A list of actions                                  | `DropdownMenu`; `ContextMenu` for right-click |
| A short task that needs full attention             | `Dialog`                                      |
| Confirming something important                     | `AlertDialog`                                 |
| Details or a longer form, keeping the page in view | `Drawer`                                      |
| The same on a phone, closed by dragging            | `BottomSheet`                                 |
| Searching commands and pages                       | `CommandDialog`                               |

Do not open a dialog from a dialog, except to confirm a dangerous action.

## Theming & Dark Mode

- Choose a preset at build time with `color` on the Tailwind plugin: `default`, `zinc`, `slate`, `stone`, `gray`, `neutral`, `red`, `rose`, `orange`, `green`, `blue`, `yellow` or `violet`. `radius` sets the corners in rem.
- Dark mode applies inside an element with the `dark` class, normally `<html>`. In dark mode the page is `#030712`, text `#F9FAFB`, borders and muted fills `#1F2937`, and secondary text `#9CA3AF`. `primary` stays `#646CFF`.
- Semantic classes switch by themselves. Do not write `dark:` pairs for colors that already have a token.
- To change the theme at runtime, use `theme` on `ConfigProvider`.

## Responsive & Accessibility

- Design for 360 px first. Stack side-by-side regions, and let filters wrap.
- Use logical classes such as `ms-*`, `pe-*` and `text-start`, so that right-to-left layouts work.
- Every control needs a visible label or an `aria-label`. Always give dialogs, drawers and sheets a `title`.
- Keep the focus ring. Everything that works on hover must also work with the keyboard and on touch.
- Check contrast when placing text on `success` or `warning`: white on these fills is weak, so prefer `soft` for anything longer than a short label.

## Voice & Content

Use sentence case. Name the action and the object, so that a button makes sense on its own.

| Situation    | Write                       | Not                   |
| ------------ | --------------------------- | --------------------- |
| Button       | Create project              | Submit                |
| Confirmation | Delete 3 files?             | Are you sure?         |
| Error        | Enter a valid email address | Invalid input         |
| Empty        | No projects yet             | No data               |
| Success      | Changes saved               | Operation successful! |

## Do's and Don'ts

- **Do** build from the components first, and use Tailwind classes for layout around them.
- **Do** use semantic colors, and one size per row of controls.
- **Do** design the loading, empty, error and long-text states together with the normal one.
- **Don't** hard-code hex values or Tailwind palette classes such as `bg-indigo-500`.
- **Don't** use `accent` to highlight. It is the neutral gray.
- **Don't** put several solid primary buttons side by side.
- **Don't** wrap every section in a card, or add gradients and glow to look less plain.
- **Don't** hide essential information in a tooltip.
