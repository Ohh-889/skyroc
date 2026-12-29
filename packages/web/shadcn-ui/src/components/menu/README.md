# Menu

English | [简体中文](./README_zh.md)

The shared building blocks of [`DropdownMenu`](../dropdown-menu), [`ContextMenu`](../context-menu) and [`Menubar`](../menubar): panel, items, groups and submenus. Built on Radix UI menu primitives and styled with `tailwind-variants`.

There is no ready-made `Menu` component. In an app, use one of the three components above. Use these parts only to build a new kind of menu.

## Usage

Import the parts from `@skyroc/web-ui/primitives`; they are not exported from `@skyroc/web-ui`. They must be placed inside a menu root, here `Menu.Root` from `radix-ui/internal`. `Menu.Root` does not manage its open state, and `Menu.Anchor` only positions the panel, so open the menu yourself.

```tsx
import { Button, MenuContent, MenuItem, MenuLabel, MenuSeparator } from '@skyroc/web-ui/primitives';
import { Menu } from 'radix-ui/internal';
import { useState } from 'react';

const Demo = () => {
  const [open, setOpen] = useState(false);

  return (
    <Menu.Root
      open={open}
      onOpenChange={setOpen}
    >
      <Menu.Anchor asChild>
        <Button
          aria-expanded={open}
          aria-haspopup="menu"
          onClick={() => setOpen(true)}
        >
          Insert
        </Button>
      </Menu.Anchor>

      <MenuContent aria-label="Insert">
        <MenuLabel>Blocks</MenuLabel>
        <MenuItem onSelect={() => console.log('heading')}>Heading</MenuItem>
        <MenuItem shortcut={['meta', 'k']}>Link</MenuItem>
        <MenuSeparator />
        <MenuItem disabled>Table</MenuItem>
      </MenuContent>
    </Menu.Root>
  );
};
```

`shortcut` is only displayed; bind the key yourself. `radix-ui/internal` is an internal Radix entry, so check it when upgrading `radix-ui`.

### Position

Set `side`, `align` and `sideOffset` on `MenuContent`. `showArrow` adds an arrow pointing to the anchor. The panel has a small built-in offset; reset it with `className` to align it exactly.

```tsx
<MenuContent
  showArrow
  align="start"
  className="mt-0 translate-x-0 rtl:translate-x-0"
  sideOffset={6}
>
  <MenuItem>Heading</MenuItem>
</MenuContent>
```

### Render from data

`MenuOption` renders one item, label, separator or submenu from an object. It does not support checkbox or radio groups.

```tsx
import type { MenuOptionData } from '@skyroc/web-ui/primitives';

const items: MenuOptionData[] = [
  { label: 'File', type: 'label' },
  { label: 'Rename' },
  { type: 'separator' },
  { label: 'Share', type: 'sub', children: [{ label: 'Email' }, { label: 'Message' }] }
];

<MenuContent>
  {items.map((item, index) => (
    <MenuOption
      item={item}
      key={String(index)}
    />
  ))}
</MenuContent>;
```

### Checkbox group

Controlled with `checks` and `onChecksChange`. `items` can also include labels and separators.

```tsx
const [checks, setChecks] = useState(['toolbar']);

<MenuCheckboxGroup
  checks={checks}
  items={[
    { label: 'View', type: 'label' },
    { label: 'Toolbar', value: 'toolbar' },
    { label: 'Sidebar', value: 'sidebar' }
  ]}
  onChecksChange={setChecks}
/>;
```

### Radio group

Controlled with `value` and `onValueChange`.

```tsx
const [sort, setSort] = useState('name');

<MenuRadioGroup
  items={[
    { label: 'Name', value: 'name' },
    { label: 'Date', value: 'date' }
  ]}
  value={sort}
  onValueChange={setSort}
/>;
```

### Use with other Radix menus

Every part must use primitives from the same Radix menu as the root. The defaults work with `Menu.Root`; for other roots, pass the matching primitives through `component` and the other `*Component` props. This is how `DropdownMenu`, `ContextMenu` and `Menubar` are built.

```tsx
import { MenuItem } from '@skyroc/web-ui/primitives';
import type { MenuItemProps } from '@skyroc/web-ui/primitives';
import { Item } from 'radix-ui/dropdown-menu';

const DropdownItem = (props: MenuItemProps) => (
  <MenuItem
    {...props}
    component={Item}
  />
);
```

A mismatched part usually throws an error such as `MenuItem must be used within Menu`. A mismatched `MenuItemIndicator` does not throw; the check mark or dot just never appears.

