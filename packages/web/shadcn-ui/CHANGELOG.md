# @skyroc/web-ui

## 1.0.0

Web UI 1.0 adds 11 component families, including six for conversations, and moves to React 19. If you’re upgrading from 0.4.0, check the changes to global themes, form values and notification dismissal first. [6f23cd1](https://github.com/Ohh-889/skyroc/commit/6f23cd1fb51f347e48106881fcbd52e3b62ea96b)

### Upgrading from 0.4.0

#### Dependencies and global configuration

- **React and Tailwind CSS** — Upgrade `react` and `react-dom` together to 19. If you use `@types/react`, upgrade it to 19 as well. Components now receive `ref` as a prop. Tailwind CSS 4 is an explicit peer dependency.
- **Themes** — `ConfigProvider.theme` changes the whole page, including dialogs and popovers rendered through portals. Set it once on the outermost provider. To change only the default button color, move `theme.color` to `button={{ color: 'primary' }}`.
- **Right-to-left layouts** — Set both `direction="rtl"` on `ConfigProvider` and `dir="rtl"` on `<html>`. The first controls Radix behavior and the second sets the CSS direction, including portal content.
- **Menus** — Replace `menu` and `MenuConfig` with the relevant configuration, such as `menubar` and `MenubarConfig`. Configure `navigationMenu`, `dropdownMenu` and `contextMenu` separately. Item data types include `MenubarOptionData`, `DropdownMenuOptionData` and `ContextMenuOptionData`.

#### Renamed props and styling slots

- **Button** — Replace `as` with `asChild` and wrap the target element, for example `<Button asChild><a href="/docs">Docs</a></Button>`.
- **ToggleGroup** — In `classNames`, rename `groupRoot` to `root` and `toggle` to `item`. The root and individual items now expose their own `ref` types.
- **Password** — Replace `type` with `visible` for controlled visibility or `defaultVisible` for initial visibility. Disabling the field also disables its visibility toggle.
- **Accordion and InputOTP** — Move `itemProps.value` to `items[].value` on `Accordion`. Remove `slotProps.index` from `InputOTP` because the component assigns each slot’s index.
- **Popover and Card** — `Popover.title` renders a visible heading. Use `contentProps.title` for the HTML attribute. `Card` wraps JSX footers in `CardFooter` automatically. Remove the extra wrapper and style the footer through `footerProps`.
- **Removed slots** — Replace `Alert`’s unused `classNames.action` and `classNames.close` with a custom `trailing` element. Use `cancelButtonProps.className` for the `AlertDialog` cancel button and `renderItem` for `Tree` rows. The unused `closeIcon` and `itemChildren` keys were removed.
- **BreadcrumbEllipsis** — The overflow trigger now renders a button and supports keyboard activation. Change its ref type to `HTMLButtonElement`.

#### Values and default behavior

- **Form values** — With `@skyroc/form` 1.0, `getFieldsValue(['user.name'])` and `useWatch(['user.name'])` return nested values. Read `result.user.name` instead of `result['user.name']`. Multi-field errors still use `errors['user.name']`.
- **Single-field hooks** — Passing `['age']` to `useWatch` or `useFieldState` returns an object. Pass `'age'` to read a single value or field state directly.
- **Skeleton and Tabs** — `Skeleton` shows a placeholder by default. Set `loading={false}` to show its children. `TabsList` shows its indicator by default. Set `enableIndicator={false}` to hide it.
- **Sonner** — Toasts, messages and notifications have separate stacks. Without an ID, `message.dismiss()` and `notification.dismiss()` now clear only their own kind. This also applies to `destroy()`. Use `toast.dismiss()` to clear all three stacks. `<Sonner expand />` keeps toasts and notifications expanded.

### New components

#### Conversations and streaming replies

- **ChatMessage** lays out the avatar, header, content and footer on either side of a conversation. `ChatMessageGroup` groups related messages.
- **Bubble** displays the message body with multiple styles, alignment, grouping and emoji reactions. It can be composed inside `ChatMessage` or used independently.
- **Attachment** combines file information, icons or image previews with actions. Use `state` to distinguish idle, uploading, processing, error and completed files.
- **Marker** renders conversation status, system messages and labeled dividers, such as a date or an unread boundary.
- **MessageScroller** preserves the reading position when older messages load. Enable `autoScroll` to follow streaming replies until the reader scrolls away. Set `scrollAnchor` on the first message of a turn to leave space for the reply. `useMessageScroller()` exposes `scrollToMessage`, `scrollToStart` and `scrollToEnd`.
- **CodeBlock** displays code, terminal output and diffs with optional line numbers, highlighted lines and copy controls. Setting `language` loads Shiki and the requested language on demand. Plain text is visible while they load.

#### Forms and feedback

- **Calendar** supports single dates, multiple dates and ranges, with localized month labels and right-to-left navigation.
- **Combobox** filters grouped options as you type, handles disabled items and supports rendering its panel through a portal.
- **InputGroup** puts an input or textarea, labels, icons and actions inside a shared border. Add-ons can sit beside the control or above and below it, including a toolbar beneath a textarea.
- **Empty** combines an icon, title, description and optional actions for empty lists and searches with no results.
- **Spinner** provides six sizes and an accessible loading label. Use `aria-hidden` when adjacent text already describes the loading state.

### Updates to existing components

#### Themes and component defaults

- **ConfigProvider** — Set `theme={{ color: 'blue', radius: 0.75 }}` to override theme variables at runtime. Unspecified options keep their build-time values. If you use a custom `darkSelector` in the Tailwind plugin, pass the same selector to the provider.
- **Shared defaults** — Configure `Menubar`, `NavigationMenu`, `Resizable`, `Skeleton` and `ToggleGroup` through the provider. Group and card controls such as `CheckboxGroup` and `RadioCardGroup` also inherit defaults. Props passed to a component take precedence.

#### Composition and layout

- **Avatar** — Add a status badge with `AvatarBadge`. `AvatarGroup` passes its size to child avatars. `AvatarGroupCount` supports `asChild` so the overflow count can open a menu or dialog.
- **ButtonGroup** — Use `ButtonGroupText` for static text, icons or a label and `ButtonGroupSeparator` for a divider between actions.
- **List** — Compose rows with `ListHeader`, `ListFooter`, `ListMedia` and `ListActions`. `ListItem` supports `variant` and `asChild` so a link can be the row itself. Static rows no longer show a pointer cursor by default.
- **ScrollArea** — The root ref and the scrolling viewport ref are forwarded separately. Use `viewportProps={{ ref, onScroll }}` to control scroll position or listen for scrolling. `ScrollAreaCorner` is now exported.

#### Forms and controls

- **Form** — Use `useFormState(state => state.isSubmitting)` inside a form to track submission. Return or await the save promise in `onFinish` to keep the submitting state active until saving finishes.
- **Field layout** — `FormItem`, `FormLabel`, `FormDescription` and `FormMessage` are public exports. `FormComputedField` forwards the control ID and `aria-*` attributes so labels and descriptions remain associated with computed controls.
- **InputOTP** — A single `placeholder` character repeats in every slot. Longer strings supply one character per slot. Separators can display text, and individual slots support custom rendering.
- **Switch** — Set `shape="square"` or `shape="rounded"` to style the track and thumb together.

#### Dialogs, overlays and notifications

- **Dialog** — Set `showCloseButton={false}` to hide the corner button. Add a footer close action with `footerProps={{ showCloseButton: true, closeText: 'Close' }}`. The existing `closeProps` still configures the corner button.
- **AlertDialog and Popover** — `AlertDialogMedia` provides a dedicated place for an icon or image. Compose popover content with `PopoverHeader`, `PopoverTitle` and `PopoverDescription`.
- **Tooltip and HoverCard** — Pass `side` directly to either component. `HoverCard` now applies its size to both the content and arrow.
- **Notifications** — Use `notification.loading` for ongoing work and `notification.promise` to update a notification as an operation succeeds or fails. Each state can supply its own title and description.

#### Tree navigation and focus

- **Tree** — The tree occupies one Tab stop and restores focus as virtualized rows enter and leave the viewport. Arrow keys navigate visible nodes, expand or collapse branches and move between parent and child. `Home` and `End` jump to the edges. `Enter` and `Space` activate the focused node.
- **Virtualized rows** — Expanding and collapsing branches now animates visible rows. Navigation skips disabled nodes, respects embedded inputs and reverses the horizontal keys in right-to-left layouts.

### Fixes

- **Input and NumberInput** — Clearing a controlled input now notifies its owner. `NumberInput` preserves drafts such as `-` and `1.`, applies range limits on blur and respects external changes, including clearing the value. Decimal steps avoid floating-point display artifacts.
- **Selection controls** — Fixed focus handling in `Select`, state updates in uncontrolled `Checkbox` and the selected border of nested `RadioCard` controls. `Slider` now handles empty form values and renders its default thumb.
- **Menus and pagination** — Disabled `Button` and `NavigationMenu` links no longer navigate. Disabled navigation links also leave the panel open. `Pagination` keeps the current page in bounds when totals shrink and respects canceled clicks.
- **Panels and cards** — Top and bottom drawers cap their height at `calc(100dvh - 2rem)` and keep the scrollbar at the panel edge. The `BottomSheet` handle stays visible while content scrolls. `Card` respects `scrollable` and renders headers when the title is `0`.
- **Virtualization** — `VirtualGrid` passes the actual data index to `keyExtractor`, avoiding duplicate keys across cells. `VirtualList` applies row gaps consistently, and virtualizer refs stay current.
- **Layout and alignment** — `Layout` emits one open-state change per toggle. `Tabs` positions the indicator correctly, `Segment` forwards its type to tab triggers, and `Resizable` handles follow the separator orientation.
- **Right-to-left layouts** — Fixed badge placement, carousel navigation, switch thumb movement and textarea character counts. Carousel controls also update when Embla initializes after the first render.

### Packaging and documentation

- **CSS** — Bundlers now preserve CSS imports during tree shaking. `@skyroc/web-ui/tailwind.css` scans compiled JavaScript as well as TypeScript so Tailwind can discover the installed components’ classes.
- **Component guides** — All 65 component directories now include English and Chinese guides. The package ships both sets of guides, `DESIGN.md`, `AGENTS.md` and both changelogs. The README covers package installation and adding source files with the shadcn CLI.
- **Tooling** — Import `@skyroc/web-ui/ai` to read a JSON index of APIs, examples, design tokens and guides for the installed version. Package metadata is also available from `@skyroc/web-ui/package.json`.

## 0.4.0

### Minor Changes

- 8bb1229: Migrated Alert to `radix-ui/slot`, positioned the close button according to text direction, and added usage guides in English and Chinese.

## 0.3.0

### Minor Changes

- 2f55311: Migrated Accordion to Radix subpath imports and added usage guides in English and Chinese.

## 0.2.2

### Patch Changes

- Updated dependencies [2146047]
  - @skyroc/form@0.1.0

## 0.2.1

### Patch Changes

- d5f4596: Added support for custom radio card content.

## 0.2.0

### Minor Changes

- e3aeccc:
  - Added support for granular CSS imports and customizable theme color presets via `@skyroc/tailwind-plugin`.
  - Improved accessibility of the password visibility toggle.
  - Fixed the content width and positioning of message notifications.
  - Exported form control components.
