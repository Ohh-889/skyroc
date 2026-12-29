# NavigationMenu

English | [简体中文](./README_zh.md)

A site navigation bar whose entries are links, or triggers that open a panel of links. Built on [Radix UI Navigation Menu](https://www.radix-ui.com/primitives/docs/components/navigation-menu) and styled with `tailwind-variants`.

There are two ways to use it:

- **`NavigationMenu`**: renders the bar and its panels from `items`. Suitable for most cases.
- **`NavigationMenuRoot` / `NavigationMenuList` / `NavigationMenuItem` / `NavigationMenuTrigger` / `NavigationMenuContent` ...**: compose the parts yourself, for example to use a custom panel layout.

For actions rather than links, use [`Menubar`](../menubar) or [`DropdownMenu`](../dropdown-menu).

## Usage

An entry with `children` opens a panel. An entry with `type: 'link'` is a link on the bar.

```tsx
import { NavigationMenu } from '@skyroc/web-ui';

const Demo = () => (
  <NavigationMenu
    classNames={{ subLink: 'w-80' }}
    items={[
      {
        label: 'Guide',
        children: [
          { description: 'Get to know the library.', href: '/introduction', label: 'Introduction' },
          { description: 'Install and configure it.', href: '/installation', label: 'Installation' }
        ]
      },
      { href: '/pricing', label: 'Pricing', type: 'link' }
    ]}
  />
);
```

Panels have no fixed width, so set one on the links with `classNames.subLink`.

When `items` is declared outside the component, annotate it with `NavigationMenuItemOption[]` so that `type` is inferred correctly.

### Router links

Links render an `<a>`. Pass a router's link through `component` to navigate on the client. It must forward its props and `ref` to the `<a>`.

```tsx
import Link from 'next/link';

<NavigationMenu
  items={[
    {
      label: 'Components',
      children: [{ component: Link, href: '/dialog', label: 'Dialog' }]
    },
    { component: Link, href: '/about', label: 'About', type: 'link' }
  ]}
/>;
```

To use it for every link, set `linkProps={{ component: Link }}` for links on the bar and `childLinkProps={{ component: Link }}` for links in panels.

### Current page

Set `active` on the link to the current page. This adds `aria-current="page"` and `data-active`. Links have no default active style, so add one yourself.

```tsx
<NavigationMenu
  classNames={{ link: 'data-[active]:bg-accent' }}
  items={[
    { active: true, href: '/docs', label: 'Docs', type: 'link' },
    { href: '/blog', label: 'Blog', type: 'link' }
  ]}
/>
```

### Icons

`leading` and `trailing` are shown before and after the label. `trailing` replaces the default arrow; pass an empty fragment to remove it. Set the size of your own icons.

```tsx
<NavigationMenu
  items={[
    {
      label: 'Guide',
      leading: <BookOpen className="size-4" />,
      children: [
        { href: '/introduction', label: 'Introduction', leading: <House className="size-4" />, trailing: <></> }
      ]
    }
  ]}
/>
```

The default arrow of a link in a panel is 24px. Use `classNames={{ itemIcon: 'size-4' }}` to change it.

### Disabled

`disabled` prevents a trigger from opening its panel. A disabled link cannot be followed and is skipped by `Tab`.

```tsx
<NavigationMenu
  items={[
    { disabled: true, label: 'Guide', children: [{ href: '/introduction', label: 'Introduction' }] },
    { disabled: true, href: '/help', label: 'Help', type: 'link' }
  ]}
/>
```

### Opening delay

A panel opens after the pointer has been on its trigger for 200ms. Change this with `delayDuration`. Within `skipDelayDuration` after a panel closes, the next one opens without a delay.

```tsx
<NavigationMenu
  delayDuration={0}
  items={items}
/>
```

### Controlled

Give each entry a `value`, and pass `value` and `onValueChange` to `NavigationMenu` to control which panel is open. An empty string means that all panels are closed. Use `defaultValue` to only set the panel that is open initially.

```tsx
const [openItem, setOpenItem] = useState('');

<NavigationMenu
  value={openItem}
  items={[
    { label: 'Guide', value: 'guide', children: [{ href: '/introduction', label: 'Introduction' }] },
    { label: 'Components', value: 'components', children: [{ href: '/dialog', label: 'Dialog' }] }
  ]}
  onValueChange={setOpenItem}
/>;
```

### Arrow

Set `showArrow` to show a small arrow below the open trigger.

```tsx
<NavigationMenu
  showArrow
  items={items}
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

`size` applies to the bar, triggers, links and panels.

### Styling

`className` applies to the root `<nav>`. Use `classNames` for the other parts. `className` on an entry or a link in a panel replaces the matching `classNames.trigger`, `classNames.link` or `classNames.subLink`.

Links in a panel are laid out in two columns. Change this with `classNames.subList`.

```tsx
<NavigationMenu
  classNames={{ subLink: 'w-64', subList: 'grid-cols-1' }}
  items={items}
/>
```

### Composition

The parts are exported from `@skyroc/web-ui/primitives`. `size` is not shared through context, so pass it to each part. `NavigationMenuViewport` is where the open panel is shown.

To control which panel is open, set `value` on each `NavigationMenuItem`, and `value` and `onValueChange` on `NavigationMenuRoot`.

```tsx
import {
  NavigationMenuChildLink,
  NavigationMenuChildList,
  NavigationMenuChildListItem,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuRoot,
  NavigationMenuTrigger,
  NavigationMenuViewport
} from '@skyroc/web-ui/primitives';

const [openItem, setOpenItem] = useState('');

<NavigationMenuRoot
  value={openItem}
  onValueChange={setOpenItem}
>
  <NavigationMenuList>
    <NavigationMenuItem value="guide">
      <NavigationMenuTrigger>Guide</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuChildList className="grid-cols-1">
          <NavigationMenuChildListItem>
            <NavigationMenuChildLink
              className="w-80"
              description="Get to know the library."
              href="/introduction"
            >
              Introduction
            </NavigationMenuChildLink>
          </NavigationMenuChildListItem>
        </NavigationMenuChildList>
      </NavigationMenuContent>
    </NavigationMenuItem>

    <NavigationMenuItem>
      <NavigationMenuLink href="/pricing">Pricing</NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>

  <NavigationMenuIndicator />
  <NavigationMenuViewport />
</NavigationMenuRoot>;
```

## API

### NavigationMenu

Also accepts native `nav` attributes, which are passed to the root.

| Prop                 | Type                                            | Default | Description                                                              |
| -------------------- | ----------------------------------------------- | ------- | ------------------------------------------------------------------------ |
| `items`              | `NavigationMenuItemOption[]`                    | -       | Entries on the bar, see below (required)                                 |
| `value`              | `string`                                        | -       | `value` of the open entry (controlled)                                   |
| `defaultValue`       | `string`                                        | -       | `value` of the entry that is open initially (uncontrolled)               |
| `showArrow`          | `boolean`                                       | `false` | Show a small arrow below the open trigger                                |
| `delayDuration`      | `number`                                        | `200`   | Delay before a panel opens on hover, in milliseconds                     |
| `skipDelayDuration`  | `number`                                        | `300`   | Time after closing in which a panel opens without delay, in milliseconds |
| `onValueChange`      | `(value: string) => void`                       | -       | Called when a panel opens or closes; empty when closed                   |
| `dir`                | `'ltr' \| 'rtl'`                                | -       | Reading direction                                                        |
| `size`               | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl' \| '2xl'` | `'md'`  | Size of the bar, triggers, links and panels                              |
| `className`          | `ClassValue`                                    | -       | Root class                                                               |
| `classNames`         | `NavigationMenuClassNames`                      | -       | Class for each slot                                                      |
| `listProps`          | `NavigationMenuListProps`                       | -       | Props for the bar's list                                                 |
| `itemProps`          | `NavigationMenuItemProps`                       | -       | Props for every `<li>` on the bar                                        |
| `triggerProps`       | `NavigationMenuTriggerProps`                    | -       | Props for every trigger                                                  |
| `linkProps`          | `NavigationMenuLinkProps`                       | -       | Props for every link on the bar                                          |
| `contentProps`       | `NavigationMenuContentProps`                    | -       | Props for every panel's content                                          |
| `childListProps`     | `NavigationMenuChildListProps`                  | -       | Props for the list in every panel                                        |
| `childListItemProps` | `NavigationMenuChildListItemProps`              | -       | Props for every `<li>` in a panel                                        |
| `childLinkProps`     | `NavigationMenuChildLinkProps`                  | -       | Props for every link in a panel                                          |

`className` or `classNames` in these props replaces the matching `classNames` on `NavigationMenu`. Fields on an entry or a link take precedence over both.

### Entry with a panel

Also accepts native `button` attributes, which are passed to the trigger.

| Field       | Type                              | Default | Description                                         |
| ----------- | --------------------------------- | ------- | --------------------------------------------------- |
| `label`     | `ReactNode`                       | -       | Trigger text (required)                             |
| `children`  | `NavigationMenuItemChildOption[]` | -       | Links in the panel, see below                       |
| `value`     | `string`                          | -       | Identifies the entry; generated by default          |
| `disabled`  | `boolean`                         | `false` | Prevent the panel from opening                      |
| `leading`   | `ReactNode`                       | -       | Content before the label                            |
| `trailing`  | `ReactNode`                       | -       | Content after the label; replaces the default arrow |
| `className` | `ClassValue`                      | -       | Trigger class                                       |

### Link

Used for entries with `type: 'link'` and for `children`. Also accepts native `a` attributes, such as `target` and `rel`.

| Field         | Type                     | Default | Description                                                    |
| ------------- | ------------------------ | ------- | -------------------------------------------------------------- |
| `label`       | `ReactNode`              | -       | Link text (required)                                           |
| `type`        | `'link'`                 | -       | Required on the bar; not needed in `children`                  |
| `href`        | `string`                 | -       | Link address                                                   |
| `description` | `ReactNode`              | -       | Text below the label, up to two lines; only in `children`      |
| `component`   | `ElementType`            | `'a'`   | Component used to render the link                              |
| `active`      | `boolean`                | `false` | Mark the link as the current page                              |
| `disabled`    | `boolean`                | `false` | Disable the link                                               |
| `onSelect`    | `(event: Event) => void` | -       | Called on click; `event.preventDefault()` keeps the panel open |
| `leading`     | `ReactNode`              | -       | Content before the label                                       |
| `trailing`    | `ReactNode`              | -       | Content after the label; replaces the default arrow            |
| `className`   | `ClassValue`             | -       | Link class                                                     |

### Sub-components

| Component                                                 | Description                                                                                            |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `NavigationMenuRoot`                                      | The `<nav>`; accepts `value`, `defaultValue`, `onValueChange`, `delayDuration` and `skipDelayDuration` |
| `NavigationMenuList`                                      | List of entries                                                                                        |
| `NavigationMenuItem`                                      | Wraps one link, or one trigger and its content; `value` identifies it                                  |
| `NavigationMenuTrigger`                                   | Button that opens the panel; accepts `leading` and `trailing`                                          |
| `NavigationMenuLink`                                      | Link on the bar                                                                                        |
| `NavigationMenuContent`                                   | Panel content; can hold anything                                                                       |
| `NavigationMenuChildList` / `NavigationMenuChildListItem` | List in a panel, in two columns by default, and its items                                              |
| `NavigationMenuChildLink`                                 | Link in a panel; accepts `description`                                                                 |
| `NavigationMenuIndicator`                                 | Small arrow below the open trigger                                                                     |
| `NavigationMenuViewport`                                  | Panel container, centered below the bar                                                                |

### classNames slots

| Slot                 | Element                                                                                 |
| -------------------- | --------------------------------------------------------------------------------------- |
| `root`               | Root `<nav>`; replaced by `className`                                                   |
| `list`               | List of entries on the bar                                                              |
| `item`               | `<li>` on the bar                                                                       |
| `trigger`            | Trigger                                                                                 |
| `triggerIcon`        | Default arrow of a trigger                                                              |
| `link`               | Link on the bar                                                                         |
| `linkIcon`           | Default arrow of a link on the bar                                                      |
| `itemIcon`           | `leading` of links on the bar and in panels, and the default arrow of a link in a panel |
| `content`            | Panel content                                                                           |
| `subList`            | List in a panel                                                                         |
| `subItem`            | `<li>` in a panel                                                                       |
| `subLink`            | Link in a panel                                                                         |
| `subLinkContent`     | Container of the label and description                                                  |
| `subLinkLabel`       | Label of a link in a panel                                                              |
| `subLinkDescription` | Description of a link in a panel                                                        |
| `viewportRoot`       | Element that positions the panel                                                        |
| `viewport`           | Panel, with its border, background and shadow                                           |
| `indicator`          | Container of the small arrow                                                            |
| `arrow`              | Small arrow below the open trigger                                                      |

## Accessibility

- The root is a `<nav>` named "Main". When a page has several, give each its own `aria-label`.
- Use `Tab` or the arrow keys to move between entries, and `Enter` or `Space` to open or close a panel. When a panel is open, `↓` or `Tab` moves from its trigger into the panel, and `Esc` closes it.
- Panels open on hover with a mouse, and on click with touch or the keyboard. Clicking an open trigger closes its panel.
- Give an icon-only trigger or link an `aria-label`.

## Notes

- Panels are not rendered in a portal, so a parent with `overflow: hidden` clips them.
- Only the horizontal layout is styled.
- `ConfigProvider` has no settings for `NavigationMenu`.