### Sizes

| Size  | Text |
| ----- | ---- |
| `xs`  | 10px |
| `sm`  | 12px |
| `md`  | 14px |
| `lg`  | 16px |
| `xl`  | 18px |
| `2xl` | 20px |

`size` is not shared through context, so pass it to each part. The text size comes from the panel; on other parts `size` mainly sets the spacing.

## API

Each part also accepts the props of its Radix primitive, and `className`. All parts except `MenuArrow` accept `size`, which defaults to `'md'`.

### MenuContent

| Prop              | Type                                     | Default        | Description                          |
| ----------------- | ---------------------------------------- | -------------- | ------------------------------------ |
| `side`            | `'top' \| 'right' \| 'bottom' \| 'left'` | `'bottom'`     | Side of the anchor to open on        |
| `align`           | `'start' \| 'center' \| 'end'`           | `'center'`     | Alignment with the anchor            |
| `sideOffset`      | `number`                                 | `0`            | Distance from the anchor, in pixels  |
| `showArrow`       | `boolean`                                | `false`        | Show an arrow pointing to the anchor |
| `arrowClass`      | `ClassValue`                             | -              | Arrow class                          |
| `component`       | `ElementType`                            | `Menu.Content` | Panel primitive                      |
| `portalComponent` | `ElementType`                            | `Menu.Portal`  | Portal primitive                     |
| `arrowComponent`  | `ElementType`                            | `Menu.Arrow`   | Arrow primitive or component         |

### MenuItem

| Prop         | Type                                         | Default     | Description                                    |
| ------------ | -------------------------------------------- | ----------- | ---------------------------------------------- |
| `onSelect`   | `(event: Event) => void`                     | -           | Called on select; prevent default to stay open |
| `disabled`   | `boolean`                                    | `false`     | Disable the item                               |
| `leading`    | `ReactNode`                                  | -           | Content before the label                       |
| `trailing`   | `ReactNode`                                  | -           | Content after the label                        |
| `shortcut`   | `string \| string[]`                         | -           | Shortcut to display                            |
| `classNames` | `Pick<MenuClassNames, 'item' \| 'shortcut'>` | -           | Class for each slot                            |
| `component`  | `ComponentType`                              | `Menu.Item` | Item primitive                                 |

### MenuCheckboxItem and MenuRadioItem

Also accept `onSelect`, `disabled`, `leading`, `trailing`, `shortcut`, `classNames` and `component`.

| Prop                 | Type                                  | Default             | Description                                |
| -------------------- | ------------------------------------- | ------------------- | ------------------------------------------ |
| `checked`            | `boolean \| 'indeterminate'`          | `false`             | Whether it is checked (checkbox item only) |
| `onCheckedChange`    | `(checked: boolean) => void`          | -                   | Called when toggled (checkbox item only)   |
| `value`              | `string`                              | -                   | Value in the group                         |
| `indicatorIcon`      | `ReactNode`                           | Check mark or dot   | Icon shown when checked                    |
| `indicatorComponent` | `ElementType<MenuItemIndicatorProps>` | `MenuItemIndicator` | Indicator component                        |

### MenuCheckboxGroup

| Prop                 | Type                                 | Default            | Description                                      |
| -------------------- | ------------------------------------ | ------------------ | ------------------------------------------------ |
| `items`              | `MenuCheckboxGroupItemProps[]`       | -                  | Checkbox items, labels and separators (required) |
| `checks`             | `string[]`                           | -                  | Checked values (controlled)                      |
| `onChecksChange`     | `(checks: string[]) => void`         | -                  | Called with all the checked values               |
| `classNames`         | `MenuClassNames`                     | -                  | Class for each slot                              |
| `component`          | `ElementType<MenuCheckboxItemProps>` | `MenuCheckboxItem` | Item component                                   |
| `groupComponent`     | `ElementType`                        | `Menu.Group`       | Group primitive                                  |
| `labelComponent`     | `ElementType<MenuLabelProps>`        | `MenuLabel`        | Label component                                  |
| `separatorComponent` | `ElementType<MenuSeparatorProps>`    | `MenuSeparator`    | Separator component                              |

### MenuRadioGroup

Also accepts `classNames`, `labelComponent` and `separatorComponent`.

