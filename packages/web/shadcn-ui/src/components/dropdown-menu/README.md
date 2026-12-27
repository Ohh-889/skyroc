# DropdownMenu

English | [简体中文](./README_zh.md)

A menu that opens next to a button when it is clicked. Built on [Radix UI Dropdown Menu](https://www.radix-ui.com/primitives/docs/components/dropdown-menu) and styled with `tailwind-variants`.

- **`DropdownMenu`**: renders a menu from `items`, which can mix actions, submenus, checkbox groups and radio groups.
- **`DropdownMenuCheckbox`**: a menu with a single checkbox group.
- **`DropdownMenuRadio`**: a menu with a single radio group.

To open a menu by right-clicking an area, use [`ContextMenu`](../context-menu).

## Usage

`children` is the trigger, usually a button. It must be a single React element that accepts a `ref` and DOM props.

```tsx
import { Button, DropdownMenu } from '@skyroc/web-ui';

const Demo = () => (
  <DropdownMenu
    items={[
      { label: 'File', type: 'label' },
      { label: 'Rename', onSelect: () => console.log('rename') },
      { label: 'Copy', shortcut: ['meta', 'c'] },
      { type: 'separator' },
      { disabled: true, label: 'Delete' }
    ]}
  >
    <Button>Actions</Button>
  </DropdownMenu>
);
```

An item without `type` is a normal item. `shortcut` is only displayed; bind the key yourself.

When `items` is declared outside the component, annotate it with `DropdownMenuOptionData[]` so that `type` is inferred correctly.

### Position

The menu opens below the trigger, centered on it. Set `side`, `align` and `sideOffset` in `contentProps` to move it. It flips to the opposite side when there is not enough space. `showArrow` adds an arrow pointing to the trigger.

```tsx
<DropdownMenu
  contentProps={{ align: 'start', showArrow: true, side: 'right' }}
  items={[{ label: 'Rename' }, { label: 'Copy' }]}
>
  <Button>Actions</Button>
</DropdownMenu>
```

### Controlled

The menu manages its own open state by default. Pass `open` and `onOpenChange` to control it.

```tsx
const [open, setOpen] = useState(false);

<DropdownMenu
  items={[{ label: 'Rename' }, { label: 'Copy' }]}
  open={open}
  onOpenChange={setOpen}
>
  <Button>{open ? 'Close' : 'Open'}</Button>
</DropdownMenu>;
```

### Submenus

Submenus can be nested. They cannot contain checkbox or radio groups.

```tsx
<DropdownMenu
  items={[
    { label: 'Open' },
    {
      label: 'Share',
      type: 'sub',
      children: [{ label: 'Email' }, { label: 'More', type: 'sub', children: [{ label: 'Message' }] }]
    }
  ]}
>
  <Button>Actions</Button>
</DropdownMenu>
```

### Icons

`leading` is shown before the label and `trailing` after it. Set the icon size yourself.

```tsx
<DropdownMenu
  items={[
    { label: 'Copy', leading: <Copy className="size-4" /> },
    { label: 'Delete', leading: <Trash className="size-4" /> }
  ]}
>
  <Button>Actions</Button>
</DropdownMenu>
```

### Checkbox and radio groups

Both groups are controlled: `checks` with `onChecksChange`, and `value` with `onValueChange`. Their `children` can also include labels and separators.

```tsx
const [checks, setChecks] = useState(['toolbar']);
const [sort, setSort] = useState('name');

<DropdownMenu
  items={[
    {
      type: 'checkbox',
      checks,
      onChecksChange: setChecks,
      children: [
        { label: 'View', type: 'label' },
        { label: 'Toolbar', value: 'toolbar' },
        { label: 'Sidebar', value: 'sidebar' }
      ]
    },
    { type: 'separator' },
    {
      type: 'radio',
      value: sort,
      onValueChange: setSort,
      children: [
        { label: 'Sort by', type: 'label' },
        { label: 'Name', value: 'name' },
        { label: 'Date', value: 'date' }
      ]
    }
  ]}
>
  <Button>Actions</Button>
</DropdownMenu>;
```

When the menu has only one group, `DropdownMenuCheckbox` and `DropdownMenuRadio` are shorter:

```tsx
<DropdownMenuRadio
  value={sort}
  items={[
    { label: 'Name', value: 'name' },
    { label: 'Date', value: 'date' }
  ]}
  onValueChange={setSort}
>
  <Button>Actions</Button>
</DropdownMenuRadio>
```

### Keep the menu open

The menu closes after an item is selected. Call `event.preventDefault()` in the item's `onSelect` to keep it open, for example to check several options in a row. The checked state still changes.

```tsx
<DropdownMenuCheckbox
  checks={checks}
  items={[
    { label: 'Toolbar', onSelect: (event: Event) => event.preventDefault(), value: 'toolbar' },
    { label: 'Sidebar', onSelect: (event: Event) => event.preventDefault(), value: 'sidebar' }
  ]}
  onChecksChange={setChecks}
>
  <Button>Actions</Button>
</DropdownMenuCheckbox>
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

`size` applies to the panel, the items and submenus.

### Styling

`className` applies to the panel. Use `classNames` for the other parts. An item's own `className` replaces the matching slot, such as `classNames.item`.

```tsx
<DropdownMenu
  className="min-w-56"
  classNames={{ item: 'rounded-none', subContent: 'min-w-40' }}
  items={[{ label: 'Rename' }, { className: 'text-destructive', label: 'Delete' }]}
>
  <Button>Actions</Button>
</DropdownMenu>
```

## API

### DropdownMenu

| Prop           | Type                                            | Default | Description                                            |
| -------------- | ----------------------------------------------- | ------- | ------------------------------------------------------ |
| `items`        | `DropdownMenuOptionData[]`                      | -       | Menu items, see below (required)                       |
| `children`     | `ReactNode`                                     | -       | Trigger; must be one React element                     |
| `open`         | `boolean`                                       | -       | Whether the menu is open (controlled)                  |
| `defaultOpen`  | `boolean`                                       | `false` | Whether the menu is open initially (uncontrolled)      |
| `onOpenChange` | `(open: boolean) => void`                       | -       | Called when the menu opens or closes                   |
| `modal`        | `boolean`                                       | `true`  | Block interaction with the page while the menu is open |
| `dir`          | `'ltr' \| 'rtl'`                                | -       | Reading direction                                      |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Size of the panel, items and submenus                  |
| `className`    | `ClassValue`                                    | -       | Panel class; takes over `classNames.content`           |
| `classNames`   | `MenuClassNames`                                | -       | Class for each slot                                    |
| `contentProps` | `Omit<DropdownMenuContentProps, 'children'>`    | -       | Props for the menu panel                               |

### DropdownMenuCheckbox

Also accepts `children`, `open`, `defaultOpen`, `onOpenChange`, `modal`, `dir`, `size`, `classNames` and `contentProps`.

| Prop             | Type                           | Default | Description                                      |
| ---------------- | ------------------------------ | ------- | ------------------------------------------------ |
| `items`          | `MenuCheckboxGroupItemProps[]` | -       | Checkbox items, labels and separators (required) |
| `checks`         | `string[]`                     | -       | Checked values (controlled)                      |
| `onChecksChange` | `(checks: string[]) => void`   | -       | Called with all the checked values               |
| `className`      | `ClassValue`                   | -       | Panel class; takes over `classNames.content`     |

### DropdownMenuRadio

Also accepts `children`, `open`, `defaultOpen`, `onOpenChange`, `modal`, `dir`, `size`, `classNames` and `contentProps`.

| Prop            | Type                         | Default | Description                                   |
| --------------- | ---------------------------- | ------- | --------------------------------------------- |
| `items`         | `MenuRadioItemOptionProps[]` | -       | Radio items, labels and separators (required) |
| `value`         | `string`                     | -       | Selected value (controlled)                   |
| `onValueChange` | `(value: string) => void`    | -       | Called when the selected value changes        |
| `className`     | `ClassValue`                 | -       | Panel class; takes over `classNames.content`  |

### Item types

| `type`             | Main fields                                                                        |
| ------------------ | ---------------------------------------------------------------------------------- |
| `'item'` (default) | `label`, `onSelect`, `disabled`, `shortcut`, `leading`, `trailing`, `className`    |
| `'label'`          | `label`, `leading`, `trailing`, `className`                                        |
| `'separator'`      | -                                                                                  |
| `'sub'`            | `label`, `children`, `disabled`, `leading`, `trailing`, `triggerIcon`, `className` |
| `'checkbox'`       | `children`, `checks`, `onChecksChange`                                             |
| `'radio'`          | `children`, `value`, `onValueChange`                                               |

Checkbox and radio items accept the fields of a normal item, plus `value` and `indicatorIcon`, which replaces the default check mark or dot.

### contentProps

Also accepts other Radix `DropdownMenu.Content` props, such as `alignOffset`, `collisionPadding`, `loop` and `onCloseAutoFocus`.

| Field        | Type                                     | Default    | Description                                                        |
| ------------ | ---------------------------------------- | ---------- | ------------------------------------------------------------------ |
| `side`       | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'` | Side of the trigger to open on                                     |
| `align`      | `'start' \| 'center' \| 'end'`           | `'center'` | Alignment with the trigger                                         |
| `sideOffset` | `number`                                 | `6`        | Distance from the trigger, in pixels                               |
| `showArrow`  | `boolean`                                | `false`    | Show an arrow pointing to the trigger                              |
| `className`  | `ClassValue`                             | -          | Panel class (`DropdownMenu` only); takes over the root `className` |
| `arrowClass` | `ClassValue`                             | -          | Arrow class (`DropdownMenu` only); takes over `classNames.arrow`   |

### Sub-components

To build other structures, import `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`, `DropdownMenuCheckboxGroup`, `DropdownMenuRadioGroup` and the other parts, and use them with `Root` and `Trigger` from `radix-ui/dropdown-menu`. `size` is not shared through context, so pass it to each part.

### classNames slots

| Slot                 | Element                                                         |
| -------------------- | --------------------------------------------------------------- |
| `content`            | Menu panel                                                      |
| `arrow`              | Arrow                                                           |
| `group`              | Container of a checkbox or radio group                          |
| `item`               | Normal, checkbox and radio items; not items that open a submenu |
| `itemIndicator`      | Container of the check mark or dot                              |
| `radioIndicatorIcon` | Default dot of a radio item                                     |
| `label`              | Label                                                           |
| `separator`          | Separator                                                       |
| `shortcut`           | Shortcut                                                        |
| `subTrigger`         | Item that opens a submenu                                       |
| `subTriggerIcon`     | Default arrow icon of that item                                 |
| `subContent`         | Submenu panel                                                   |

## Accessibility

- When the trigger is focused, press `Enter`, `Space` or `↓` to open the menu. Focus returns to the trigger when the menu closes.
- Use the arrow keys to move between items and to open or close submenus, `Enter` or `Space` to select, and `Esc` to close. Typing moves to the matching item.
- The menu is named after its trigger. Give an icon-only trigger an `aria-label`.

## Notes

- `checks` lists values in the order they were checked, not the order of `items`.
- The menu is rendered in a portal under `body`, so parents with `overflow: hidden` do not clip it.
- `ConfigProvider` can set `className`, `classNames`, `dir` and `size` for all `DropdownMenu` components through `dropdownMenu`. It does not affect `DropdownMenuCheckbox` or `DropdownMenuRadio`.
