# Menubar

English | [简体中文](./README_zh.md)

A horizontal bar of menus that stays visible, like the one at the top of a desktop app. Built on [Radix UI Menubar](https://www.radix-ui.com/primitives/docs/components/menubar) and styled with `tailwind-variants`.

There are two ways to use it:

- **`Menubar`**: renders the bar and its menus from `items`. Suitable for most cases.
- **`MenubarRoot` / `MenubarMenu` / `MenubarTrigger` / `MenubarContent` / `MenubarItem` ...**: compose the parts yourself, for example to mix actions and checkboxes in one menu.

For a single menu opened by a button, use [`DropdownMenu`](../dropdown-menu). For site navigation, use `NavigationMenu`.

## Usage

Each entry in `items` is a menu: `label` is the text on the bar, and `children` are the items in the menu.

```tsx
import { Menubar } from '@skyroc/web-ui';

const Demo = () => (
  <Menubar
    items={[
      {
        label: 'File',
        children: [
          { label: 'New tab', onSelect: () => console.log('new tab'), shortcut: ['meta', 't'] },
          { disabled: true, label: 'New private window' },
          { type: 'separator' },
          { label: 'Print' }
        ]
      },
      {
        label: 'Edit',
        children: [{ label: 'Undo' }, { label: 'Redo' }]
      }
    ]}
  />
);
```

An item without `type` is a normal item. `shortcut` is only displayed; bind the key yourself.

When `items` is declared outside the component, annotate it with `MenubarOptionData[]` so that `type` is inferred correctly.

### Submenus

Submenus can be nested.

```tsx
<Menubar
  items={[
    {
      label: 'File',
      children: [
        { label: 'Open' },
        {
          label: 'Share',
          type: 'sub',
          children: [{ label: 'Email' }, { label: 'Messages' }]
        }
      ]
    }
  ]}
/>
```

### Checkbox and radio menus

Set `type` on a menu to turn all of its items into checkboxes or radio items. Both are controlled: `checks` with `onChecksChange`, and `value` with `onValueChange`. Their `children` can also include labels and separators, but not submenus.

```tsx
const [checks, setChecks] = useState(['toolbar']);
const [theme, setTheme] = useState('light');

<Menubar
  items={[
    {
      label: 'View',
      type: 'checkbox',
      checks,
      onChecksChange: setChecks,
      children: [{ label: 'Toolbar', value: 'toolbar' }, { type: 'separator' }, { label: 'Sidebar', value: 'sidebar' }]
    },
    {
      label: 'Theme',
      type: 'radio',
      value: theme,
      onValueChange: setTheme,
      children: [
        { label: 'Light', value: 'light' },
        { label: 'Dark', value: 'dark' }
      ]
    }
  ]}
/>;
```

### Keep the menu open

The menu closes after an item is selected. Call `event.preventDefault()` in the item's `onSelect` to keep it open. The checked state still changes.

```tsx
{ label: 'Toolbar', onSelect: (event: Event) => event.preventDefault(), value: 'toolbar' }
```

### Icons and disabled menus

`leading` and `trailing` are shown before and after the label, on both menus and items. Set the icon size yourself. `disabled` on a menu prevents it from opening.

```tsx
<Menubar
  items={[
    {
      label: 'File',
      leading: <File className="size-4" />,
      children: [{ label: 'Copy', leading: <Copy className="size-4" /> }]
    },
    { disabled: true, label: 'Edit', children: [{ label: 'Undo' }] }
  ]}
/>
```

### Controlled

Pass `value` and `onValueChange` to `Menubar` to control which menu is open. Give each menu a `value`; an empty string means that all menus are closed.

```tsx
const [openMenu, setOpenMenu] = useState('');

<Menubar
  value={openMenu}
  items={[
    { label: 'File', value: 'file', children: [{ label: 'Open' }] },
    { label: 'Edit', value: 'edit', children: [{ label: 'Undo' }] }
  ]}
  onValueChange={setOpenMenu}
/>;
```

In a `radio` menu, `value` is the selected item, so identify the menu with `menuValue` instead.

### Position

Panels open below their trigger, aligned to its start. Set `contentProps` on `Menubar` to change this for all menus, or on a menu to change only that one. A menu's own `contentProps` replaces the one on `Menubar`.

```tsx
<Menubar
  contentProps={{ sideOffset: 4 }}
  items={[
    { label: 'File', children: [{ label: 'Open' }] },
    { contentProps: { align: 'end' }, label: 'Help', children: [{ label: 'About' }] }
  ]}
/>
```

### Sizes

| Size  | Text |
| ----- | ---- |
| `xs`  | 10px |
| `sm`  | 12px |
| `md`  | 14px |
| `lg`  | 16px |
| `xl`  | 18px |
| `2xl` | 20px |

`size` applies to the bar, triggers, panels, items and submenus.

### Styling

`className` applies to the bar. Use `classNames` for the other parts. `className` on a menu applies to its panel, and `className` on a normal item replaces `classNames.item`.

```tsx
<Menubar
  className="w-fit"
  classNames={{ content: 'min-w-56', trigger: 'px-3' }}
  items={[
    {
      label: 'File',
      children: [{ label: 'Open' }, { className: 'text-destructive', label: 'Delete' }]
    }
  ]}
/>
```

### Composition

The parts are exported from `@skyroc/web-ui/primitives`. `size` is not shared through context, so pass it to each part.

```tsx
import {
  MenubarCheckboxGroup,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRoot,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger
} from '@skyroc/web-ui/primitives';

<MenubarRoot>
  <MenubarMenu value="view">
    <MenubarTrigger>View</MenubarTrigger>
    <MenubarContent>
      <MenubarItem shortcut={['meta', 'r']}>Reload</MenubarItem>
      <MenubarSub>
        <MenubarSubTrigger>Zoom</MenubarSubTrigger>
        <MenubarSubContent>
          <MenubarItem>Zoom in</MenubarItem>
          <MenubarItem>Zoom out</MenubarItem>
        </MenubarSubContent>
      </MenubarSub>
      <MenubarSeparator />
      <MenubarCheckboxGroup
        checks={checks}
        items={[
          { label: 'Toolbar', value: 'toolbar' },
          { label: 'Sidebar', value: 'sidebar' }
        ]}
        onChecksChange={setChecks}
      />
    </MenubarContent>
  </MenubarMenu>
</MenubarRoot>;
```

## API

### Menubar

Also accepts native `div` attributes, which are passed to the bar.

| Prop            | Type                                            | Default | Description                                               |
| --------------- | ----------------------------------------------- | ------- | --------------------------------------------------------- |
| `items`         | `MenubarOptionData[]`                           | -       | Menus, see below (required)                               |
| `value`         | `string`                                        | -       | `value` of the open menu (controlled)                     |
| `defaultValue`  | `string`                                        | -       | `value` of the menu that is open initially (uncontrolled) |
| `onValueChange` | `(value: string) => void`                       | -       | Called when a menu opens or closes                        |
| `loop`          | `boolean`                                       | `true`  | Move from the last menu to the first with the arrow keys  |
| `dir`           | `'ltr' \| 'rtl'`                                | -       | Reading direction                                         |
| `size`          | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Size of the bar, triggers, panels, items and submenus     |
| `contentProps`  | `MenubarPanelProps`                             | -       | Panel props for all menus, see below                      |
| `className`     | `ClassValue`                                    | -       | Bar class                                                 |
| `classNames`    | `MenuClassNames & { trigger?: ClassValue }`     | -       | Class for each slot                                       |

### Menu

An entry in `items`. Also accepts native `button` attributes, which are passed to the trigger.

| Field          | Type                              | Default  | Description                                                 |
| -------------- | --------------------------------- | -------- | ----------------------------------------------------------- |
| `label`        | `ReactNode`                       | -        | Text on the bar (required)                                  |
| `children`     | `array`                           | -        | Items in the menu, see below (required)                     |
| `type`         | `'item' \| 'checkbox' \| 'radio'` | `'item'` | Kind of menu                                                |
| `value`        | `string`                          | -        | Identifies the menu; in a `radio` menu, the selected item   |
| `disabled`     | `boolean`                         | `false`  | Prevent the menu from opening                               |
| `leading`      | `ReactNode`                       | -        | Content before the label                                    |
| `trailing`     | `ReactNode`                       | -        | Content after the label                                     |
| `shortcut`     | `string \| string[]`              | -        | Shortcut shown on the trigger                               |
| `size`         | `ThemeSize`                       | -        | Size of this menu; its trigger text still follows `Menubar` |
| `contentProps` | `MenubarPanelProps`               | -        | Panel props; replaces `contentProps` on `Menubar`           |
| `className`    | `ClassValue`                      | -        | Panel class, merged with `classNames.content`               |

Fields for `checkbox` and `radio` menus:

| Field            | Type                         | Menu       | Description                              |
| ---------------- | ---------------------------- | ---------- | ---------------------------------------- |
| `checks`         | `string[]`                   | `checkbox` | Checked values (controlled)              |
| `onChecksChange` | `(checks: string[]) => void` | `checkbox` | Called with all the checked values       |
| `onValueChange`  | `(value: string) => void`    | `radio`    | Called when the selected value changes   |
| `menuValue`      | `string`                     | `radio`    | Identifies the menu, in place of `value` |

### contentProps

Accepts the Radix `Menubar.Content` props except `children`, such as `side`, `collisionPadding`, `loop` and `onCloseAutoFocus`. For styling, use `className` on the menu or `classNames.content`.

| Field         | Type                           | Default   | Description                                |
| ------------- | ------------------------------ | --------- | ------------------------------------------ |
| `align`       | `'start' \| 'center' \| 'end'` | `'start'` | Alignment with the trigger                 |
| `alignOffset` | `number`                       | `-4`      | Offset along the alignment axis, in pixels |
| `sideOffset`  | `number`                       | `8`       | Distance from the trigger, in pixels       |

### Item types

| `type`             | Main fields                                                                        |
| ------------------ | ---------------------------------------------------------------------------------- |
| `'item'` (default) | `label`, `onSelect`, `disabled`, `shortcut`, `leading`, `trailing`, `className`    |
| `'label'`          | `label`, `leading`, `trailing`, `className`                                        |
| `'separator'`      | -                                                                                  |
| `'sub'`            | `label`, `children`, `disabled`, `leading`, `trailing`, `triggerIcon`, `className` |

Items in `checkbox` and `radio` menus accept the fields of a normal item, plus `value` and `indicatorIcon`, which replaces the default check mark or dot.

### Sub-components

| Component                                                        | Description                                                                                      |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `MenubarRoot`                                                    | The bar                                                                                          |
| `MenubarMenu`                                                    | Wraps one trigger and its panel; `value` identifies the menu                                     |
| `MenubarTrigger`                                                 | Button on the bar; accepts `leading`, `trailing` and `shortcut`                                  |
| `MenubarContent`                                                 | Panel, rendered in a portal; `align="start"`, `alignOffset={-4}` and `sideOffset={8}` by default |
| `MenubarItem`                                                    | Normal item; `inset` indents it to line up with checkbox and radio items                         |
| `MenubarLabel` / `MenubarSeparator` / `MenubarGroup`             | Label, separator and group                                                                       |
| `MenubarSub` / `MenubarSubTrigger` / `MenubarSubContent`         | Submenu                                                                                          |
| `MenubarCheckboxGroup` / `MenubarRadioGroupData`                 | Checkbox or radio group rendered from `items`                                                    |
| `MenubarCheckboxItem` / `MenubarRadioGroup` / `MenubarRadioItem` | Checkbox item, and a radio group with its items, for composing by hand                           |
| `MenubarShortcut`                                                | Shortcut; `children` must be a string. For several keys, use `shortcut` on the item              |

### classNames slots

| Slot                 | Element                                                         |
| -------------------- | --------------------------------------------------------------- |
| `trigger`            | Button on the bar                                               |
| `content`            | Menu panel                                                      |
| `group`              | Container of the items in a checkbox or radio menu              |
| `item`               | Normal, checkbox and radio items; not items that open a submenu |
| `itemIndicator`      | Container of the check mark or dot                              |
| `radioIndicatorIcon` | Default dot of a radio item                                     |
| `label`              | Label                                                           |
| `separator`          | Separator                                                       |
| `shortcut`           | Shortcut, on both triggers and items                            |
| `subTrigger`         | Item that opens a submenu                                       |
| `subTriggerIcon`     | Default arrow icon of that item                                 |
| `subContent`         | Submenu panel                                                   |

## Accessibility

- The bar is a single tab stop. Use `←` and `→` to move between menus, and `Enter`, `Space` or `↓` to open one.
- In an open menu, use `↑` and `↓` to move between items, `←` and `→` to open or close submenus or switch to the next menu, `Enter` or `Space` to select, and `Esc` to close. Typing moves to the matching item.
- When one menu is open, moving the pointer to another trigger opens that menu.
- Each menu is named after its trigger. Give an icon-only trigger an `aria-label`.

## Notes

- `checks` lists values in the order they were checked, not the order of `children`.
- Panels are rendered in a portal under `body`, so parents with `overflow: hidden` do not clip them.
- `ConfigProvider` has no settings for `Menubar`.