| Prop             | Type                              | Default           | Description                                   |
| ---------------- | --------------------------------- | ----------------- | --------------------------------------------- |
| `items`          | `MenuRadioItemOptionProps[]`      | -                 | Radio items, labels and separators (required) |
| `value`          | `string`                          | -                 | Selected value (controlled)                   |
| `onValueChange`  | `(value: string) => void`         | -                 | Called when the selected value changes        |
| `component`      | `ElementType<MenuRadioItemProps>` | `MenuRadioItem`   | Item component                                |
| `groupComponent` | `ElementType`                     | `Menu.RadioGroup` | Group primitive                               |

### MenuOption

| Prop                  | Type                               | Default          | Description               |
| --------------------- | ---------------------------------- | ---------------- | ------------------------- |
| `item`                | `MenuOptionData`                   | -                | Data to render (required) |
| `classNames`          | `MenuClassNames`                   | -                | Class for each slot       |
| `component`           | `ElementType<MenuItemProps>`       | `MenuItem`       | Item component            |
| `labelComponent`      | `ElementType<MenuLabelProps>`      | `MenuLabel`      | Label component           |
| `separatorComponent`  | `ElementType<MenuSeparatorProps>`  | `MenuSeparator`  | Separator component       |
| `subComponent`        | `ElementType`                      | `Menu.Sub`       | Submenu root              |
| `subTriggerComponent` | `ElementType<MenuSubTriggerProps>` | `MenuSubTrigger` | Item that opens a submenu |
| `subContentComponent` | `ElementType<MenuSubContentProps>` | `MenuSubContent` | Submenu panel             |

`item` can be one of:

| `type`             | Main fields                                                                                                       |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `'item'` (default) | `label`, `onSelect`, `disabled`, `shortcut`, `leading`, `trailing`, `className`                                   |
| `'label'`          | `label`, `leading`, `trailing`, `className`                                                                       |
| `'separator'`      | -                                                                                                                 |
| `'sub'`            | `label`, `children`, `disabled`, `leading`, `trailing`, `triggerIcon`, `className`, `subProps`, `subContentProps` |

`subProps` is passed to `subComponent`, and `subContentProps` to the submenu panel.

### Other parts

| Part                | Main props                                                                    | Description                        |
| ------------------- | ----------------------------------------------------------------------------- | ---------------------------------- |
| `MenuLabel`         | `leading`, `trailing`, `classNames`, `component`                              | Label                              |
| `MenuSeparator`     | `component`                                                                   | Separator                          |
| `MenuShortcut`      | `value`                                                                       | Shortcut, shown with `KeyboardKey` |
| `MenuItemIndicator` | `component`                                                                   | Container of the check mark or dot |
| `MenuArrow`         | `component`                                                                   | Arrow of the panel                 |
| `MenuSubTrigger`    | `leading`, `trailing`, `triggerIcon`, `disabled`, `classNames`, `component`   | Item that opens a submenu          |
| `MenuSubContent`    | `sideOffset`, `alignOffset`, `component`, `portalComponent`, `groupComponent` | Submenu panel                      |

### classNames slots

A part's own `className` replaces the matching slot, such as `classNames.item`. Style the panel and arrow with `className` and `arrowClass` on `MenuContent`.

| Slot                 | Element                                                         |
| -------------------- | --------------------------------------------------------------- |
| `group`              | Container of a checkbox or radio group                          |
| `item`               | Normal, checkbox and radio items; not items that open a submenu |
| `itemIndicator`      | Container of the check mark or dot                              |
| `radioIndicatorIcon` | Default dot of a radio item                                     |
| `label`              | Label                                                           |
| `separator`          | Separator                                                       |
| `shortcut`           | Shortcut                                                        |
| `subTrigger`         | Item that opens a submenu                                       |
| `subTriggerIcon`     | Default arrow icon of that item                                 |
| `subContent`         | Submenu panel, when rendered by `MenuOption`                    |

## Accessibility

- Use the arrow keys to move between items and to open or close submenus, `Enter` or `Space` to select, and `Esc` to close. Typing moves to the matching item.
- `Menu.Anchor` adds no ARIA attributes. Set `aria-haspopup="menu"` and `aria-expanded` on the trigger yourself.
- With `Menu.Root`, the panel has no name by default. Set `aria-label` or `aria-labelledby` on `MenuContent`.

## Notes

- `checks` lists values in the order they were checked, not the order of `items`.
- In checkbox and radio groups, the group's `classNames` and `size` override those set on each checkbox or radio item. Use the item's `className` to style a single one.
- The panel and submenus are rendered in a portal under `body`, so parents with `overflow: hidden` do not clip them.
