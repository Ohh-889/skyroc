# @skyroc/web-ui

## 1.0.0

### Major Changes

- 6f23cd1: Web UI 1.0 requires React 19, React DOM 19 and Tailwind CSS 4. Upgrade both React packages together. If you use `@types/react`, upgrade it to 19 as well. Components now receive `ref` as a prop.
- 6f23cd1: In `ToggleGroup.classNames`, rename `groupRoot` to `root` and `toggle` to `item`. Replace the `as` prop on `Button` with `asChild` and wrap the target element, for example `<Button asChild><a href="/docs">Docs</a></Button>`. Use `visible` or `defaultVisible` in place of `Password.type`.
- 6f23cd1: `ConfigProvider` now applies `theme` to the whole page, including portalled dialogs and popovers. To set only the default button color, use `button={{ color: 'primary' }}` instead of `theme.color`. Set `direction="rtl"` and `<html dir="rtl">` together so Radix controls and CSS follow the same direction.
- 6f23cd1: Replace `ConfigProvider.menu` and `MenuConfig` with the configuration for the menu you use, such as `menubar` and `MenubarConfig`. Other keys include `navigationMenu`, `dropdownMenu` and `contextMenu`. For item data, use `MenubarOptionData`, `DropdownMenuOptionData` or `ContextMenuOptionData`.
- 6f23cd1: Form selections now preserve nesting. Read `getFieldsValue(['user.name'])` via `result.user.name` instead of `result['user.name']`. Passing `['age']` to `useWatch` or `useFieldState` returns an object. Pass `'age'` for an individual value or field state. Multi-field errors remain keyed by the full path.
- 6f23cd1: `Skeleton` now shows a placeholder by default and renders its children when `loading={false}`. To hide the default `TabsList` indicator, set `enableIndicator={false}`. Sonner stacks toasts, messages and notifications separately. Use `<Sonner expand />` to keep toasts and notifications expanded.
- 6f23cd1: Move `Accordion.itemProps.value` to `items[].value` and remove `index` from `InputOTP.slotProps`. `Popover.title` now renders a visible heading. Use `contentProps.title` for the HTML attribute. `Card` now wraps JSX footers in `CardFooter`, so remove the extra wrapper and style it through `footerProps`.
- 6f23cd1: Remove unused `classNames` keys `action` and `close` on `Alert`, `closeIcon` on `AlertDialog` and `itemChildren` on `Tree`. Style a custom `trailing` element, the cancel button via `cancelButtonProps.className`, or a tree row via `renderItem`. `BreadcrumbEllipsis` now renders a button, so use an `HTMLButtonElement` ref.

### Minor Changes

- 6f23cd1: Added `Calendar` for single, multiple and range selection, `Combobox` for searching grouped options, and `InputGroup` for combining inputs with labels, icons and actions. `Empty` and `Spinner` provide empty and loading states.
- 6f23cd1: Build conversations with `ChatMessage`, `Bubble`, `Attachment` and `Marker`. `MessageScroller` follows streaming replies, preserves the reading position when earlier messages load and can jump to a message. `CodeBlock` supports lazy syntax highlighting, diffs and copying.
- 6f23cd1: Use `useFormState(state => state.isSubmitting)` to show submission progress. Compose field layouts with the newly exported `FormItem`, `FormLabel`, `FormDescription` and `FormMessage`. Computed fields now forward control IDs and accessibility attributes.
- 6f23cd1: Virtualized `Tree` rows now support keyboard navigation, focus tracking and animated expansion. `Dialog` accepts close button settings through `closeProps`. `Tooltip` and `HoverCard` accept `side` directly. `Popover` adds composable headers, titles and descriptions.
- 6f23cd1: Set colors and corner radii at runtime with `ConfigProvider`, for example `theme={{ color: 'blue', radius: 0.75 }}`. Set defaults for groups and cards, including `CheckboxGroup`, `RadioCardGroup` and `ToggleGroup`. Individual component props take precedence.
- 6f23cd1: The `@skyroc/web-ui/ai` entry exposes a versioned JSON index of component APIs, examples, design tokens and guides. The npm package includes component documentation in English and Chinese, design guidance and both changelogs.

### Patch Changes

- 6f23cd1: Clearing a controlled `Input` now notifies its owner. `NumberInput` preserves unfinished numeric input and responds to external value changes. Fixed focus handling in `Select`, state updates in uncontrolled `Checkbox` and empty form values in `Slider`.
- 6f23cd1: Disabled links in `Button` and `NavigationMenu` no longer navigate. Fixed duplicate layout toggle events, scrolling and sizing in overlays, and right-to-left positioning in `Badge`, `Carousel`, `Switch` and `Textarea`.
- 6f23cd1: Bundlers now retain CSS imports during tree shaking. `@skyroc/web-ui/tailwind.css` scans compiled JavaScript as well as TypeScript, so Tailwind can find the classes used by the installed package.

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
