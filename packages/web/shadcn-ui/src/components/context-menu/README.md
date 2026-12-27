# ContextMenu

English | [简体中文](./README_zh.md)

A menu that opens at the pointer on right-click, or on long press on touch devices. Built on [Radix UI Context Menu](https://www.radix-ui.com/primitives/docs/components/context-menu) and styled with `tailwind-variants`.

- **`ContextMenu`**: renders a menu from `items`, which can mix actions, submenus, checkbox groups and radio groups.
- **`ContextMenuCheckbox`**: a menu with a single checkbox group.
- **`ContextMenuRadio`**: a menu with a single radio group.

To open a menu by clicking a button, use [`DropdownMenu`](../dropdown-menu).

## Usage

`children` is the area that responds to right-click. It must be a single React element that accepts a `ref` and DOM props.

```tsx
import { ContextMenu } from '@skyroc/web-ui';

const Demo = () => (
  <ContextMenu
    items={[
      { label: 'File', type: 'label' },
      { label: 'Rename', onSelect: () => console.log('rename') },
      { label: 'Copy', shortcut: ['meta', 'c'] },
      { type: 'separator' },
      { disabled: true, label: 'Delete' }
    ]}
  >
    <div className="flex h-40 w-80 items-center justify-center rounded-md border border-dashed">Right click here</div>
  </ContextMenu>
);
```

An item without `type` is a normal item. `shortcut` is only displayed; bind the key yourself.

When `items` is declared outside the component, annotate it with `ContextMenuOptionData[]` so that `type` is inferred correctly.

### Submenus

Submenus can be nested. They cannot contain checkbox or radio groups.

```tsx
<ContextMenu
  items={[
    { label: 'Open' },
    {
      label: 'Share',
      type: 'sub',
      children: [{ label: 'Email' }, { label: 'More', type: 'sub', children: [{ label: 'Message' }] }]
    }
  ]}
>
  <div>Right click here</div>
</ContextMenu>
```

### Icons

`leading` is shown before the label and `trailing` after it. Set the icon size yourself.

```tsx
<ContextMenu
  items={[
    { label: 'Copy', leading: <Copy className="size-4" /> },
    { label: 'Delete', leading: <Trash className="size-4" /> }
  ]}
>
  <div>Right click here</div>
</ContextMenu>
```

### Checkbox and radio groups

Both groups are controlled: `checks` with `onChecksChange`, and `value` with `onValueChange`. Their `children` can also include labels and separators.

```tsx
const [checks, setChecks] = useState(['toolbar']);
const [sort, setSort] = useState('name');

<ContextMenu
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
  <div>Right click here</div>
</ContextMenu>;
```

When the menu has only one group, `ContextMenuCheckbox` and `ContextMenuRadio` are shorter:

```tsx
<ContextMenuRadio
  value={sort}
  items={[
    { label: 'Name', value: 'name' },
    { label: 'Date', value: 'date' }
  ]}
  onValueChange={setSort}
>
  <div>Right click here</div>
</ContextMenuRadio>
```

### Keep the menu open

The menu closes after an item is selected. Call `event.preventDefault()` in the item's `onSelect` to keep it open, for example to check several options in a row. The checked state still changes.

```tsx
<ContextMenuCheckbox
  checks={checks}
  items={[
    { label: 'Toolbar', onSelect: (event: Event) => event.preventDefault(), value: 'toolbar' },
    { label: 'Sidebar', onSelect: (event: Event) => event.preventDefault(), value: 'sidebar' }
  ]}
  onChecksChange={setChecks}
>
  <div>Right click here</div>
</ContextMenuCheckbox>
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
<ContextMenu
  className="min-w-56"
  classNames={{ item: 'rounded-none', subContent: 'min-w-40' }}
  items={[{ label: 'Rename' }, { className: 'text-destructive', label: 'Delete' }]}
>
  <div>Right click here</div>
</ContextMenu>
```

## API

### ContextMenu

| Prop           | Type                                            | Default | Description                                            |
| -------------- | ----------------------------------------------- | ------- | ------------------------------------------------------ |
| `items`        | `ContextMenuOptionData[]`                       | -       | Menu items, see below (required)                       |
| `children`     | `ReactNode`                                     | -       | Area that opens the menu; must be one React element    |
| `onOpenChange` | `(open: boolean) => void`                       | -       | Called when the menu opens or closes                   |
| `modal`        | `boolean`                                       | `true`  | Block interaction with the page while the menu is open |
| `dir`          | `'ltr' \| 'rtl'`                                | -       | Reading direction                                      |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Size of the panel, items and submenus                  |
| `className`    | `ClassValue`                                    | -       | Panel class; takes over `classNames.content`           |
| `classNames`   | `MenuClassNames`                                | -       | Class for each slot                                    |
| `contentProps` | `Omit<ContextMenuContentProps, 'children'>`     | -       | Props for the menu panel                               |

### ContextMenuCheckbox

Also accepts `children`, `onOpenChange`, `modal`, `dir`, `size`, `classNames` and `contentProps`.

| Prop             | Type                           | Default | Description                                      |
| ---------------- | ------------------------------ | ------- | ------------------------------------------------ |
| `items`          | `MenuCheckboxGroupItemProps[]` | -       | Checkbox items, labels and separators (required) |
| `checks`         | `string[]`                     | -       | Checked values (controlled)                      |
| `onChecksChange` | `(checks: string[]) => void`   | -       | Called with all the checked values               |
| `className`      | `ClassValue`                   | -       | Panel class; takes over `classNames.content`     |

### ContextMenuRadio

Also accepts `children`, `onOpenChange`, `modal`, `dir`, `size`, `classNames` and `contentProps`.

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

Also accepts other Radix `ContextMenu.Content` props, such as `loop` and `onCloseAutoFocus`.

| Field        | Type         | Default | Description                                                       |
| ------------ | ------------ | ------- | ----------------------------------------------------------------- |
| `showArrow`  | `boolean`    | `false` | Show an arrow pointing to the pointer                             |
| `className`  | `ClassValue` | -       | Panel class (`ContextMenu` only); takes over the root `className` |
| `arrowClass` | `ClassValue` | -       | Arrow class (`ContextMenu` only); takes over `classNames.arrow`   |

### Sub-components

To build other structures, import `ContextMenuContent`, `ContextMenuItem`, `ContextMenuLabel`, `ContextMenuSeparator`, `ContextMenuCheckboxGroup`, `ContextMenuRadioGroup` and the other parts, and use them with `Root` and `Trigger` from `radix-ui/context-menu`. `size` is not shared through context, so pass it to each part.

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

- When focus is inside the trigger area, the menu can also be opened with the `Menu` key or `Shift + F10`. If the area has no focusable element, add `tabIndex={0}` to it.
- Use the arrow keys to move between items and to open or close submenus, `Enter` or `Space` to select, and `Esc` to close. Typing moves to the matching item.
- Set `contentProps={{ 'aria-label': '...' }}` to name the menu.
- Users may not discover a context menu, so offer its important actions elsewhere too.

## Notes

- `checks` lists values in the order they were checked, not the order of `items`.
- The menu is rendered in a portal under `body`, so parents with `overflow: hidden` do not clip it.
- `ConfigProvider` can set `className`, `classNames`, `dir` and `size` for all `ContextMenu` components through `contextMenu`. It does not affect `ContextMenuCheckbox` or `ContextMenuRadio`.
